#!/bin/bash
# check-private.sh <repo-dir> <mode> [args]
# Scans commits, a history, staged changes or a text for secrets and
# private details. Prints the rule and the place of each finding, never
# the value. Exit 0 is clean, 1 is a finding, 2 is STOP: when the check
# cannot run.
#
# Modes:
#   --range <a>..<b>   scan the commits in the range
#   --all [<rev>]      scan from the release tag below <rev> to <rev>
#   --staged           scan the staged changes
#   --text <file>      scan one text file
#   --tag <name>       also scan the message of an annotated tag
#   --fingerprints     print the fingerprint of each open secret
#
# A false secret is freed only by an entry of
# assets/reviewed-secrets.tsv. The entry holds a SHA-256 over the
# gitleaks rule, the path and the full text of the line, so it holds
# no value and no commit. The owner says yes to each entry. When
# findings were freed the check prints REVIEWED <n> secret findings.
#
# Every git call that produces text names the flags that keep machine
# settings out of the output. The few commands that reject those flags
# get the same settings through -c. The settings also go to every child
# process through the environment, so the git that gitleaks starts reads
# the same output. Every git, awk, sort and grep call writes to a file
# first and checks its exit code, so a failing tool stops the check
# instead of leaving the findings empty.
#
# The machine-name rule learns the names of this machine at every run,
# so no hand-written list of them is needed. It reads the computer
# name, the local host name, the login name, the known wifi names and
# the HostName and User values of the ssh config that are no public
# host. The values stay in the temp folder. A finding prints its place
# with every value replaced, and a skipped value prints a SKIPPED line
# with the kind and the reason, so no output ever holds a value.

set -u

# awk reads bytes, so a text that is not UTF-8 cannot stop it
export LC_ALL=C

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ASSETS_DIR="$SCRIPT_DIR/../assets"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 2
}

# --- Argument parsing ---

[ $# -ge 2 ] || stop "usage: check-private.sh <repo-dir> <--range a..b|--all [rev]|--staged|--text file> [--tag name] [--fingerprints]"

repo_dir=$1
shift

mode=""
range=""
all_rev=""
text_file=""
tag_name=""
fingerprints=0

while [ $# -gt 0 ]; do
  case "$1" in
    --range)
      [ -z "$mode" ] || stop "only one mode is allowed"
      mode="range"
      shift
      [ $# -gt 0 ] || stop "--range needs a range like a..b"
      range=$1
      shift
      ;;
    --all)
      [ -z "$mode" ] || stop "only one mode is allowed"
      mode="all"
      shift
      if [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; then
        all_rev=$1
        shift
      fi
      ;;
    --staged)
      [ -z "$mode" ] || stop "only one mode is allowed"
      mode="staged"
      shift
      ;;
    --text)
      [ -z "$mode" ] || stop "only one mode is allowed"
      mode="text"
      shift
      [ $# -gt 0 ] || stop "--text needs a file"
      text_file=$1
      shift
      ;;
    --tag)
      shift
      [ $# -gt 0 ] || stop "--tag needs a name"
      tag_name=$1
      shift
      ;;
    --fingerprints)
      fingerprints=1
      shift
      ;;
    *)
      stop "unknown argument: $1"
      ;;
  esac
done

[ -n "$mode" ] || stop "one mode is required: --range, --all, --staged or --text"

# --- Pre-conditions ---

command -v gitleaks >/dev/null 2>&1 || stop "gitleaks is not installed"

# The fingerprint of a finding is a SHA-256. macOS ships shasum and
# Linux ships sha256sum. Without one of them no secret can be freed
# or printed, so the check stops instead of passing.
hash_tool=""
if command -v shasum >/dev/null 2>&1; then
  hash_tool="shasum"
elif command -v sha256sum >/dev/null 2>&1; then
  hash_tool="sha256sum"
else
  stop "no sha256 tool, need shasum or sha256sum"
fi

words_file="${HOLYARRS_PRIVATE_WORDS:-$HOME/.config/holyarrs-git/private-words.txt}"
[ -f "$words_file" ] || stop "no word list at $words_file"
[ -s "$words_file" ] || stop "word list is empty: $words_file"

patterns_file="$ASSETS_DIR/private-patterns.tsv"
[ -s "$patterns_file" ] || stop "no pattern file at $patterns_file"
[ -r "$patterns_file" ] || stop "cannot read $patterns_file"

forbidden_file="$ASSETS_DIR/forbidden-paths.txt"
[ -f "$forbidden_file" ] || stop "no forbidden paths file at $forbidden_file"
[ -r "$forbidden_file" ] || stop "cannot read $forbidden_file"

allow_file="$ASSETS_DIR/private-allow.tsv"
[ -f "$allow_file" ] || stop "no allow file at $allow_file"
[ -r "$allow_file" ] || stop "cannot read $allow_file"

allowed_pics_file="$ASSETS_DIR/allowed-pictures.txt"
[ -f "$allowed_pics_file" ] || stop "no allowed pictures file at $allowed_pics_file"
[ -r "$allowed_pics_file" ] || stop "cannot read $allowed_pics_file"

reviewed_file="$ASSETS_DIR/reviewed-secrets.tsv"
[ -f "$reviewed_file" ] || stop "no reviewed secrets file at $reviewed_file"
[ -r "$reviewed_file" ] || stop "cannot read $reviewed_file"

repo=$(git -C "$repo_dir" -c core.quotePath=false -c color.ui=false rev-parse --show-toplevel 2>/dev/null)
[ -n "$repo" ] || stop "not a work tree: $repo_dir"

# Diff producing calls name these flags after the subcommand. git
# rejects them in front of the subcommand. describe, for-each-ref,
# symbolic-ref and rev-parse reject them anywhere, and rev-parse
# echoes unknown flags into its output, so those calls use -c only.
GIT_DIFF_FLAGS="--no-ext-diff --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/"
GIT_CFG_FLAGS="-c core.quotePath=false -c color.ui=false"

# The same settings reach every child git process, including the one
# gitleaks starts, so no machine setting changes what is scanned.
GIT_CONFIG_COUNT=3
GIT_CONFIG_KEY_0=color.ui
GIT_CONFIG_VALUE_0=false
GIT_CONFIG_KEY_1=core.quotePath
GIT_CONFIG_VALUE_1=false
GIT_CONFIG_KEY_2=diff.noprefix
GIT_CONFIG_VALUE_2=false
export GIT_CONFIG_COUNT GIT_CONFIG_KEY_0 GIT_CONFIG_VALUE_0
export GIT_CONFIG_KEY_1 GIT_CONFIG_VALUE_1 GIT_CONFIG_KEY_2 GIT_CONFIG_VALUE_2

# --- Mode-specific setup ---

tmp_dir=$(mktemp -d "${TMPDIR:-/tmp}/check-private.XXXXXX") || stop "cannot make a temp folder"
trap 'rm -rf "$tmp_dir"' EXIT

records="$tmp_dir/records"
: > "$records"
findings="$tmp_dir/findings"
: > "$findings"
gitleaks_report="$tmp_dir/gitleaks.json"
mkdir -p "$tmp_dir/no-ignore" || stop "cannot make a temp folder"
gf_dir="$tmp_dir/gf"
mkdir -p "$gf_dir" || stop "cannot make a temp folder"
gf_count=0

# --- Reviewed secrets ---
#
# assets/reviewed-secrets.tsv holds the false secrets the owner has
# reviewed. An entry is a fingerprint, a tab, the gitleaks rule, a
# tab, the path, a tab, the date of the yes as YYYY-MM-DD, a tab and
# a reason. The fingerprint is the SHA-256 over the rule, a newline,
# the path, a newline and the full text of the line. A malformed
# entry stops the check with its line number, so a broken list never
# passes as an empty one. The entries are written out with the
# separator byte, and only the review loop reads them.

reviewed_entries="$tmp_dir/reviewed.entries"
: > "$reviewed_entries"
reviewed_err="$tmp_dir/reviewed.err"
: > "$reviewed_err"
awk -v out="$reviewed_entries" -v err="$reviewed_err" '
  BEGIN { SOH = sprintf("%c", 1) }
  function validdatum(d,   y, m, da, dim) {
    if (d !~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) return 0
    y = substr(d, 1, 4) + 0; m = substr(d, 6, 2) + 0; da = substr(d, 9, 2) + 0
    if (m < 1 || m > 12 || da < 1) return 0
    dim = 31
    if (m == 4 || m == 6 || m == 9 || m == 11) dim = 30
    if (m == 2) {
      dim = 28
      if (y % 4 == 0 && (y % 100 != 0 || y % 400 == 0)) dim = 29
    }
    return da <= dim
  }
  /^[ \t]*#/ { next }
  /^[ \t]*$/ { next }
  {
    n = split($0, f, "\t")
    if (n != 5) {
      printf "reviewed-secrets.tsv line %d: wrong number of fields\n", NR > err
      exit 1
    }
    if (length(f[1]) != 64 || f[1] ~ /[^0-9a-fA-F]/) {
      printf "reviewed-secrets.tsv line %d: fingerprint is not 64 hex characters\n", NR > err
      exit 1
    }
    if (!validdatum(f[4])) {
      printf "reviewed-secrets.tsv line %d: no valid date\n", NR > err
      exit 1
    }
    if (f[5] ~ /^[ \t]*$/) {
      printf "reviewed-secrets.tsv line %d: empty reason\n", NR > err
      exit 1
    }
    printf "%s%s%s%s%s\n", tolower(f[1]), SOH, f[2], SOH, f[3] > out
  }
' "$reviewed_file"
awk_rc=$?
if [ "$awk_rc" -ne 0 ]; then
  reviewed_msg=$(cat "$reviewed_err")
  [ -n "$reviewed_msg" ] || reviewed_msg="cannot read the reviewed secrets list"
  stop "$reviewed_msg"
fi

log_range=""
commit_count=0
branch=""

case "$mode" in
  range)
    case "$range" in
      *..*) ;;
      *) stop "bad range: $range" ;;
    esac
    n=$(git -C "$repo" -c core.quotePath=false rev-list $GIT_DIFF_FLAGS --count "$range" 2>/dev/null) || stop "bad range: $range"
    [ -n "$n" ] || stop "bad range: $range"
    [ "$n" -gt 0 ] || stop "range holds no commit: $range"
    log_range=$range
    ;;
  all)
    rev=${all_rev:-HEAD}
    tag=$(git -C "$repo" $GIT_CFG_FLAGS describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' "$rev" 2>/dev/null) || stop "no release tag below $rev"
    [ -n "$tag" ] || stop "no release tag below $rev"
    n=$(git -C "$repo" -c core.quotePath=false rev-list $GIT_DIFF_FLAGS --count "$tag..$rev" 2>/dev/null) || stop "cannot read the history below $rev"
    [ -n "$n" ] || stop "cannot read the history below $rev"
    log_range="$tag..$rev"
    ;;
  staged)
    ;;
  text)
    [ -f "$text_file" ] || stop "no text file: $text_file"
    ;;
esac

# --- Machine names ---
#
# The values are read into the temp folder only. No output ever holds
# a value: a SKIPPED line names the kind and the reason, a stop names
# the kind, and the report replaces every value in a place. A source
# that does not exist or answers nothing is skipped. A source that
# fails stops the check, so a broken source never passes silently.

mn_file="$tmp_dir/machine-names"
: > "$mn_file"

# Common words and public hosts are fixed short lists here, not a list
# of names of this machine. A value that is only a common word causes
# no false alarm, and a public host in the ssh config is no name of
# this machine.
mn_common=" admin root user home wifi guest localhost macbook "
mn_dict=${CHECK_PRIVATE_DICT:-/usr/share/dict/words}
mn_public_hosts=" github.com gitlab.com bitbucket.org "

# mn_add <kind> <value>: keep one value when it can be a name. The
# value is stored lower case, because the match ignores letter case.
mn_add() {
  local kind=$1 value=$2 lower
  value=$(printf '%s' "$value" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  [ -n "$value" ] || return 0
  lower=$(printf '%s' "$value" | tr '[:upper:]' '[:lower:]')
  if [ "${#value}" -lt 5 ]; then
    printf 'SKIPPED machine-name %s too short\n' "$kind"
    return 0
  fi
  case "$mn_common" in
    *" $lower "*)
      printf 'SKIPPED machine-name %s common word\n' "$kind"
      return 0
      ;;
  esac
  # A wifi or a computer can be named after an everyday word. Such a name
  # tells nobody anything and would stop on ordinary text. The word list
  # of the system decides, so no name of this machine stands in this file.
  if [ -r "$mn_dict" ] && LC_ALL=C grep -qixF -- "$lower" "$mn_dict"; then
    printf 'SKIPPED machine-name %s dictionary word\n' "$kind"
    return 0
  fi
  printf '%s\n' "$lower" >> "$mn_file"
}

# mn_scutil <kind> <key>: one name from scutil on macOS.
mn_scutil() {
  local kind=$1 key=$2 out rc
  out=$(scutil --get "$key" 2>/dev/null)
  rc=$?
  [ "$rc" -eq 0 ] || stop "machine-name source failed: $kind"
  if [ -n "$out" ]; then
    mn_add "$kind" "$out"
  else
    printf 'SKIPPED machine-name %s not available\n' "$kind"
  fi
}

# mn_hostname <kind>: one name from hostname off macOS.
mn_hostname() {
  local kind=$1 out rc
  out=$(hostname 2>/dev/null)
  rc=$?
  [ "$rc" -eq 0 ] || stop "machine-name source failed: $kind"
  if [ -n "$out" ]; then
    mn_add "$kind" "$out"
  else
    printf 'SKIPPED machine-name %s not available\n' "$kind"
  fi
}

mn_os=$(uname -s 2>/dev/null) || stop "uname failed"

if [ "$mn_os" = "Darwin" ] && command -v scutil >/dev/null 2>&1; then
  mn_scutil computer-name ComputerName
  mn_scutil host-name LocalHostName
elif command -v hostname >/dev/null 2>&1; then
  mn_hostname computer-name
  mn_hostname host-name
else
  printf 'SKIPPED machine-name computer-name not available\n'
  printf 'SKIPPED machine-name host-name not available\n'
fi

# mn_origin_owner: the owner part of the address of origin, lower case.
# A local path and a missing origin have no owner part and print
# nothing. When the git call fails the login name is still scanned,
# which is the safe direction.
mn_origin_owner() {
  local url path owner
  url=$(git -C "$repo" remote get-url origin 2>/dev/null)
  [ -n "$url" ] || return 0
  case "$url" in
    *://*)
      path=$(printf '%s' "$url" | sed 's|^[a-zA-Z][a-zA-Z0-9+.-]*://[^/]*/||')
      ;;
    *:*)
      case "$url" in
        /*) return 0 ;;
      esac
      path=$(printf '%s' "$url" | sed 's|^[^:]*:||')
      ;;
    *)
      return 0
      ;;
  esac
  path=${path%.git}
  path=${path%/}
  case "$path" in
    */*) owner=${path%%/*} ;;
    *) return 0 ;;
  esac
  [ -n "$owner" ] || return 0
  printf '%s' "$owner" | tr '[:upper:]' '[:lower:]'
}

# The login name, unless it is already public as the owner part of the
# address of origin.
if command -v id >/dev/null 2>&1; then
  mn_login=$(id -un 2>/dev/null)
  mn_login_rc=$?
  [ "$mn_login_rc" -eq 0 ] || stop "machine-name source failed: login"
  if [ -n "$mn_login" ]; then
    mn_owner=$(mn_origin_owner)
    mn_login_lower=$(printf '%s' "$mn_login" | tr '[:upper:]' '[:lower:]')
    if [ -n "$mn_owner" ] && [ "$mn_login_lower" = "$mn_owner" ]; then
      printf 'SKIPPED machine-name login origin owner\n'
    else
      mn_add login "$mn_login"
    fi
  else
    printf 'SKIPPED machine-name login not available\n'
  fi
else
  printf 'SKIPPED machine-name login not available\n'
fi

# The known wifi names: every preferred network of every wifi device
# on macOS, the saved wifi connections with nmcli elsewhere.
mn_wifi_file="$tmp_dir/mn.wifi"
: > "$mn_wifi_file"

if [ "$mn_os" = "Darwin" ]; then
  if command -v networksetup >/dev/null 2>&1; then
    if networksetup -listallhardwareports > "$tmp_dir/mn.ports" 2>/dev/null; then
      mn_devices=$(awk '/^Hardware Port: (Wi-Fi|WiFi|AirPort)/ { getline; if ($1 == "Device:") print $2 }' \
        "$tmp_dir/mn.ports") || stop "awk failed while reading the wifi devices"
      for mn_dev in $mn_devices; do
        if networksetup -listpreferredwirelessnetworks "$mn_dev" > "$tmp_dir/mn.wifi.one" 2>/dev/null; then
          awk 'NR > 1 { sub(/^[ \t]+/, ""); sub(/[ \t]+$/, ""); if ($0 != "") print }' \
            "$tmp_dir/mn.wifi.one" >> "$mn_wifi_file" \
            || stop "awk failed while reading the wifi names"
        else
          stop "machine-name source failed: wifi"
        fi
      done
    else
      stop "machine-name source failed: wifi"
    fi
  fi
elif command -v nmcli >/dev/null 2>&1; then
  if nmcli -t -f NAME,TYPE connection show > "$tmp_dir/mn.nmcli" 2>/dev/null; then
    awk '{ line = $0
           if (line ~ /:802-11-wireless$/ || line ~ /:wifi$/) {
             sub(/:802-11-wireless$|:wifi$/, "", line)
             gsub(/\\:/, ":", line)
             if (line != "") print line
           } }' "$tmp_dir/mn.nmcli" > "$mn_wifi_file" \
      || stop "awk failed while reading the wifi names"
  else
    stop "machine-name source failed: wifi"
  fi
fi

if [ -s "$mn_wifi_file" ]; then
  while IFS= read -r mn_wifi; do
    mn_add wifi "$mn_wifi"
  done < "$mn_wifi_file"
else
  printf 'SKIPPED machine-name wifi not available\n'
fi

# The HostName and User values of the ssh config that are no public
# host. A value with a wildcard is a pattern, not a name.
mn_ssh_config="$HOME/.ssh/config"
if [ -f "$mn_ssh_config" ] && [ -r "$mn_ssh_config" ]; then
  if awk '{
      line = $0
      sub(/^[ \t]+/, "", line)
      if (line == "" || substr(line, 1, 1) == "#") next
      if (match(line, /^[^ \t=]+/)) {
        kw = tolower(substr(line, 1, RLENGTH))
        val = substr(line, RLENGTH + 1)
        sub(/^[ \t]*=[ \t]*/, "", val)
        sub(/^[ \t]+/, "", val)
        sub(/[ \t]+$/, "", val)
        if (val ~ /^".*"$/) val = substr(val, 2, length(val) - 2)
        if (kw == "hostname" || kw == "user") print val
      }
    }' "$mn_ssh_config" > "$tmp_dir/mn.ssh" 2>/dev/null; then
    if [ -s "$tmp_dir/mn.ssh" ]; then
      while IFS= read -r mn_ssh_value; do
        case "$mn_ssh_value" in
          *\**|*\?*)
            printf 'SKIPPED machine-name ssh pattern\n'
            continue
            ;;
        esac
        mn_ssh_lower=$(printf '%s' "$mn_ssh_value" | tr '[:upper:]' '[:lower:]')
        case "$mn_public_hosts" in
          *" $mn_ssh_lower "*)
            printf 'SKIPPED machine-name ssh public host\n'
            continue
            ;;
        esac
        mn_add ssh "$mn_ssh_value"
      done < "$tmp_dir/mn.ssh"
    else
      printf 'SKIPPED machine-name ssh not available\n'
    fi
  else
    stop "machine-name source failed: ssh"
  fi
else
  printf 'SKIPPED machine-name ssh not available\n'
fi

# One value counts once.
sort -u "$mn_file" > "$tmp_dir/mn.sorted" || stop "sort failed on the machine names"
mn_file="$tmp_dir/mn.sorted"

# The machine name helpers, shared by the awk programs that scan and
# print. The names load longest first, so a short name cannot hide
# inside a longer one. has_name matches a whole word without regard to
# case: a letter or digit directly around the match means the name
# stands inside another word and does not count. redact replaces every
# name in a text with a fixed marker, so no output holds a value.
cat > "$tmp_dir/mn.awk" <<'EOF'
function mn_load(file,   line, i, j, v) {
  mn_count = 0
  while ((getline line < file) > 0) {
    if (line == "") continue
    mn_count++
    mn[mn_count] = line
  }
  close(file)
  for (i = 2; i <= mn_count; i++) {
    v = mn[i]
    j = i - 1
    while (j >= 1 && length(mn[j]) < length(v)) {
      mn[j + 1] = mn[j]
      j--
    }
    mn[j + 1] = v
  }
}
function has_name(content,   low, i, n, start, pos, before, after) {
  low = tolower(content)
  for (i = 1; i <= mn_count; i++) {
    n = mn[i]
    start = 1
    while (1) {
      pos = index(substr(low, start), n)
      if (pos == 0) break
      pos += start - 1
      before = (pos > 1) ? substr(low, pos - 1, 1) : ""
      after = substr(low, pos + length(n), 1)
      if ((before == "" || before !~ /[0-9a-z]/) && (after == "" || after !~ /[0-9a-z]/)) {
        return 1
      }
      start = pos + 1
    }
  }
  return 0
}
function redact(text,   low, out, pos, i, n, before, after, matched) {
  low = tolower(text)
  out = ""
  pos = 1
  while (pos <= length(text)) {
    matched = 0
    for (i = 1; i <= mn_count; i++) {
      n = mn[i]
      if (substr(low, pos, length(n)) == n) {
        before = (pos > 1) ? substr(low, pos - 1, 1) : ""
        after = substr(low, pos + length(n), 1)
        if ((before == "" || before !~ /[0-9a-z]/) && (after == "" || after !~ /[0-9a-z]/)) {
          out = out "<name>"
          pos += length(n)
          matched = 1
          break
        }
      }
    }
    if (!matched) {
      out = out substr(text, pos, 1)
      pos++
    }
  }
  return out
}
EOF

# --- Helpers that collect records ---
#
# Record format: commit, SOH, place, SOH, line, SOH, text. SOH is byte
# 1, which cannot stand in a text, so tabs and pipes in the text stay
# whole. Only awk reads the records, and awk splits on byte 1 without
# trouble. bash read cannot split on byte 1, so no bash loop parses
# them. Place is @author, @committer, @message, @branch, @filename,
# @tag:name or a file path.

# parse_names <commit> <names-file> <order-file> <staged 0|1>
# Reads the NUL separated name status list of one diff. Writes a
# @filename record for every added and renamed name, and for modified
# names when the diff is staged. Writes one order line per patch block
# so the patch parser can name each block. A truncated list fails.
parse_names() {
  local commit=$1 names=$2 order=$3 staged=$4
  local status oldp newp p
  : > "$order"
  while IFS= read -r -d '' status; do
    case "$status" in
      R*|C*)
        IFS= read -r -d '' oldp || return 1
        IFS= read -r -d '' newp || return 1
        printf '%s\001%s\001%s\001%s\n' "$commit" "@filename" "0" "$oldp" >> "$records"
        printf '%s\001%s\001%s\001%s\n' "$commit" "@filename" "0" "$newp" >> "$records"
        printf '%s\n' "$newp" >> "$order"
        ;;
      A*)
        IFS= read -r -d '' p || return 1
        printf '%s\001%s\001%s\001%s\n' "$commit" "@filename" "0" "$p" >> "$records"
        printf '%s\n' "$p" >> "$order"
        ;;
      M*|T*)
        IFS= read -r -d '' p || return 1
        if [ "$staged" = "1" ]; then
          printf '%s\001%s\001%s\001%s\n' "$commit" "@filename" "0" "$p" >> "$records"
        fi
        printf '%s\n' "$p" >> "$order"
        # a type change shows as two patch blocks, out and in
        [ "${status#T}" = "$status" ] || printf '%s\n' "$p" >> "$order"
        ;;
      *)
        # deleted and any other status: no name record, but the patch
        # block still needs its path
        IFS= read -r -d '' p || return 1
        printf '%s\n' "$p" >> "$order"
        ;;
    esac
  done < "$names"
  return 0
}

# parse_patch <commit> <patch-file> <order-file>
# Reads one patch and writes a record per added line. The path of each
# diff block comes from the order file, never from the diff header, so
# names with spaces, quotes or non-ASCII letters stay exact. A block
# without a path, or a path without a block, fails.
parse_patch() {
  local commit=$1 patch=$2 order=$3
  awk -v records="$records" -v commit="$commit" -v order="$order" '
    BEGIN {
      SOH = sprintf("%c", 1); OFS = SOH
      path = ""; lineno = 0; inhunk = 0; bad = 0
    }
    function nextpath(   rc, line) {
      rc = (getline line < order)
      if (rc <= 0) { bad = 1; exit 1 }
      path = line
    }
    /^diff --git / { nextpath(); inhunk = 0; next }
    /^@@ / {
      line = $0
      sub(/^@@ -[0-9,]+ \+/, "", line)
      sub(/ @@.*$/, "", line)
      split(line, parts, ",")
      lineno = parts[1] + 0
      inhunk = 1
      next
    }
    inhunk == 1 && /^\+/ {
      print commit, path, lineno, substr($0, 2) >> records
      lineno++
      next
    }
    inhunk == 1 && /^-/ { next }
    inhunk == 1 && /^ / { lineno++; next }
    inhunk == 1 && /^\\/ { next }
    { next }
    END {
      if (bad) exit 1
      if ((getline line < order) > 0) exit 1
    }
  ' "$patch"
}

# --- Collect records ---

case "$mode" in
  range|all)
    # the commit list goes to a file first, so a failing git stops
    git -C "$repo" -c core.quotePath=false rev-list $GIT_DIFF_FLAGS "$log_range" > "$tmp_dir/commits" \
      || stop "git rev-list failed for $log_range"
    commit_count=$(wc -l < "$tmp_dir/commits") || stop "wc failed on the commit list"
    commit_count=${commit_count//[[:space:]]/}

    branch=$(git -C "$repo" $GIT_CFG_FLAGS symbolic-ref -q --short HEAD 2>/dev/null)
    brc=$?
    [ "$brc" -le 1 ] || stop "cannot read the branch name"
    [ "$brc" -eq 0 ] || branch=""

    # Messages, authors and committers. The header line starts with
    # SOH and holds SOH separated fields, so a name with a pipe is
    # safe and a message line that starts with COMMIT| or diff --git
    # is only text. Every other line in this stream is a message line.
    git -C "$repo" -c core.quotePath=false log $GIT_DIFF_FLAGS --format='%x01%H%x01%an%x01%ae%x01%cn%x01%ce%n%B' "$log_range" \
      > "$tmp_dir/messages" || stop "git log failed for $log_range"
    BRANCH="$branch" awk -v records="$records" '
      BEGIN {
        SOH = sprintf("%c", 1); OFS = SOH
        commit = ""; branch = ENVIRON["BRANCH"]
      }
      substr($0, 1, 1) == SOH {
        line = substr($0, 2)
        split(line, f, SOH)
        commit = f[1]
        print commit, "@author", 0, f[2] " <" f[3] ">" >> records
        print commit, "@committer", 0, f[4] " <" f[5] ">" >> records
        if (branch != "") print commit, "@branch", 0, branch >> records
        next
      }
      { if (commit != "") print commit, "@message", 0, $0 >> records }
    ' "$tmp_dir/messages" || stop "awk failed while reading the commit messages"

    # Each commit gives its names as a NUL separated list and its
    # patch as text. Both come from the same flags, so the names and
    # the patch blocks stand in the same order. Every commit of the
    # range is read, and a merge against every parent.
    idx=0
    while IFS= read -r sha; do
      idx=$((idx + 1))
      names="$tmp_dir/names.$idx"
      patch="$tmp_dir/patch.$idx"
      order="$tmp_dir/order.$idx"
      git -C "$repo" -c core.quotePath=false diff-tree $GIT_DIFF_FLAGS -r -M -m --root --no-commit-id --name-status -z "$sha" \
        > "$names" || stop "git diff-tree failed for $sha"
      git -C "$repo" -c core.quotePath=false diff-tree $GIT_DIFF_FLAGS -r -M -m --root --no-commit-id -p "$sha" \
        > "$patch" || stop "git diff-tree failed for $sha"
      parse_names "$sha" "$names" "$order" 0 || stop "cannot read the file names of $sha"
      parse_patch "$sha" "$patch" "$order" || stop "awk failed while reading the patch of $sha"
    done < "$tmp_dir/commits"

    # a range with commits must give records, or something was lost
    if [ "$commit_count" -gt 0 ] && [ ! -s "$records" ]; then
      stop "no records read for $log_range"
    fi
    ;;
  staged)
    branch=$(git -C "$repo" $GIT_CFG_FLAGS symbolic-ref -q --short HEAD 2>/dev/null)
    brc=$?
    [ "$brc" -le 1 ] || stop "cannot read the branch name"
    [ "$brc" -eq 0 ] || branch=""
    if [ -n "$branch" ]; then
      printf '%s\001%s\001%s\001%s\n' "-" "@branch" "0" "$branch" >> "$records"
    fi
    git -C "$repo" -c core.quotePath=false diff $GIT_DIFF_FLAGS --cached -M --name-status -z > "$tmp_dir/names" \
      || stop "git diff failed for the staged changes"
    git -C "$repo" -c core.quotePath=false diff $GIT_DIFF_FLAGS --cached -M -p > "$tmp_dir/patch" \
      || stop "git diff failed for the staged changes"
    parse_names "-" "$tmp_dir/names" "$tmp_dir/order" 1 || stop "cannot read the staged file names"
    parse_patch "-" "$tmp_dir/patch" "$tmp_dir/order" || stop "awk failed while reading the staged patch"
    commit_count=0
    ;;
  text)
    TEXT_FILE="$text_file" awk -v records="$records" '
      BEGIN { SOH = sprintf("%c", 1); OFS = SOH; file = ENVIRON["TEXT_FILE"] }
      { print "-", file, NR, $0 >> records }
    ' "$text_file" || stop "awk failed while reading the text file"
    commit_count=0
    ;;
esac

# --- Tag message ---

if [ -n "$tag_name" ]; then
  git -C "$repo" $GIT_CFG_FLAGS for-each-ref --format='%(objecttype)%09%(contents)' "refs/tags/$tag_name" \
    > "$tmp_dir/tag" || stop "git for-each-ref failed for $tag_name"
  [ -s "$tmp_dir/tag" ] || stop "no tag named $tag_name"
  TAG_NAME="$tag_name" awk -v records="$records" '
    BEGIN { SOH = sprintf("%c", 1); OFS = SOH; tag = ENVIRON["TAG_NAME"] }
    NR == 1 {
      pos = index($0, "\t")
      if (pos == 0) exit 0
      # only an annotated tag holds a message of its own
      if (substr($0, 1, pos - 1) != "tag") exit 0
      print "-", "@tag:" tag, 1, substr($0, pos + 1) >> records
      next
    }
    { print "-", "@tag:" tag, NR, $0 >> records }
  ' "$tmp_dir/tag" || stop "awk failed while reading the tag message"
fi

# --- Load the word list ---

words_load="$tmp_dir/words"
grep -v '^[[:space:]]*#' "$words_file" > "$tmp_dir/words.raw"
rc=$?
[ "$rc" -le 1 ] || stop "cannot read the word list: $words_file"
grep -v '^[[:space:]]*$' "$tmp_dir/words.raw" > "$words_load"
rc=$?
[ "$rc" -le 1 ] || stop "cannot read the word list: $words_file"
[ -s "$words_load" ] || stop "word list holds no word: $words_file"

# --- gitleaks ---
#
# gitleaks exits with its own code for leaks, so a crash never looks
# like a leak and a leak never looks like a crash. Every other non-zero
# code stops the check, and so does a missing or empty report when
# leaks were announced. Allow comments in a file are ignored, so a
# comment cannot free a secret. The ignore file discovery points at an
# empty folder, and the git modes scan a mirror clone without a working
# tree, so no .gitleaksignore and no .gitleaks.toml of the scanned
# repository can reach gitleaks.

run_gitleaks() {
  rm -f "$gitleaks_report" || stop "cannot clear the gitleaks report"
  gitleaks -i "$tmp_dir/no-ignore" --redact --no-banner --ignore-gitleaks-allow \
    --exit-code 10 --report-format json --report-path "$gitleaks_report" "$@" > /dev/null 2>&1
  gl_exit=$?
  case "$gl_exit" in
    0) return 0 ;;
    10) ;;
    *) stop "gitleaks failed with exit $gl_exit" ;;
  esac
  [ -s "$gitleaks_report" ] || stop "gitleaks found leaks but wrote no report"
  awk -v dir="$gf_dir" '
    BEGIN {
      SOH = sprintf("%c", 1)
      rule = ""; file = ""; sline = ""; eline = ""; commit = ""; nfind = 0
    }
    function unescape(s,   out, i, n, c) {
      out = ""; n = length(s); i = 1
      while (i <= n) {
        c = substr(s, i, 1)
        if (c == "\\" && i < n) {
          c = substr(s, i + 1, 1)
          if (c == "n") c = "\n"
          else if (c == "t") c = "\t"
          else if (c == "r") c = "\r"
          i += 2
        } else {
          i += 1
        }
        out = out c
      }
      return out
    }
    /^ \},?$/ {
      if (rule != "") {
        if (file == "") file = "-"
        if (commit == "") commit = "-"
        if (sline == "") sline = 0
        if (eline == "") eline = sline
        nfind++
        base = dir "/" nfind
        printf "%s", commit > (base ".commit")
        printf "%s", file > (base ".file")
        printf "%s", sline > (base ".sline")
        printf "%s", eline > (base ".eline")
        printf "%s", rule > (base ".rule")
      }
      rule = ""; file = ""; sline = ""; eline = ""; commit = ""
      next
    }
    {
      line = $0
      if (line ~ /^[ \t]*"RuleID": "/) {
        sub(/^[ \t]*"RuleID": "/, "", line); sub(/",?$/, "", line); rule = unescape(line)
      } else if (line ~ /^[ \t]*"File": "/) {
        sub(/^[ \t]*"File": "/, "", line); sub(/",?$/, "", line); file = unescape(line)
      } else if (line ~ /^[ \t]*"StartLine": /) {
        sub(/^[ \t]*"StartLine": /, "", line); sub(/,.*$/, "", line); sline = line + 0
      } else if (line ~ /^[ \t]*"EndLine": /) {
        sub(/^[ \t]*"EndLine": /, "", line); sub(/,.*$/, "", line); eline = line + 0
      } else if (line ~ /^[ \t]*"Commit": "/) {
        sub(/^[ \t]*"Commit": "/, "", line); sub(/",?$/, "", line); commit = unescape(line)
      }
    }
    END {
      cntfile = dir "/count"
      printf "%d", nfind > cntfile
    }
  ' "$gitleaks_report" || stop "awk failed while reading the gitleaks report"
  [ -f "$gf_dir/count" ] || stop "gitleaks reported leaks but the report holds no finding"
  gf_count=$(cat "$gf_dir/count") || stop "cannot read the gitleaks findings"
  case "$gf_count" in
    ''|*[!0-9]*) stop "cannot read the gitleaks findings" ;;
  esac
  [ "$gf_count" -gt 0 ] || stop "gitleaks reported leaks but the report holds no finding"
  return 0
}

# --- The gitleaks target ---
#
# gitleaks reads a .gitleaksignore and a .gitleaks.toml at the root of
# the scanned repository, even when -i points at an empty folder. Such
# a file can hide a secret. The git modes therefore scan a mirror clone
# in the temp folder. A mirror clone holds every ref under the same
# name and has no working tree, so no such file can reach gitleaks.
# The clone is local, so git hardlinks the objects, the copy stays fast
# and it carries every object, including the blobs of staged changes.
# The scanned repository is never written to.

gl_target="$repo"
gl_range="$log_range"

case "$mode" in
  range|all)
    # Resolve the ends of the range to commit ids in the scanned
    # repository, so the scan reads the same commits even when the
    # clone names its refs differently.
    case "$log_range" in
      *...*)
        gl_left=${log_range%%...*}
        gl_right=${log_range#*...}
        gl_sep="..."
        ;;
      *..*)
        gl_left=${log_range%%..*}
        gl_right=${log_range#*..}
        gl_sep=".."
        ;;
      *)
        stop "bad range: $log_range"
        ;;
    esac
    gl_left_sha=$(git -C "$repo" rev-parse --verify "$gl_left^{commit}" 2>/dev/null) \
      || stop "bad range: $log_range"
    gl_right_sha=$(git -C "$repo" rev-parse --verify "$gl_right^{commit}" 2>/dev/null) \
      || stop "bad range: $log_range"
    gl_range="$gl_left_sha$gl_sep$gl_right_sha"
    ;;
esac

case "$mode" in
  range|all|staged)
    gl_target="$tmp_dir/glscan.git"
    git clone -q --mirror "$repo" "$gl_target" > /dev/null 2>&1 \
      || stop "cannot clone the repository for the gitleaks scan"
    if [ "$mode" = "staged" ]; then
      # staged reads the index. The clone gets a copy of it, so its
      # staged diff is the same as the one of the scanned repository.
      gl_gitdir=$(git -C "$repo" rev-parse --absolute-git-dir 2>/dev/null) \
        || stop "cannot read the git folder of the scanned repository"
      [ -f "$gl_gitdir/index" ] || stop "no index in the scanned repository"
      cp "$gl_gitdir/index" "$gl_target/index" \
        || stop "cannot copy the index for the gitleaks scan"
    fi
    ;;
esac

case "$mode" in
  range|all) run_gitleaks git --log-opts="$gl_range" "$gl_target" ;;
  staged)    run_gitleaks git --staged "$gl_target" ;;
  text)      run_gitleaks dir "$text_file" ;;
esac

# --- Review the secret findings ---
#
# A secret finding is freed only when its own fingerprint, rule and
# path all equal one entry of the reviewed list. The fingerprint is
# the SHA-256 over the rule, a newline, the path, a newline and the
# full text of the lines from StartLine to EndLine, joined by
# newlines. The text comes from the commit for the git modes, from
# the index for staged and from the file for text. When the text
# cannot be read the finding stays, because no fingerprint can be
# computed for it. An entry never frees a finding of another rule,
# path or text.

reviewed_count=0
fps_file="$tmp_dir/fingerprints"
: > "$fps_file"

i=1
while [ "$i" -le "$gf_count" ]; do
  gcommit=$(cat "$gf_dir/$i.commit")
  gfile=$(cat "$gf_dir/$i.file")
  gsline=$(cat "$gf_dir/$i.sline")
  geline=$(cat "$gf_dir/$i.eline")
  grule=$(cat "$gf_dir/$i.rule")
  case "$gsline" in ''|*[!0-9]*) gsline=0 ;; esac
  case "$geline" in ''|*[!0-9]*) geline=0 ;; esac

  # The text of the finding. When it cannot be read the finding
  # stays, because no fingerprint can be computed for it.
  gtext_rc=0
  case "$mode" in
    range|all) git -C "$repo" show "$gcommit:$gfile" > "$tmp_dir/gf.text" 2>/dev/null || gtext_rc=$? ;;
    staged)    git -C "$repo" show ":$gfile" > "$tmp_dir/gf.text" 2>/dev/null || gtext_rc=$? ;;
    text)      cat "$text_file" > "$tmp_dir/gf.text" 2>/dev/null || gtext_rc=$? ;;
    *)         gtext_rc=1 ;;
  esac

  gfp=""
  if [ "$gtext_rc" -eq 0 ]; then
    # The hash input is the rule, a newline, the path, a newline and
    # the lines of the finding joined by newlines, with no line end
    # after the last one.
    printf '%s\n%s\n' "$grule" "$gfile" > "$tmp_dir/gf.hash" || gtext_rc=$?
  fi
  if [ "$gtext_rc" -eq 0 ]; then
    rm -f "$tmp_dir/gf.hash.count"
    GS="$gsline" GE="$geline" GCOUNT="$tmp_dir/gf.hash.count" \
      awk '
      BEGIN { s = ENVIRON["GS"] + 0; e = ENVIRON["GE"] + 0 }
      NR >= s && NR <= e {
        if (NR > s) { printf "\n" }
        printf "%s", $0
        got++
      }
      END { cf = ENVIRON["GCOUNT"]; printf "%d", got + 0 > cf }
    ' "$tmp_dir/gf.text" >> "$tmp_dir/gf.hash" 2>/dev/null || gtext_rc=$?
  fi
  if [ "$gtext_rc" -eq 0 ]; then
    ggot=$(cat "$tmp_dir/gf.hash.count" 2>/dev/null)
    case "$ggot" in ''|*[!0-9]*) ggot=0 ;; esac
    gwant=$((geline - gsline + 1))
    if [ "$ggot" -eq "$gwant" ] && [ "$gwant" -gt 0 ]; then
      ghash_out=""
      ghash_rc=0
      case "$hash_tool" in
        shasum)    ghash_out=$(shasum -a 256 "$tmp_dir/gf.hash" 2>/dev/null); ghash_rc=$? ;;
        sha256sum) ghash_out=$(sha256sum "$tmp_dir/gf.hash" 2>/dev/null); ghash_rc=$? ;;
      esac
      if [ "$ghash_rc" -ne 0 ]; then
        stop "the sha256 tool failed on a finding"
      fi
      gfp=$(printf '%s\n' "$ghash_out" | awk '{print $1}')
      case "$gfp" in
        ''|*[!0-9a-f]*) gfp="" ;;
        *) [ ${#gfp} -eq 64 ] || gfp="" ;;
      esac
    fi
  fi

  freed=0
  if [ -n "$gfp" ]; then
    # The whole key must equal one entry: fingerprint, rule and path.
    printf '%s\001%s\001%s\n' "$gfp" "$grule" "$gfile" > "$tmp_dir/gf.key"
    grep -qF -x -f "$tmp_dir/gf.key" "$reviewed_entries"
    case "$?" in
      0) freed=1 ;;
      1) ;;
      *) stop "grep failed on the reviewed entries" ;;
    esac
  fi

  if [ "$freed" -eq 1 ]; then
    reviewed_count=$((reviewed_count + 1))
  else
    printf 'secret\001%s\001%s\001%s\n' "$gcommit" "$gfile" "$gsline" >> "$findings"
    if [ -n "$gfp" ]; then
      # The record holds the same first fields as the findings line,
      # then the fingerprint and the gitleaks rule, so the report can
      # attach them to the right PRIVATE line.
      printf 'secret\001%s\001%s\001%s\001%s\001%s\n' "$gcommit" "$gfile" "$gsline" "$gfp" "$grule" >> "$fps_file"
    fi
  fi
  i=$((i + 1))
done

# --- Run own rules ---
#
# One awk program scans every record. It reads the patterns, the word
# list, the allow list, the forbidden paths and the allowed picture
# paths. Each finding carries the rule and the place only. The allow
# list never frees secret or private-word. The path rules ignore
# letter case. File names go through the content rules and the word
# list as well, so a private word in a name is found.
# The findings are appended, not truncated, because the gitleaks
# findings already stand in the same file.

# macOS awk ignores a program text next to -f, so each program that
# needs the machine name helpers is written to a file first, with the
# helpers in front of it.
waiting="$tmp_dir/waiting"
: > "$waiting" || stop "cannot write the waiting lines"
mn_scan_prog="$tmp_dir/scan.awk"
cat "$tmp_dir/mn.awk" > "$mn_scan_prog" || stop "cannot write the scan program"
cat >> "$mn_scan_prog" <<'AWKEOF'
  # An entry with the plain text would be a finding in the list itself,
  # so the list writes a character as \xNN. decode gives the text back.
  function decode(s,   out, p, hi, lo) {
    out = ""
    while (match(s, /\\x[0-9a-fA-F][0-9a-fA-F]/)) {
      p = tolower(substr(s, RSTART + 2, 2))
      hi = index("0123456789abcdef", substr(p, 1, 1)) - 1
      lo = index("0123456789abcdef", substr(p, 2, 1)) - 1
      out = out substr(s, 1, RSTART - 1) sprintf("%c", hi * 16 + lo)
      s = substr(s, RSTART + RLENGTH)
    }
    return out s
  }
  BEGIN {
    SOH = sprintf("%c", 1); FS = SOH; OFS = SOH
    mn_load(machinenames)
    while ((getline line < patterns) > 0) {
      if (line ~ /^[ \t]*#/) continue
      if (line ~ /^[ \t]*$/) continue
      split(line, parts, "\t")
      rule = parts[1]; pattern = parts[2]
      if (rule != "" && pattern != "") {
        pat_count[rule]++
        pat[rule, pat_count[rule]] = pattern
      }
    }
    close(patterns)
    word_count = 0
    while ((getline line < words) > 0) {
      word_count++
      word[word_count] = tolower(line)
    }
    close(words)
    while ((getline line < allow) > 0) {
      if (line ~ /^[ \t]*#/) continue
      if (line ~ /^[ \t]*$/) continue
      split(line, parts, "\t")
      if (parts[1] != "" && parts[2] != "" && parts[3] != "") {
        if (parts[3] ~ /^sha256:[0-9a-f:]+$/ && length(parts[3]) == 78) {
          hash_place[parts[1] SUBSEP parts[2]] = 1
        } else {
          allow_key[parts[1] SUBSEP parts[2] SUBSEP decode(parts[3])] = 1
        }
      }
    }
    close(allow)
    fbp_count = 0
    while ((getline line < forbidden) > 0) {
      if (line ~ /^[ \t]*#/) continue
      if (line ~ /^[ \t]*$/) continue
      fbp_count++
      fbp[fbp_count] = tolower(line)
    }
    close(forbidden)
    ap_count = 0
    while ((getline line < allowedpics) > 0) {
      if (line ~ /^[ \t]*#/) continue
      if (line ~ /^[ \t]*$/) continue
      ap_count++
      ap[ap_count] = tolower(line)
    }
    close(allowedpics)
  }
  function scan_content(commit, place, lineno, content,   rule, i, lower_content, key, rest, email) {
    for (rule in pat_count) {
      for (i = 1; i <= pat_count[rule]; i++) {
        if (content ~ pat[rule, i]) {
          if (rule == "email") {
            rest = content
            while (match(rest, pat[rule, i])) {
              email = substr(rest, RSTART, RLENGTH)
              if (email !~ /@users\.noreply\.github\.com$/ && \
                  email != "noreply@github.com" && \
                  email !~ /@example\.(com|org|net)$/ && \
                  email !~ /@holyarrs\.com$/) {
                key = rule SUBSEP place SUBSEP email
                if (!(key in allow_key)) {
                  print rule, commit, place, lineno >> findings
                }
              }
              rest = substr(rest, RSTART + RLENGTH)
            }
          } else {
            key = rule SUBSEP place SUBSEP content
            if (!(key in allow_key)) {
              # awk has no SHA-256, so a line that may be freed by its
              # fingerprint waits for the shell step behind the scan
              if ((rule SUBSEP place) in hash_place) {
                print rule, commit, place, lineno, content >> waiting
              } else {
                print rule, commit, place, lineno >> findings
              }
            }
          }
          break
        }
      }
    }
    lower_content = tolower(content)
    for (i = 1; i <= word_count; i++) {
      if (index(lower_content, word[i]) > 0) {
        print "private-word", commit, place, lineno >> findings
        break
      }
    }
  }
  {
    # the text is the whole rest of the record, tabs included
    c1 = index($0, SOH)
    rest = substr($0, c1 + 1)
    c2 = index(rest, SOH)
    rest2 = substr(rest, c2 + 1)
    c3 = index(rest2, SOH)
    if (c1 == 0 || c2 == 0 || c3 == 0) { bad = 1; exit 1 }
    commit = substr($0, 1, c1 - 1)
    place = substr(rest, 1, c2 - 1)
    lineno = substr(rest2, 1, c3 - 1)
    content = substr(rest2, c3 + 1)

    if (place == "@filename") {
      name = content
      # a machine name in a file name finds, with the name as the place
      if (mn_count > 0 && has_name(name)) {
        print "machine-name", commit, name, 0 >> findings
      }
      lower = tolower(name)
      is_pic = (lower ~ /\.(png|jpe?g|gif|webp|bmp|tiff?)$/)
      allowed_pic = 0
      if (is_pic) {
        for (i = 1; i <= ap_count; i++) {
          if (lower ~ ap[i]) { allowed_pic = 1; break }
        }
      }
      if (!allowed_pic) {
        for (i = 1; i <= fbp_count; i++) {
          if (lower ~ fbp[i]) {
            key = "forbidden-path" SUBSEP name SUBSEP name
            if (!(key in allow_key)) {
              print "forbidden-path", commit, name, 0 >> findings
            }
            break
          }
        }
        if (is_pic) {
          if (lower !~ /^(design-system|app|docs|\.github)\//) {
            key = "picture" SUBSEP name SUBSEP name
            if (!(key in allow_key)) {
              print "picture", commit, name, 0 >> findings
            }
          }
        }
      }
      # names go through the content rules and the word list too
      scan_content(commit, name, 0, name)
      next
    }

    if (place == "@author" || place == "@committer") {
      if (match(content, /<[^>]+>$/)) {
        email = substr(content, RSTART + 1, RLENGTH - 2)
        if (email !~ /@users\.noreply\.github\.com$/ && email != "noreply@github.com") {
          key = "identity" SUBSEP place SUBSEP email
          if (!(key in allow_key)) {
            print "identity", commit, place, 0 >> findings
          }
        }
      }
      next
    }

    # machine-name reads added lines, messages and the branch name.
    # Author, committer and tag records are not scanned. The allow
    # list never frees this rule.
    if (mn_count > 0 && place !~ /^@tag/ && has_name(content)) {
      print "machine-name", commit, place, lineno >> findings
    }

    scan_content(commit, place, lineno, content)
  }
  END { if (bad) exit 1 }
AWKEOF
awk -v machinenames="$mn_file" \
    -v patterns="$patterns_file" \
    -v words="$words_load" \
    -v allow="$allow_file" \
    -v forbidden="$forbidden_file" \
    -v allowedpics="$allowed_pics_file" \
    -v findings="$findings" \
    -v waiting="$waiting" \
    -f "$mn_scan_prog" "$records" || stop "awk failed while scanning the records"

# --- Fingerprint entries of the allow list ---
#
# An entry may hold the SHA-256 of the exact line, in groups of eight
# digits, instead of the line, so the list does not repeat a private fact that stands in an
# old commit. A line whose fingerprint is not listed stays a finding.

while IFS= read -r wrow; do
  wtext=${wrow#*$'\001'}; wtext=${wtext#*$'\001'}; wtext=${wtext#*$'\001'}; wtext=${wtext#*$'\001'}
  whead=${wrow%"$wtext"}; whead=${whead%$'\001'}
  wrule=${whead%%$'\001'*}
  wplace=${whead#*$'\001'}; wplace=${wplace#*$'\001'}; wplace=${wplace%$'\001'*}
  case "$hash_tool" in
    shasum) whash=$(printf '%s' "$wtext" | shasum -a 256) ;;
    *)      whash=$(printf '%s' "$wtext" | sha256sum) ;;
  esac
  whash=${whash%% *}
  [ "${#whash}" -eq 64 ] || stop "the sha256 tool failed on a line"
  # one unbroken run of 64 digits looks like a key to gitleaks
  whash="${whash:0:8}:${whash:8:8}:${whash:16:8}:${whash:24:8}:${whash:32:8}:${whash:40:8}:${whash:48:8}:${whash:56:8}"
  if ! grep -F "$wrule"$'\t'"$wplace"$'\t'"sha256:$whash"$'\t' "$allow_file" >/dev/null; then
    printf '%s\n' "$whead" >> "$findings"
  fi
done < "$waiting"

# --- Report ---
#
# The findings file holds rule, commit, place and line, separated by
# SOH. Only the rule and the place are printed. Freed secrets add a
# REVIEWED line with their count and nothing about their content.
# With --fingerprints each open secret whose fingerprint could be
# computed adds a FINGERPRINT line, so the owner can review it and
# say yes to it in the list.

finding_count=$(wc -l < "$findings") || stop "wc failed on the findings"
finding_count=${finding_count//[[:space:]]/}

awk 'BEGIN { SOH = sprintf("%c", 1); FS = SOH } $2 !~ /^@/ { print $2 }' "$records" \
  > "$tmp_dir/places" || stop "awk failed while counting the files"
sort -u "$tmp_dir/places" > "$tmp_dir/places.sorted" || stop "sort failed while counting the files"
file_count=$(wc -l < "$tmp_dir/places.sorted") || stop "wc failed while counting the files"
file_count=${file_count//[[:space:]]/}

if [ "$reviewed_count" -gt 0 ]; then
  printf 'REVIEWED %s secret findings\n' "$reviewed_count"
fi

if [ "$finding_count" -gt 0 ]; then
  sort -u "$findings" > "$tmp_dir/sorted" || stop "sort failed on the findings"
  mn_report_prog="$tmp_dir/report.awk"
  cat "$tmp_dir/mn.awk" > "$mn_report_prog" || stop "cannot write the report program"
  cat >> "$mn_report_prog" <<'AWKEOF'
    BEGIN {
      SOH = sprintf("%c", 1); FS = SOH
      mn_load(machinenames)
      while ((getline line < fps) > 0) {
        split(line, f, SOH)
        key = f[1] SUBSEP f[2] SUBSEP f[3] SUBSEP f[4]
        fpsha[key] = f[5]
        fpsrule[key] = f[6]
      }
      close(fps)
    }
    {
      # the place prints with every machine name replaced
      printf "PRIVATE %s %s:%s:%s\n", $1, substr($2, 1, 12), redact($3), $4
      if (show == 1 && $1 == "secret") {
        key = $1 SUBSEP $2 SUBSEP $3 SUBSEP $4
        if (key in fpsha) {
          printf "FINGERPRINT %s %s %s:%s:%s\n", fpsha[key], fpsrule[key], substr($2, 1, 12), redact($3), $4
        }
      }
    }
AWKEOF
  awk -v machinenames="$mn_file" \
    -v fps="$fps_file" -v show="$fingerprints" \
    -f "$mn_report_prog" "$tmp_dir/sorted" || stop "awk failed while printing the findings"
  mn_look_prog="$tmp_dir/look.awk"
  cat "$tmp_dir/mn.awk" > "$mn_look_prog" || stop "cannot write the look program"
  cat >> "$mn_look_prog" <<'AWKEOF'
    BEGIN { SOH = sprintf("%c", 1); FS = SOH; mn_load(machinenames) }
    $1 == "picture" { printf "LOOK: %s\n", redact($3) }
AWKEOF
  awk -v machinenames="$mn_file" \
    -f "$mn_look_prog" "$tmp_dir/sorted" || stop "awk failed while printing the picture notes"
  exit 1
fi

printf 'OK: check-private %s commits, %s files\n' "$commit_count" "$file_count"
exit 0

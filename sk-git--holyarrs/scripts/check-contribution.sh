#!/bin/bash
# check-contribution.sh <work-dir> <issue> [--text <file>]
# Checks a contribution branch against the rules of contribute mode.
# Prints FORK <rule> <place> for each finding and exits 1. A clean
# branch prints OK: check-contribution and exits 0. A condition that
# prevents the check prints STOP: <reason> and exits 2. It changes
# nothing. Our commits and added paths are read from sofa-time in the
# repository that holds this script.
#
# The paths of the branch are read from every commit, with the old and
# the new name of a rename and with removed files, so a path of ours
# cannot hide behind a later commit that removes or renames it. File
# names come from -z lists, never from patch text, so spaces, quotes,
# tabs and non-ASCII letters are read as they are. Added lines are
# counted from the hunk headers of each file patch, so a line that
# looks like a diff header or a commit header is still read as a line.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
. "$SCRIPT_DIR/lib.sh"

ASSETS="$SCRIPT_DIR/../assets"
MARKERS="$ASSETS/fork-markers.txt"
FORKPATHS="$ASSETS/fork-paths.txt"
TRAILERS="$ASSETS/trailers.txt"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 2
}

if [ $# -lt 2 ] || [ $# -gt 4 ]; then
  stop "usage: check-contribution.sh <work-dir> <issue> [--text <file>]"
fi
work=$1
issue=$2
text=""
if [ $# -ge 3 ]; then
  if [ $# -ne 4 ] || [ "$3" != "--text" ]; then
    stop "usage: check-contribution.sh <work-dir> <issue> [--text <file>]"
  fi
  text=$4
fi

work=$(work_root "$work")
[ -n "$work" ] || stop "not a work tree: $1"

# the repository that holds this script gives our commits and paths
MAIN=$(git -C "$SCRIPT_DIR/../.." rev-parse --show-toplevel 2>/dev/null)
[ -n "$MAIN" ] || stop "the script does not stand in a repository"

for f in "$MARKERS" "$FORKPATHS" "$TRAILERS"; do
  [ -f "$f" ] || stop "missing asset file: $f"
done

branch=$(current_branch "$work")
[ -n "$branch" ] || stop "the work folder is not on a branch"
case "$branch" in
  contrib/"$issue"-*) ;;
  *) stop "the branch $branch does not match contrib/$issue-<slug>" ;;
esac

# the base ref is upstream/main, or origin/main in a clone of theirs
base=""
for ref in upstream/main origin/main; do
  if git -C "$work" rev-parse --verify -q "$ref" >/dev/null 2>&1; then
    base=$ref
    break
  fi
done
[ -n "$base" ] || stop "no upstream/main ref in the work folder"

basetag=$(git -C "$MAIN" describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' sofa-time 2>/dev/null)
[ -n "$basetag" ] || stop "no release tag below sofa-time"
git -C "$MAIN" rev-parse --verify -q sofa-time >/dev/null 2>&1 \
  || stop "no sofa-time branch in the main repository"

findings=0
finding() {
  printf 'FORK %s %s\n' "$1" "$2"
  findings=1
}

tmp=$(mktemp -d "${TMPDIR:-/tmp}/check-contribution.XXXXXX") || stop "cannot make a temp folder"
trap 'rm -rf "$tmp"' EXIT

if ! commits=$(git -C "$work" rev-list --reverse "$base"..HEAD 2>/dev/null); then
  stop "cannot read the branch commits"
fi

# base: the branch starts at upstream/main and holds no merge
if ! git -C "$work" merge-base --is-ancestor "$base" HEAD 2>/dev/null; then
  finding base "$branch"
fi
if ! git -C "$work" rev-list --merges "$base"..HEAD > "$tmp/merges" 2>/dev/null; then
  stop "cannot list the merges of the branch"
fi
while IFS= read -r m || [ -n "$m" ]; do
  [ -n "$m" ] && finding base "$m"
done < "$tmp/merges"

# shared-commit: no commit of the branch is reachable from sofa-time
if ! git -C "$MAIN" rev-list "$basetag"..sofa-time > "$tmp/ours" 2>/dev/null; then
  stop "cannot list our commits"
fi
for sha in $commits; do
  if grep -q -F -x -e "$sha" "$tmp/ours" 2>/dev/null; then
    finding shared-commit "$sha"
  fi
done

# the paths our fork added, read from every commit of sofa-time and
# from the end result, so a path added in one commit and removed in a
# later one is still known as ours
: > "$tmp/added-z"
if ! git -C "$MAIN" -c core.quotePath=false log --format= --name-only -z --no-renames --diff-filter=A --no-ext-diff --no-textconv "$basetag"..sofa-time >> "$tmp/added-z" 2>/dev/null; then
  stop "cannot read the paths our fork added"
fi
if ! git -C "$MAIN" -c core.quotePath=false diff --name-only -z --no-renames --diff-filter=A --no-ext-diff --no-textconv "$basetag"..sofa-time >> "$tmp/added-z" 2>/dev/null; then
  stop "cannot read the paths our fork added"
fi

# the marker words, plus the table names of migrations/fork/
if ! cat "$MARKERS" > "$tmp/markers" 2>/dev/null; then
  stop "cannot read the marker words"
fi
forkmig="$MAIN/app/backend/internal/core/database/migrations/fork"
if [ -d "$forkmig" ]; then
  for f in "$forkmig"/*.sql; do
    [ -f "$f" ] || continue
    if ! sed -n -E 's/.*CREATE TABLE (IF NOT EXISTS )?([A-Za-z0-9_]+).*/\2/p' "$f" >> "$tmp/markers" 2>/dev/null; then
      stop "cannot read the table names in $f"
    fi
  done
fi

# every commit gives its paths, all of them, with the old and the new
# name of a rename and with removed files, and its added lines. The
# added lines are counted from the hunk headers of the patch of each
# file, so a line whose text starts with ++ or @@@ is still read as a
# line and not as a header. The file name comes from the -z list and
# stands in the environment, never in the patch text.
: > "$tmp/branchpaths-z"
: > "$tmp/mhits"
for sha in $commits; do
  if ! git -C "$work" -c core.quotePath=false diff-tree --root --no-commit-id -r -z --no-renames --name-only "$sha" > "$tmp/names" 2>/dev/null; then
    stop "cannot read the paths of commit $sha"
  fi
  if ! cat "$tmp/names" >> "$tmp/branchpaths-z" 2>/dev/null; then
    stop "cannot collect the paths of commit $sha"
  fi
  while IFS= read -r -d '' name || [ -n "$name" ]; do
    if ! git --literal-pathspecs -C "$work" -c core.quotePath=false diff-tree --root --no-commit-id -p -r --unified=0 --no-renames --no-ext-diff --no-textconv --no-color --src-prefix=a/ --dst-prefix=b/ "$sha" -- "$name" > "$tmp/patch" 2>/dev/null; then
      stop "cannot read the diff of commit $sha"
    fi
    if ! SCAN_SHA="$sha" SCAN_FILE="$name" SCAN_MARKERS="$tmp/markers" awk '
      BEGIN {
        sha = ENVIRON["SCAN_SHA"]
        file = ENVIRON["SCAN_FILE"]
        mfile = ENVIRON["SCAN_MARKERS"]
        n = 0
        while ((getline l < mfile) > 0) {
          if (l != "" && l !~ /^#/) m[n++] = tolower(l)
        }
        low = tolower(file)
        for (i = 0; i < n; i++) {
          if (index(low, m[i]) > 0) { print file; break }
        }
        inget = 0; remold = 0; remnew = 0; lineno = 0
      }
      {
        if (inget && (remold > 0 || remnew > 0)) {
          c = substr($0, 1, 1)
          if (c == "-") { remold--; next }
          if (c == "+") {
            text = tolower(substr($0, 2))
            hit = 0
            for (i = 0; i < n; i++) {
              if (index(text, m[i]) > 0) { hit = 1; break }
            }
            if (hit) printf "%s:%s:%d\n", sha, file, lineno
            lineno++; remnew--; next
          }
          if (c == " ") { lineno++; remold--; remnew--; next }
          next
        }
        inget = 0
        if (match($0, /^@@ -[0-9]+(,[0-9]+)? \+[0-9]+(,[0-9]+)? @@/)) {
          hdr = substr($0, RSTART, RLENGTH)
          sub(/^@@ -/, "", hdr)
          sub(/ @@$/, "", hdr)
          split(hdr, parts, " ")
          split(parts[1], o, ",")
          remold = (2 in o) ? o[2] + 0 : 1
          newspec = parts[2]
          sub(/^\+/, "", newspec)
          split(newspec, w, ",")
          lineno = w[1] + 0
          remnew = (2 in w) ? w[2] + 0 : 1
          inget = 1
          next
        }
        next
      }
    ' "$tmp/patch" >> "$tmp/mhits" 2>/dev/null; then
      stop "cannot scan commit $sha"
    fi
  done < "$tmp/names"
done

# fork-path: no path of ours in any commit of the branch. A list line
# that ends in a slash refuses every path under it, any other line
# refuses that exact path.
while IFS= read -r -d '' p || [ -n "$p" ]; do
  hit=0
  while IFS= read -r s || [ -n "$s" ]; do
    case "$s" in
      ''|'#'*) continue ;;
    esac
    case "$s" in
      */)
        case "$p" in
          "$s"*) hit=1; break ;;
        esac
        ;;
      *)
        if [ "$p" = "$s" ]; then hit=1; break; fi
        ;;
    esac
  done < "$FORKPATHS"
  if [ "$hit" = 0 ]; then
    while IFS= read -r -d '' a || [ -n "$a" ]; do
      if [ "$p" = "$a" ]; then hit=1; break; fi
    done < "$tmp/added-z"
  fi
  if [ "$hit" = 1 ]; then
    finding fork-path "$p"
  fi
done < "$tmp/branchpaths-z"

# marker: the branch name, the commit messages and the text
: > "$tmp/scan"
printf 'branch\t%s\n' "$branch" >> "$tmp/scan"
: > "$tmp/msgscan"
for sha in $commits; do
  if ! git -C "$work" log -1 --format=%B "$sha" > "$tmp/msg" 2>/dev/null; then
    stop "cannot read commit $sha"
  fi
  while IFS= read -r line || [ -n "$line" ]; do
    printf '%s\t%s\n' "$sha" "$line" >> "$tmp/msgscan"
  done < "$tmp/msg"
done
if ! cat "$tmp/msgscan" >> "$tmp/scan" 2>/dev/null; then
  stop "cannot collect the commit messages"
fi
if [ -n "$text" ]; then
  [ -f "$text" ] || stop "cannot read the text file"
  lineno=0
  while IFS= read -r line || [ -n "$line" ]; do
    lineno=$((lineno + 1))
    printf 'text:%d\t%s\n' "$lineno" "$line" >> "$tmp/scan"
  done < "$text"
fi
if ! awk -v mfile="$tmp/markers" '
  BEGIN {
    while ((getline l < mfile) > 0) {
      if (l != "" && l !~ /^#/) m[n++] = tolower(l)
    }
  }
  {
    pos = index($0, "\t")
    if (pos == 0) next
    low = tolower(substr($0, pos + 1))
    for (i = 0; i < n; i++) {
      if (index(low, m[i]) > 0) { print substr($0, 1, pos - 1); next }
    }
  }
' "$tmp/scan" >> "$tmp/mhits" 2>/dev/null; then
  stop "cannot scan the messages and the text"
fi
if ! sort -u "$tmp/mhits" > "$tmp/marker-hits" 2>/dev/null; then
  stop "cannot sort the marker findings"
fi
while IFS= read -r place || [ -n "$place" ]; do
  [ -n "$place" ] && finding marker "$place"
done < "$tmp/marker-hits"

# author: one author, the configured public identity
cfgname=$(git -C "$work" config user.name 2>/dev/null)
cfgemail=$(git -C "$work" config user.email 2>/dev/null)
[ -n "$cfgname" ] && [ -n "$cfgemail" ] || stop "no configured identity, cannot check the author"
for sha in $commits; do
  if ! who=$(git -C "$work" log -1 --format='%an <%ae>' "$sha" 2>/dev/null); then
    stop "cannot read the author of commit $sha"
  fi
  if [ "$who" != "$cfgname <$cfgemail>" ]; then
    finding author "$sha"
  fi
done

# trailer: no refused trailer line in a commit message
if ! awk -v tfile="$TRAILERS" '
  BEGIN {
    while ((getline l < tfile) > 0) {
      if (l != "" && l !~ /^#/) t[n++] = tolower(l)
    }
  }
  {
    pos = index($0, "\t")
    if (pos == 0) next
    low = tolower(substr($0, pos + 1))
    for (i = 0; i < n; i++) {
      if (index(low, t[i]) == 1) { print substr($0, 1, pos - 1); next }
    }
  }
' "$tmp/msgscan" > "$tmp/th" 2>/dev/null; then
  stop "cannot scan the commit messages for trailers"
fi
if ! sort -u "$tmp/th" > "$tmp/trailer-hits" 2>/dev/null; then
  stop "cannot sort the trailer findings"
fi
while IFS= read -r sha || [ -n "$sha" ]; do
  [ -n "$sha" ] && finding trailer "$sha"
done < "$tmp/trailer-hits"

# title: every commit title is Area: what changes
for sha in $commits; do
  if ! title=$(git -C "$work" log -1 --format=%s "$sha" 2>/dev/null); then
    stop "cannot read the title of commit $sha"
  fi
  if ! printf '%s\n' "$title" | grep -q -E '^[A-Z][^:]*: [^ ]'; then
    finding title "$sha"
  fi
done

# private: the private check reads the branch and the text. Exit 1 is
# always a finding, even when no PRIVATE line stands in the output, so
# the output is printed and the branch stops.
PRIVATE="$SCRIPT_DIR/check-private.sh"
[ -f "$PRIVATE" ] || stop "check-private.sh is missing"
if [ -n "$commits" ]; then
  out=$(bash "$PRIVATE" "$work" --range "$base"..HEAD 2>&1)
  rc=$?
  case "$rc" in
    0) ;;
    1)
      [ -z "$out" ] || printf '%s\n' "$out"
      found=0
      printf '%s\n' "$out" > "$tmp/private-out"
      while IFS= read -r line || [ -n "$line" ]; do
        case "$line" in
          "PRIVATE "*) finding private "${line#PRIVATE }"; found=1 ;;
        esac
      done < "$tmp/private-out"
      [ "$found" = 1 ] || finding private "exit 1"
      ;;
    *)
      [ -z "$out" ] || printf '%s\n' "$out"
      stop "the private check cannot check (exit $rc)"
      ;;
  esac
fi
if [ -n "$text" ]; then
  out=$(bash "$PRIVATE" "$work" --text "$text" 2>&1)
  rc=$?
  case "$rc" in
    0) ;;
    1)
      [ -z "$out" ] || printf '%s\n' "$out"
      found=0
      printf '%s\n' "$out" > "$tmp/private-out"
      while IFS= read -r line || [ -n "$line" ]; do
        case "$line" in
          "PRIVATE "*) finding private "${line#PRIVATE }"; found=1 ;;
        esac
      done < "$tmp/private-out"
      [ "$found" = 1 ] || finding private "exit 1"
      ;;
    *)
      [ -z "$out" ] || printf '%s\n' "$out"
      stop "the private check cannot check (exit $rc)"
      ;;
  esac
fi

[ "$findings" = 0 ] || exit 1
printf 'OK: check-contribution\n'
exit 0

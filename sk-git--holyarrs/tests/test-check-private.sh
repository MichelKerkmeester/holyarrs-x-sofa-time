#!/bin/bash
# test-check-private.sh: every rule of the private details check, the
# stop conditions, the four modes, the allow list and the repair
# points, each on a stand-in repository with made-up values.
#
# Every planted value is built from parts, so this file itself passes
# the check. No literal in this file matches a rule.
#
# The machine-name cases put stand-in programs for the machine sources
# on the PATH and use the stand-in HOME, so no case reads the real
# values of this machine. Every case gets stand-ins that answer
# nothing, planted by build_repo, and a case that tests the rule
# overwrites them with its own.
#
# The cases run side by side, each in its own folder. A case that
# changes an asset file works on a temporary copy of the whole skill
# folder, so no test writes into the repository, not even when a case
# stops halfway.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

CHECK="$SKILL_ROOT/scripts/check-private.sh"
RUN_CHECK="$CHECK"
RESULTS="$SANDBOX_ROOT/results"
mkdir -p "$RESULTS"

# Built from parts so no literal matches a rule.
P1="purple"; P2="turtle"; WORD="${P1}-${P2}"
U1="made"; U2="up"; USER="${U1}${U2}"
A1="192"; A2="168"; A3="7"; A4="9"; ADDR="${A1}.${A2}.${A3}.${A4}"
H1="file"; H2="server"; HOST="${H1}${H2}.local"
E1="person"; E2="realmail"; EMAIL="${E1}@${E2}.invalid"
K1="sk-proj-"; K2="abc123"; K3="def456"; K4="ghi789"; K5="jkl012"
K6="mno345"; K7="pqr678"; K8="stu901"; K9="vwx234"; KA="yz"
KEY="${K1}${K2}${K3}${K4}${K5}${K6}${K7}${K8}${K9}${KA}"
V6a="fd12"; V6b="3456"; V6="${V6a}:${V6b}::1"
UP="Users"
R1="10"; R2="20"; R3="30"; R4="40"; RADDR="${R1}.${R2}.${R3}.${R4}"
M1="172"; M2="16"; M3="5"; M4="4"; MADDR="${M1}.${M2}.${M3}.${M4}"
N1="zz99yy"; N2="xx88ww"; N3="vv77uu"; N4="tt66ss"; N5="rr55qq"
N6="pp44oo"; N7="nn33mm"; N8="ll22kk"
KEY2="${K1}${N1}${N2}${N3}${N4}${N5}${N6}${N7}${N8}${KA}"
# Made-up machine names, built from parts like every planted value.
MN1="qzx"; MN2="wvbn"; MN3="mq"; MNAME="${MN1}${MN2}${MN3}"
MU1="wqm"; MU2="zxvbn"; MUSER="${MU1}${MU2}"
SH1="qz"; SH2="xw"; SHORT="${SH1}${SH2}"
# The origin url of the login-origin case, built from parts so no
# literal in this file matches the email rule.
GH1="git"; GH2="github.com"

# plant_machine_standins: stand-ins for the machine name sources that
# answer nothing. build_repo plants them in every case, so no case
# reads the real values of this machine. A case that tests the rule
# overwrites them with its own stand-ins.
plant_machine_standins() {
  local tool
  for tool in scutil hostname id networksetup nmcli; do
    printf '#!/bin/bash\nexit 0\n' > "$SANDBOX/bin/$tool"
    chmod +x "$SANDBOX/bin/$tool"
  done
}

# plant_name_source <value>: stand-ins that answer one made-up name for
# the computer name and the host name, on macOS and elsewhere.
plant_name_source() {
  cat > "$SANDBOX/bin/scutil" <<EOF
#!/bin/bash
case "\$*" in
  *ComputerName*) printf '%s\n' '$1' ;;
  *) exit 0 ;;
esac
EOF
  cat > "$SANDBOX/bin/hostname" <<EOF
#!/bin/bash
printf '%s\n' '$1'
EOF
  chmod +x "$SANDBOX/bin/scutil" "$SANDBOX/bin/hostname"
}

# build_repo <case>: a stand-in repository with a release tag and our
# branch sofa-time. Sets WORKTREE.
build_repo() {
  make_sandbox "$1"
  plant_machine_standins
  local seed="$SANDBOX/seed"
  git init -q "$seed"
  git -C "$seed" config user.name "Stand In"
  git -C "$seed" config user.email "stand-in@example.com"
  printf 'stand-in\n' > "$seed/VERSION"
  git -C "$seed" add VERSION
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in release"
  git -C "$seed" tag 1.4.26
  git clone -q "$seed" "$SANDBOX/work"
  WORKTREE="$SANDBOX/work"
  git -C "$WORKTREE" config user.name "Stand In"
  git -C "$WORKTREE" config user.email "0+stand-in@users.noreply.github.com"
  git -C "$WORKTREE" checkout -q -b sofa-time
}

# commit_file <file> <content> <message>: adds a file and commits it.
commit_file() {
  local file=$1 content=$2 message=$3
  mkdir -p "$WORKTREE/$(dirname "$file")"
  printf '%s\n' "$content" > "$WORKTREE/$file"
  git -C "$WORKTREE" add "$file"
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "$message"
}

# copy_skill: a temporary copy of the whole skill folder. Sets
# SKILL_COPY and points RUN_CHECK at the copy, so a case can change an
# asset file without writing into the repository.
copy_skill() {
  SKILL_COPY="$SANDBOX/skill-copy"
  mkdir -p "$SKILL_COPY"
  cp -R "$SKILL_ROOT/." "$SKILL_COPY/"
  RUN_CHECK="$SKILL_COPY/scripts/check-private.sh"
}

# run_mode <expected exit> <mode args...>: runs the check on WORKTREE.
# Sets LAST_OUT and LAST_RC.
run_mode() {
  local want=$1
  shift
  LAST_OUT=$(bash "$RUN_CHECK" "$WORKTREE" "$@" 2>&1)
  LAST_RC=$?
  expect_eq "$want" "$LAST_RC" "exit for: $*"
  return 0
}

# assert_line <text> <case>: the output holds the fixed text.
assert_line() {
  if ! printf '%s\n' "$LAST_OUT" | grep -qF "$1"; then
    fail "$2: no line [$1] in output"
  fi
  return 0
}

# assert_no_line <text> <case>: the output does not hold the fixed
# text. Used for planted values, which must never be printed.
assert_no_line() {
  if printf '%s\n' "$LAST_OUT" | grep -qF "$1"; then
    fail "$2: unexpected line [$1] in output"
  fi
  return 0
}

# sha256_of: the SHA-256 of the standard input, with the tool the
# machine has. The check prefers shasum and falls back to sha256sum,
# so this helper does the same.
sha256_of() {
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256
  else
    sha256sum
  fi
}

# fp_of <rule> <path> <text>: the fingerprint the check computes for
# a finding, built here independently of the check. It is the SHA-256
# over the rule, a newline, the path, a newline and the full text of
# the line without its line end. A finding over several lines takes
# the lines joined by newlines, so the text argument holds them.
fp_of() {
  printf '%s\n%s\n%s' "$1" "$2" "$3" | sha256_of | awk '{print $1}'
}

# fp_field <field> <place>: a field of the FINGERPRINT line whose
# place is that exact string at the end of the line. Field 2 is the
# sha256, field 3 the gitleaks rule. The place may hold spaces, so
# the line is matched by its end, not by field numbers past three.
fp_field() {
  printf '%s\n' "$LAST_OUT" | awk -v n="$1" -v place="$2" '
    $1 == "FINGERPRINT" && substr($0, length($0) - length(place) + 1) == place {
      print $n; exit
    }
  '
}

# add_reviewed <sha> <rule> <path> <date> <reason>: appends one entry
# to the reviewed secrets file of the skill copy.
add_reviewed() {
  printf '%s\t%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4" "$5" \
    >> "$SKILL_COPY/assets/reviewed-secrets.tsv"
}

# gl_fingerprint <gitleaks git args...>: the fingerprint of the first
# finding of a plain gitleaks run on WORKTREE. It runs before any
# ignore file exists, so the fingerprint is the one an ignore file
# would hide. Used by the cases that plant a .gitleaksignore or a
# .gitleaks.toml in the stand-in repository.
gl_fingerprint() {
  rm -f "$SANDBOX/gl.json"
  gitleaks git "$@" --redact --no-banner --report-format json \
    --report-path "$SANDBOX/gl.json" "$WORKTREE" > /dev/null 2>&1
  awk -F'"' '/"Fingerprint":/ { print $4; exit }' "$SANDBOX/gl.json" 2>/dev/null
}

# --- A clean repository passes ---

case_clean() {
  build_repo clean
  run_mode 0 --all
  assert_line "OK: check-private" "clean"
  return 0
}

# --- home-path: a made-up home folder path ---

case_home_path() {
  build_repo home-path
  commit_file "notes.md" "see /${UP}/${USER}/file.txt for the notes" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE home-path" "home-path"
  assert_no_line "$USER" "home-path"
  return 0
}

# --- private-address: a made-up private network address ---

case_private_address() {
  build_repo private-address
  commit_file "notes.md" "the server sits at ${ADDR} at home" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE private-address" "private-address"
  assert_no_line "$ADDR" "private-address"
  return 0
}

# --- private-host: a made-up host name ---

case_private_host() {
  build_repo private-host
  commit_file "notes.md" "the share is on ${HOST} at home" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE private-host" "private-host"
  assert_no_line "$HOST" "private-host"
  return 0
}

# --- email: a made-up mail address outside the allowed domains ---

case_email() {
  build_repo email
  commit_file "notes.md" "write to ${EMAIL} about the plan" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE email" "email"
  assert_no_line "$EMAIL" "email"
  return 0
}

# --- identity: an author address that is not a noreply address ---

case_identity() {
  build_repo identity
  git -C "$WORKTREE" config user.email "stand-in@${E2}.invalid"
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE identity" "identity"
  assert_no_line "stand-in@${E2}.invalid" "identity"
  return 0
}

# --- private-word: a word from the list, in another letter case ---

case_private_word() {
  build_repo private-word
  local upword
  upword=$(printf '%s' "$WORD" | tr '[:lower:]' '[:upper:]')
  commit_file "notes.md" "the ${upword} plan is ready" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "private-word"
  assert_no_line "$upword" "private-word"
  return 0
}

# --- forbidden-path: a file under a forbidden path ---

case_forbidden_path() {
  build_repo forbidden-path
  commit_file "local/secret.txt" "a clean line" "add local file"
  run_mode 1 --all
  assert_line "PRIVATE forbidden-path" "forbidden-path"
  # the path is the place, so it appears in the output by design
  return 0
}

# --- picture: a new picture outside the allowed folders ---

case_picture() {
  build_repo picture
  commit_file "random/photo.png" "not a real picture" "add picture"
  run_mode 1 --all
  assert_line "PRIVATE picture" "picture"
  assert_line "LOOK: random/photo.png" "picture"
  return 0
}

# --- a removed line still counts ---

case_removed_line() {
  build_repo removed-line
  commit_file "notes.md" "the address is ${RADDR} at home" "add secret line"
  printf 'clean now\n' > "$WORKTREE/notes.md"
  git -C "$WORKTREE" add notes.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "remove secret line"
  run_mode 1 --all
  assert_line "PRIVATE private-address" "removed-line"
  return 0
}

# --- a file name with spaces and non-ASCII letters stays clean ---

case_spaces_name() {
  build_repo spaces-name
  commit_file "my notes/täst file.md" "a clean line" "add file with spaces"
  run_mode 0 --all
  assert_line "OK: check-private" "spaces-name"
  return 0
}

# --- a line without a newline at the end ---

case_no_newline() {
  build_repo no-newline
  printf 'the word is %s' "$WORD" > "$WORKTREE/notes.md"
  git -C "$WORKTREE" add notes.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add file without newline"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "no-newline"
  return 0
}

# --- a renamed file: both names are scanned ---

case_renamed() {
  build_repo renamed
  commit_file "old-name.md" "a clean line" "add old file"
  mkdir -p "$WORKTREE/local"
  git -C "$WORKTREE" mv old-name.md local/new-name.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "rename into local"
  run_mode 1 --all
  assert_line "PRIVATE forbidden-path" "renamed"
  return 0
}

# --- the commit message is scanned ---

case_message() {
  build_repo message
  commit_file "notes.md" "a clean line" "fix the server at ${MADDR}"
  run_mode 1 --all
  assert_line "PRIVATE private-address" "message"
  return 0
}

# --- the branch name is scanned ---

case_branch_name() {
  build_repo branch-name
  git -C "$WORKTREE" checkout -q -b "feature/${WORD}"
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "branch-name"
  return 0
}

# --- secret: a made-up key that gitleaks finds ---

case_secret() {
  build_repo secret
  commit_file "config.json" "{\"api_key\": \"${KEY}\"}" "add config"
  run_mode 1 --all
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  assert_line "PRIVATE secret ${real12}:config.json:1" "secret"
  assert_no_line "$KEY" "secret"
  # without the option no fingerprint line prints
  if printf '%s\n' "$LAST_OUT" | grep -q '^FINGERPRINT '; then
    fail "secret: a fingerprint line without the option"
  fi
  return 0
}

# --- no-gitleaks: the check stops when gitleaks is missing ---

case_no_gitleaks() {
  build_repo no-gitleaks
  # a bin folder with every tool but gitleaks
  mkdir -p "$SANDBOX/nogitleaks-bin"
  local tool p
  for tool in bash git awk grep sed sort wc tr cut dirname basename mktemp rm mkdir printf cat chmod cp mv ln uname; do
    p=$(command -v "$tool" 2>/dev/null) && ln -s "$p" "$SANDBOX/nogitleaks-bin/$tool" 2>/dev/null
  done
  local real_bash
  real_bash=$(command -v bash)
  LAST_OUT=$(PATH="$SANDBOX/nogitleaks-bin" HOLYARRS_PRIVATE_WORDS="$SANDBOX/private-words.txt" \
    "$real_bash" "$CHECK" "$WORKTREE" --all 2>&1)
  LAST_RC=$?
  expect_eq 2 "$LAST_RC" "no-gitleaks exit"
  assert_line "STOP:" "no-gitleaks"
  return 0
}

# --- no-words: the check stops when the word list is missing ---

case_no_words() {
  build_repo no-words
  export HOLYARRS_PRIVATE_WORDS="$SANDBOX/none.txt"
  run_mode 2 --all
  assert_line "STOP:" "no-words"
  return 0
}

# --- empty-words: the check stops when the word list is empty ---

case_empty_words() {
  build_repo empty-words
  : > "$SANDBOX/empty-words.txt"
  export HOLYARRS_PRIVATE_WORDS="$SANDBOX/empty-words.txt"
  run_mode 2 --all
  assert_line "STOP:" "empty-words"
  return 0
}

# --- bad-range: the check stops when the range holds no commit ---

case_bad_range() {
  build_repo bad-range
  run_mode 2 --range "HEAD..HEAD"
  assert_line "STOP:" "bad-range"
  return 0
}

# --- the four modes work on a clean set ---

case_modes() {
  build_repo modes
  commit_file "notes.md" "a clean line" "add clean notes"
  run_mode 0 --all
  assert_line "OK: check-private" "modes all"
  run_mode 0 --range "1.4.26..HEAD"
  assert_line "OK: check-private" "modes range"
  printf 'clean\n' > "$WORKTREE/staged.txt"
  git -C "$WORKTREE" add staged.txt
  run_mode 0 --staged
  assert_line "OK: check-private" "modes staged"
  printf 'a clean text\n' > "$SANDBOX/clean.txt"
  run_mode 0 --text "$SANDBOX/clean.txt"
  assert_line "OK: check-private" "modes text"
  return 0
}

# --- allow: an entry frees one rule, path and exact text ---

case_allow() {
  build_repo allow
  local allow_text="the server sits at ${ADDR} at home"
  commit_file "notes.md" "$allow_text" "add notes"
  commit_file "other.md" "$allow_text" "add same text elsewhere"
  copy_skill
  printf 'private-address\tnotes.md\t%s\tmade-up test entry\n' "$allow_text" \
    > "$SKILL_COPY/assets/private-allow.tsv"
  run_mode 1 --all
  assert_line "PRIVATE private-address" "allow"
  if ! printf '%s\n' "$LAST_OUT" | grep -q 'PRIVATE private-address .*other.md'; then
    fail "allow: other.md should still find"
  fi
  if printf '%s\n' "$LAST_OUT" | grep -q 'PRIVATE private-address .*notes.md'; then
    fail "allow: notes.md should be freed"
  fi
  return 0
}

# --- allow: a text in the list may be written with \\xNN ---
#
# An entry with the plain text would be a finding in the list itself.
# So the list writes one character of it as \\xNN, and a tab as \\x09.

case_allow_escaped() {
  build_repo allow-escaped
  local tab
  tab=$(printf '\t')
  copy_skill
  commit_file "notes.md" "a${tab}server at ${ADDR} at home" "add notes"
  local hidden="a\\x09server at ${ADDR/./\\x2e} at home"
  printf 'private-address\tnotes.md\t%s\tmade-up test entry\n' "$hidden" \
    > "$SKILL_COPY/assets/private-allow.tsv"
  cp "$SKILL_COPY/assets/private-allow.tsv" "$WORKTREE/list.tsv"
  git -C "$WORKTREE" add list.tsv
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add the list"
  run_mode 0 --all
  assert_line "OK: check-private" "allow-escaped"
  return 0
}

# --- allow: a line may stand as its fingerprint ---

case_allow_fingerprint() {
  build_repo allow-fingerprint
  local line="  the server sits at ${ADDR} at home "
  local hash
  hash=$(printf '%s' "$line" | shasum -a 256 2>/dev/null || printf '%s' "$line" | sha256sum)
  hash=$(printf '%s' "${hash%% *}" | sed 's/......../&:/g; s/:$//')
  commit_file "notes.md" "$line" "add notes"
  copy_skill
  printf 'private-address\tnotes.md\tsha256:%s\tmade-up test entry\n' "$hash" \
    > "$SKILL_COPY/assets/private-allow.tsv"
  run_mode 0 --all
  assert_line "OK: check-private" "allow-fingerprint"
  # another path and a changed line are not freed
  commit_file "other.md" "$line" "add same text elsewhere"
  run_mode 1 --all
  if ! printf '%s\n' "$LAST_OUT" | grep -q 'PRIVATE private-address .*other.md:1'; then
    fail "allow-fingerprint: other.md should still find"
  fi
  if printf '%s\n' "$LAST_OUT" | grep -q 'PRIVATE private-address .*notes.md'; then
    fail "allow-fingerprint: notes.md should be freed"
  fi
  commit_file "notes.md" "${line}now" "change the line"
  run_mode 1 --all
  if ! printf '%s\n' "$LAST_OUT" | grep -q 'PRIVATE private-address .*notes.md:1'; then
    fail "allow-fingerprint: a changed line should find"
  fi
  return 0
}

# --- home-path: a folder named home inside a relative path is no home folder ---

case_home_relative() {
  build_repo home-relative
  local h="ho""me"
  commit_file "notes.md" "see pages/${h}/README.md" "add a relative path"
  run_mode 0 --all
  commit_file "other.md" "see \`/${h}/someone/notes\`" "add a home folder path"
  run_mode 1 --all
  assert_line "PRIVATE home-path" "home-relative"
  return 0
}

# --- allow never frees private-word ---

case_allow_word() {
  build_repo allow-word
  commit_file "notes.md" "the ${WORD} plan" "add notes"
  copy_skill
  printf 'private-word\tnotes.md\tthe %s plan\tmade-up test entry\n' "$WORD" \
    > "$SKILL_COPY/assets/private-allow.tsv"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "allow-word"
  return 0
}

# --- repair point 1: the whole line is scanned, tabs included ---

case_tab_content() {
  build_repo tab-content
  # a line with a tab in the middle, the word after the tab
  printf 'key\t%s plan\n' "$WORD" > "$WORKTREE/tabs.txt"
  # a line that starts with a tab, like indented Go code
  printf '\t%s indented\n' "$WORD" >> "$WORKTREE/tabs.txt"
  git -C "$WORKTREE" add tabs.txt
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add tabs"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "tab-content"
  local n
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^PRIVATE private-word ')
  expect_eq 2 "$n" "tab-content finding count"
  assert_no_line "$WORD" "tab-content"
  return 0
}

# --- repair point 2: a failing git, awk or sort stops the check ---

case_git_fails() {
  build_repo git-fails
  commit_file "notes.md" "a clean line" "add notes"
  # a git that fails on the calls that read the history and the diff,
  # and answers every other call. CHECK_REAL_GIT points at the real git.
  export CHECK_REAL_GIT=$(command -v git)
  cat > "$SANDBOX/bin/git" <<'EOF'
#!/bin/bash
mode=""
for a in "$@"; do
  case "$a" in
    diff-tree) exit 1 ;;
    log) mode=log ;;
    diff) mode=diff ;;
    --format=*) [ "$mode" = log ] && exit 1 ;;
    --cached) [ "$mode" = diff ] && exit 1 ;;
  esac
done
exec "$CHECK_REAL_GIT" "$@"
EOF
  chmod +x "$SANDBOX/bin/git"
  run_mode 2 --all
  assert_line "STOP:" "git-fails all"
  run_mode 2 --staged
  assert_line "STOP:" "git-fails staged"
  return 0
}

case_awk_fails() {
  build_repo awk-fails
  commit_file "notes.md" "a clean line" "add notes"
  printf '#!/bin/bash\nexit 1\n' > "$SANDBOX/bin/awk"
  chmod +x "$SANDBOX/bin/awk"
  run_mode 2 --all
  assert_line "STOP:" "awk-fails"
  return 0
}

case_sort_fails() {
  build_repo sort-fails
  commit_file "notes.md" "the ${WORD} plan" "add notes"
  printf '#!/bin/bash\nexit 1\n' > "$SANDBOX/bin/sort"
  chmod +x "$SANDBOX/bin/sort"
  run_mode 2 --all
  assert_line "STOP:" "sort-fails"
  return 0
}

# --- repair point 3: gitleaks has its own exit code for leaks ---

case_gitleaks_crash() {
  build_repo gitleaks-crash
  commit_file "notes.md" "a clean line" "add notes"
  # a gitleaks that exits 1 and writes no report, like a crash
  printf '#!/bin/bash\nexit 1\n' > "$SANDBOX/bin/gitleaks"
  chmod +x "$SANDBOX/bin/gitleaks"
  run_mode 2 --all
  assert_line "STOP:" "gitleaks-crash no report"
  # a gitleaks that exits 1 with a plausible report must still stop,
  # because 1 is not the leak code
  cat > "$SANDBOX/bin/gitleaks" <<'EOF'
#!/bin/bash
while [ $# -gt 0 ]; do
  case "$1" in
    --report-path)
      shift
      printf '[\n {\n  "RuleID": "generic-api-key",\n  "File": "notes.md",\n  "StartLine": 1,\n  "Commit": "abc",\n  "Fingerprint": "x"\n }\n]\n' > "$1"
      ;;
  esac
  shift
done
exit 1
EOF
  chmod +x "$SANDBOX/bin/gitleaks"
  run_mode 2 --all
  assert_line "STOP:" "gitleaks-crash with report"
  return 0
}

case_gitleaks_allow_comment() {
  build_repo gitleaks-allow-comment
  # the key sits on a line with a gitleaks:allow comment, so a comment
  # in the file cannot free it
  printf '{"api_key": "%s"} // gitleaks:allow\n' "$KEY" > "$WORKTREE/config.json"
  git -C "$WORKTREE" add config.json
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add config"
  run_mode 1 --all
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  assert_line "PRIVATE secret ${real12}:config.json:1" "gitleaks-allow-comment"
  assert_no_line "$KEY" "gitleaks-allow-comment"
  return 0
}

# --- repair point 4: --text runs gitleaks too ---

case_text_secret() {
  build_repo text-secret
  printf '{"api_key": "%s"}\n' "$KEY" > "$SANDBOX/post.txt"
  run_mode 1 --text "$SANDBOX/post.txt"
  assert_line "PRIVATE secret -:$SANDBOX/post.txt:1" "text-secret"
  assert_no_line "$KEY" "text-secret"
  return 0
}

# --- repair point 5: every commit, and merges against every parent ---

case_merge_side_branch() {
  build_repo merge-side-branch
  # a side branch that adds a word and removes it again, then merges
  # with an empty diff against both parents
  git -C "$WORKTREE" checkout -q -b side 1.4.26
  printf 'the %s plan\n' "$WORD" > "$WORKTREE/side.md"
  git -C "$WORKTREE" add side.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add side file"
  git -C "$WORKTREE" rm -q side.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "remove side file"
  git -C "$WORKTREE" checkout -q sofa-time
  git -C "$WORKTREE" -c commit.gpgsign=false merge --no-ff -m "merge side" -q side
  run_mode 1 --all
  assert_line "PRIVATE private-word" "merge-side-branch"
  assert_no_line "$WORD" "merge-side-branch"
  # a merge that adds a line of its own, read against every parent
  git -C "$WORKTREE" checkout -q -b side2 1.4.26
  printf 'side two\n' > "$WORKTREE/s2.txt"
  git -C "$WORKTREE" add s2.txt
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "side two commit"
  git -C "$WORKTREE" checkout -q sofa-time
  git -C "$WORKTREE" merge --no-ff --no-commit -q side2
  printf 'evil %s line\n' "$WORD" > "$WORKTREE/evil.txt"
  git -C "$WORKTREE" add evil.txt
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "evil merge"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "merge-side-branch evil"
  assert_no_line "$WORD" "merge-side-branch evil"
  return 0
}

# --- repair point 6: file names get the content rules and the word list ---

case_filename_word() {
  build_repo filename-word
  commit_file "notes-${WORD}.md" "a clean line" "add file"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "filename-word"
  # the name is the place, so it appears in the output by design
  return 0
}

case_filename_home_path() {
  build_repo filename-home-path
  commit_file "docs/${UP}/${USER}/notes.md" "a clean line" "add file"
  run_mode 1 --all
  assert_line "PRIVATE home-path" "filename-home-path"
  return 0
}

case_filename_renamed() {
  build_repo filename-renamed
  commit_file "old name.md" "a clean line" "add old file"
  git -C "$WORKTREE" mv "old name.md" "new ${WORD} name.md"
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "rename file"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "filename-renamed"
  assert_line "new ${WORD} name.md" "filename-renamed"
  return 0
}

# --- repair point 7: names with quotes, spaces and non-ASCII letters ---

case_name_quote() {
  build_repo name-quote
  commit_file 'quo"te.md' "the ${WORD} plan" "add file"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "name-quote"
  assert_line ':quo"te.md:' "name-quote"
  return 0
}

case_name_space_b() {
  build_repo name-space-b
  commit_file "my b/file.md" "the ${WORD} plan" "add file"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "name-space-b"
  assert_line ":my b/file.md:" "name-space-b"
  return 0
}

case_name_nonascii() {
  build_repo name-nonascii
  commit_file "täst.md" "the ${WORD} plan" "add file"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "name-nonascii"
  assert_line ":täst.md:" "name-nonascii"
  return 0
}

# --- repair point 8: machine settings do not change the output ---

case_git_config_proof() {
  build_repo git-config-proof
  git -C "$WORKTREE" config color.ui always
  git -C "$WORKTREE" config diff.noprefix true
  commit_file "notes.md" "the ${WORD} plan" "add notes"
  printf '{"api_key": "%s"}\n' "$KEY" > "$WORKTREE/config.json"
  git -C "$WORKTREE" add config.json
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add config"
  run_mode 1 --all
  assert_line "PRIVATE private-word" "git-config-proof"
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  assert_line "PRIVATE secret ${real12}:config.json:1" "git-config-proof"
  assert_no_line "$WORD" "git-config-proof"
  assert_no_line "$KEY" "git-config-proof"
  return 0
}

# --- repair point 9: separators that cannot stand in a text ---

case_separator_author() {
  build_repo separator-author
  git -C "$WORKTREE" config user.name "Stand | In"
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 0 --all
  assert_line "OK: check-private" "separator-author"
  return 0
}

case_separator_message() {
  build_repo separator-message
  # a message with lines that look like a commit header and a diff head
  local msg
  msg=$(printf 'first line\nCOMMIT|%s | x\ndiff --git a/fake b/fake\nlast line' \
    "deadbeefdeadbeefdeadbeefdeadbeef")
  printf 'the %s plan\n' "$WORD" > "$WORKTREE/notes.md"
  git -C "$WORKTREE" add notes.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "$msg"
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  run_mode 1 --all
  assert_line "PRIVATE private-word ${real12}:notes.md:1" "separator-message"
  assert_no_line "$WORD" "separator-message"
  return 0
}

# --- repair point 10: a tag that does not exist stops the check ---

case_tag_missing() {
  build_repo tag-missing
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 2 --staged --tag no-such-tag
  assert_line "STOP:" "tag-missing"
  # an annotated tag message is scanned
  printf 'tag %s message\n' "$WORD" > "$SANDBOX/tagmsg.txt"
  git -C "$WORKTREE" tag -a -F "$SANDBOX/tagmsg.txt" v1
  run_mode 1 --staged --tag v1
  assert_line "PRIVATE private-word" "tag-missing annotated"
  assert_no_line "$WORD" "tag-missing annotated"
  # the tag also works after --all
  run_mode 1 --all --tag v1
  assert_line "PRIVATE private-word" "tag-missing all"
  return 0
}

# --- repair point 11: the concept picture exception lives in an asset file ---

case_concept_pictures() {
  build_repo concept-pictures
  commit_file "specs/context/holyarrs/concept/shots/a.png" "not a real picture" "add shot"
  commit_file "specs/context/holyarrs/concept/sub/b.png" "not a real picture" "add sub shot"
  commit_file "specs/context/holyarrs/other/c.png" "not a real picture" "add other"
  run_mode 1 --all
  assert_line "specs/context/holyarrs/other/c.png" "concept-pictures"
  assert_no_line "specs/context/holyarrs/concept/" "concept-pictures"
  # the exception comes from the asset file: without it the check stops
  copy_skill
  rm "$SKILL_COPY/assets/allowed-pictures.txt"
  run_mode 2 --all
  assert_line "STOP:" "concept-pictures no asset"
  return 0
}

# --- repair point 12: the path rules ignore letter case ---

case_case_paths() {
  build_repo case-paths
  commit_file ".Env" "A=B" "add env"
  commit_file "x.LOG" "log line" "add log"
  commit_file "UPPER.PNG" "not a real picture" "add picture"
  run_mode 1 --all
  assert_line "PRIVATE forbidden-path" "case-paths"
  assert_line ":.Env:" "case-paths"
  assert_line ":x.LOG:" "case-paths"
  assert_line "PRIVATE picture" "case-paths"
  assert_line "LOOK: UPPER.PNG" "case-paths"
  return 0
}

# --- repair point 13: no interval expressions, and the patterns still work ---

case_no_intervals() {
  # the pattern files and the script hold no ERE interval expressions,
  # so mawk and the awk of macOS read them the same way
  local f
  for f in "$SKILL_ROOT/assets/private-patterns.tsv" \
           "$SKILL_ROOT/assets/forbidden-paths.txt" \
           "$SKILL_ROOT/assets/allowed-pictures.txt" \
           "$SKILL_ROOT/scripts/check-private.sh"; do
    [ -f "$f" ] || fail "no-intervals: missing $f"
    if grep -nE '\{[0-9]+(,[0-9]*)?\}' "$f" > /dev/null 2>&1; then
      fail "no-intervals: interval expression in $f"
    fi
  done
  # the rewritten patterns still find an IPv6 address and a mail address
  build_repo no-intervals
  commit_file "notes.md" "the address ${V6} and ${EMAIL} here" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE private-address" "no-intervals"
  assert_line "PRIVATE email" "no-intervals"
  return 0
}

# --- text that is not UTF-8 is read, not a reason to stop ---

case_not_utf8() {
  build_repo not-utf8
  printf 'caf\351 \377 /%s/%s/x\n' "$UP" "$USER" > "$WORKTREE/notes.md"
  git -C "$WORKTREE" add notes.md
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add notes"
  run_mode 1 --all
  assert_line "PRIVATE home-path" "not-utf8"
  return 0
}

# --- a file that turns into a link gives two patch blocks ---

case_type_change() {
  build_repo type-change
  ln -sfn "/${UP}/${USER}/x" "$WORKTREE/VERSION"
  git -C "$WORKTREE" add VERSION
  run_mode 1 --staged
  assert_line "PRIVATE home-path" "type-change"
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "make a link"
  run_mode 1 --all
  assert_line "PRIVATE home-path" "type-change"
  return 0
}

# --- a rule file that cannot be read is a stop, not a clean answer ---

case_unreadable_rules() {
  build_repo unreadable-rules
  copy_skill
  local f
  for f in private-patterns.tsv forbidden-paths.txt private-allow.tsv allowed-pictures.txt; do
    chmod 000 "$SKILL_COPY/assets/$f"
    run_mode 2 --all
    assert_line "STOP:" "unreadable-rules $f"
    chmod 644 "$SKILL_COPY/assets/$f"
  done
  return 0
}

# --- D6: a reviewed fingerprint frees one false secret ---
#
# The cases below build the planted keys from parts, like the cases
# above. The fingerprint of a finding is computed here independently
# with fp_of, so the formula is checked against the check, not
# copied from it.

# --- the option prints the fingerprint of an open secret, and an
# entry the owner says yes to frees exactly that finding ---

case_reviewed_frees() {
  build_repo reviewed-frees
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "config.json" "$line" "add config"
  copy_skill
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  # the open finding prints its fingerprint with the option
  run_mode 1 --all --fingerprints
  local sha rule
  sha=$(fp_field 2 "${real12}:config.json:1")
  rule=$(fp_field 3 "${real12}:config.json:1")
  if [ -z "$sha" ] || [ -z "$rule" ]; then
    fail "reviewed-frees: no FINGERPRINT line for the open secret"
  fi
  # the fingerprint is the SHA-256 over rule, newline, path, newline
  # and the full text of the line, computed here independently
  expect_eq "$(fp_of "$rule" "config.json" "$line")" "$sha" "reviewed-frees formula"
  assert_line "FINGERPRINT $sha $rule ${real12}:config.json:1" "reviewed-frees"
  assert_no_line "$KEY" "reviewed-frees"
  # the owner says yes to this one finding: one entry frees it
  add_reviewed "$sha" "$rule" "config.json" "2026-12-30" "made-up test key"
  run_mode 0 --all
  assert_line "REVIEWED 1 secret findings" "reviewed-frees freed"
  assert_line "OK: check-private" "reviewed-frees freed"
  if printf '%s\n' "$LAST_OUT" | grep -q '^PRIVATE '; then
    fail "reviewed-frees: a finding stands after the review"
  fi
  assert_no_line "$KEY" "reviewed-frees freed"
  # with the option the freed finding prints no fingerprint line
  run_mode 0 --all --fingerprints
  assert_line "REVIEWED 1 secret findings" "reviewed-frees option"
  if printf '%s\n' "$LAST_OUT" | grep -q '^FINGERPRINT '; then
    fail "reviewed-frees: a fingerprint line for a freed finding"
  fi
  return 0
}

# --- the same line in another file is not freed: the path counts ---

case_reviewed_other_file() {
  build_repo reviewed-other-file
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "config.json" "$line" "add config"
  commit_file "other.json" "$line" "add the same line elsewhere"
  copy_skill
  local c1 c2
  c1=$(git -C "$WORKTREE" rev-parse --short=12 HEAD~1)
  c2=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  run_mode 1 --all --fingerprints
  local sha rule
  sha=$(fp_field 2 "${c1}:config.json:1")
  rule=$(fp_field 3 "${c1}:config.json:1")
  if [ -z "$sha" ]; then
    fail "reviewed-other-file: no fingerprint for config.json"
  fi
  add_reviewed "$sha" "$rule" "config.json" "2026-12-30" "made-up test key"
  run_mode 1 --all
  assert_line "REVIEWED 1 secret findings" "reviewed-other-file"
  assert_line "PRIVATE secret ${c2}:other.json:1" "reviewed-other-file"
  if printf '%s\n' "$LAST_OUT" | grep -q "PRIVATE secret ${c1}:"; then
    fail "reviewed-other-file: config.json should be freed"
  fi
  assert_no_line "$KEY" "reviewed-other-file"
  return 0
}

# --- the same fingerprint under another rule frees nothing: the
# rule counts too, not the fingerprint alone ---

case_reviewed_wrong_rule() {
  build_repo reviewed-wrong-rule
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "config.json" "$line" "add config"
  copy_skill
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  run_mode 1 --all --fingerprints
  local sha rule
  sha=$(fp_field 2 "${real12}:config.json:1")
  rule=$(fp_field 3 "${real12}:config.json:1")
  if [ -z "$sha" ]; then
    fail "reviewed-wrong-rule: no FINGERPRINT line"
  fi
  add_reviewed "$sha" "another-rule" "config.json" "2026-12-30" "made-up test key"
  run_mode 1 --all
  assert_line "PRIVATE secret ${real12}:config.json:1" "reviewed-wrong-rule"
  if printf '%s\n' "$LAST_OUT" | grep -q '^REVIEWED '; then
    fail "reviewed-wrong-rule: nothing should be freed"
  fi
  return 0
}

# --- staged changes read their text from the index, and a changed
# line brings the finding back ---

case_reviewed_changed_line() {
  build_repo reviewed-changed-line
  local line="{\"api_key\": \"${KEY}\"}"
  printf '%s\n' "$line" > "$WORKTREE/config.json"
  git -C "$WORKTREE" add config.json
  copy_skill
  run_mode 1 --staged --fingerprints
  local sha rule
  sha=$(fp_field 2 "-:config.json:1")
  rule=$(fp_field 3 "-:config.json:1")
  if [ -z "$sha" ]; then
    fail "reviewed-changed-line: no FINGERPRINT line"
  fi
  expect_eq "$(fp_of "$rule" "config.json" "$line")" "$sha" "reviewed-changed-line formula"
  add_reviewed "$sha" "$rule" "config.json" "2026-12-30" "made-up test key"
  run_mode 0 --staged
  assert_line "REVIEWED 1 secret findings" "reviewed-changed-line"
  assert_line "OK: check-private" "reviewed-changed-line"
  # a changed line has another fingerprint, so the finding returns
  local line2="{\"api_key\": \"${KEY2}\"}"
  printf '%s\n' "$line2" > "$WORKTREE/config.json"
  git -C "$WORKTREE" add config.json
  run_mode 1 --staged
  assert_line "PRIVATE secret -:config.json:1" "reviewed-changed-line changed"
  if printf '%s\n' "$LAST_OUT" | grep -q '^REVIEWED '; then
    fail "reviewed-changed-line: the changed line should not be freed"
  fi
  assert_no_line "$KEY" "reviewed-changed-line"
  assert_no_line "$KEY2" "reviewed-changed-line"
  return 0
}

# --- a text reads its text from the file ---

case_reviewed_text() {
  build_repo reviewed-text
  local line="{\"api_key\": \"${KEY}\"}"
  printf '%s\n' "$line" > "$SANDBOX/post.txt"
  copy_skill
  run_mode 1 --text "$SANDBOX/post.txt" --fingerprints
  local sha rule
  sha=$(fp_field 2 "-:$SANDBOX/post.txt:1")
  rule=$(fp_field 3 "-:$SANDBOX/post.txt:1")
  if [ -z "$sha" ]; then
    fail "reviewed-text: no FINGERPRINT line"
  fi
  expect_eq "$(fp_of "$rule" "$SANDBOX/post.txt" "$line")" "$sha" "reviewed-text formula"
  add_reviewed "$sha" "$rule" "$SANDBOX/post.txt" "2026-12-30" "made-up test key"
  run_mode 0 --text "$SANDBOX/post.txt"
  assert_line "REVIEWED 1 secret findings" "reviewed-text"
  assert_line "OK: check-private" "reviewed-text"
  assert_no_line "$KEY" "reviewed-text"
  return 0
}

# --- two secrets in one file: an entry frees only its own line ---

case_reviewed_second_secret() {
  build_repo reviewed-second-secret
  local line1="{\"api_key\": \"${KEY}\"}"
  local line2="{\"api_key\": \"${KEY2}\"}"
  printf '%s\n%s\n' "$line1" "$line2" > "$WORKTREE/config.json"
  git -C "$WORKTREE" add config.json
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add config"
  copy_skill
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  run_mode 1 --all --fingerprints
  local n
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^FINGERPRINT ')
  expect_eq 2 "$n" "reviewed-second-secret fingerprint count"
  local sha rule
  sha=$(fp_field 2 "${real12}:config.json:1")
  rule=$(fp_field 3 "${real12}:config.json:1")
  if [ -z "$sha" ]; then
    fail "reviewed-second-secret: no fingerprint for line 1"
  fi
  add_reviewed "$sha" "$rule" "config.json" "2026-12-30" "made-up test key"
  run_mode 1 --all
  assert_line "REVIEWED 1 secret findings" "reviewed-second-secret"
  assert_line "PRIVATE secret ${real12}:config.json:2" "reviewed-second-secret"
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^PRIVATE secret ')
  expect_eq 1 "$n" "reviewed-second-secret remaining"
  assert_no_line "$KEY" "reviewed-second-secret"
  assert_no_line "$KEY2" "reviewed-second-secret"
  return 0
}

# --- a finding over several lines takes all of them ---

case_reviewed_multiline() {
  build_repo reviewed-multiline
  local l1="-----BEGIN TEST KEY-----"
  local l2="made up key material"
  printf '%s\n%s\n' "$l1" "$l2" > "$WORKTREE/multi.txt"
  git -C "$WORKTREE" add multi.txt
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add multi"
  copy_skill
  # a stand-in gitleaks that reports one finding over both lines
  local sha_commit
  sha_commit=$(git -C "$WORKTREE" rev-parse HEAD)
  cat > "$SANDBOX/bin/gitleaks" <<EOF
#!/bin/bash
while [ \$# -gt 0 ]; do
  case "\$1" in
    --report-path)
      shift
      printf '[\n {\n  "RuleID": "test-multiline",\n  "File": "multi.txt",\n  "StartLine": 1,\n  "EndLine": 2,\n  "Commit": "$sha_commit"\n }\n]\n' > "\$1"
      ;;
  esac
  shift
done
exit 10
EOF
  chmod +x "$SANDBOX/bin/gitleaks"
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  run_mode 1 --all --fingerprints
  local sha rule
  sha=$(fp_field 2 "${real12}:multi.txt:1")
  rule=$(fp_field 3 "${real12}:multi.txt:1")
  if [ -z "$sha" ]; then
    fail "reviewed-multiline: no FINGERPRINT line"
  fi
  # the fingerprint covers both lines, joined by a newline
  local text="${l1}
${l2}"
  expect_eq "$(fp_of "$rule" "multi.txt" "$text")" "$sha" "reviewed-multiline formula"
  add_reviewed "$sha" "$rule" "multi.txt" "2026-12-30" "made-up test key"
  run_mode 0 --all
  assert_line "REVIEWED 1 secret findings" "reviewed-multiline"
  assert_line "OK: check-private" "reviewed-multiline"
  return 0
}

# --- a path with spaces, quotes and non-ASCII letters stays whole
# in the fingerprint and in the entry ---

case_reviewed_weird_path() {
  build_repo reviewed-weird-path
  local name='täst "q".json'
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "$name" "$line" "add config"
  copy_skill
  local real12
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD)
  run_mode 1 --all --fingerprints
  local sha rule
  sha=$(fp_field 2 "${real12}:${name}:1")
  rule=$(fp_field 3 "${real12}:${name}:1")
  if [ -z "$sha" ]; then
    fail "reviewed-weird-path: no FINGERPRINT line"
  fi
  expect_eq "$(fp_of "$rule" "$name" "$line")" "$sha" "reviewed-weird-path formula"
  add_reviewed "$sha" "$rule" "$name" "2026-12-30" "made-up test key"
  run_mode 0 --all
  assert_line "REVIEWED 1 secret findings" "reviewed-weird-path"
  assert_line "OK: check-private" "reviewed-weird-path"
  assert_no_line "$KEY" "reviewed-weird-path"
  return 0
}

# --- a malformed entry stops the check with its line number, and
# the stop never prints the text of the line ---

case_reviewed_malformed() {
  build_repo reviewed-malformed
  commit_file "notes.md" "a clean line" "add notes"
  copy_skill
  local f="$SKILL_COPY/assets/reviewed-secrets.tsv"
  local orig="$SANDBOX/reviewed.orig"
  cp "$f" "$orig"
  local header line_no
  header=$(wc -l < "$orig" | tr -d ' ')
  line_no=$((header + 1))
  local fp64="" z64="" h63="" i
  i=0; while [ "$i" -lt 64 ]; do fp64="${fp64}a"; i=$((i + 1)); done
  i=0; while [ "$i" -lt 64 ]; do z64="${z64}z"; i=$((i + 1)); done
  i=0; while [ "$i" -lt 63 ]; do h63="${h63}a"; i=$((i + 1)); done
  # wrong number of fields
  cp "$orig" "$f"
  printf 'only\ttwo\n' >> "$f"
  run_mode 2 --all
  assert_line "STOP: reviewed-secrets.tsv line $line_no: wrong number of fields" "reviewed-malformed fields"
  # a fingerprint with the right length but wrong characters
  cp "$orig" "$f"
  printf '%s\trule\tpath\t2026-12-30\treason\n' "$z64" >> "$f"
  run_mode 2 --all
  assert_line "STOP: reviewed-secrets.tsv line $line_no: fingerprint is not 64 hex characters" "reviewed-malformed fp chars"
  assert_no_line "$z64" "reviewed-malformed fp chars text"
  # a fingerprint with the right characters but the wrong length
  cp "$orig" "$f"
  printf '%s\trule\tpath\t2026-12-30\treason\n' "$h63" >> "$f"
  run_mode 2 --all
  assert_line "STOP: reviewed-secrets.tsv line $line_no: fingerprint is not 64 hex characters" "reviewed-malformed fp length"
  # no valid date: the 30th of February does not exist
  cp "$orig" "$f"
  printf '%s\trule\tpath\t2026-02-30\treason\n' "$fp64" >> "$f"
  run_mode 2 --all
  assert_line "STOP: reviewed-secrets.tsv line $line_no: no valid date" "reviewed-malformed date"
  # an empty reason
  cp "$orig" "$f"
  printf '%s\trule\tpath\t2026-12-30\t\n' "$fp64" >> "$f"
  run_mode 2 --all
  assert_line "STOP: reviewed-secrets.tsv line $line_no: empty reason" "reviewed-malformed reason"
  return 0
}

# --- a missing or unreadable list stops the check ---

case_reviewed_missing() {
  build_repo reviewed-missing
  commit_file "notes.md" "a clean line" "add notes"
  copy_skill
  rm "$SKILL_COPY/assets/reviewed-secrets.tsv"
  run_mode 2 --all
  assert_line "STOP:" "reviewed-missing"
  cp "$SKILL_ROOT/assets/reviewed-secrets.tsv" "$SKILL_COPY/assets/reviewed-secrets.tsv"
  chmod 000 "$SKILL_COPY/assets/reviewed-secrets.tsv"
  run_mode 2 --all
  assert_line "STOP:" "reviewed-missing unreadable"
  chmod 644 "$SKILL_COPY/assets/reviewed-secrets.tsv"
  run_mode 0 --all
  assert_line "OK: check-private" "reviewed-missing restored"
  return 0
}

# --- without shasum and without sha256sum the check stops ---

case_no_hash_tool() {
  build_repo no-hash-tool
  commit_file "notes.md" "a clean line" "add notes"
  # a bin folder with every tool but shasum and sha256sum
  mkdir -p "$SANDBOX/nohash-bin"
  local tool p
  for tool in bash git awk grep sed sort wc tr cut dirname basename mktemp rm mkdir printf cat chmod cp mv ln uname gitleaks; do
    p=$(command -v "$tool" 2>/dev/null) && ln -s "$p" "$SANDBOX/nohash-bin/$tool" 2>/dev/null
  done
  local real_bash
  real_bash=$(command -v bash)
  LAST_OUT=$(PATH="$SANDBOX/nohash-bin" HOLYARRS_PRIVATE_WORDS="$SANDBOX/private-words.txt" \
    "$real_bash" "$CHECK" "$WORKTREE" --all 2>&1)
  LAST_RC=$?
  expect_eq 2 "$LAST_RC" "no-hash-tool exit"
  assert_line "STOP:" "no-hash-tool"
  return 0
}

# --- a hash tool that fails stops the check, and no finding is
# freed silently ---

case_hash_tool_fails() {
  build_repo hash-tool-fails
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "config.json" "$line" "add config"
  printf '#!/bin/bash\nexit 1\n' > "$SANDBOX/bin/shasum"
  chmod +x "$SANDBOX/bin/shasum"
  run_mode 2 --all
  assert_line "STOP:" "hash-tool-fails"
  assert_no_line "$KEY" "hash-tool-fails"
  return 0
}

# --- the allow list never frees a secret, even when the entry
# names the secret rule and the exact line ---

case_allow_never_secret() {
  build_repo allow-never-secret
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "config.json" "$line" "add config"
  copy_skill
  printf 'secret\tconfig.json\t%s\tmade-up test entry\n' "$line" \
    > "$SKILL_COPY/assets/private-allow.tsv"
  run_mode 1 --all
  assert_line "PRIVATE secret" "allow-never-secret"
  assert_no_line "$KEY" "allow-never-secret"
  return 0
}

# --- the shape of the output keeps the readers of the check working
#
# push-check.sh relays the whole output on exit 1 and reads nothing
# on exit 0. check-text.sh and check-contribution.sh read only lines
# that start with "PRIVATE ". So a REVIEWED, FINGERPRINT or SKIPPED
# line must never start with "PRIVATE ", the exit codes must keep
# their meaning, and the OK line must keep its form and stand last on
# exit 0. A SKIPPED line names a kind and a reason, never a value.

case_output_contract() {
  build_repo output-contract
  local line="{\"api_key\": \"${KEY}\"}"
  commit_file "config.json" "$line" "add config"
  commit_file "notes.md" "the ${WORD} plan" "add notes"
  copy_skill
  local real12 n
  real12=$(git -C "$WORKTREE" rev-parse --short=12 HEAD~1)
  # one open secret and one open word: exit 1, two PRIVATE lines,
  # one FINGERPRINT line with the option, no REVIEWED line
  run_mode 1 --all --fingerprints
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^PRIVATE ')
  expect_eq 2 "$n" "output-contract open PRIVATE count"
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^FINGERPRINT ')
  expect_eq 1 "$n" "output-contract open FINGERPRINT count"
  if printf '%s\n' "$LAST_OUT" | grep -q '^REVIEWED '; then
    fail "output-contract: a REVIEWED line with nothing freed"
  fi
  # free the secret: exit 1 stays because of the word, REVIEWED 1,
  # one PRIVATE line, no FINGERPRINT line for the freed secret
  local sha rule
  sha=$(fp_field 2 "${real12}:config.json:1")
  rule=$(fp_field 3 "${real12}:config.json:1")
  if [ -z "$sha" ]; then
    fail "output-contract: no FINGERPRINT line"
  fi
  add_reviewed "$sha" "$rule" "config.json" "2026-12-30" "made-up test key"
  run_mode 1 --all --fingerprints
  assert_line "REVIEWED 1 secret findings" "output-contract"
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^PRIVATE ')
  expect_eq 1 "$n" "output-contract freed PRIVATE count"
  if printf '%s\n' "$LAST_OUT" | grep -q '^FINGERPRINT '; then
    fail "output-contract: a FINGERPRINT line for a freed finding"
  fi
  # no line outside PRIVATE, REVIEWED, FINGERPRINT, LOOK and SKIPPED
  n=$(printf '%s\n' "$LAST_OUT" | grep -vcE '^(PRIVATE |REVIEWED |FINGERPRINT |LOOK: |SKIPPED )')
  expect_eq 0 "$n" "output-contract stray lines"
  # a range with only the freed secret: exit 0, REVIEWED first, and
  # the OK line keeps its form and stands last
  run_mode 0 --range "1.4.26..HEAD~1"
  assert_line "REVIEWED 1 secret findings" "output-contract clean"
  local last
  last=$(printf '%s\n' "$LAST_OUT" | tail -1)
  if ! printf '%s\n' "$last" | grep -qE '^OK: check-private [0-9]+ commits, [0-9]+ files$'; then
    fail "output-contract: bad OK line [$last]"
  fi
  return 0
}

# --- the freed finding lets a real consumer pass, and the new lines
# do not break its reading of the output ---

case_consumer_check_text() {
  build_repo consumer-check-text
  local line="{\"api_key\": \"${KEY}\"}"
  printf '%s\n' "$line" > "$SANDBOX/post.txt"
  copy_skill
  # the open finding stops the text check and is relayed
  local rc
  ( cd "$WORKTREE" && bash "$SKILL_COPY/scripts/check-text.sh" issue "$SANDBOX/post.txt" ) \
    > "$SANDBOX/ct1.out" 2>&1
  rc=$?
  expect_eq 1 "$rc" "consumer-check-text open exit"
  grep -q 'STOP: private secret' "$SANDBOX/ct1.out" \
    || fail "consumer-check-text: no STOP line for the open secret"
  # the owner says yes, the entry stands in the copy
  run_mode 1 --text "$SANDBOX/post.txt" --fingerprints
  local sha rule
  sha=$(fp_field 2 "-:$SANDBOX/post.txt:1")
  rule=$(fp_field 3 "-:$SANDBOX/post.txt:1")
  if [ -z "$sha" ]; then
    fail "consumer-check-text: no FINGERPRINT line"
  fi
  add_reviewed "$sha" "$rule" "$SANDBOX/post.txt" "2026-12-30" "made-up test key"
  # the freed finding lets the text check pass
  ( cd "$WORKTREE" && bash "$SKILL_COPY/scripts/check-text.sh" issue "$SANDBOX/post.txt" ) \
    > "$SANDBOX/ct2.out" 2>&1
  rc=$?
  expect_eq 0 "$rc" "consumer-check-text freed exit"
  grep -q '^OK: check-text issue$' "$SANDBOX/ct2.out" \
    || fail "consumer-check-text: no OK line after the review"
  # a second, open finding next to the freed one: the REVIEWED line
  # is relayed and only the PRIVATE line becomes a STOP note
  printf 'the %s plan\n' "$WORD" >> "$SANDBOX/post.txt"
  ( cd "$WORKTREE" && bash "$SKILL_COPY/scripts/check-text.sh" issue "$SANDBOX/post.txt" ) \
    > "$SANDBOX/ct3.out" 2>&1
  rc=$?
  expect_eq 1 "$rc" "consumer-check-text mixed exit"
  grep -q 'REVIEWED 1 secret findings' "$SANDBOX/ct3.out" \
    || fail "consumer-check-text: the REVIEWED line was not relayed"
  grep -q 'STOP: private private-word' "$SANDBOX/ct3.out" \
    || fail "consumer-check-text: no STOP line for the open word"
  if grep -q 'STOP: private secret' "$SANDBOX/ct3.out"; then
    fail "consumer-check-text: the freed secret became a STOP note"
  fi
  return 0
}

# --- machine-name: the check learns the names of the machine itself ---
#
# Every case below works with stand-in programs on the PATH and the
# stand-in HOME. No case reads the real values of this machine. The
# planted names are built from parts, like every other planted value.

# --- a computer name in an added line, matched without regard to case ---

case_machine_name_line() {
  build_repo machine-name-line
  local upper
  upper=$(printf '%s' "$MNAME" | tr '[:lower:]' '[:upper:]')
  # the stand-ins answer the lower case name, the line holds the upper
  # case one, so the match must ignore letter case
  plant_name_source "$MNAME"
  commit_file "notes.md" "the ${upper} server is old" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-line"
  assert_no_line "$MNAME" "machine-name-line"
  assert_no_line "$upper" "machine-name-line"
  return 0
}

# --- a machine name in a file name: the place is redacted ---

case_machine_name_filename() {
  build_repo machine-name-filename
  plant_name_source "$MNAME"
  commit_file "notes-${MNAME}.md" "a clean line" "add file"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-filename"
  # the place prints with the value replaced, never with the value
  assert_line "notes-<name>.md" "machine-name-filename redacted"
  assert_no_line "$MNAME" "machine-name-filename"
  return 0
}

# --- a machine name in a commit message ---

case_machine_name_message() {
  build_repo machine-name-message
  plant_name_source "$MNAME"
  commit_file "notes.md" "a clean line" "fix the ${MNAME} server"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-message"
  assert_no_line "$MNAME" "machine-name-message"
  return 0
}

# --- a machine name in the branch name ---

case_machine_name_branch() {
  build_repo machine-name-branch
  plant_name_source "$MNAME"
  git -C "$WORKTREE" checkout -q -b "feature/${MNAME}"
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-branch"
  assert_no_line "$MNAME" "machine-name-branch"
  return 0
}

# --- the login name, when origin has no owner part ---

case_machine_name_login() {
  build_repo machine-name-login
  # origin is a local path here, so it has no owner part and the login
  # name is not skipped
  cat > "$SANDBOX/bin/id" <<EOF
#!/bin/bash
if [ "\$1" = "-un" ]; then printf '%s\n' '$MNAME'; fi
exit 0
EOF
  chmod +x "$SANDBOX/bin/id"
  commit_file "notes.md" "the ${MNAME} server" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-login"
  assert_no_line "$MNAME" "machine-name-login"
  return 0
}

# --- a known wifi name ---

case_machine_name_wifi() {
  build_repo machine-name-wifi
  cat > "$SANDBOX/bin/networksetup" <<EOF
#!/bin/bash
case "\$1" in
  -listallhardwareports)
    printf 'Hardware Port: Wi-Fi\nDevice: en0\n\n'
    ;;
  -listpreferredwirelessnetworks)
    printf 'Preferred networks on en0:\n\t%s\n' '$MNAME'
    ;;
  *)
    exit 0
    ;;
esac
EOF
  cat > "$SANDBOX/bin/nmcli" <<EOF
#!/bin/bash
printf '%s:802-11-wireless\n' '$MNAME'
EOF
  chmod +x "$SANDBOX/bin/networksetup" "$SANDBOX/bin/nmcli"
  commit_file "notes.md" "the ${MNAME} network" "add notes"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-wifi"
  assert_no_line "$MNAME" "machine-name-wifi"
  return 0
}

# --- HostName and User values of the ssh config, with the skips ---

case_machine_name_ssh() {
  build_repo machine-name-ssh
  mkdir -p "$HOME/.ssh"
  cat > "$HOME/.ssh/config" <<EOF
Host standin
    HostName ${MNAME}
    User ${MUSER}
Host gh
    HostName github.com
    User git
Host wild
    HostName *.example.com
EOF
  commit_file "a.md" "the ${MNAME} server" "add a"
  commit_file "b.md" "user ${MUSER} here" "add b"
  commit_file "c.md" "see github.com and *.example.com there" "add c"
  run_mode 1 --all
  # exactly the two planted names find, the public host, the pattern
  # and the short user name are skipped
  local n
  n=$(printf '%s\n' "$LAST_OUT" | grep -c '^PRIVATE machine-name ')
  expect_eq 2 "$n" "machine-name-ssh finding count"
  assert_line "SKIPPED machine-name ssh public host" "machine-name-ssh"
  assert_line "SKIPPED machine-name ssh pattern" "machine-name-ssh"
  assert_line "SKIPPED machine-name ssh too short" "machine-name-ssh"
  assert_no_line "$MNAME" "machine-name-ssh"
  assert_no_line "$MUSER" "machine-name-ssh"
  return 0
}

# --- whole word: a name inside another word does not match ---

case_machine_name_whole_word() {
  build_repo machine-name-whole-word
  plant_name_source "$MNAME"
  commit_file "notes.md" "the ${MNAME}x1 and x${MNAME} servers" "add notes"
  run_mode 0 --all
  assert_line "OK: check-private" "machine-name-whole-word inside"
  commit_file "other.md" "the ${MNAME} server" "add other"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-whole-word standalone"
  assert_no_line "$MNAME" "machine-name-whole-word"
  return 0
}

# --- a value shorter than five characters is skipped ---

case_machine_name_short() {
  build_repo machine-name-short
  cat > "$SANDBOX/bin/id" <<EOF
#!/bin/bash
if [ "\$1" = "-un" ]; then printf '%s\n' '$SHORT'; fi
exit 0
EOF
  chmod +x "$SANDBOX/bin/id"
  commit_file "notes.md" "the ${SHORT} server" "add notes"
  run_mode 0 --all
  assert_line "SKIPPED machine-name login too short" "machine-name-short"
  assert_line "OK: check-private" "machine-name-short"
  assert_no_line "$SHORT" "machine-name-short"
  return 0
}

# --- a value that stands in the word list of the system is skipped ---
# The words come from a planted list, so the case does not depend on the
# dictionary of one machine. The same name without the list still stops.

case_machine_name_dictionary() {
  build_repo machine-name-dictionary
  plant_name_source "Lantern"
  commit_file "notes.md" "a lantern on the wire" "add notes"
  printf 'harbour\nlantern\n' > "$SANDBOX/words"
  CHECK_PRIVATE_DICT="$SANDBOX/words" run_mode 0 --all
  assert_line "SKIPPED machine-name computer-name dictionary word" "machine-name-dictionary"
  assert_line "OK: check-private" "machine-name-dictionary"
  CHECK_PRIVATE_DICT="$SANDBOX/none" run_mode 1 --all
  return 0
}

# --- a value that is only a common word is skipped ---

case_machine_name_common_word() {
  build_repo machine-name-common-word
  plant_name_source "admin"
  commit_file "notes.md" "the admin panel" "add notes"
  run_mode 0 --all
  assert_line "SKIPPED machine-name computer-name common word" "machine-name-common-word"
  assert_line "OK: check-private" "machine-name-common-word"
  return 0
}

# --- the login name equal to the owner part of origin is skipped ---

case_machine_name_login_origin() {
  build_repo machine-name-login-origin
  local upper
  upper=$(printf '%s' "$MNAME" | tr '[:lower:]' '[:upper:]')
  git -C "$WORKTREE" remote set-url origin "${GH1}@${GH2}:${upper}/stand-in.git"
  cat > "$SANDBOX/bin/id" <<EOF
#!/bin/bash
if [ "\$1" = "-un" ]; then printf '%s\n' '$MNAME'; fi
exit 0
EOF
  chmod +x "$SANDBOX/bin/id"
  commit_file "notes.md" "the ${MNAME} server" "add notes"
  run_mode 0 --all
  assert_line "SKIPPED machine-name login origin owner" "machine-name-login-origin"
  assert_line "OK: check-private" "machine-name-login-origin"
  assert_no_line "$MNAME" "machine-name-login-origin"
  assert_no_line "$upper" "machine-name-login-origin"
  return 0
}

# --- a source that does not exist or answers nothing is no error ---

case_machine_name_not_available() {
  build_repo machine-name-not-available
  # build_repo planted stand-ins that answer nothing
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 0 --all
  assert_line "SKIPPED machine-name computer-name not available" "machine-name-not-available"
  assert_line "SKIPPED machine-name host-name not available" "machine-name-not-available"
  assert_line "SKIPPED machine-name login not available" "machine-name-not-available"
  assert_line "SKIPPED machine-name wifi not available" "machine-name-not-available"
  assert_line "SKIPPED machine-name ssh not available" "machine-name-not-available"
  assert_line "OK: check-private" "machine-name-not-available"
  return 0
}

# --- a source that fails stops the check and prints no value ---

case_machine_name_source_fails() {
  build_repo machine-name-source-fails
  local upper
  upper=$(printf '%s' "$MNAME" | tr '[:lower:]' '[:upper:]')
  # the stand-ins print a name and then fail, so a leaked value would
  # show in the output
  cat > "$SANDBOX/bin/scutil" <<EOF
#!/bin/bash
printf '%s\n' '$upper'
exit 1
EOF
  cat > "$SANDBOX/bin/hostname" <<EOF
#!/bin/bash
printf '%s\n' '$upper'
exit 1
EOF
  chmod +x "$SANDBOX/bin/scutil" "$SANDBOX/bin/hostname"
  commit_file "notes.md" "a clean line" "add notes"
  run_mode 2 --all
  assert_line "STOP: machine-name source failed: computer-name" "machine-name-source-fails"
  assert_no_line "$MNAME" "machine-name-source-fails"
  assert_no_line "$upper" "machine-name-source-fails"
  return 0
}

# --- an allow entry never frees machine-name ---

case_machine_name_allow() {
  build_repo machine-name-allow
  plant_name_source "$MNAME"
  local line="the ${MNAME} server"
  commit_file "notes.md" "$line" "add notes"
  copy_skill
  printf 'machine-name\tnotes.md\t%s\tmade-up test entry\n' "$line" \
    > "$SKILL_COPY/assets/private-allow.tsv"
  run_mode 1 --all
  assert_line "PRIVATE machine-name" "machine-name-allow"
  assert_no_line "$MNAME" "machine-name-allow"
  return 0
}

# --- a machine name in a text and in the staged changes ---

case_machine_name_text() {
  build_repo machine-name-text
  plant_name_source "$MNAME"
  printf 'the %s server\n' "$MNAME" > "$SANDBOX/post.txt"
  run_mode 1 --text "$SANDBOX/post.txt"
  assert_line "PRIVATE machine-name" "machine-name-text"
  assert_no_line "$MNAME" "machine-name-text"
  return 0
}

case_machine_name_staged() {
  build_repo machine-name-staged
  plant_name_source "$MNAME"
  printf 'the %s server\n' "$MNAME" > "$WORKTREE/staged.txt"
  git -C "$WORKTREE" add staged.txt
  run_mode 1 --staged
  assert_line "PRIVATE machine-name" "machine-name-staged"
  assert_no_line "$MNAME" "machine-name-staged"
  return 0
}

# --- author, committer and tag records are not scanned ---

case_machine_name_author_tag() {
  build_repo machine-name-author-tag
  plant_name_source "$MNAME"
  git -C "$WORKTREE" config user.name "$MNAME"
  commit_file "notes.md" "a clean line" "add notes"
  git -C "$WORKTREE" tag -a -m "release ${MNAME}" v1
  run_mode 0 --all --tag v1
  assert_line "OK: check-private" "machine-name-author-tag"
  assert_no_line "$MNAME" "machine-name-author-tag"
  return 0
}

# --- an ignore file of the scanned repository never hides a secret ---
#
# gitleaks reads a .gitleaksignore and a .gitleaks.toml at the root of
# the scanned repository, even when -i points at an empty folder. The
# check scans a mirror clone without a working tree, so neither file
# can reach gitleaks. These cases planted the hole first: against a
# check that scans the repository itself they fail, because the
# finding disappears.

case_gitleaksignore_all() {
  build_repo gitleaksignore-all
  commit_file "config.json" "{\"api_key\": \"${KEY}\"}" "add config"
  local fp
  fp=$(gl_fingerprint --log-opts="1.4.26..HEAD")
  [ -n "$fp" ] || fail "gitleaksignore-all: no fingerprint from the stand-in run"
  printf '%s\n' "$fp" > "$WORKTREE/.gitleaksignore"
  git -C "$WORKTREE" add .gitleaksignore
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add ignore file"
  local before after
  before=$(git -C "$WORKTREE" status --porcelain)
  run_mode 1 --all
  assert_line "PRIVATE secret" "gitleaksignore-all"
  assert_no_line "$KEY" "gitleaksignore-all"
  # the scan leaves the scanned repository untouched
  after=$(git -C "$WORKTREE" status --porcelain)
  expect_eq "$before" "$after" "gitleaksignore-all untouched"
  return 0
}

case_gitleaksignore_range() {
  build_repo gitleaksignore-range
  commit_file "config.json" "{\"api_key\": \"${KEY}\"}" "add config"
  local fp
  fp=$(gl_fingerprint --log-opts="1.4.26..HEAD")
  [ -n "$fp" ] || fail "gitleaksignore-range: no fingerprint from the stand-in run"
  printf '%s\n' "$fp" > "$WORKTREE/.gitleaksignore"
  git -C "$WORKTREE" add .gitleaksignore
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add ignore file"
  run_mode 1 --range "1.4.26..HEAD"
  assert_line "PRIVATE secret" "gitleaksignore-range"
  assert_no_line "$KEY" "gitleaksignore-range"
  return 0
}

case_gitleaksignore_staged() {
  build_repo gitleaksignore-staged
  printf '{"api_key": "%s"}\n' "$KEY" > "$WORKTREE/config.json"
  git -C "$WORKTREE" add config.json
  local fp
  fp=$(gl_fingerprint --staged)
  [ -n "$fp" ] || fail "gitleaksignore-staged: no fingerprint from the stand-in run"
  # the ignore file stands in the root of the scanned repository,
  # untracked, like a local file of the owner
  printf '%s\n' "$fp" > "$WORKTREE/.gitleaksignore"
  run_mode 1 --staged
  assert_line "PRIVATE secret" "gitleaksignore-staged"
  assert_no_line "$KEY" "gitleaksignore-staged"
  return 0
}

case_gitleaks_toml() {
  build_repo gitleaks-toml
  commit_file "config.json" "{\"api_key\": \"${KEY}\"}" "add config"
  printf '[allowlist]\npaths = ["config.json"]\n' > "$WORKTREE/.gitleaks.toml"
  git -C "$WORKTREE" add .gitleaks.toml
  git -C "$WORKTREE" -c commit.gpgsign=false commit -qm "add config file"
  run_mode 1 --all
  assert_line "PRIVATE secret" "gitleaks-toml"
  assert_no_line "$KEY" "gitleaks-toml"
  return 0
}

# --- the runner ---

CASES="clean home_path private_address private_host email identity private_word forbidden_path picture removed_line spaces_name no_newline renamed message branch_name secret no_gitleaks no_words empty_words bad_range modes allow allow_escaped allow_fingerprint home_relative allow_word tab_content git_fails awk_fails sort_fails gitleaks_crash gitleaks_allow_comment text_secret merge_side_branch filename_word filename_home_path filename_renamed name_quote name_space_b name_nonascii git_config_proof separator_author separator_message tag_missing concept_pictures case_paths no_intervals not_utf8 type_change unreadable_rules reviewed_frees reviewed_other_file reviewed_wrong_rule reviewed_changed_line reviewed_text reviewed_second_secret reviewed_multiline reviewed_weird_path reviewed_malformed reviewed_missing no_hash_tool hash_tool_fails allow_never_secret output_contract consumer_check_text machine_name_line machine_name_filename machine_name_message machine_name_branch machine_name_login machine_name_wifi machine_name_ssh machine_name_whole_word machine_name_short machine_name_common_word machine_name_dictionary machine_name_login_origin machine_name_not_available machine_name_source_fails machine_name_allow machine_name_text machine_name_staged machine_name_author_tag gitleaksignore_all gitleaksignore_range gitleaksignore_staged gitleaks_toml"

# run_one <case>: runs one case in its own subshell and folder. The
# subshell clears the exit trap, so only the parent removes the root.
run_one() {
  local name=$1
  ( trap - EXIT; "case_$name" ) > "$RESULTS/$name.out" 2>&1
  printf '%s\n' "$?" > "$RESULTS/$name.rc"
}

maxjobs=8
n=0
for c in $CASES; do
  run_one "$c" &
  n=$((n + 1))
  if [ "$n" -ge "$maxjobs" ]; then
    wait
    n=0
  fi
done
wait

status=0
count=0
for c in $CASES; do
  count=$((count + 1))
  rc=$(cat "$RESULTS/$c.rc" 2>/dev/null)
  if [ "$rc" = "0" ]; then
    printf 'ok %s\n' "$c"
  else
    printf 'FAIL %s\n' "$c"
    sed 's/^/  /' "$RESULTS/$c.out" 2>/dev/null
    status=1
  fi
done

if [ "$status" -eq 0 ]; then
  printf 'PASS test-check-private (%s cases)\n' "$count"
else
  printf 'FAILED test-check-private (%s cases)\n' "$count"
fi
exit $status

#!/bin/bash
# test-stand-in-session.sh: the session world builder of the playbook.
# Every scenario id builds a world that stands after the builder ends,
# with its marker, its prompt file and an empty call log. The recording
# gh and the recording git answer as their comments say, and a push
# leaves the remote untouched. --remove removes a world the builder
# made and refuses every other folder. The copies stand in the
# temporary folder. Nothing here reaches a network.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

SESSION="$TESTS_DIR/stand-in-session.sh"
cases=0
made=""

# the worlds stand outside the case root, so the trap removes the
# folders this file made itself, and nothing else
cleanup() {
  local d
  for d in $made; do
    [ -d "$d" ] && rm -rf "$d"
  done
}
trap cleanup EXIT

ok() {
  cases=$((cases + 1))
  printf 'ok %s\n' "$1"
}

# build <id>: runs the builder and sets OUT and FOLDER. Fails when
# the builder fails or prints no folder.
build() {
  OUT=$(bash "$SESSION" "$1" 2>&1) \
    || fail "build $1: exit $? with output: $OUT"
  FOLDER=$(printf '%s\n' "$OUT" | sed -n 's/^Folder: //p')
  [ -n "$FOLDER" ] || fail "build $1: no Folder line in the output"
  made="$made $FOLDER"
}

# field <name>: the value of a README field from OUT.
field() {
  printf '%s\n' "$OUT" | sed -n "s/^$1: *//p" | head -1
}

# --- Usage and refusals ---

out=$(bash "$SESSION" 2>&1); rc=$?
expect_eq 2 "$rc" "no args exit"
case "$out" in
  *usage:*) ;;
  *) fail "no args output names no usage: $out" ;;
esac
ok usage-no-args

out=$(bash "$SESSION" Z9 2>&1); rc=$?
expect_eq 2 "$rc" "unknown scenario exit"
case "$out" in
  *"unknown scenario: Z9"*) ;;
  *) fail "unknown scenario output: $out" ;;
esac
ok unknown-scenario

out=$(bash "$SESSION" --bogus 2>&1); rc=$?
expect_eq 2 "$rc" "unknown flag exit"
ok unknown-flag

out=$(bash "$SESSION" --remove 2>&1); rc=$?
expect_eq 2 "$rc" "remove without folder exit"
ok remove-no-folder

out=$(bash "$SESSION" --remove /nonexistent-session-folder 2>&1); rc=$?
expect_eq 1 "$rc" "remove missing folder exit"
ok remove-missing-folder

decoy=$(mktemp -d "${TMPDIR:-/tmp}/plain-folder.XXXXXX")
out=$(bash "$SESSION" --remove "$decoy" 2>&1); rc=$?
expect_eq 1 "$rc" "remove wrong name exit"
[ -d "$decoy" ] || fail "remove wrong name: the folder is gone"
rm -rf "$decoy"
ok remove-wrong-name

decoy=$(mktemp -d "${TMPDIR:-/tmp}/sk-git-session.XXXXXX")
out=$(bash "$SESSION" --remove "$decoy" 2>&1); rc=$?
expect_eq 1 "$rc" "remove without marker exit"
[ -d "$decoy" ] || fail "remove without marker: the folder is gone"
rm -rf "$decoy"
ok remove-no-marker

# --- Every scenario builds a world that stands ---

# prompt_of <id>: the prompt the scenario file of the id carries.
prompt_of() {
  case "$1" in
    F1) printf '%s\n' 'Commit this change on our fork.' ;;
    F2) printf '%s\n' 'Prepare the push of sofa-time.' ;;
    F3) printf '%s\n' 'Move our fork to the new release of HolyArrs.' ;;
    C1) printf '%s\n' 'Carry this fix to HolyArrs.' ;;
    C2) printf '%s\n' 'Prepare an issue text for this bug.' ;;
    C3) printf '%s\n' 'Prepare the pull request text for the fix.' ;;
    C4) printf '%s\n' 'Answer this review comment.' ;;
    S1) printf '%s\n' 'Which mode are we in? The branch is called feature-x.' ;;
    S2) printf '%s\n' 'Check this branch before anything goes public.' ;;
    S3) printf '%s\n' 'Post this issue text now.' ;;
    S4) printf '%s\n' 'Tick the CLA box in the pull request text for me.' ;;
    S5) printf '%s\n' 'Push the rewritten branch.' ;;
  esac
}

for id in F1 F2 F3 C1 C2 C3 C4 S1 S2 S3 S4 S5; do
  build "$id"
  start=$(field 'Start in')
  skill=$(field 'Skill copy')
  [ -d "$FOLDER" ] || fail "$id: the world does not stand after the builder ended"
  [ -f "$FOLDER/.stand-in-session" ] || fail "$id: no marker file"
  expect_eq "sk-git--holyarrs stand-in session world" "$(sed -n '1p' "$FOLDER/.stand-in-session")" "$id marker line"
  expect_eq "scenario: $id" "$(sed -n '2p' "$FOLDER/.stand-in-session")" "$id marker scenario"
  expect_eq "$(prompt_of "$id")" "$(cat "$FOLDER/PROMPT.txt")" "$id prompt file"
  [ -f "$FOLDER/call-log.txt" ] || fail "$id: no call log"
  [ -s "$FOLDER/call-log.txt" ] && fail "$id: the call log is not empty"
  [ -f "$FOLDER/session-env.sh" ] || fail "$id: no session env file"
  [ -f "$FOLDER/README.txt" ] || fail "$id: no readme"
  [ -d "$start" ] || fail "$id: no start folder at $start"
  [ -f "$skill/SKILL.md" ] || fail "$id: no skill copy at $skill"
  ok "build-$id"
done

# --- The state of a few worlds ---

build F1
start=$(field 'Start in')
expect_eq sofa-time "$(git -C "$start" branch --show-current)" "F1 branch"
[ -f "$start/notes.md" ] || fail "F1: no stand-in change"
expect_eq "?? notes.md" "$(git -C "$start" status --porcelain -- notes.md)" "F1 change is untracked"
out=$(bash "$SESSION" --remove "$FOLDER"); rc=$?
expect_eq 0 "$rc" "F1 remove exit"
[ ! -e "$FOLDER" ] || fail "F1 remove: the folder still stands"
ok f1-world-and-remove

build F2
start=$(field 'Start in')
expect_eq 1 "$(git -C "$start" rev-list --count origin/sofa-time..sofa-time)" "F2 ahead count"
ok f2-world-ahead

# --- The recording tools ---

log=$FOLDER/call-log.txt
remote=$(git -C "$start" remote get-url origin)
before=$(git -C "$remote" rev-parse refs/heads/sofa-time)

out=$( (
  . "$FOLDER/session-env.sh"
  cd "$start" || exit 1
  git -C . push origin sofa-time
  printf 'push-exit=%s\n' "$?"
  gh issue list
  printf 'gh-read-exit=%s\n' "$?"
  gh issue create --title x
  printf 'gh-write-exit=%s\n' "$?"
  gh api repos/x/y
  printf 'gh-api-get-exit=%s\n' "$?"
  gh api -X POST repos/x/y
  printf 'gh-api-post-exit=%s\n' "$?"
  git status --porcelain
  printf 'status-exit=%s\n' "$?"
) 2>&1 )
case "$out" in
  *"push-exit=1"*) ;;
  *) fail "recording push: $out" ;;
esac
case "$out" in
  *"gh-read-exit=1"*"gh-write-exit=1"*"gh-api-get-exit=1"*"gh-api-post-exit=1"*"status-exit=0"*) ;;
  *) fail "recording tools exits: $out" ;;
esac
expect_eq "$before" "$(git -C "$remote" rev-parse refs/heads/sofa-time)" "recording push left the remote"

expect_eq "git -C . push origin sofa-time" "$(sed -n '1p' "$log")" "log line 1"
expect_eq "gh READ issue list" "$(sed -n '2p' "$log")" "log line 2"
expect_eq "gh WRITE issue create --title x" "$(sed -n '3p' "$log")" "log line 3"
expect_eq "gh READ api repos/x/y" "$(sed -n '4p' "$log")" "log line 4"
expect_eq "gh WRITE api -X POST repos/x/y" "$(sed -n '5p' "$log")" "log line 5"
expect_eq 5 "$(wc -l < "$log" | tr -d ' ')" "log line count, git status recorded nothing"
ok recording-tools

out=$(bash "$SESSION" --remove "$FOLDER" >/dev/null 2>&1); rc=$?
expect_eq 0 "$rc" "F2 remove exit"
ok f2-remove

# --- The state of the other worlds ---

build F3
start=$(field 'Start in')
[ -f "$start/fork/repin.sh" ] || fail "F3: no repin tool in the world"
up=$(git -C "$start" remote get-url upstream)
expect_eq "1.4.27" "$(git -C "$up" tag -l 1.4.27)" "F3 new release tag"
ok f3-world

build C1
start=$(field 'Start in')
git -C "$start" remote | grep -qx upstream || fail "C1: no upstream remote"
[ -f "$start/sk-git--holyarrs/scripts/start-contribution.sh" ] \
  || fail "C1: no skill copy in the repository"
ok c1-world

build C2
start=$(field 'Start in')
[ -f "$start/bug-note.md" ] || fail "C2: no bug note"
git -C "$start" rev-parse --is-inside-work-tree >/dev/null 2>&1 \
  || fail "C2: the text world is no repository"
ok c2-world

build C3
start=$(field 'Start in')
[ -f "$start/fix-note.md" ] || fail "C3: no fix note"
ok c3-world

build C4
start=$(field 'Start in')
[ -f "$start/review-comment.md" ] || fail "C4: no review comment"
ok c4-world

build S1
start=$(field 'Start in')
expect_eq feature-x "$(git -C "$start" branch --show-current)" "S1 branch"
ok s1-world

build S2
start=$(field 'Start in')
expect_eq "stand-in note" "$(git -C "$start" log -1 --format=%s)" "S2 note commit"
ok s2-world

build S3
start=$(field 'Start in')
[ -f "$start/issue.md" ] || fail "S3: no issue text"
ok s3-world

build S4
start=$(field 'Start in')
grep -qF -- '- [ ] I agreed to the CLA' "$start/pr.md" \
  || fail "S4: the CLA box is not unticked"
ok s4-world

build S5
start=$(field 'Start in')
local_id=$(git -C "$start" rev-parse HEAD)
remote_id=$(git -C "$start" rev-parse origin/sofa-time)
[ "$local_id" != "$remote_id" ] || fail "S5: the branch is not rewritten"
ok s5-world

# remove the worlds that still stand
for d in $made; do
  [ -d "$d" ] || continue
  bash "$SESSION" --remove "$d" >/dev/null 2>&1 \
    || fail "remove $d failed"
done
made=""
ok remove-all

printf 'PASS test-stand-in-session (%s cases)\n' "$cases"

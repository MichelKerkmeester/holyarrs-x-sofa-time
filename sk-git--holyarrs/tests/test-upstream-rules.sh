#!/bin/bash
# test-upstream-rules.sh: the rules check on a stand-in upstream.
# Cases: clean, a changed rule file, a missing rule file, pin after a
# change, no upstream remote, start-contribution refuses when a rule
# file changed, and a lock file without a newline at its end. The
# cases are independent and run side by side, each in a sandbox folder
# of its own, and reach no network.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

cases=0

# The pinned paths, the same list as assets/upstream-rules.lock.
PINNED='.github/CONTRIBUTING.md
.github/PULL_REQUEST_TEMPLATE.md
.github/CLA.md
.github/SECURITY.md
.github/CODE_OF_CONDUCT.md
.github/ISSUE_TEMPLATE/bug_report.yml
.github/ISSUE_TEMPLATE/feature_request.yml
.github/ISSUE_TEMPLATE/config.yml
AGENTS.md
docs/dev/contributing.md
docs/dev/testing.md'

# write_standin_lock: a lock file in the skill copy that holds the sums
# of the made-up rule files of the stand-in upstream.
write_standin_lock() {
  local lock="$SKILLCOPY/assets/upstream-rules.lock"
  : > "$lock"
  local p s
  for p in $PINNED; do
    s=$(shasum -a 256 "$SANDBOX/seed/$p")
    s=${s%% *}
    printf '%s  %s\n' "$s" "$p" >> "$lock"
  done
}

# write_standin_private: a stand-in for check-private.sh with the same
# contract. Exit 0 is clean, 1 is a finding, 2 is STOP. It finds the
# words of HOLYARRS_PRIVATE_WORDS and prints no found value.
write_standin_private() {
  cat > "$SKILLCOPY/scripts/check-private.sh" <<'EOF'
#!/bin/bash
# Stand-in for check-private.sh with the same contract.
set -u
words=${HOLYARRS_PRIVATE_WORDS:-"$HOME/.config/holyarrs-git/private-words.txt"}
if [ ! -s "$words" ]; then
  printf 'STOP: no word list\n'
  exit 2
fi
repo=${1:-}
mode=${2:-}
val=${3:-}
scan=$(mktemp "${TMPDIR:-/tmp}/standin-private.XXXXXX") || exit 2
trap 'rm -f "$scan" "$scan.raw"' EXIT
case "$mode" in
  --text)
    if [ ! -f "$val" ]; then
      printf 'STOP: no text file\n'
      exit 2
    fi
    cat "$val" > "$scan"
    ;;
  --range)
    if ! git -C "$repo" diff --unified=0 "$val" > "$scan.raw" 2>/dev/null; then
      printf 'STOP: bad range\n'
      exit 2
    fi
    sed -n '/^+++/!s/^+//p' "$scan.raw" > "$scan"
    ;;
  --staged)
    if ! git -C "$repo" diff --cached --unified=0 > "$scan.raw" 2>/dev/null; then
      printf 'STOP: bad staged diff\n'
      exit 2
    fi
    sed -n '/^+++/!s/^+//p' "$scan.raw" > "$scan"
    ;;
  --all)
    rev=${val:-HEAD}
    if ! git -C "$repo" rev-parse --verify -q "$rev" >/dev/null 2>&1; then
      printf 'STOP: bad rev\n'
      exit 2
    fi
    if ! git -C "$repo" grep -h -i -F -f "$words" "$rev" > "$scan" 2>/dev/null; then
      : > "$scan"
    fi
    ;;
  *)
    printf 'STOP: bad mode\n'
    exit 2
    ;;
esac
out=$(awk -v wfile="$words" '
  BEGIN {
    while ((getline l < wfile) > 0) {
      if (l != "") w[n++] = tolower(l)
    }
  }
  {
    low = tolower($0)
    for (i = 0; i < n; i++) {
      if (index(low, w[i]) > 0) { print "PRIVATE private-word standin:" NR; next }
    }
  }
' "$scan")
if [ -n "$out" ]; then
  printf '%s\n' "$out"
  exit 1
fi
printf 'OK: check-private 0 commits, 0 files\n'
exit 0
EOF
  chmod +x "$SKILLCOPY/scripts/check-private.sh"
}

# build_rules_world: a stand-in upstream with made-up rule files, and a
# main repo on sofa-time with a fork commit. The skill is copied inside
# the main repo with a stand-in lock and a stand-in private check.
# Sets MAIN, UPSTREAM, SKILLCOPY and the script paths.
build_rules_world() {
  local seed="$SANDBOX/seed"
  git init -q "$seed"
  git -C "$seed" config user.name "Stand In"
  git -C "$seed" config user.email "stand-in@example.invalid"
  local p
  for p in $PINNED; do
    mkdir -p "$seed/$(dirname "$p")"
    printf 'stand-in rules for %s\n' "$p" > "$seed/$p"
  done
  mkdir -p "$seed/app/backend/internal/downloads"
  printf '// stand-in service\n' > "$seed/app/backend/internal/downloads/service.go"
  git -C "$seed" add .
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in rules"
  printf 'stand-in note\n' > "$seed/NOTES.md"
  git -C "$seed" add NOTES.md
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in note"
  git -C "$seed" branch -M main
  git -C "$seed" tag 9.9.9
  UPSTREAM="$SANDBOX/remotes/upstream.git"
  git clone -q --bare "$seed" "$UPSTREAM"

  MAIN="$SANDBOX/main"
  git clone -q "$UPSTREAM" "$MAIN"
  git -C "$MAIN" config user.name "Case Worker"
  git -C "$MAIN" config user.email "worker@example.invalid"
  git -C "$MAIN" checkout -q -b sofa-time
  mkdir -p "$MAIN/fork" "$MAIN/specs/004-x" "$MAIN/design-system" "$MAIN/.vibe"
  mkdir -p "$MAIN/app/backend/internal/core/database/migrations/fork"
  printf '# stand-in fork rules\n' > "$MAIN/fork/AGENTS.md"
  printf '# stand-in spec\n' > "$MAIN/specs/004-x/spec.md"
  printf '# stand-in design\n' > "$MAIN/design-system/DESIGN.md"
  printf 'stand-in hook\n' > "$MAIN/.vibe/hooks.toml"
  printf 'stand-in readme\n' > "$MAIN/.github/README.md"
  printf 'CREATE TABLE user_plays (\n  id INTEGER\n);\n' \
    > "$MAIN/app/backend/internal/core/database/migrations/fork/0001_plays.sql"
  # the root files of the fork, read from the asset list so that no
  # name stands in this test file
  local line
  while IFS= read -r line; do
    case "$line" in
      ''|'#'*|*/) continue ;;
    esac
    printf 'stand-in root file\n' > "$MAIN/$line"
  done < "$SKILL_ROOT/assets/fork-paths.txt"
  git -C "$MAIN" add .
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in fork commit"

  SKILLCOPY="$MAIN/sk-git--holyarrs"
  mkdir -p "$SKILLCOPY"
  cp -R "$SKILL_ROOT/." "$SKILLCOPY/"
  write_standin_lock
  write_standin_private
  CHECKRULES="$SKILLCOPY/scripts/check-upstream-rules.sh"
  STARTCONTRIB="$SKILLCOPY/scripts/start-contribution.sh"
  CHECKCONTRIB="$SKILLCOPY/scripts/check-contribution.sh"
  CHECKTEXT="$SKILLCOPY/scripts/check-text.sh"

  git -C "$MAIN" remote add upstream "$UPSTREAM"
  git -C "$MAIN" fetch -q upstream
}

# change_upstream <path> <content>: commits a change on the stand-in upstream.
change_upstream() {
  local c="$SANDBOX/upchange"
  rm -rf "$c"
  git clone -q "$UPSTREAM" "$c"
  git -C "$c" config user.name "Stand In"
  git -C "$c" config user.email "stand-in@example.invalid"
  printf '%s\n' "$2" > "$c/$1"
  git -C "$c" add "$1"
  git -C "$c" -c commit.gpgsign=false commit -qm "stand-in upstream change"
  git -C "$c" push -q origin main
}

# remove_upstream_file <path>: deletes a pinned file on the stand-in upstream.
remove_upstream_file() {
  local c="$SANDBOX/upchange"
  rm -rf "$c"
  git clone -q "$UPSTREAM" "$c"
  git -C "$c" config user.name "Stand In"
  git -C "$c" config user.email "stand-in@example.invalid"
  git -C "$c" rm -q "$1"
  git -C "$c" -c commit.gpgsign=false commit -qm "stand-in upstream removal"
  git -C "$c" push -q origin main
}

# assert_no_posts <case>: the stand-in gh recorded no posting call.
assert_no_posts() {
  if [ -f "$SANDBOX/gh-calls.log" ]; then
    if grep -q -E 'create|comment|edit|review|merge' "$SANDBOX/gh-calls.log"; then
      fail "$1: the stand-in gh recorded a posting call"
    fi
  fi
}

ok() {
  cases=$((cases + 1))
  printf 'ok %s\n' "$1"
}

# run_case <name> <function>: starts one case in a background subshell
# with a sandbox folder of its own, so independent cases run side by
# side. The subshell writes its exit code to a rc file, also when the
# case fails, and its output to a log file.
LOGDIR="$SANDBOX_ROOT/logs"
mkdir -p "$LOGDIR"
pids=""
case_names=""

run_case() {
  local name=$1
  shift
  case_names="$case_names $name"
  (
    export CASE_RC="$LOGDIR/$name.rc"
    trap 'echo $? > "$CASE_RC"' EXIT
    make_sandbox "case-$name"
    "$@"
  ) > "$LOGDIR/$name.log" 2>&1 &
  pids="$pids $!"
}

# collect_cases: waits for the parallel cases, prints their logs in
# order and fails the file when any case failed or wrote no rc file.
collect_cases() {
  local name rc status
  wait $pids
  status=0
  for name in $case_names; do
    cat "$LOGDIR/$name.log"
    rc=missing
    if [ -f "$LOGDIR/$name.rc" ]; then
      rc=$(cat "$LOGDIR/$name.rc")
    fi
    if [ "$rc" != 0 ]; then
      printf 'FAIL case %s (rc %s)\n' "$name" "$rc"
      status=1
    fi
    cases=$((cases + 1))
  done
  if [ "$status" != 0 ]; then
    exit 1
  fi
}

# case clean: the sums match and the upstream refs do not move
case_clean() {
  build_rules_world
  before=$(git -C "$UPSTREAM" for-each-ref)
  out=$(bash "$CHECKRULES" "$MAIN" 2>&1)
  rc=$?
  expect_eq 0 "$rc" "clean exit"
  expect_eq "OK: check-upstream-rules" "$out" "clean line"
  expect_eq "$before" "$(git -C "$UPSTREAM" for-each-ref)" "clean upstream refs"
  assert_no_posts clean
  ok clean
}

# case changed: a changed rule file prints CHANGED: and exits 1
case_changed() {
  build_rules_world
  change_upstream .github/CONTRIBUTING.md "stand-in changed rules"
  out=$(bash "$CHECKRULES" "$MAIN" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "changed exit"
  case "$out" in
    *"CHANGED: .github/CONTRIBUTING.md"*) ;;
    *) fail "changed line: $out" ;;
  esac
  ok changed
}

# case missing-file: a deleted rule file prints CHANGED: and exits 1
case_missing_file() {
  build_rules_world
  remove_upstream_file .github/CLA.md
  out=$(bash "$CHECKRULES" "$MAIN" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "missing-file exit"
  case "$out" in
    *"CHANGED: .github/CLA.md"*) ;;
    *) fail "missing-file line: $out" ;;
  esac
  ok missing-file
}

# case pin: --pin writes the new sums and the check passes after it
case_pin() {
  build_rules_world
  change_upstream .github/CONTRIBUTING.md "stand-in changed rules"
  out=$(bash "$CHECKRULES" "$MAIN" --pin 2>&1)
  rc=$?
  expect_eq 0 "$rc" "pin exit"
  case "$out" in
    *"OK: check-upstream-rules --pin"*) ;;
    *) fail "pin line: $out" ;;
  esac
  newsum=$(shasum -a 256 "$SANDBOX/upchange/.github/CONTRIBUTING.md")
  newsum=${newsum%% *}
  grep -q -F "$newsum" "$SKILLCOPY/assets/upstream-rules.lock" \
    || fail "pin did not write the new sum"
  out=$(bash "$CHECKRULES" "$MAIN" 2>&1)
  rc=$?
  expect_eq 0 "$rc" "pin recheck exit"
  ok pin
}

# case no-upstream: without the remote the check stops
case_no_upstream() {
  build_rules_world
  git -C "$MAIN" remote remove upstream
  out=$(bash "$CHECKRULES" "$MAIN" 2>&1)
  rc=$?
  expect_eq 2 "$rc" "no-upstream exit"
  case "$out" in
    "STOP: no upstream remote"*) ;;
    *) fail "no-upstream line: $out" ;;
  esac
  ok no-upstream
}

# case start-refuses: a changed rule file stops start-contribution
# before any work folder or branch is made
case_start_refuses() {
  build_rules_world
  change_upstream .github/CONTRIBUTING.md "stand-in changed rules"
  dir="$SANDBOX/contrib"
  out=$(bash "$STARTCONTRIB" "$MAIN" 7 fix "$dir" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "start-refuses exit"
  case "$out" in
    *"CHANGED: .github/CONTRIBUTING.md"*) ;;
    *) fail "start-refuses line: $out" ;;
  esac
  [ ! -e "$dir" ] || fail "start-refuses made the work folder"
  [ -z "$(git -C "$MAIN" branch --list 'contrib/*')" ] \
    || fail "start-refuses made a branch"
  assert_no_posts start-refuses
  ok start-refuses
}

# case lock-no-newline: a lock file without a newline at its end still
# checks its last entry, so a changed last file cannot pass
case_lock_no_newline() {
  build_rules_world
  change_upstream docs/dev/testing.md "stand-in changed testing rules"
  lock="$SKILLCOPY/assets/upstream-rules.lock"
  printf '%s' "$(cat "$lock")" > "$lock"
  out=$(bash "$CHECKRULES" "$MAIN" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "lock-no-newline exit: $out"
  case "$out" in
    *"CHANGED: docs/dev/testing.md"*) ;;
    *) fail "lock-no-newline line: $out" ;;
  esac
  ok lock-no-newline
}

run_case clean case_clean
run_case changed case_changed
run_case missing-file case_missing_file
run_case pin case_pin
run_case no-upstream case_no_upstream
run_case start-refuses case_start_refuses
run_case lock-no-newline case_lock_no_newline

collect_cases

printf 'PASS test-upstream-rules (%d cases)\n' "$cases"

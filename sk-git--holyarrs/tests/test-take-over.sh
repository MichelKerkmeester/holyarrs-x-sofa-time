#!/bin/bash
# test-take-over.sh: the take-over recipe on stand-ins. A fix travels
# from stand-in sofa-time to a clean branch at upstream/main with one
# commit and nothing of fork/, specs/ or design-system/. The cases are
# independent and run side by side, each in a sandbox folder of its
# own, and reach no network.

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

# build_min_world: a minimum repo for the argument cases, which stop
# before the rules check. Sets MAIN and STARTCONTRIB.
build_min_world() {
  MAIN="$SANDBOX/main"
  git init -q "$MAIN"
  git -C "$MAIN" config user.name "Case Worker"
  git -C "$MAIN" config user.email "worker@example.invalid"
  printf 'stand-in\n' > "$MAIN/VERSION"
  git -C "$MAIN" add VERSION
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in main"
  STARTCONTRIB="$SKILL_ROOT/scripts/start-contribution.sh"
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

# case take-over: the recipe carries a fix to a clean branch
case_take_over() {
  build_rules_world

  # the fix on sofa-time touches one upstream file
  printf '// stand-in service\n// the fix holds\n' \
    > "$MAIN/app/backend/internal/downloads/service.go"
  git -C "$MAIN" add app/backend/internal/downloads/service.go
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  FIXSHA=$(git -C "$MAIN" rev-parse HEAD)

  before=$(git -C "$UPSTREAM" for-each-ref)
  dir="$SANDBOX/contrib"
  out=$(bash "$STARTCONTRIB" "$MAIN" 7 grab-reason "$dir" 2>&1)
  rc=$?
  expect_eq 0 "$rc" "start exit: $out"
  case "$out" in
    *"OK: start-contribution contrib/7-grab-reason"*) ;;
    *) fail "start line: $out" ;;
  esac
  expect_eq "contrib/7-grab-reason" "$(git -C "$dir" symbolic-ref --short HEAD)" "branch name"
  expect_eq "$(git -C "$MAIN" rev-parse upstream/main)" "$(git -C "$dir" rev-parse HEAD)" "branch base"

  # apply the fix with the recipe command, in two steps so that no exit
  # code hides in a pipe
  git -C "$dir" show --format= "$FIXSHA" -- . ':(exclude)fork' ':(exclude)specs' ':(exclude)design-system' \
    > "$SANDBOX/fix.patch" || fail "show failed"
  git -C "$dir" apply --3way --index "$SANDBOX/fix.patch" || fail "apply failed"
  git -C "$dir" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed" \
    || fail "commit failed"

  expect_eq 1 "$(git -C "$dir" rev-list --count upstream/main..HEAD)" "one commit"
  git -C "$dir" diff --name-only upstream/main..HEAD > "$SANDBOX/branchpaths" \
    || fail "diff failed"
  leftover=$(grep -E '^(fork/|sk-|specs/|design-system/)' "$SANDBOX/branchpaths" || :)
  expect_eq "" "$leftover" "fork paths on the branch"

  out=$(bash "$CHECKCONTRIB" "$dir" 7 2>&1)
  rc=$?
  expect_eq 0 "$rc" "check exit: $out"
  expect_eq "OK: check-contribution" "$out" "check line"
  expect_eq "$before" "$(git -C "$UPSTREAM" for-each-ref)" "upstream refs"
  assert_no_posts take-over
  ok take-over
}

# case exclude-fork: the recipe excludes keep our folders out of the patch
case_exclude_fork() {
  build_rules_world

  # the fix touches an upstream file and a fork file
  printf '// stand-in service\n// the fix holds\n' \
    > "$MAIN/app/backend/internal/downloads/service.go"
  printf '# stand-in fork rules\n# changed by the fix\n' > "$MAIN/fork/AGENTS.md"
  git -C "$MAIN" add app/backend/internal/downloads/service.go fork/AGENTS.md
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  FIXSHA=$(git -C "$MAIN" rev-parse HEAD)

  dir="$SANDBOX/contrib"
  bash "$STARTCONTRIB" "$MAIN" 8 grab-reason "$dir" >/dev/null 2>&1 \
    || fail "start failed"
  git -C "$dir" show --format= "$FIXSHA" -- . ':(exclude)fork' ':(exclude)specs' ':(exclude)design-system' \
    > "$SANDBOX/fix.patch" || fail "show failed"
  git -C "$dir" apply --3way --index "$SANDBOX/fix.patch" || fail "apply failed"
  git -C "$dir" diff --cached --name-only > "$SANDBOX/staged" || fail "staged diff failed"
  leftover=$(grep -E '^(fork/|sk-|specs/|design-system/)' "$SANDBOX/staged" || :)
  expect_eq "" "$leftover" "staged fork paths"
  git -C "$dir" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed" \
    || fail "commit failed"
  out=$(bash "$CHECKCONTRIB" "$dir" 8 2>&1)
  rc=$?
  expect_eq 0 "$rc" "check exit: $out"
  ok exclude-fork
}

# case dir-inside: the work folder may not stand inside the repository
case_dir_inside() {
  build_min_world
  out=$(bash "$STARTCONTRIB" "$MAIN" 7 fix "$MAIN/contrib" 2>&1)
  rc=$?
  expect_eq 2 "$rc" "dir-inside exit"
  case "$out" in
    "STOP: the work folder is inside the repository"*) ;;
    *) fail "dir-inside line: $out" ;;
  esac
  ok dir-inside
}

# case bad-issue: the issue must be a number
case_bad_issue() {
  build_min_world
  out=$(bash "$STARTCONTRIB" "$MAIN" abc fix "$SANDBOX/contrib" 2>&1)
  rc=$?
  expect_eq 2 "$rc" "bad-issue exit"
  case "$out" in
    "STOP: the issue is not a number"*) ;;
    *) fail "bad-issue line: $out" ;;
  esac
  ok bad-issue
}

run_case take-over case_take_over
run_case exclude-fork case_exclude_fork
run_case dir-inside case_dir_inside
run_case bad-issue case_bad_issue

collect_cases

printf 'PASS test-take-over (%d cases)\n' "$cases"

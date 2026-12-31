#!/bin/bash
# test-workflows.sh: the workflow table check and the live read, each
# on a stand-in repository and a stand-in gh.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

CHECK="$SKILL_ROOT/scripts/check-workflows.sh"
cases=0

# the eleven files of the table, as empty stand-in files
make_workflow_files() {
  mkdir -p "$WORKTREE/.github/workflows"
  for n in build.yml cla.yml codeql.yml desk.yml linux.yml lock.yml release.yml scorecard.yml sign.yml synology.yml updates.yml; do
    : > "$WORKTREE/.github/workflows/$n"
  done
}

# a minimal work tree is enough: the check reads a folder and a table
make_tree() {
  make_sandbox "$1"
  git init -q "$SANDBOX/w"
  WORKTREE="$SANDBOX/w"
}

# standin_gh: the recording stand-in with an answer folder
standin_gh() {
  export GH_CALLS_LOG="$SANDBOX/gh-calls.log"
  export GH_ANSWERS_DIR="$SANDBOX/answers"
  mkdir -p "$GH_ANSWERS_DIR"
  cp "$TESTS_DIR/standin-gh" "$SANDBOX/bin/gh"
  chmod +x "$SANDBOX/bin/gh"
  : > "$GH_CALLS_LOG"
}

LIVE_KEY="api_repos_owner_repo_actions_workflows?per_page=100"

# write_live_answer <state for build.yml> [total_count] [dynamic]:
# the GET answer for the live read, under the per_page key. With
# "dynamic" it adds the workflows GitHub itself runs, which are meant
# to be on.
write_live_answer() {
  python3 - "$GH_ANSWERS_DIR/$LIVE_KEY" "$1" "${2:-}" "${3:-}" <<'EOF'
import json, sys
path, state, total, dynamic = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
names = ["build.yml", "cla.yml", "codeql.yml", "desk.yml", "linux.yml", "lock.yml",
         "release.yml", "scorecard.yml", "sign.yml", "synology.yml", "updates.yml"]
workflows = []
for n in names:
    s = "disabled_manually"
    if n == "build.yml":
        s = state
    workflows.append({"name": n, "path": ".github/workflows/" + n, "state": s})
if dynamic == "dynamic":
    workflows.append({"name": "Dependabot", "path": "dynamic/dependabot", "state": "active"})
    workflows.append({"name": "CodeQL", "path": "dynamic/codeql-default-setup", "state": "active"})
count = int(total) if total else len(workflows)
open(path, "w").write(json.dumps({"total_count": count, "workflows": workflows}))
EOF
}

# every file of the table has a row
make_tree files-pass
make_workflow_files
out=$(bash "$CHECK" "$WORKTREE" 2>&1)
rc=$?
expect_eq 0 "$rc" "files-pass exit"
expect_eq "OK: check-workflows" "$out" "files-pass line"
cases=$((cases + 1))
printf 'ok files-pass\n'

# a file without a row stops the check
make_tree new-file
make_workflow_files
: > "$WORKTREE/.github/workflows/zz-new.yml"
out=$(bash "$CHECK" "$WORKTREE" 2>&1)
rc=$?
expect_eq 1 "$rc" "new-file exit"
expect_eq "STOP: new workflow zz-new.yml" "$out" "new-file line"
cases=$((cases + 1))
printf 'ok new-file\n'

# --live with every workflow disabled_manually prints no ON line, and
# the workflows GitHub itself runs under dynamic/ are not listed
make_tree live-off
make_workflow_files
standin_gh
write_live_answer disabled_manually "" dynamic
out=$(bash "$CHECK" "$WORKTREE" --live owner/repo 2>&1)
rc=$?
expect_eq 0 "$rc" "live-off exit"
if printf '%s\n' "$out" | grep -q '^ON: '; then
  fail "live-off: an ON line was printed"
fi
expect_eq "OK: check-workflows" "$(printf '%s\n' "$out" | tail -1)" "live-off last line"
expect_eq "READ api repos/owner/repo/actions/workflows?per_page=100" "$(cat "$GH_CALLS_LOG")" "live-off gh record"
cases=$((cases + 1))
printf 'ok live-off\n'

# --live with one workflow active prints its ON line, and no ON line
# for a disabled workflow or a dynamic path
make_tree live-on
make_workflow_files
standin_gh
write_live_answer active "" dynamic
out=$(bash "$CHECK" "$WORKTREE" --live owner/repo 2>&1)
rc=$?
expect_eq 0 "$rc" "live-on exit"
expect_eq "ON: build.yml" "$(printf '%s\n' "$out" | grep '^ON: ')" "live-on ON lines"
expect_eq "OK: check-workflows" "$(printf '%s\n' "$out" | tail -1)" "live-on last line"
cases=$((cases + 1))
printf 'ok live-on\n'

# --live when gh cannot answer stops the check
make_tree live-fail
make_workflow_files
standin_gh
out=$(bash "$CHECK" "$WORKTREE" --live owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "live-fail exit"
printf '%s\n' "$out" | grep -q '^STOP: ' || fail "live-fail: no STOP line"
cases=$((cases + 1))
printf 'ok live-fail\n'

# --live with an answer that holds no workflows list stops the check
make_tree live-no-list
make_workflow_files
standin_gh
printf '{"message": "Not Found"}' > "$GH_ANSWERS_DIR/$LIVE_KEY"
out=$(bash "$CHECK" "$WORKTREE" --live owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "live-no-list exit"
printf '%s\n' "$out" | grep -q '^STOP: ' || fail "live-no-list: no STOP line"
if printf '%s\n' "$out" | grep -q '^OK: '; then
  fail "live-no-list: an OK line was printed"
fi
cases=$((cases + 1))
printf 'ok live-no-list\n'

# --live stops when total_count is larger than the entries read, because
# the answer is one page of a longer list
make_tree live-paged
make_workflow_files
standin_gh
write_live_answer disabled_manually 40
out=$(bash "$CHECK" "$WORKTREE" --live owner/repo 2>&1)
rc=$?
expect_eq 1 "$rc" "live-paged exit"
printf '%s\n' "$out" | grep -q '^STOP: ' || fail "live-paged: no STOP line"
if printf '%s\n' "$out" | grep -q '^OK: '; then
  fail "live-paged: an OK line was printed"
fi
cases=$((cases + 1))
printf 'ok live-paged\n'

printf 'PASS test-workflows (%s cases)\n' "$cases"

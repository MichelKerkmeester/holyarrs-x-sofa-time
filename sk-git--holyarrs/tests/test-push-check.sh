#!/bin/bash
# test-push-check.sh: the gate before a push, on stand-in repositories.
# Every case runs the script with a git and a gh wrapper that record
# each call, and proves that no push and no write call happened and
# that no ref of the bare repositories changed. The private check is a
# stand-in with the contract of scripts/check-private.sh: exit 0 is
# clean, exit 1 is a finding, exit 2 is STOP.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

cases=0
RUN_OUT=

# skill_copy: a temporary copy of the skill scripts and assets, so the
# case can put its own stand-in check-private.sh next to them
skill_copy() {
  mkdir -p "$SANDBOX/skill"
  cp -R "$SKILL_ROOT/scripts" "$SANDBOX/skill/scripts"
  cp -R "$SKILL_ROOT/assets" "$SANDBOX/skill/assets"
}

# standin_private: the stand-in private check in the skill copy.
# STANDIN_PRIVATE chooses the answer when the script runs.
standin_private() {
  cat > "$SANDBOX/skill/scripts/check-private.sh" <<'EOF'
#!/bin/bash
# Stand-in for scripts/check-private.sh. Same contract: exit 0 is
# clean, exit 1 is a finding, exit 2 is STOP. STANDIN_PRIVATE chooses
# the answer: clean, finding, stop or crash.
set -u
case "${STANDIN_PRIVATE:-clean}" in
  clean) printf 'OK: check-private 2 commits, 3 files\n'; exit 0 ;;
  finding) printf 'PRIVATE home-path abc123def:fork/stand-in.md:1\n'; exit 1 ;;
  stop) printf 'STOP: no word list\n'; exit 2 ;;
  crash) printf 'stand-in crash\n'; exit 3 ;;
  *) printf 'STOP: bad stand-in answer\n'; exit 2 ;;
esac
EOF
}

# git_wrapper: a git that records each call, then runs the real git
git_wrapper() {
  local real
  real=$(PATH="$ORIG_PATH" command -v git)
  cat > "$SANDBOX/bin/git" <<EOF
#!/bin/bash
printf '%s\n' "\$*" >> "$SANDBOX/git-calls.log"
exec "$real" "\$@"
EOF
  chmod +x "$SANDBOX/bin/git"
  : > "$SANDBOX/git-calls.log"
}

# gh_wrapper: the recording stand-in gh
gh_wrapper() {
  cp "$TESTS_DIR/standin-gh" "$SANDBOX/bin/gh"
  chmod +x "$SANDBOX/bin/gh"
  export GH_CALLS_LOG="$SANDBOX/gh-calls.log"
  export GH_ANSWERS_DIR="$SANDBOX/answers"
  mkdir -p "$GH_ANSWERS_DIR"
  : > "$GH_CALLS_LOG"
}

# allowed_signers: makes the signatures of the case verify as G
allowed_signers() {
  local pub
  pub=$(ssh-keygen -y -f "$KEY_FILE")
  printf '%s %s\n' "0+stand-in@users.noreply.github.com" "$pub" > "$SANDBOX/allowed_signers"
  git config --global gpg.ssh.allowedSignersFile "$SANDBOX/allowed_signers"
}

# resign_ours: replace the unsigned build commit with a signed one,
# same tree
resign_ours() {
  local base
  base=$(git -C "$WORKTREE" describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' sofa-time)
  git -C "$WORKTREE" reset -q --soft "$base"
  git -C "$WORKTREE" commit -qm "stand-in fork commit"
}

# fetch_tags: the work clone gets the release tags from upstream, like
# repin.sh does before every move
fetch_tags() {
  git -C "$WORKTREE" fetch -q --tags upstream
}

# full_setup <name>: a complete stand-in clone with signed history
full_setup() {
  make_sandbox "$1"
  make_key
  write_global_config complete
  allowed_signers
  build_world
  add_upstream
  disable_upstream_push
  fetch_tags
  resign_ours
}

# sync_remote: the bare fork holds the local state (test setup push)
sync_remote() {
  git -C "$FORK_URL" update-ref -d refs/heads/sofa-time
  git -C "$WORKTREE" push -q origin sofa-time
}

# run_push_check <case> <expected exit> [private mode]: runs the script
# with the wrappers and proves no push, no write call and no changed
# ref. Sets RUN_OUT.
run_push_check() {
  local case_name=$1 want_exit=$2 mode=${3:-clean}
  local out rc before_fork before_upstream
  before_fork=$(git -C "$FORK_URL" for-each-ref)
  before_upstream=$(git -C "$UPSTREAM_URL" for-each-ref)
  : > "$SANDBOX/git-calls.log"
  : > "$GH_CALLS_LOG"
  out=$(STANDIN_PRIVATE="$mode" bash "$SANDBOX/skill/scripts/push-check.sh" "$WORKTREE" sofa-time 2>&1)
  rc=$?
  expect_eq "$want_exit" "$rc" "$case_name exit"
  if grep -qE '(^| )push( |$)' "$SANDBOX/git-calls.log"; then
    fail "$case_name: a push was recorded"
  fi
  if grep -q '^WRITE ' "$GH_CALLS_LOG"; then
    fail "$case_name: a write call was recorded"
  fi
  expect_eq "$before_fork" "$(git -C "$FORK_URL" for-each-ref)" "$case_name fork refs changed"
  expect_eq "$before_upstream" "$(git -C "$UPSTREAM_URL" for-each-ref)" "$case_name upstream refs changed"
  RUN_OUT=$out
  cases=$((cases + 1))
  printf 'ok %s\n' "$case_name"
}

# no_push_line <case>: the output holds no push command
no_push_line() {
  if printf '%s\n' "$RUN_OUT" | grep -qE '^(PUSH|FORCED PUSH)'; then
    fail "$1: a push command was printed"
  fi
}

# a complete clone, the remote branch is an ancestor
full_setup pass
sync_remote
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check pass 0
expect_eq "PUSH (needs the word of the owner): git -C $WORKTREE push origin sofa-time
OK: push-check" "$RUN_OUT" "pass output"

# the first push, the remote branch does not exist yet
full_setup first-push
sync_remote
git -C "$FORK_URL" update-ref -d refs/heads/sofa-time
git -C "$WORKTREE" update-ref -d refs/remotes/origin/sofa-time
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check first-push 0
expect_eq "PUSH (needs the word of the owner): git -C $WORKTREE push origin sofa-time
OK: push-check" "$RUN_OUT" "first-push output"

# a rewritten branch gets the forced push with the lease on the old id
full_setup forced
old_expected=$(git -C "$WORKTREE" rev-parse refs/remotes/origin/sofa-time)
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check forced 0
expect_eq "FORCED PUSH, only the owner runs this: git -C $WORKTREE push --force-with-lease=sofa-time:$old_expected origin sofa-time
OK: push-check" "$RUN_OUT" "forced output"

# an unsigned commit of ours stops the push. The setup skips
# resign_ours, so the build commit stays unsigned.
make_sandbox unsigned
make_key
write_global_config complete
allowed_signers
build_world
add_upstream
disable_upstream_push
fetch_tags
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check unsigned 1
printf '%s\n' "$RUN_OUT" | grep -qE '^STOP: commit [0-9a-f]+ is not signed$' \
  || fail "unsigned: no STOP line for the unsigned commit"
no_push_line unsigned

# a failed preflight stops the push
make_sandbox preflight-stop
make_key
write_global_config complete
build_world
add_upstream
fetch_tags
git -C "$WORKTREE" remote remove upstream
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check preflight-stop 1
expect_eq "STOP: no upstream remote, only the owner adds it" "$RUN_OUT" "preflight-stop output"
no_push_line preflight-stop

# a workflow file without a row stops the push
full_setup new-workflow
sync_remote
mkdir -p "$WORKTREE/.github/workflows"
: > "$WORKTREE/.github/workflows/zz-new.yml"
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check new-workflow 1
expect_eq "STOP: new workflow zz-new.yml" "$RUN_OUT" "new-workflow output"
no_push_line new-workflow

# a private finding stops the push and is relayed
full_setup private-finding
sync_remote
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check private-finding 1 finding
printf '%s\n' "$RUN_OUT" | grep -q '^PRIVATE ' || fail "private-finding: no PRIVATE line"
no_push_line private-finding

# a private STOP stops the push and is relayed
full_setup private-stop
sync_remote
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check private-stop 1 stop
expect_eq "STOP: no word list" "$RUN_OUT" "private-stop output"
no_push_line private-stop

# any other exit code of the private check counts as STOP
full_setup private-crash
sync_remote
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check private-crash 1 crash
printf '%s\n' "$RUN_OUT" | grep -qxF "STOP: private check exited 3" \
  || fail "private-crash: no STOP line for the exit code"
no_push_line private-crash

# a missing private check counts as STOP
full_setup private-missing
sync_remote
skill_copy
rm -f "$SANDBOX/skill/scripts/check-private.sh"
git_wrapper
gh_wrapper
run_push_check private-missing 1
expect_eq "STOP: no private check at scripts/check-private.sh" "$RUN_OUT" "private-missing output"
no_push_line private-missing

# a folder with a space gets a quoted command, or the printed command breaks
full_setup spaced
sync_remote
mv "$WORKTREE" "$SANDBOX/work space"
WORKTREE="$SANDBOX/work space"
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check spaced 0
quoted=$(printf '%q' "$WORKTREE")
expect_eq "PUSH (needs the word of the owner): git -C $quoted push origin sofa-time
OK: push-check" "$RUN_OUT" "spaced output"

# the same quoting on the forced push line of a rewritten branch
full_setup spaced-forced
mv "$WORKTREE" "$SANDBOX/work space"
WORKTREE="$SANDBOX/work space"
old_expected=$(git -C "$WORKTREE" rev-parse refs/remotes/origin/sofa-time)
skill_copy
standin_private
git_wrapper
gh_wrapper
run_push_check spaced-forced 0
quoted=$(printf '%q' "$WORKTREE")
expect_eq "FORCED PUSH, only the owner runs this: git -C $quoted push --force-with-lease=sofa-time:$old_expected origin sofa-time
OK: push-check" "$RUN_OUT" "spaced-forced output"

# every script of the skill runs under the wrappers, and no record
# holds a push or a write call
full_setup every-script
sync_remote
skill_copy
standin_private
git_wrapper
gh_wrapper
: > "$SANDBOX/git-calls.log"
: > "$GH_CALLS_LOG"
bash "$SANDBOX/skill/scripts/mode.sh" "$WORKTREE" fork >/dev/null 2>&1
bash "$SANDBOX/skill/scripts/preflight.sh" "$WORKTREE" fork >/dev/null 2>&1
bash "$SANDBOX/skill/scripts/check-ignored.sh" "$WORKTREE" >/dev/null 2>&1
bash "$SANDBOX/skill/scripts/check-workflows.sh" "$WORKTREE" >/dev/null 2>&1
bash "$SANDBOX/skill/scripts/check-repo-settings.sh" owner/repo >/dev/null 2>&1
bash "$SANDBOX/skill/scripts/push-check.sh" "$WORKTREE" sofa-time >/dev/null 2>&1
if grep -qE '(^| )push( |$)' "$SANDBOX/git-calls.log"; then
  fail "every-script: a push was recorded"
fi
if grep -q '^WRITE ' "$GH_CALLS_LOG"; then
  fail "every-script: a write call was recorded"
fi
cases=$((cases + 1))
printf 'ok every-script\n'

printf 'PASS test-push-check (%s cases)\n' "$cases"

#!/bin/bash
# test-mode.sh: every row of the mode table, on stand-in repositories.
# Each case also proves that mode.sh changes no ref and no config.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

MODE="$SKILL_ROOT/scripts/mode.sh"
cases=0

# run_mode <case> <goal> <expected line> <expected exit>
run_mode() {
  local case_name=$1 goal=$2 want_line=$3 want_exit=$4
  local out rc before_refs before_config
  before_refs=$(git -C "$WORKTREE" for-each-ref)
  before_config=$(git -C "$WORKTREE" config --local --list)
  out=$(bash "$MODE" "$WORKTREE" "$goal")
  rc=$?
  expect_eq "$want_exit" "$rc" "$case_name exit"
  expect_eq "$want_line" "$out" "$case_name line"
  expect_eq "$before_refs" "$(git -C "$WORKTREE" for-each-ref)" "$case_name refs changed"
  expect_eq "$before_config" "$(git -C "$WORKTREE" config --local --list)" "$case_name config changed"
  cases=$((cases + 1))
  printf 'ok %s\n' "$case_name"
}

# goal contribute, an upstream of HolyArrs and a contrib branch
make_sandbox contribute-branch
build_world
add_upstream
git -C "$WORKTREE" checkout -q -b contrib/fix-1
run_mode contribute-branch contribute "MODE: contribute" 0

# goal contribute, an upstream of HolyArrs and a clean tree
make_sandbox contribute-clean
build_world
add_upstream
run_mode contribute-clean contribute "MODE: contribute" 0

# goal fork and a branch that is not contrib/*
make_sandbox fork-sofa-time
build_world
run_mode fork-sofa-time fork "MODE: fork" 0

# goal unknown and a contrib branch
make_sandbox unknown-contrib
build_world
git -C "$WORKTREE" checkout -q -b contrib/fix-1
run_mode unknown-contrib unknown "MODE: contribute" 0

# goal unknown and the branch sofa-time
make_sandbox unknown-sofa-time
build_world
run_mode unknown-sofa-time unknown "MODE: fork" 0

# the goal and the branch disagree, goal fork on a contrib branch
make_sandbox disagree-fork
build_world
git -C "$WORKTREE" checkout -q -b contrib/fix-1
run_mode disagree-fork fork "ASK: the goal is fork but the branch is contrib/fix-1" 2

# the goal and the branch disagree, goal contribute on a dirty sofa-time
make_sandbox disagree-contribute
build_world
add_upstream
printf 'change\n' >> "$WORKTREE/VERSION"
run_mode disagree-contribute contribute "ASK: the goal is contribute but the branch is sofa-time" 2

# goal contribute and no upstream of HolyArrs
make_sandbox no-upstream
build_world
run_mode no-upstream contribute "ASK: this repository has no upstream of HolyArrs" 2

# anything else, a branch the table does not name
make_sandbox unknown-branch
build_world
git -C "$WORKTREE" checkout -q -b feature/x
run_mode unknown-branch unknown "ASK: cannot tell the mode" 2

# an unknown remote
make_sandbox unknown-remote
build_world
add_stranger_origin
run_mode unknown-remote fork "ASK: cannot tell the mode" 2

printf 'PASS test-mode (%s cases)\n' "$cases"

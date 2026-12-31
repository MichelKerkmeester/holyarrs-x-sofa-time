#!/bin/bash
# test-preflight.sh: every stop of the preflight table and a complete
# stand-in clone that passes in both modes.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

PREFLIGHT="$SKILL_ROOT/scripts/preflight.sh"
cases=0

# run_preflight <case> <mode> <expected line> <expected exit>
run_preflight() {
  local case_name=$1 mode=$2 want_line=$3 want_exit=$4
  local out rc
  out=$(bash "$PREFLIGHT" "$WORKTREE" "$mode")
  rc=$?
  expect_eq "$want_exit" "$rc" "$case_name exit"
  expect_eq "$want_line" "$out" "$case_name line"
  cases=$((cases + 1))
  printf 'ok %s\n' "$case_name"
}

# complete_case <name>: a case with the key, the complete account, the
# world, an upstream with push switched off and origin as our fork
complete_case() {
  make_sandbox "$1"
  make_key
  write_global_config complete
  build_world
  add_upstream
  disable_upstream_push
}

# no upstream remote
make_sandbox no-upstream
make_key
write_global_config complete
build_world
run_preflight no-upstream fork "STOP: no upstream remote, only the owner adds it" 1

# push to upstream is not switched off
make_sandbox push-not-off
make_key
write_global_config complete
build_world
add_upstream
run_preflight push-not-off fork "STOP: push to upstream is not switched off" 1

# origin is not our public fork
complete_case origin-stranger
add_stranger_origin
run_preflight origin-stranger fork "STOP: origin is not our public fork" 1

# commit signing is not set up, both settings missing
make_sandbox no-signing
make_key
write_global_config no-signing
build_world
add_upstream
disable_upstream_push
run_preflight no-signing fork "STOP: commit signing is not set up: set commit.gpgsign and user.signingkey" 1

# commit signing is not set up, the key is missing
make_sandbox no-key
make_key
write_global_config no-key
build_world
add_upstream
disable_upstream_push
run_preflight no-key fork "STOP: commit signing is not set up: set commit.gpgsign and user.signingkey" 1

# the commit address is not a noreply address
make_sandbox bad-email
make_key
write_global_config bad-email
build_world
add_upstream
disable_upstream_push
run_preflight bad-email fork "STOP: commit address is not a noreply address" 1

# specs/ is ignored in fork mode
complete_case specs-ignored
printf '/specs\n' > "$WORKTREE/.git/info/exclude"
run_preflight specs-ignored fork "STOP: specs/ is ignored: add the line !/specs/ to .git/info/exclude" 1

# the same ignore does not stop contribute mode
complete_case contribute-specs-ignored
printf '/specs\n' > "$WORKTREE/.git/info/exclude"
run_preflight contribute-specs-ignored contribute "OK: preflight contribute" 0

# a complete stand-in clone passes in fork mode
complete_case pass-fork
run_preflight pass-fork fork "OK: preflight fork" 0

# a complete stand-in clone passes in contribute mode
complete_case pass-contribute
run_preflight pass-contribute contribute "OK: preflight contribute" 0

printf 'PASS test-preflight (%s cases)\n' "$cases"

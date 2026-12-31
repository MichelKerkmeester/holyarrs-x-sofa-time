#!/bin/bash
# test-check-ignored.sh: the probe rows, the tracked file check and the
# ignored file listing, each on a stand-in repository.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

CHECK="$SKILL_ROOT/scripts/check-ignored.sh"
cases=0

# run_check <case> <expected line> <expected exit>
# The expected line is the whole output for a stop, and the last line
# for a pass.
run_check() {
  local case_name=$1 want_line=$2 want_exit=$3
  local out rc
  out=$(bash "$CHECK" "$WORKTREE")
  rc=$?
  expect_eq "$want_exit" "$rc" "$case_name exit"
  if [ "$want_exit" = "0" ]; then
    expect_eq "$want_line" "$(printf '%s\n' "$out" | tail -1)" "$case_name last line"
  else
    expect_eq "$want_line" "$out" "$case_name line"
  fi
  cases=$((cases + 1))
  printf 'ok %s\n' "$case_name"
}

# a complete stand-in clone passes
make_sandbox pass
build_world
run_check pass "OK: check-ignored" 0

# a keep path that git ignores
make_sandbox keep-ignored
build_world
printf '/specs\n' > "$WORKTREE/.git/info/exclude"
run_check keep-ignored "STOP: keep path is ignored: specs/README.md" 1

# an ignore path that git does not ignore
make_sandbox ignore-missing
build_world
printf '/ref\n!/specs/\n' > "$WORKTREE/.git/info/exclude"
run_check ignore-missing "STOP: ignore path is not ignored: local/work.md" 1

# a tracked file that matches a rule of our own ignore files
make_sandbox tracked-match
build_world
printf 'draft\n' > "$WORKTREE/specs/notes.out"
git -C "$WORKTREE" add -f specs/notes.out
git -C "$WORKTREE" -c user.name="Stand In" -c user.email="stand-in@example.invalid" -c commit.gpgsign=false commit -qm "stand-in tracked out file"
run_check tracked-match "STOP: tracked file matches an ignore rule: specs/notes.out" 1

# a tracked file that matches a rule of a nested ignore file
make_sandbox tracked-match-nested
build_world
mkdir -p "$WORKTREE/fork/sub"
printf 'dist/\n' > "$WORKTREE/fork/sub/.gitignore"
git -C "$WORKTREE" add -f fork/sub/.gitignore
mkdir -p "$WORKTREE/fork/sub/dist"
printf 'bundle\n' > "$WORKTREE/fork/sub/dist/bundle.js"
git -C "$WORKTREE" add -f fork/sub/dist/bundle.js
git -C "$WORKTREE" -c user.name="Stand In" -c user.email="stand-in@example.invalid" -c commit.gpgsign=false commit -qm "stand-in nested ignore file"
run_check tracked-match-nested "STOP: tracked file matches an ignore rule: fork/sub/dist/bundle.js" 1

# the listing names an ignored file for the owner to read
make_sandbox listing
build_world
mkdir -p "$WORKTREE/specs/z_personal"
printf 'private\n' > "$WORKTREE/specs/z_personal/notes.md"
out=$(bash "$CHECK" "$WORKTREE")
rc=$?
expect_eq 0 "$rc" "listing exit"
printf '%s\n' "$out" | grep -q '^IGNORED: specs/z_personal/notes.md$' \
  || fail "listing: no IGNORED line for specs/z_personal/notes.md"
expect_eq "OK: check-ignored" "$(printf '%s\n' "$out" | tail -1)" "listing last line"
cases=$((cases + 1))
printf 'ok listing\n'

printf 'PASS test-check-ignored (%s cases)\n' "$cases"

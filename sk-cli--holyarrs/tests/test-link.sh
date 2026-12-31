#!/bin/bash
# test-link.sh: the three faults of link.cjs, each on a stand-in root in a
# temporary folder. A dangling link is remade without a crash. No .skilled
# folder means one SKIP line and no folder. A .skilled that is itself a link
# still gets a target that resolves to the real skill folder. A file in the
# way of a link is never removed.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SKILL_ROOT=$(cd "$TESTS_DIR/.." && pwd)
LINK="$SKILL_ROOT/scripts/link.cjs"

fail() {
  printf 'FAIL %s\n' "$1"
  exit 1
}

# expect_eq <expected> <actual> <case>: fails when the two differ.
expect_eq() {
  if [ "$1" != "$2" ]; then
    fail "$3: expected [$1] but got [$2]"
  fi
}

# realpath_of <path>: the real path of a file, through every link.
realpath_of() {
  node -e 'console.log(require("fs").realpathSync(process.argv[1]))' "$1"
}

SANDBOX_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sk-cli-link-test.XXXXXX") || exit 1
# pwd -P takes the real path, so a temp folder under a linked parent compares equal.
SANDBOX_ROOT=$(cd "$SANDBOX_ROOT" && pwd -P)
trap 'rm -rf "$SANDBOX_ROOT"' EXIT

cases=0

# new_root <name>: a stand-in root that holds the script and the skill
# folders. Sets ROOT. The script finds its root two folders above itself.
new_root() {
  ROOT="$SANDBOX_ROOT/$1"
  mkdir -p "$ROOT/sk-cli--holyarrs/scripts" "$ROOT/sk-cli--holyarrs/commands/holyarrs"
  cp "$LINK" "$ROOT/sk-cli--holyarrs/scripts/link.cjs"
}

run_link() {
  out=$(node "$ROOT/sk-cli--holyarrs/scripts/link.cjs" "$@" 2>&1)
  rc=$?
}

# Case A: no .skilled folder. One SKIP line, no folder, and the fork link is
# still made.
new_root a-no-skilled
run_link
expect_eq 0 "$rc" "a exit"
expect_eq 1 "$(printf '%s\n' "$out" | grep -c '^SKIP ')" "a SKIP count"
printf '%s\n' "$out" | grep -q '^SKIP .skilled/skills/local-sk-cli--holyarrs' \
  || fail "a: no SKIP line for the local link"
expect_eq 1 "$(printf '%s\n' "$out" | grep -c '^MADE ')" "a MADE count"
[ ! -e "$ROOT/.skilled" ] || fail "a: a .skilled folder was created"
fork_link=$(printf '%s\n' "$out" | sed -n 's/^MADE \(fork\/[^ ]*\) -> .*/\1/p')
[ -n "$fork_link" ] || fail "a: no fork link was made"
[ -L "$ROOT/$fork_link" ] || fail "a: the fork link is not a link"
expect_eq "$ROOT/sk-cli--holyarrs/commands/holyarrs" "$(realpath_of "$ROOT/$fork_link")" "a fork target"
run_link --check
expect_eq 0 "$rc" "a check exit"
printf '%s\n' "$out" | grep -q '^SKIP ' || fail "a check: no SKIP line"
printf '%s\n' "$out" | grep -q '^OK fork/' || fail "a check: the fork link is not OK"
cases=$((cases + 1))
printf 'ok a-no-skilled\n'

# Case B: a dangling link. The old script crashed with EEXIST here, because
# existsSync cannot see a link that points nowhere. The remake must work.
new_root b-dangling
mkdir -p "$ROOT/.skilled/skills"
ln -s "../../no-such-place" "$ROOT/.skilled/skills/local-sk-cli--holyarrs"
run_link
expect_eq 0 "$rc" "b exit"
printf '%s\n' "$out" | grep -q '^MADE .skilled/skills/local-sk-cli--holyarrs' \
  || fail "b: the dangling link was not remade"
run_link
expect_eq 0 "$rc" "b second exit"
printf '%s\n' "$out" | grep -q '^OK .skilled/skills/local-sk-cli--holyarrs already in place' \
  || fail "b: the second run did not see the link in place"
run_link --check
expect_eq 0 "$rc" "b check exit"
cases=$((cases + 1))
printf 'ok b-dangling\n'

# Case B2: a link that points at a real but wrong folder is replaced too.
new_root b2-wrong
mkdir -p "$ROOT/.skilled/skills" "$ROOT/other-place"
ln -s "../../other-place" "$ROOT/.skilled/skills/local-sk-cli--holyarrs"
run_link
expect_eq 0 "$rc" "b2 exit"
printf '%s\n' "$out" | grep -q '^MADE .skilled/skills/local-sk-cli--holyarrs' \
  || fail "b2: the wrong link was not replaced"
expect_eq "$ROOT/sk-cli--holyarrs" "$(realpath_of "$ROOT/.skilled/skills/local-sk-cli--holyarrs")" "b2 target"
run_link --check
expect_eq 0 "$rc" "b2 check exit"
cases=$((cases + 1))
printf 'ok b2-wrong\n'

# Case B3: a plain file in the way of a link is an error and stays in place.
new_root b3-file
mkdir -p "$ROOT/.skilled/skills"
printf 'keep me\n' > "$ROOT/.skilled/skills/local-sk-cli--holyarrs"
run_link
expect_eq 1 "$rc" "b3 exit"
printf '%s\n' "$out" | grep -q '^ERROR .skilled/skills/local-sk-cli--holyarrs exists and is not a link' \
  || fail "b3: no ERROR line for the file in the way"
[ -f "$ROOT/.skilled/skills/local-sk-cli--holyarrs" ] || fail "b3: the file was removed"
cases=$((cases + 1))
printf 'ok b3-file\n'

# Case C: .skilled is itself a link to a deeper folder. The target of the link
# inside it must count from the real place of that folder, so the link still
# resolves to the real skill folder.
new_root c-skilled-link
mkdir -p "$ROOT/deep/nest/skilled/skills"
ln -s "deep/nest/skilled" "$ROOT/.skilled"
run_link
expect_eq 0 "$rc" "c exit"
printf '%s\n' "$out" | grep -q '^MADE .skilled/skills/local-sk-cli--holyarrs' \
  || fail "c: no MADE line for the local link"
real_link="$ROOT/deep/nest/skilled/skills/local-sk-cli--holyarrs"
[ -L "$real_link" ] || fail "c: the link does not stand in the real folder"
expect_eq "$ROOT/sk-cli--holyarrs" "$(realpath_of "$real_link")" "c target"
run_link --check
expect_eq 0 "$rc" "c check exit"
printf '%s\n' "$out" | grep -q '^OK .skilled/skills/local-sk-cli--holyarrs' \
  || fail "c check: the local link is not OK"
cases=$((cases + 1))
printf 'ok c-skilled-link\n'

printf 'PASS test-link (%s cases)\n' "$cases"

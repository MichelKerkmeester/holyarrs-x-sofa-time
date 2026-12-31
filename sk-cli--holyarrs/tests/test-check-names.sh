#!/bin/bash
# test-check-names.sh: the red cases of check-names.sh, side by side. Each case
# copies the skill into a temporary folder, adds one made-up name, and expects
# the check to fail with its own reason. The real skill must pass. The cases
# run in parallel, each with its own output file.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SKILL_ROOT=$(cd "$TESTS_DIR/.." && pwd)
CHECK="$SKILL_ROOT/scripts/check-names.sh"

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

SANDBOX_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sk-cli-names-test.XXXXXX") || exit 1
# pwd -P takes the real path, so a temp folder under a linked parent compares equal.
SANDBOX_ROOT=$(cd "$SANDBOX_ROOT" && pwd -P)
trap 'rm -rf "$SANDBOX_ROOT"' EXIT

# make_case <name>: a fresh copy of the skill for one case. Sets CASE_DIR.
make_case() {
  mkdir -p "$SANDBOX_ROOT/$1"
  CASE_DIR="$SANDBOX_ROOT/$1/sk-cli--holyarrs"
  cp -R "$SKILL_ROOT" "$CASE_DIR"
}

pids=""

# The real skill passes.
(
  out=$(bash "$CHECK" "$SKILL_ROOT" 2>&1)
  rc=$?
  expect_eq 0 "$rc" "real exit"
  printf '%s\n' "$out" | grep -q '^OK:' || fail "real: no OK line in the output"
  printf 'ok real\n'
) > "$SANDBOX_ROOT/real.out" 2>&1 &
pids="$pids $!:real"

# A made-up command, as a table span and as a call with the program path.
(
  make_case cmd
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# Made up command

| Command |
|---------|
| `frobnicate <id>` |

```
fork/holyarrs-cli/dist/holyarrs-cli frobnicate
```
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "cmd exit"
  printf '%s\n' "$out" | grep -q 'unknown command frobnicate' || fail "cmd: no unknown command reason"
  printf 'ok cmd\n'
) > "$SANDBOX_ROOT/cmd.out" 2>&1 &
pids="$pids $!:cmd"

# A made-up subcommand of a real command.
(
  make_case sub
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# Made up subcommand

Run `downloads frobnicate <id>` now.
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "sub exit"
  printf '%s\n' "$out" | grep -q 'unknown subcommand frobnicate for downloads' || fail "sub: no unknown subcommand reason"
  printf 'ok sub\n'
) > "$SANDBOX_ROOT/sub.out" 2>&1 &
pids="$pids $!:sub"

# A made-up flag on a real command.
(
  make_case flag
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# Made up flag

Run `calendar --frobnicate` now.
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "flag exit"
  printf '%s\n' "$out" | grep -q 'unknown flag --frobnicate for calendar' || fail "flag: no unknown flag reason"
  printf 'ok flag\n'
) > "$SANDBOX_ROOT/flag.out" 2>&1 &
pids="$pids $!:flag"

# A made-up route.
(
  make_case route
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# Made up route

Call `GET /api/v1/frobnicate` now.
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "route exit"
  printf '%s\n' "$out" | grep -q 'no such route GET /api/v1/frobnicate' || fail "route: no no-such-route reason"
  printf 'ok route\n'
) > "$SANDBOX_ROOT/route.out" 2>&1 &
pids="$pids $!:route"

# A prompt is what a person says, so its words are no command. A real call
# on the same kind of line is still read.
(
  make_case prompt
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# Spoken words

- Real user request: `approve the request of <person>`
- Prompt: `add the movie <name>`
- Steps shown as `agent: <instruction>`.
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 0 "$rc" "prompt exit"
  printf -- '- Prompt: `holyarrs-cli frobnicate`\n' >> "$CASE_DIR/zz-case.md"
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "prompt call exit"
  printf '%s\n' "$out" | grep -q 'unknown command frobnicate' || fail "prompt: a real call was not read"
  printf 'ok prompt\n'
) > "$SANDBOX_ROOT/prompt.out" 2>&1 &
pids="$pids $!:prompt"

# A path that does not exist.
(
  make_case path
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# Missing path

See `fork/holyarrs-cli/no-such-file.sh` for this.
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "path exit"
  printf '%s\n' "$out" | grep -q 'path does not exist: fork/holyarrs-cli/no-such-file.sh' || fail "path: no missing path reason"
  printf 'ok path\n'
) > "$SANDBOX_ROOT/path.out" 2>&1 &
pids="$pids $!:path"

# A call through go run, which masks every exit code.
(
  make_case gorun
  cat > "$CASE_DIR/zz-case.md" <<'EOF'
# A masked call

```
go run . status
```
EOF
  out=$(bash "$CHECK" "$CASE_DIR" 2>&1)
  rc=$?
  expect_eq 1 "$rc" "gorun exit"
  printf '%s\n' "$out" | grep -q 'go run . masks the exit codes' || fail "gorun: no go run reason"
  printf 'ok gorun\n'
) > "$SANDBOX_ROOT/gorun.out" 2>&1 &
pids="$pids $!:gorun"

status=0
for entry in $pids; do
  pid=${entry%%:*}
  name=${entry#*:}
  if wait "$pid"; then
    printf 'PASS %s\n' "$name"
  else
    printf 'FAIL %s\n' "$name"
    status=1
  fi
done

for name in real cmd sub flag route prompt path gorun; do
  printf -- '--- %s ---\n' "$name"
  cat "$SANDBOX_ROOT/$name.out"
done

exit $status

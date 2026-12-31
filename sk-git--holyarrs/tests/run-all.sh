#!/bin/bash
# run-all.sh: runs every test-*.sh of this skill in parallel.
# Each test file gets its own output file. The output is printed in a
# fixed order after all tests finish. Exits 1 when any file fails or
# when no test file is found.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

# collect the test files in a fixed order
test_files=""
for t in "$TESTS_DIR"/test-*.sh; do
  [ -f "$t" ] || continue
  test_files="$test_files $t"
done

if [ -z "$test_files" ]; then
  printf 'FAIL run-all: no test file found\n'
  exit 1
fi

# run each test file in parallel, each with its own output file
tmp_dir=$(mktemp -d "${TMPDIR:-/tmp}/run-all.XXXXXX") || exit 1
trap 'rm -rf "$tmp_dir"' EXIT

pids=""
for t in $test_files; do
  name=$(basename "$t")
  bash "$t" > "$tmp_dir/$name.out" 2>&1 &
  pids="$pids $!:$name"
done

# wait for each test and record its exit code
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

# print the output of each test file in a fixed order
for t in $test_files; do
  name=$(basename "$t")
  printf -- '--- %s ---\n' "$name"
  cat "$tmp_dir/$name.out"
done

exit $status

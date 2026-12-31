#!/bin/bash
# Tests check-agents-paths.sh on copies of the fork rules, each with one
# planted fault. The copies stand in a temporary folder.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
failed=0

# try <name> <text to add> <expected line, or OK>
try() {
  cp fork/AGENTS.md "$work/$1.md"
  printf '\n%b\n' "$2" >> "$work/$1.md"
  out=$(bash fork/check-agents-paths.sh "$work/$1.md")
  code=$?
  want=1
  [ "$3" = OK ] && want=0
  if [ "$code" = "$want" ] && { [ "$3" = OK ] || printf '%s\n' "$out" | grep -qxF "FAIL: $3"; }; then
    echo "ok $1"
  else
    echo "FAIL $1: exit $code: $out"
    failed=1
  fi
}

try unchanged '' OK
try path 'See `fork/gone.sh`.' 'path does not exist: fork/gone.sh'
try inline-command 'Run `bash fork/gone.sh status`.' 'path does not exist: fork/gone.sh'
try inline-subshell 'Run `(cd fork/gone-dir && ls)`.' 'path does not exist: fork/gone-dir'
try skill-folder 'Open `sk-gone--holyarrs/SKILL.md`.' 'path does not exist: sk-gone--holyarrs/SKILL.md'
try link 'See [it](./gone.md).' 'link target does not exist: ./gone.md'
try fenced '```bash\nbash fork/gone.sh\n```' 'path in command does not exist: fork/gone.sh'
try placeholder 'Run `bash fork/repin.sh <tag>` or `git diff <tag> -- app/<file>`.' OK
try citation 'See `fork/repin.sh:1-3`.' OK

[ "$failed" = 0 ] && echo 'PASS test-check-agents-paths'
exit "$failed"

#!/bin/bash
# check-workflows.sh <repo-dir> [--live <owner/repo>]
# Prints OK: check-workflows with exit 0 when every file in
# .github/workflows has a row in assets/workflows.tsv. A file without
# a row prints STOP: new workflow <file> with exit 1. With --live it
# also reads the workflow states of <owner/repo> with GET calls and
# prints ON: <file> for each workflow under .github/workflows/ that is
# not disabled_manually. It stops when the answer holds no workflows
# list or when the list is one page of a longer one.
# It reads only. It turns nothing off and edits no file.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$SCRIPT_DIR/lib.sh"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 1
}

case "$#" in
  1) ;;
  3) [ "$2" = "--live" ] || stop "usage: check-workflows.sh <repo-dir> [--live <owner/repo>]" ;;
  *) stop "usage: check-workflows.sh <repo-dir> [--live <owner/repo>]" ;;
esac

repo=$(work_root "$1")
[ -n "$repo" ] || stop "not a work tree: $1"

table="$SCRIPT_DIR/../assets/workflows.tsv"
[ -f "$table" ] || stop "no workflow table at assets/workflows.tsv"

# every file in .github/workflows has a row in the table
rows=$(cut -f1 "$table")
dir="$repo/.github/workflows"
if [ -d "$dir" ]; then
  for f in "$dir"/*; do
    [ -f "$f" ] || continue
    name=$(basename "$f")
    if ! printf '%s\n' "$rows" | grep -qxF "$name"; then
      stop "new workflow $name"
    fi
  done
fi

# with --live, read the states of the remote repository
if [ "${2:-}" = "--live" ]; then
  slug=$3
  command -v python3 >/dev/null 2>&1 || stop "python3 is needed to read the answers"
  # one page of 100 entries. The answer comes in pages of 30, so the
  # read stops when total_count is larger than the entries read.
  out=$(gh api "repos/$slug/actions/workflows?per_page=100" 2>&1) \
    || stop "cannot read the workflows of $slug"
  # the answer holds one entry per workflow, with its path and its
  # state. The workflows GitHub itself runs stand under dynamic/ and
  # are meant to be on, so only paths under .github/workflows/ are
  # read. An answer without a workflows list is a stop, not an OK.
  live=$(printf '%s' "$out" | python3 -I -c '
import json, sys
try:
    data = json.load(sys.stdin)
except Exception:
    print("STOP: the workflow answer is not JSON")
    sys.exit(0)
workflows = data.get("workflows")
if not isinstance(workflows, list):
    print("STOP: the workflow answer holds no workflows list")
    sys.exit(0)
total = data.get("total_count")
if not isinstance(total, int) or isinstance(total, bool):
    print("STOP: the workflow answer holds no total_count")
    sys.exit(0)
if total > len(workflows):
    print("STOP: the workflow list is incomplete, %d of %d entries read" % (len(workflows), total))
    sys.exit(0)
for w in workflows:
    path = w.get("path") or ""
    if not path.startswith(".github/workflows/"):
        continue
    if w.get("state") != "disabled_manually":
        print("ON: " + path.rsplit("/", 1)[-1])
') || stop "cannot read the workflow states of $slug"
  if printf '%s\n' "$live" | grep -q '^STOP: '; then
    stop "$(printf '%s\n' "$live" | grep '^STOP: ' | head -1 | sed 's/^STOP: //')"
  fi
  [ -z "$live" ] || printf '%s\n' "$live"
fi

printf 'OK: check-workflows\n'
exit 0

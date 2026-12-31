#!/bin/bash
# start-contribution.sh <repo-dir> <issue> <slug> <dir>
# Runs the rules check, then makes the branch contrib/<issue>-<slug> at
# upstream/main in a work folder outside the repository. It prints
# OK: start-contribution <branch> <dir> with exit 0. A condition that
# prevents the start prints STOP: <reason> and exits 2. A changed rule
# file relays CHANGED: <path> and exits 1. It posts nothing.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
. "$SCRIPT_DIR/lib.sh"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 2
}

if [ $# -ne 4 ]; then
  stop "usage: start-contribution.sh <repo-dir> <issue> <slug> <dir>"
fi

repo=$(work_root "$1")
[ -n "$repo" ] || stop "not a work tree: $1"
issue=$2
slug=$3
dir=$4

case "$issue" in
  ''|*[!0-9]*) stop "the issue is not a number" ;;
esac
case "$slug" in
  ''|*[!A-Za-z0-9-]*) stop "the slug holds a bad character" ;;
esac

# the work folder stays outside the repository
case "$dir" in
  /*) ;;
  *) dir="$PWD/$dir" ;;
esac
case "$dir" in
  *"/../"*|*"/./"*|*"/.."|*"/.") stop "the work folder path is not clean" ;;
esac

# both paths are read physically, so a symlinked temp folder cannot
# hide a work folder inside the repository
repo=$(cd "$repo" 2>/dev/null && pwd -P)
d=$dir
while [ ! -e "$d" ] && [ "$d" != "/" ]; do
  d=$(dirname "$d")
done
if [ -d "$d" ]; then
  dphys=$(cd "$d" 2>/dev/null && pwd -P)
  dir="$dphys${dir#"$d"}"
fi
case "$dir" in
  "$repo"|"$repo"/*) stop "the work folder is inside the repository" ;;
esac

branch="contrib/$issue-$slug"
git check-ref-format "refs/heads/$branch" 2>/dev/null || stop "bad branch name: $branch"

# the rules of HolyArrs are read fresh before any work folder is made
out=$(bash "$SCRIPT_DIR/check-upstream-rules.sh" "$repo" 2>&1)
rc=$?
printf '%s\n' "$out"
[ "$rc" -eq 0 ] || exit "$rc"

[ ! -e "$dir" ] || stop "the work folder already exists: $dir"

if ! out=$(git -C "$repo" worktree add -b "$branch" "$dir" upstream/main 2>&1); then
  stop "git worktree add failed: $out"
fi

printf 'OK: start-contribution %s %s\n' "$branch" "$dir"
exit 0

#!/bin/bash
# push-check.sh <repo-dir> <branch>
# The gate before a push in fork mode. It runs the preflight, the
# ignore check, the private check on every commit of ours, a signature
# check on each of them and the workflow check. When all of them pass
# it prints the push command and OK: push-check, and it exits 0.
# A fast-forward push prints PUSH (needs the word of the owner): with
# the command. A rewritten branch prints FORCED PUSH, only the owner
# runs this: with --force-with-lease and the old id. It never runs a
# push and it changes nothing. A stop prints the line of the check
# that stopped, or STOP: <reason>, and exits 1 without a command.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$SCRIPT_DIR/lib.sh"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 1
}

# run_check <command...>: runs a check of this skill and relays its
# output only when it stops.
run_check() {
  local out rc
  out=$("$@" 2>&1)
  rc=$?
  if [ $rc -ne 0 ]; then
    printf '%s\n' "$out"
    exit 1
  fi
}

if [ $# -ne 2 ]; then
  stop "usage: push-check.sh <repo-dir> <branch>"
fi

repo=$(work_root "$1")
[ -n "$repo" ] || stop "not a work tree: $1"
branch=$2

# the release tag below the branch names the start of our commits.
# The range starts there every time, because a repin replays all our
# commits and a range from the old remote state would hold commits of
# HolyArrs.
base=$(git -C "$repo" describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' "$branch" 2>/dev/null)
[ -n "$base" ] || stop "no release tag below $branch"

run_check bash "$SCRIPT_DIR/preflight.sh" "$repo" fork
run_check bash "$SCRIPT_DIR/check-ignored.sh" "$repo"

# the private check reads every commit of ours. Exit 0 is clean,
# exit 1 is a finding, exit 2 is STOP. Any other answer, or a missing
# script, stops the push as well.
private="$SCRIPT_DIR/check-private.sh"
[ -f "$private" ] || stop "no private check at scripts/check-private.sh"
out=$(bash "$private" "$repo" --range "$base..$branch" 2>&1)
rc=$?
if [ $rc -eq 1 ] || [ $rc -eq 2 ]; then
  printf '%s\n' "$out"
  exit 1
fi
if [ $rc -ne 0 ]; then
  [ -z "$out" ] || printf '%s\n' "$out"
  stop "private check exited $rc"
fi

# every commit of ours carries a signature. G and U are good. B, X, Y
# and R are bad. N or E mean the machine cannot verify here, so the
# commit itself is read: a signature header counts, none stops.
shas=$(git -C "$repo" rev-list "$base..$branch" 2>/dev/null) \
  || stop "cannot read the commits of $base..$branch"
for sha in $shas; do
  sig=$(git -C "$repo" log --format=%G? -1 "$sha" 2>/dev/null)
  case "$sig" in
    G|U) ;;
    B|X|Y|R) stop "commit $sha has a bad signature" ;;
    *)
      raw=$(git -C "$repo" cat-file commit "$sha" 2>/dev/null)
      if ! grep '^gpgsig ' <<< "$raw" >/dev/null; then
        stop "commit $sha is not signed"
      fi
      ;;
  esac
done

run_check bash "$SCRIPT_DIR/check-workflows.sh" "$repo"

# the command needs the remote of our fork
git -C "$repo" remote get-url origin >/dev/null 2>&1 \
  || stop "no origin remote, only the owner adds it"

# the printed command quotes the folder, so a path with a space stays
# one word when the owner pastes it
printf -v qrepo '%q' "$1"
old=$(git -C "$repo" rev-parse -q --verify "refs/remotes/origin/$branch" 2>/dev/null)
if [ -n "$old" ] && ! git -C "$repo" merge-base --is-ancestor "$old" "$branch"; then
  printf 'FORCED PUSH, only the owner runs this: git -C %s push --force-with-lease=%s:%s origin %s\n' \
    "$qrepo" "$branch" "$old" "$branch"
else
  printf 'PUSH (needs the word of the owner): git -C %s push origin %s\n' "$qrepo" "$branch"
fi
printf 'OK: push-check\n'
exit 0

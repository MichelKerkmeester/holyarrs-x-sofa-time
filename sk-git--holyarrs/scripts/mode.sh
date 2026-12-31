#!/bin/bash
# mode.sh <repo-dir> <fork|contribute|unknown>
# Prints MODE: <mode> with exit 0, or ASK: <reason> with exit 2.
# It reads the remotes, the branch and the goal. It changes nothing.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$SCRIPT_DIR/lib.sh"

ask() {
  printf 'ASK: %s\n' "$1"
  exit 2
}

answer() {
  printf 'MODE: %s\n' "$1"
  exit 0
}

if [ $# -ne 2 ]; then
  ask "cannot tell the mode"
fi

repo=$(work_root "$1")
[ -n "$repo" ] || ask "cannot tell the mode"
goal=$2

branch=$(current_branch "$repo")
# a detached head has no branch, and the mode table has no row for it
[ -n "$branch" ] || ask "cannot tell the mode"

upstream=$(remote_url "$repo" upstream)
origin=$(remote_url "$repo" origin)

upstream_class=none
[ -n "$upstream" ] && upstream_class=$(classify_url "$upstream")
origin_class=none
[ -n "$origin" ] && origin_class=$(classify_url "$origin")

# a remote that is neither HolyArrs nor our fork tells us whose
# repository this is not, so the mode stays unknown
unknown_remote=0
[ "$upstream_class" = "unknown" ] && unknown_remote=1
[ "$origin_class" = "unknown" ] && unknown_remote=1

case "$goal" in
  contribute)
    # without an upstream of HolyArrs there is nothing to contribute to
    [ "$upstream_class" = "holyarrs" ] || ask "this repository has no upstream of HolyArrs"
    [ "$unknown_remote" = "0" ] || ask "cannot tell the mode"
    # a contrib branch or a clean tree carries one fix
    if is_contrib_branch "$branch"; then
      answer contribute
    fi
    if tree_is_clean "$repo"; then
      answer contribute
    fi
    # the goal and the branch disagree, so ask instead of choosing
    ask "the goal is $goal but the branch is $branch"
    ;;
  fork)
    [ "$unknown_remote" = "0" ] || ask "cannot tell the mode"
    if is_contrib_branch "$branch"; then
      ask "the goal is $goal but the branch is $branch"
    fi
    answer fork
    ;;
  unknown)
    [ "$unknown_remote" = "0" ] || ask "cannot tell the mode"
    if is_contrib_branch "$branch"; then
      answer contribute
    fi
    if [ "$branch" = "sofa-time" ]; then
      answer fork
    fi
    ask "cannot tell the mode"
    ;;
  *)
    ask "cannot tell the mode"
    ;;
esac

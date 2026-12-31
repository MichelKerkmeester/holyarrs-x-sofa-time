#!/bin/bash
# preflight.sh <repo-dir> <fork|contribute>
# Prints OK: preflight <mode> with exit 0, or one STOP: <reason> line
# with exit 1. It reads settings only. It never sets them.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$SCRIPT_DIR/lib.sh"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 1
}

if [ $# -ne 2 ]; then
  stop "usage: preflight.sh <repo-dir> <fork|contribute>"
fi

repo=$(work_root "$1")
[ -n "$repo" ] || stop "not a work tree: $1"
mode=$2

case "$mode" in
  fork|contribute) ;;
  *) stop "usage: preflight.sh <repo-dir> <fork|contribute>" ;;
esac

# only the owner adds the upstream remote
upstream=$(remote_url "$repo" upstream)
[ -n "$upstream" ] || stop "no upstream remote, only the owner adds it"

# pushing to upstream is switched off with the push url DISABLED
push_url=$(git -C "$repo" remote get-url --push upstream 2>/dev/null)
[ "$push_url" = "$PUSH_OFF" ] || stop "push to upstream is not switched off"

# origin, when it is set, is our public fork
origin=$(remote_url "$repo" origin)
if [ -n "$origin" ]; then
  url_ends "$origin" "$ORIGIN_SUFFIX" || stop "origin is not our public fork"
fi

# commits are signed, so both settings must be there
gpgsign=$(git -C "$repo" config --type=bool --get commit.gpgsign 2>/dev/null)
signingkey=$(git -C "$repo" config --get user.signingkey 2>/dev/null)
if [ "$gpgsign" != "true" ] || [ -z "$signingkey" ]; then
  stop "commit signing is not set up: set commit.gpgsign and user.signingkey"
fi

# the commit address is a noreply address
email=$(git -C "$repo" config --get user.email 2>/dev/null)
case "$email" in
  *"@$NOREPLY_DOMAIN") ;;
  *) stop "commit address is not a noreply address" ;;
esac

# in fork mode our specs must stay visible to git
if [ "$mode" = "fork" ]; then
  if git -C "$repo" check-ignore --no-index -q specs/README.md 2>/dev/null; then
    stop "specs/ is ignored: add the line !/specs/ to .git/info/exclude"
  fi
fi

printf 'OK: preflight %s\n' "$mode"
exit 0

#!/bin/bash
# check-upstream-rules.sh <repo-dir> [--pin]
# Fetches upstream and compares the checksum of each pinned file on
# upstream/main with assets/upstream-rules.lock. A difference prints
# CHANGED: <path> and exits 1. --pin writes the new sums into the lock
# file and runs only after the owner read the change. A condition that
# prevents the check prints STOP: <reason> and exits 2.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
. "$SCRIPT_DIR/lib.sh"

LOCK="$SCRIPT_DIR/../assets/upstream-rules.lock"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 2
}

if [ $# -lt 1 ] || [ $# -gt 2 ]; then
  stop "usage: check-upstream-rules.sh <repo-dir> [--pin]"
fi
pin=0
if [ $# -eq 2 ]; then
  [ "$2" = "--pin" ] || stop "usage: check-upstream-rules.sh <repo-dir> [--pin]"
  pin=1
fi

repo=$(work_root "$1")
[ -n "$repo" ] || stop "not a work tree: $1"
[ -f "$LOCK" ] || stop "no lock file at assets/upstream-rules.lock"

# only the owner adds the upstream remote
[ -n "$(remote_url "$repo" upstream)" ] || stop "no upstream remote, only the owner adds it"

# the rules are read fresh from upstream
if ! git -C "$repo" fetch upstream 2>/dev/null; then
  stop "cannot fetch upstream"
fi
git -C "$repo" rev-parse --verify -q upstream/main >/dev/null 2>&1 \
  || stop "no upstream/main ref after the fetch"

tmp=$(mktemp "${TMPDIR:-/tmp}/check-upstream-rules.XXXXXX") || stop "cannot make a temp file"
trap 'rm -f "$tmp" "$LOCK.new"' EXIT

changed=0
if [ "$pin" = 1 ]; then
  : > "$LOCK.new"
fi

# the guard on read keeps the last line when the lock file has no
# newline at its end, so a last entry cannot pass unchecked
while read -r want path || [ -n "$want" ]; do
  case "$want" in
    ''|'#'*) continue ;;
  esac
  [ -n "$path" ] || continue
  if git -C "$repo" show "upstream/main:$path" > "$tmp" 2>/dev/null; then
    if ! sum=$(shasum -a 256 "$tmp" 2>/dev/null); then
      stop "cannot checksum $path"
    fi
    sum=${sum%% *}
  else
    sum=MISSING
  fi
  if [ "$pin" = 1 ]; then
    [ "$sum" != "MISSING" ] || stop "cannot pin $path: it is missing at upstream/main"
    printf '%s  %s\n' "$sum" "$path" >> "$LOCK.new"
    continue
  fi
  if [ "$sum" != "$want" ]; then
    printf 'CHANGED: %s\n' "$path"
    changed=1
  fi
done < "$LOCK"

if [ "$pin" = 1 ]; then
  mv "$LOCK.new" "$LOCK"
  printf 'OK: check-upstream-rules --pin\n'
  exit 0
fi

[ "$changed" = 0 ] || exit 1
printf 'OK: check-upstream-rules\n'
exit 0

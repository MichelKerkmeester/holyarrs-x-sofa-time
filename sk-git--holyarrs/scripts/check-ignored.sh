#!/bin/bash
# check-ignored.sh <repo-dir>
# Checks what git ignores before the first publication.
# Prints one STOP: line with exit 1 on a problem. Otherwise it lists
# every ignored file under fork/, sk-*/, specs/ and design-system/ with
# IGNORED: and prints OK: check-ignored.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$SCRIPT_DIR/lib.sh"

stop() {
  printf 'STOP: %s\n' "$1"
  exit 1
}

if [ $# -ne 1 ]; then
  stop "usage: check-ignored.sh <repo-dir>"
fi

repo=$(work_root "$1")
[ -n "$repo" ] || stop "not a work tree: $1"

probes="$SCRIPT_DIR/../assets/ignore-probes.tsv"
[ -f "$probes" ] || stop "no probe file at assets/ignore-probes.tsv"

# every probe row answers the way the row says
while IFS=$'\t' read -r kind path || [ -n "$kind" ]; do
  [ -n "$kind" ] || continue
  case "$kind" in
    keep)
      if git -C "$repo" check-ignore --no-index -q -- "$path" 2>/dev/null; then
        stop "keep path is ignored: $path"
      fi
      ;;
    ignore)
      if ! git -C "$repo" check-ignore -q -- "$path" 2>/dev/null; then
        stop "ignore path is not ignored: $path"
      fi
      ;;
    *)
      stop "bad probe row: $kind"
      ;;
  esac
done < "$probes"

# a tracked file must not match a rule of any ignore file in the repository.
# --no-index looks past the index, and only a pattern that does not
# start with ! ignores a path. The source path is relative for a file
# inside the repository and absolute for a machine-wide ignore file,
# so the grep takes every relative path that ends in .gitignore and
# leaves a machine-wide file out.
match=$(git -C "$repo" ls-files -z \
  | tr '\0' '\n' \
  | git -C "$repo" check-ignore --no-index -v --stdin 2>/dev/null \
  | grep -E '^([^/:]+/)*\.gitignore:[0-9]+:[^!]' \
  | head -1)
if [ -n "$match" ]; then
  stop "tracked file matches an ignore rule: $(printf '%s' "$match" | cut -f2-)"
fi

# list every ignored file under our folders for the owner to read
for p in "$repo"/fork "$repo"/sk-* "$repo"/specs "$repo"/design-system; do
  [ -d "$p" ] || continue
  d=${p##*/}
  git -C "$repo" ls-files -o -i --exclude-standard -- "$d" | while IFS= read -r f; do
    printf 'IGNORED: %s\n' "$f"
  done
done

printf 'OK: check-ignored\n'
exit 0

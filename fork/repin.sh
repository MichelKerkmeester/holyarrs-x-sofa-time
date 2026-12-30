#!/bin/bash
# Moves this fork to a newer HolyArrs release and keeps our own commits on top.
#   repin.sh            move to the newest release
#   repin.sh 1.4.18     move to that release
#   repin.sh status     show the current base, our commits and the newest release
#   repin.sh undo       go back to how the branch was before the last move
# Nothing is ever pushed. A conflict stops the move and puts everything back.
# The move replaces this file for a moment, so everything stands in main, which bash reads as a whole first.
set -euo pipefail
REPO="${HOLYARRS_FORK:-$(cd "$(dirname "$0")/.." && pwd)}"
BRANCH=sofa-time
g() { git -C "$REPO" "$@"; }
die() { echo "STOP: $*" >&2; exit 1; }
base() { g describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' "$BRANCH"; }
newest() { g tag -l '[0-9]*.[0-9]*.[0-9]*' | grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' | sort -t. -k1,1n -k2,2n -k3,3n | tail -1; }
ready() {
  [ "$(g branch --show-current)" = "$BRANCH" ] || die "switch to $BRANCH first"
  [ -z "$(g status --porcelain)" ] || die "there is uncommitted work, commit it first"
}

main() {
[ "${1:-}" = undo ] || g fetch -q --tags upstream || die "could not reach GitHub"
old=$(base)
case "${1:-}" in
  status)
    echo "base: $old   newest: $(newest)"
    echo "our commits: $(g rev-list --count "$old..$BRANCH")"; g log --oneline "$old..$BRANCH"
    exit 0 ;;
  undo)
    ready
    g rev-parse -q --verify refs/repin/before >/dev/null || die "there is no earlier move to undo"
    [ "$(g rev-parse HEAD)" = "$(g rev-parse refs/repin/after)" ] || die "there are new commits since the last move, undo would drop them"
    g reset -q --keep refs/repin/before; g update-ref -d refs/repin/before
    echo "back on $(base)"; exit 0 ;;
esac

new="${1:-$(newest)}"
g rev-parse -q --verify "refs/tags/$new^{commit}" >/dev/null || die "HolyArrs has no release $new"
[ "$new" != "$old" ] || { echo "already on $new"; exit 0; }
g merge-base --is-ancestor "$old" "$new" || die "$new is not newer than $old"
ready
before=$(g rev-parse HEAD); count=$(g rev-list --count "$old..HEAD")
if ! g rebase -q --onto "$new" "$old" "$BRANCH"; then
  files=$(g diff --name-only --diff-filter=U | sed 's/^/  /')
  g rebase --abort
  echo "Both HolyArrs and we changed these files:"; echo "$files"
  die "nothing moved, still on $old. To solve it by hand: git rebase --onto $new $old $BRANCH"
fi
g update-ref refs/repin/before "$before"; g update-ref refs/repin/after HEAD
echo "moved $old -> $new, $count of our commits checked, $(g rev-list --count "$new..HEAD") on top"
echo "undo with: repin.sh undo"
echo "next: run the HolyArrs checks from its AGENTS.md"
}
main "$@"; exit

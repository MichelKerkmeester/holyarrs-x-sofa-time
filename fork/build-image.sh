#!/bin/bash
# Builds a Docker image of this fork and saves it as one file for the server.
#   build-image.sh                 for linux/amd64
#   build-image.sh linux/arm64     for another processor
# It builds the last commit, never the working folder, so ignored private files cannot end up in it.
# Nothing is pushed or published.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
PLATFORM="${1:-linux/amd64}"
OUT="${HOLYARRS_IMAGE_DIR:-$REPO/fork/build}"

main() {
[ -z "$(git -C "$REPO" status --porcelain)" ] || { echo "STOP: commit your work first" >&2; exit 1; }
release=$(git -C "$REPO" describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*')
commit=$(git -C "$REPO" rev-parse --short=9 HEAD)
name="holyarrs-x-sofa-time:$release-$commit"
mkdir -p "$OUT"
src=$(mktemp -d)
trap 'rm -rf "$src"' EXIT
git -C "$REPO" archive HEAD | tar -x -C "$src"
# The version stays the plain release number: the app compares it with the list of releases.
docker buildx build --platform "$PLATFORM" -f "$src/deploy/Dockerfile" --build-arg VERSION="$release" \
  --label org.opencontainers.image.revision="$commit" \
  --label org.opencontainers.image.source=https://github.com/MichelKerkmeester/skilled_app_holyarrs-x-sofatime \
  -t "$name" --load "$src"
file="$OUT/holyarrs-x-sofa-time-$release-$commit.tar.gz"
docker save "$name" | gzip > "$file"
echo "image: $name"
echo "file:  $file"
}
main "$@"; exit

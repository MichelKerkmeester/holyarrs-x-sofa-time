#!/bin/sh
# Builds one file per system into dist/. The module uses only the Go
# standard library, so cross builds need no C toolchain.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist
for os in darwin linux; do
	for arch in arm64 amd64; do
		CGO_ENABLED=0 GOOS="$os" GOARCH="$arch" go build -trimpath -o "dist/holyarrs-cli-$os-$arch" .
	done
done

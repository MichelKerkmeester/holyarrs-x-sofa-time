#!/bin/sh
# check-release.sh runs the checks of holyarrs-cli after a move to a newer
# release. It works from any folder, needs no network and changes nothing in
# Git. It prints the release, the API version, the files the program is built
# with and the count of each place. It fails with a clear text when a check
# fails.

set -u

# The folder of this script and the root of the repository, so the script
# works from any folder.
script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd) || exit 1
root=$(CDPATH= cd -- "$script_dir/../.." && pwd) || exit 1

fail() {
	echo "check-release: $*" >&2
	exit 1
}

# rel prints a path under the root relative to it, so the output names no
# folder of the machine it runs on.
rel() {
	case $1 in
	"$root"/*) printf '%s\n' "${1#"$root"/}" ;;
	*) printf '%s\n' "$1" ;;
	esac
}

version_file="$root/VERSION"
groups_file="$root/app/backend/internal/ai/mcpkeys/testdata/route-groups.txt"
openapi_file="$root/app/backend/cmd/holyarrs/openapi.json"
places_file="$script_dir/route-places.txt"

[ -f "$version_file" ] || fail "cannot find $version_file"
[ -f "$groups_file" ] || fail "cannot find $groups_file"
[ -f "$openapi_file" ] || fail "cannot find $openapi_file"
[ -f "$places_file" ] || fail "cannot find $places_file"

release=$(cat "$version_file")
[ -n "$release" ] || fail "$version_file is empty"

# The API version stands in the info block of the route list.
api_version=$(awk '/^  "info": \{/{ininfo=1} ininfo && /^ +"version": /{line=$0; sub(/.*"version": *"/, "", line); sub(/".*/, "", line); print line; exit}' "$openapi_file")
[ -n "$api_version" ] || fail "cannot read the API version from $openapi_file"

echo "Release: $release"
echo "API version: $api_version"
echo "Files:"
echo "  $(rel "$places_file")"
echo "  $(rel "$groups_file")"
echo "  $(rel "$openapi_file")"
echo "  $(rel "$version_file")"

# The checks of the program. The tests use a stand-in server, so no network
# is needed. GOPROXY=off makes any need for the network fail at once.
cd "$script_dir" || fail "cannot enter $script_dir"
if ! GOPROXY=off go vet ./...; then
	fail "go vet failed"
fi
if ! out=$(GOPROXY=off go test ./... -count=1 2>&1); then
	printf '%s\n' "$out" >&2
	fail "the tests failed"
fi

# The count of each place, resolved from the route list of the source. The
# test prints one COUNT line per place; this turns it into "<n> <place>".
if ! out=$(GOPROXY=off go test ./... -run 'TestPlaceCounts' -count=1 -v 2>&1); then
	printf '%s\n' "$out" >&2
	fail "the place counts failed"
fi
counts=$(printf '%s\n' "$out" | grep 'COUNT ' | sed -E 's/.*COUNT ([a-z:]+) ([0-9]+)$/\2 \1/')
[ -n "$counts" ] || fail "the place counts did not print"
echo "Places:"
printf '%s\n' "$counts" | sed 's/^/  /'

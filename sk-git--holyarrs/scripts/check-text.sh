#!/bin/bash
# check-text.sh <issue|pr|reply> <file>
# check-text.sh seal <file>
# check-text.sh verify <file> <sha256>
# Checks a text for contribute mode. Every text passes the private
# check and the marker words. A pull request text also needs a
# Refs #<number> line, the headings of their template and the unticked
# CLA box. A ticked CLA box in any Markdown list form, and the sentence
# about the CLA, stop every text, whatever the letter case and however
# many spaces stand between the words. seal prints SEAL <sha256>.
# verify prints OK: same text, or STOP: the text changed, ask again.
# A rule violation prints STOP: <reason> and exits 1. A condition that
# prevents the check prints STOP: <reason> and exits 2.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)

ASSETS="$SCRIPT_DIR/../assets"
MARKERS="$ASSETS/fork-markers.txt"

stop2() {
  printf 'STOP: %s\n' "$1"
  exit 2
}

mode=${1:-}
case "$mode" in
  seal)
    [ $# -eq 2 ] || stop2 "usage: check-text.sh seal <file>"
    [ -f "$2" ] || stop2 "cannot read the text file"
    if ! sum=$(shasum -a 256 "$2" 2>/dev/null); then
      stop2 "cannot checksum the text file"
    fi
    printf 'SEAL %s\n' "${sum%% *}"
    exit 0
    ;;
  verify)
    [ $# -eq 3 ] || stop2 "usage: check-text.sh verify <file> <sha256>"
    [ -f "$2" ] || stop2 "cannot read the text file"
    if ! sum=$(shasum -a 256 "$2" 2>/dev/null); then
      stop2 "cannot checksum the text file"
    fi
    if [ "${sum%% *}" = "$3" ]; then
      printf 'OK: same text\n'
      exit 0
    fi
    printf 'STOP: the text changed, ask again\n'
    exit 1
    ;;
  issue|pr|reply)
    [ $# -eq 2 ] || stop2 "usage: check-text.sh <issue|pr|reply> <file>"
    ;;
  *)
    stop2 "usage: check-text.sh <issue|pr|reply> <file>, seal <file> or verify <file> <sha256>"
    ;;
esac

kind=$1
file=$2
[ -f "$file" ] || stop2 "cannot read the text file"
[ -f "$MARKERS" ] || stop2 "missing asset file: $MARKERS"

TMPOUT=$(mktemp "${TMPDIR:-/tmp}/check-text.XXXXXX") || stop2 "cannot make a temp file"
trap 'rm -f "$TMPOUT"' EXIT

findings=0
note() {
  printf 'STOP: %s\n' "$1"
  findings=1
}

if [ "$kind" = pr ]; then
  # the headings are pinned by assets/upstream-rules.lock, so a changed
  # template stops the work before any text is checked
  grep -q -E '^Refs #[0-9]+' "$file" \
    || note "the text has no Refs #<number> line"
  for h in '## What changed' '## Why' '## How you tested it' '## Checklist'; do
    grep -q -F -x "$h" "$file" \
      || note "the text has no heading: $h"
  done
  grep -q -E '^- \[ \] I agreed to the CLA' "$file" \
    || note "the text has no unticked CLA box"
fi

# a ticked CLA box stops every text, in every Markdown list form, with
# any letter case and any extra spaces, because only the person agrees
# to the CLA
if grep -q -E -i '^[[:space:]]*([-+*]|[0-9]+[.)])[[:space:]]*\[[[:space:]]*x[[:space:]]*\][[:space:]]*I[[:space:]]+agreed[[:space:]]+to[[:space:]]+the[[:space:]]+CLA([^A-Za-z]|$)' "$file"; then
  note "the CLA box is ticked, only the person agrees to the CLA"
fi

# the sentence stops every text too, because the bot asks for it in a
# reply and only the person answers
if grep -q -E -i 'I[[:space:]]+have[[:space:]]+read[[:space:]]+the[[:space:]]+CLA([^A-Za-z]|$)' "$file"; then
  note "the sentence I have read the CLA stops the text, only the person agrees"
fi

# marker words, matched without regard to case
if ! awk -v mfile="$MARKERS" '
  BEGIN {
    while ((getline l < mfile) > 0) {
      if (l != "" && l !~ /^#/) m[n++] = tolower(l)
    }
  }
  {
    low = tolower($0)
    for (i = 0; i < n; i++) {
      if (index(low, m[i]) > 0) { print NR; next }
    }
  }
' "$file" > "$TMPOUT" 2>/dev/null; then
  stop2 "cannot scan the text for marker words"
fi
while IFS= read -r lineno || [ -n "$lineno" ]; do
  [ -n "$lineno" ] && note "fork marker at text:$lineno"
done < "$TMPOUT"

# the private check reads the text
PRIVATE="$SCRIPT_DIR/check-private.sh"
[ -f "$PRIVATE" ] || stop2 "check-private.sh is missing"
MAIN=$(git -C "$SCRIPT_DIR/../.." rev-parse --show-toplevel 2>/dev/null)
[ -n "$MAIN" ] || MAIN=.
out=$(bash "$PRIVATE" "$MAIN" --text "$file" 2>&1)
rc=$?
case "$rc" in
  0) ;;
  1)
    # exit 1 is always a finding, even when no PRIVATE line stands in
    # the output, so the output is printed and the text stops
    [ -z "$out" ] || printf '%s\n' "$out"
    found=0
    printf '%s\n' "$out" > "$TMPOUT"
    while IFS= read -r line || [ -n "$line" ]; do
      case "$line" in
        "PRIVATE "*) note "private ${line#PRIVATE }"; found=1 ;;
      esac
    done < "$TMPOUT"
    [ "$found" = 1 ] || note "the private check exited 1"
    ;;
  *)
    [ -z "$out" ] || printf '%s\n' "$out"
    stop2 "the private check cannot check (exit $rc)"
    ;;
esac

[ "$findings" = 0 ] || exit 1
printf 'OK: check-text %s\n' "$kind"
exit 0

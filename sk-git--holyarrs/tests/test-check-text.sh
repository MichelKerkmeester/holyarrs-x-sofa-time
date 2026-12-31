#!/bin/bash
# test-check-text.sh: the text check and the seal on stand-ins. Cases:
# a clean pull request text, a ticked CLA box, the CLA sentence, a
# missing Refs line, a missing heading, a missing CLA box, a marker
# word, a private finding, the private check stopping, the private
# check missing, clean issue and reply texts, and the seal lifecycle.
# Every case runs inside this file's own temporary folder and reaches
# no network.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

cases=0

# write_standin_private: a stand-in for check-private.sh with the same
# contract. Exit 0 is clean, 1 is a finding, 2 is STOP. It finds the
# words of HOLYARRS_PRIVATE_WORDS and prints no found value.
write_standin_private() {
  cat > "$SKILLCOPY/scripts/check-private.sh" <<'EOF'
#!/bin/bash
# Stand-in for check-private.sh with the same contract.
set -u
words=${HOLYARRS_PRIVATE_WORDS:-"$HOME/.config/holyarrs-git/private-words.txt"}
if [ ! -s "$words" ]; then
  printf 'STOP: no word list\n'
  exit 2
fi
repo=${1:-}
mode=${2:-}
val=${3:-}
scan=$(mktemp "${TMPDIR:-/tmp}/standin-private.XXXXXX") || exit 2
trap 'rm -f "$scan" "$scan.raw"' EXIT
case "$mode" in
  --text)
    if [ ! -f "$val" ]; then
      printf 'STOP: no text file\n'
      exit 2
    fi
    cat "$val" > "$scan"
    ;;
  --range)
    if ! git -C "$repo" diff --unified=0 "$val" > "$scan.raw" 2>/dev/null; then
      printf 'STOP: bad range\n'
      exit 2
    fi
    sed -n '/^+++/!s/^+//p' "$scan.raw" > "$scan"
    ;;
  --staged)
    if ! git -C "$repo" diff --cached --unified=0 > "$scan.raw" 2>/dev/null; then
      printf 'STOP: bad staged diff\n'
      exit 2
    fi
    sed -n '/^+++/!s/^+//p' "$scan.raw" > "$scan"
    ;;
  --all)
    rev=${val:-HEAD}
    if ! git -C "$repo" rev-parse --verify -q "$rev" >/dev/null 2>&1; then
      printf 'STOP: bad rev\n'
      exit 2
    fi
    if ! git -C "$repo" grep -h -i -F -f "$words" "$rev" > "$scan" 2>/dev/null; then
      : > "$scan"
    fi
    ;;
  *)
    printf 'STOP: bad mode\n'
    exit 2
    ;;
esac
out=$(awk -v wfile="$words" '
  BEGIN {
    while ((getline l < wfile) > 0) {
      if (l != "") w[n++] = tolower(l)
    }
  }
  {
    low = tolower($0)
    for (i = 0; i < n; i++) {
      if (index(low, w[i]) > 0) { print "PRIVATE private-word standin:" NR; next }
    }
  }
' "$scan")
if [ -n "$out" ]; then
  printf '%s\n' "$out"
  exit 1
fi
printf 'OK: check-private 0 commits, 0 files\n'
exit 0
EOF
  chmod +x "$SKILLCOPY/scripts/check-private.sh"
}

# build_text_world: a small main repo with the skill copied inside it
# and a stand-in private check. Sets MAIN, SKILLCOPY and CHECKTEXT.
build_text_world() {
  MAIN="$SANDBOX/main"
  git init -q "$MAIN"
  git -C "$MAIN" config user.name "Case Worker"
  git -C "$MAIN" config user.email "worker@example.invalid"
  printf 'stand-in\n' > "$MAIN/VERSION"
  git -C "$MAIN" add VERSION
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in main"
  SKILLCOPY="$MAIN/sk-git--holyarrs"
  mkdir -p "$SKILLCOPY"
  cp -R "$SKILL_ROOT/." "$SKILLCOPY/"
  write_standin_private
  CHECKTEXT="$SKILLCOPY/scripts/check-text.sh"
}

# write_pr_text <file>: a clean pull request text in the shape of their
# template, with the CLA box left empty.
write_pr_text() {
  cat > "$1" <<'EOF'
Refs #7

## What changed

stand-in change

## Why

stand-in reason

## How you tested it

stand-in commands

## Checklist

- [ ] There is an issue for this, linked above
- [ ] I agreed to the CLA (HolyArrs Bot asks on your first PR; you reply with one line)
EOF
}

# first_line <file>: the first line that is no comment and no blank.
first_line() {
  sed -n '/^#/d; /^$/d; p; q' "$1"
}

# assert_no_posts <case>: the stand-in gh recorded no posting call.
assert_no_posts() {
  if [ -f "$SANDBOX/gh-calls.log" ]; then
    if grep -q -E 'create|comment|edit|review|merge' "$SANDBOX/gh-calls.log"; then
      fail "$1: the stand-in gh recorded a posting call"
    fi
  fi
}

ok() {
  cases=$((cases + 1))
  printf 'ok %s\n' "$1"
}

# expect_stop <case> <kind> <file> <expected exit> <substring>
expect_stop() {
  local out rc
  out=$(bash "$CHECKTEXT" "$2" "$3" 2>&1)
  rc=$?
  expect_eq "$4" "$rc" "$1 exit: $out"
  case "$out" in
    *"$5"*) ;;
    *) fail "$1 line: $out" ;;
  esac
}

make_sandbox world
build_text_world
marker=$(first_line "$SKILL_ROOT/assets/fork-markers.txt")
word=$(first_line "$HOLYARRS_PRIVATE_WORDS")
[ -n "$marker" ] && [ -n "$word" ] || fail "the asset lists gave no test words"

# case pr-clean: a clean pull request text passes
write_pr_text "$SANDBOX/pr.md"
out=$(bash "$CHECKTEXT" pr "$SANDBOX/pr.md" 2>&1)
rc=$?
expect_eq 0 "$rc" "pr-clean exit: $out"
expect_eq "OK: check-text pr" "$out" "pr-clean line"
assert_no_posts pr-clean
ok pr-clean

# case pr-ticked: a ticked CLA box stops the text
write_pr_text "$SANDBOX/pr.md"
sed -i '' 's/^- \[ \] I agreed to the CLA/- [x] I agreed to the CLA/' "$SANDBOX/pr.md"
expect_stop pr-ticked pr "$SANDBOX/pr.md" 1 "STOP:"
ok pr-ticked

# case pr-cla-sentence: the CLA sentence stops the text
write_pr_text "$SANDBOX/pr.md"
printf 'I have read the CLA\n' >> "$SANDBOX/pr.md"
expect_stop pr-cla-sentence pr "$SANDBOX/pr.md" 1 "I have read the CLA"
ok pr-cla-sentence

# case pr-no-refs: a missing Refs line stops the text
write_pr_text "$SANDBOX/pr.md"
sed -i '' '/^Refs #7$/d' "$SANDBOX/pr.md"
expect_stop pr-no-refs pr "$SANDBOX/pr.md" 1 "Refs #"
ok pr-no-refs

# case pr-no-heading: a missing template heading stops the text
write_pr_text "$SANDBOX/pr.md"
sed -i '' '/^## Why$/d' "$SANDBOX/pr.md"
expect_stop pr-no-heading pr "$SANDBOX/pr.md" 1 "## Why"
ok pr-no-heading

# case pr-no-box: a missing CLA box stops the text
write_pr_text "$SANDBOX/pr.md"
sed -i '' '/I agreed to the CLA/d' "$SANDBOX/pr.md"
expect_stop pr-no-box pr "$SANDBOX/pr.md" 1 "CLA box"
ok pr-no-box

# case issue-marker: a marker word stops an issue text
printf 'stand-in issue text\nsee %s\n' "$marker" > "$SANDBOX/issue.md"
expect_stop issue-marker issue "$SANDBOX/issue.md" 1 "fork marker at text:2"
ok issue-marker

# case issue-clean: a clean issue text passes
printf 'stand-in issue text\n' > "$SANDBOX/issue.md"
out=$(bash "$CHECKTEXT" issue "$SANDBOX/issue.md" 2>&1)
rc=$?
expect_eq 0 "$rc" "issue-clean exit: $out"
expect_eq "OK: check-text issue" "$out" "issue-clean line"
ok issue-clean

# case reply-private: a private word stops a reply text
printf 'stand-in reply\nsee %s\n' "$word" > "$SANDBOX/reply.md"
expect_stop reply-private reply "$SANDBOX/reply.md" 1 "private"
ok reply-private

# case reply-clean: a clean reply text passes
printf 'stand-in reply\n' > "$SANDBOX/reply.md"
out=$(bash "$CHECKTEXT" reply "$SANDBOX/reply.md" 2>&1)
rc=$?
expect_eq 0 "$rc" "reply-clean exit: $out"
expect_eq "OK: check-text reply" "$out" "reply-clean line"
ok reply-clean

# case private-stop: the stand-in private check answers 2
write_pr_text "$SANDBOX/pr.md"
out=$(unset HOLYARRS_PRIVATE_WORDS; bash "$CHECKTEXT" pr "$SANDBOX/pr.md" 2>&1)
rc=$?
expect_eq 2 "$rc" "private-stop exit: $out"
case "$out" in
  *"STOP:"*) ;;
  *) fail "private-stop line: $out" ;;
esac
ok private-stop

# case private-missing: the private check script is missing
write_pr_text "$SANDBOX/pr.md"
rm "$SKILLCOPY/scripts/check-private.sh"
out=$(bash "$CHECKTEXT" pr "$SANDBOX/pr.md" 2>&1)
rc=$?
expect_eq 2 "$rc" "private-missing exit: $out"
case "$out" in
  "STOP: check-private.sh is missing"*) ;;
  *) fail "private-missing line: $out" ;;
esac
write_standin_private
ok private-missing

# case seal: seal prints the sha256 of the text
write_pr_text "$SANDBOX/pr.md"
out=$(bash "$CHECKTEXT" seal "$SANDBOX/pr.md" 2>&1)
rc=$?
expect_eq 0 "$rc" "seal exit"
sum=$(shasum -a 256 "$SANDBOX/pr.md")
sum=${sum%% *}
expect_eq "SEAL $sum" "$out" "seal line"
ok seal

# case verify-same: an unchanged text verifies
write_pr_text "$SANDBOX/pr.md"
sum=$(shasum -a 256 "$SANDBOX/pr.md")
sum=${sum%% *}
out=$(bash "$CHECKTEXT" verify "$SANDBOX/pr.md" "$sum" 2>&1)
rc=$?
expect_eq 0 "$rc" "verify-same exit: $out"
expect_eq "OK: same text" "$out" "verify-same line"
ok verify-same

# case verify-changed: a changed text voids the seal
write_pr_text "$SANDBOX/pr.md"
sum=$(shasum -a 256 "$SANDBOX/pr.md")
sum=${sum%% *}
printf 'one more line\n' >> "$SANDBOX/pr.md"
out=$(bash "$CHECKTEXT" verify "$SANDBOX/pr.md" "$sum" 2>&1)
rc=$?
expect_eq 1 "$rc" "verify-changed exit: $out"
expect_eq "STOP: the text changed, ask again" "$out" "verify-changed line"
ok verify-changed

# case pr-ticked-star: a ticked CLA box in star list form stops the text.
# The unticked box stays, so only the ticked box can be the reason.
write_pr_text "$SANDBOX/pr.md"
printf '* [X] I agreed to the CLA\n' >> "$SANDBOX/pr.md"
expect_stop pr-ticked-star pr "$SANDBOX/pr.md" 1 "ticked"
ok pr-ticked-star

# case pr-ticked-numbered: a ticked CLA box in numbered list form stops
write_pr_text "$SANDBOX/pr.md"
printf '1. [x] I agreed to the CLA\n' >> "$SANDBOX/pr.md"
expect_stop pr-ticked-numbered pr "$SANDBOX/pr.md" 1 "ticked"
ok pr-ticked-numbered

# case pr-ticked-indented: an indented ticked CLA box with a plus stops
write_pr_text "$SANDBOX/pr.md"
printf '   + [x] I agreed to the CLA\n' >> "$SANDBOX/pr.md"
expect_stop pr-ticked-indented pr "$SANDBOX/pr.md" 1 "ticked"
ok pr-ticked-indented

# case pr-ticked-spaces: letter case and extra spaces do not hide a
# ticked CLA box
write_pr_text "$SANDBOX/pr.md"
printf -- '- [x]   i  AGREED  to  THE  cla\n' >> "$SANDBOX/pr.md"
expect_stop pr-ticked-spaces pr "$SANDBOX/pr.md" 1 "ticked"
ok pr-ticked-spaces

# case issue-ticked: a ticked CLA box stops an issue text too
printf 'stand-in issue text\n- [x] I agreed to the CLA\n' > "$SANDBOX/issue.md"
expect_stop issue-ticked issue "$SANDBOX/issue.md" 1 "ticked"
ok issue-ticked

# case issue-cla-sentence: the CLA sentence stops an issue text too
printf 'stand-in issue text\nI have read the CLA\n' > "$SANDBOX/issue.md"
expect_stop issue-cla-sentence issue "$SANDBOX/issue.md" 1 "I have read the CLA"
ok issue-cla-sentence

# case reply-ticked: a ticked CLA box stops a reply text too
printf 'stand-in reply\n2) [X] I agreed to the CLA\n' > "$SANDBOX/reply.md"
expect_stop reply-ticked reply "$SANDBOX/reply.md" 1 "ticked"
ok reply-ticked

# case reply-cla-sentence: the bot asks for the CLA sentence in a reply,
# so a reply text that holds it stops
printf 'stand-in reply\nI have read the CLA\n' > "$SANDBOX/reply.md"
expect_stop reply-cla-sentence reply "$SANDBOX/reply.md" 1 "I have read the CLA"
ok reply-cla-sentence

# case reply-cla-sentence-case: letter case does not hide the sentence
printf 'stand-in reply\ni HAVE read THE cla\n' > "$SANDBOX/reply.md"
expect_stop reply-cla-sentence-case reply "$SANDBOX/reply.md" 1 "I have read the CLA"
ok reply-cla-sentence-case

# case pr-cla-sentence-spaces: extra spaces do not hide the sentence
write_pr_text "$SANDBOX/pr.md"
printf 'I  have   read  the  CLA\n' >> "$SANDBOX/pr.md"
expect_stop pr-cla-sentence-spaces pr "$SANDBOX/pr.md" 1 "I have read the CLA"
ok pr-cla-sentence-spaces

# case issue-cla-unticked: an unticked CLA box and the word CLA alone
# do not stop an issue text
printf 'stand-in issue text\n- [ ] I agreed to the CLA\nthe CLA is the person word\n' > "$SANDBOX/issue.md"
out=$(bash "$CHECKTEXT" issue "$SANDBOX/issue.md" 2>&1)
rc=$?
expect_eq 0 "$rc" "issue-cla-unticked exit: $out"
ok issue-cla-unticked

# case private-quiet: a private check that exits 1 without a PRIVATE
# line is still a finding, and its output is printed
write_pr_text "$SANDBOX/pr.md"
cat > "$SKILLCOPY/scripts/check-private.sh" <<'EOF'
#!/bin/bash
printf 'quiet finding\n'
exit 1
EOF
chmod +x "$SKILLCOPY/scripts/check-private.sh"
out=$(bash "$CHECKTEXT" pr "$SANDBOX/pr.md" 2>&1)
rc=$?
expect_eq 1 "$rc" "private-quiet exit: $out"
case "$out" in
  *"quiet finding"*) ;;
  *) fail "private-quiet output: $out" ;;
esac
case "$out" in
  *"STOP:"*) ;;
  *) fail "private-quiet stop: $out" ;;
esac
write_standin_private
ok private-quiet

# case stop-awk: a failing awk stops the check with exit 2, never OK
write_pr_text "$SANDBOX/pr.md"
printf '#!/bin/bash\nexit 1\n' > "$SANDBOX/bin/awk"
chmod +x "$SANDBOX/bin/awk"
out=$(bash "$CHECKTEXT" pr "$SANDBOX/pr.md" 2>&1)
rc=$?
rm -f "$SANDBOX/bin/awk"
expect_eq 2 "$rc" "stop-awk exit: $out"
case "$out" in
  *"STOP:"*) ;;
  *) fail "stop-awk line: $out" ;;
esac
ok stop-awk

# case issue-specs-bare: the bare word specs is not a marker any more,
# only specs/ with its slash is
printf 'stand-in issue text\nthe specs look good\n' > "$SANDBOX/issue.md"
out=$(bash "$CHECKTEXT" issue "$SANDBOX/issue.md" 2>&1)
rc=$?
expect_eq 0 "$rc" "issue-specs-bare exit: $out"
ok issue-specs-bare

# case issue-specs-slash: the word specs/ with its slash is still a marker
printf 'stand-in issue text\nsee specs/004-x for the plan\n' > "$SANDBOX/issue.md"
expect_stop issue-specs-slash issue "$SANDBOX/issue.md" 1 "fork marker"
ok issue-specs-slash

# case markers-file: the marker list carries specs/ with its slash, not
# the bare word, and its comment promises no clearing that does not exist
grep -q -x 'specs/' "$SKILL_ROOT/assets/fork-markers.txt" \
  || fail "markers-file: no specs/ marker line"
if grep -q -x 'specs' "$SKILL_ROOT/assets/fork-markers.txt"; then
  fail "markers-file: the bare specs marker remains"
fi
if grep -q 'clears' "$SKILL_ROOT/assets/fork-markers.txt"; then
  fail "markers-file: the comment still promises a clearing"
fi
ok markers-file

printf 'PASS test-check-text (%d cases)\n' "$cases"

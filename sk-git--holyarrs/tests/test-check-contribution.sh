#!/bin/bash
# test-check-contribution.sh: one case per rule of the contribution
# check, plus a clean case. The stand-in private check proves its three
# answers and the missing script. Every case runs in its own clone
# inside this file's own temporary folder and reaches no network.
# Independent cases run side by side, each in a sandbox folder of its
# own, so the file stays fast. The cases that change the shared world
# run alone, before the parallel ones start.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

# the real git, captured before the sandbox bin comes first in PATH
REAL_GIT=$(command -v git)

new_case_root

cases=0

# The pinned paths, the same list as assets/upstream-rules.lock.
PINNED='.github/CONTRIBUTING.md
.github/PULL_REQUEST_TEMPLATE.md
.github/CLA.md
.github/SECURITY.md
.github/CODE_OF_CONDUCT.md
.github/ISSUE_TEMPLATE/bug_report.yml
.github/ISSUE_TEMPLATE/feature_request.yml
.github/ISSUE_TEMPLATE/config.yml
AGENTS.md
docs/dev/contributing.md
docs/dev/testing.md'

# write_standin_lock: a lock file in the skill copy that holds the sums
# of the made-up rule files of the stand-in upstream.
write_standin_lock() {
  local lock="$SKILLCOPY/assets/upstream-rules.lock"
  : > "$lock"
  local p s
  for p in $PINNED; do
    s=$(shasum -a 256 "$SANDBOX/seed/$p")
    s=${s%% *}
    printf '%s  %s\n' "$s" "$p" >> "$lock"
  done
}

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

# build_rules_world: a stand-in upstream with made-up rule files, and a
# main repo on sofa-time with a fork commit. The skill is copied inside
# the main repo with a stand-in lock and a stand-in private check. The
# world is read by every case and changed by none of them.
# Sets MAIN, UPSTREAM, SKILLCOPY and the script paths.
build_rules_world() {
  local seed="$SANDBOX/seed"
  git init -q "$seed"
  git -C "$seed" config user.name "Stand In"
  git -C "$seed" config user.email "stand-in@example.invalid"
  local p
  for p in $PINNED; do
    mkdir -p "$seed/$(dirname "$p")"
    printf 'stand-in rules for %s\n' "$p" > "$seed/$p"
  done
  mkdir -p "$seed/app/backend/internal/downloads"
  printf '// stand-in service\n' > "$seed/app/backend/internal/downloads/service.go"
  git -C "$seed" add .
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in rules"
  printf 'stand-in note\n' > "$seed/NOTES.md"
  git -C "$seed" add NOTES.md
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in note"
  git -C "$seed" branch -M main
  git -C "$seed" tag 9.9.9
  UPSTREAM="$SANDBOX/remotes/upstream.git"
  git clone -q --bare "$seed" "$UPSTREAM"

  MAIN="$SANDBOX/main"
  git clone -q "$UPSTREAM" "$MAIN"
  git -C "$MAIN" config user.name "Case Worker"
  git -C "$MAIN" config user.email "worker@example.invalid"
  git -C "$MAIN" checkout -q -b sofa-time
  mkdir -p "$MAIN/fork" "$MAIN/specs/004-x" "$MAIN/design-system" "$MAIN/.vibe"
  mkdir -p "$MAIN/app/backend/internal/core/database/migrations/fork"
  printf '# stand-in fork rules\n' > "$MAIN/fork/AGENTS.md"
  printf '# stand-in spec\n' > "$MAIN/specs/004-x/spec.md"
  printf '# stand-in design\n' > "$MAIN/design-system/DESIGN.md"
  printf 'stand-in hook\n' > "$MAIN/.vibe/hooks.toml"
  printf 'stand-in readme\n' > "$MAIN/.github/README.md"
  printf 'CREATE TABLE user_plays (\n  id INTEGER\n);\n' \
    > "$MAIN/app/backend/internal/core/database/migrations/fork/0001_plays.sql"
  # the root files of the fork, read from the asset list so that no
  # name stands in this test file
  local line
  while IFS= read -r line; do
    case "$line" in
      ''|'#'*|*/) continue ;;
    esac
    printf 'stand-in root file\n' > "$MAIN/$line"
  done < "$SKILL_ROOT/assets/fork-paths.txt"
  git -C "$MAIN" add .
  git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in fork commit"

  SKILLCOPY="$MAIN/sk-git--holyarrs"
  mkdir -p "$SKILLCOPY"
  cp -R "$SKILL_ROOT/." "$SKILLCOPY/"
  write_standin_lock
  write_standin_private
  CHECKCONTRIB="$SKILLCOPY/scripts/check-contribution.sh"

  git -C "$MAIN" remote add upstream "$UPSTREAM"
  git -C "$MAIN" fetch -q upstream
}

# make_contrib_clone <slug>: a fresh clone of the stand-in upstream on
# a contribution branch. Sets CONTRIB.
make_contrib_clone() {
  CONTRIB="$SANDBOX/clone-$1"
  git clone -q "$UPSTREAM" "$CONTRIB"
  git -C "$CONTRIB" config user.name "Case Worker"
  git -C "$CONTRIB" config user.email "worker@example.invalid"
  git -C "$CONTRIB" checkout -q -b "contrib/7-$1"
}

# commit_fix: the clean fix commit on the contribution branch.
commit_fix() {
  printf '// stand-in service\n// the fix holds\n' \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
}

# first_line <file>: the first line that is no comment and no blank.
first_line() {
  sed -n '/^#/d; /^$/d; p; q' "$1"
}

# first_rootfile: the first root file of the fork-paths list.
first_rootfile() {
  sed -n '/^#/d; /^$/d; /\/$/d; p; q' "$SKILL_ROOT/assets/fork-paths.txt"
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

# plant_git_fail <case-pattern>: a stand-in git in the sandbox bin that
# exits 1 when its arguments match the pattern and delegates to the
# real git otherwise. Used to prove that a failing git call stops the
# check instead of leaving an empty list.
plant_git_fail() {
  cat > "$SANDBOX/bin/git" <<EOF
#!/bin/bash
case "\$*" in
  $1) exit 1 ;;
esac
exec $REAL_GIT "\$@"
EOF
  chmod +x "$SANDBOX/bin/git"
}

# plant_fail_tool <name>: a stand-in tool in the sandbox bin that
# always exits 1.
plant_fail_tool() {
  printf '#!/bin/bash\nexit 1\n' > "$SANDBOX/bin/$1"
  chmod +x "$SANDBOX/bin/$1"
}

# expect_finding <case> <expected exit> <text file or empty> <substring>:
# runs the check on CONTRIB and expects the exit code and a line that
# holds the substring.
expect_finding() {
  local out rc
  if [ -n "$3" ]; then
    out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 --text "$3" 2>&1)
  else
    out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  fi
  rc=$?
  expect_eq "$2" "$rc" "$1 exit: $out"
  case "$out" in
    *"$4"*) ;;
    *) fail "$1 line: $out" ;;
  esac
}

# run_case <name> <function>: starts one case in a background subshell
# with a sandbox folder of its own, so independent cases run side by
# side. The subshell writes its exit code to a rc file, also when the
# case fails, and its output to a log file.
LOGDIR="$SANDBOX_ROOT/logs"
mkdir -p "$LOGDIR"
pids=""
case_names=""

run_case() {
  local name=$1
  shift
  case_names="$case_names $name"
  (
    export CASE_RC="$LOGDIR/$name.rc"
    trap 'echo $? > "$CASE_RC"' EXIT
    make_sandbox "case-$name"
    "$@"
  ) > "$LOGDIR/$name.log" 2>&1 &
  pids="$pids $!"
}

# collect_cases: waits for the parallel cases, prints their logs in
# order and fails the file when any case failed or wrote no rc file.
collect_cases() {
  local name rc status
  wait $pids
  status=0
  for name in $case_names; do
    cat "$LOGDIR/$name.log"
    rc=missing
    if [ -f "$LOGDIR/$name.rc" ]; then
      rc=$(cat "$LOGDIR/$name.rc")
    fi
    if [ "$rc" != 0 ]; then
      printf 'FAIL case %s (rc %s)\n' "$name" "$rc"
      status=1
    fi
    cases=$((cases + 1))
  done
  if [ "$status" != 0 ]; then
    exit 1
  fi
}

make_sandbox world
build_rules_world
marker=$(first_line "$SKILL_ROOT/assets/fork-markers.txt")
rootfile=$(first_rootfile)
trailer=$(first_line "$SKILL_ROOT/assets/trailers.txt")
word=$(first_line "$HOLYARRS_PRIVATE_WORDS")
table=$(sed -n -E 's/.*CREATE TABLE (IF NOT EXISTS )?([A-Za-z0-9_]+).*/\2/p' \
  "$MAIN/app/backend/internal/core/database/migrations/fork/0001_plays.sql")
[ -n "$marker" ] && [ -n "$rootfile" ] && [ -n "$trailer" ] && [ -n "$word" ] && [ -n "$table" ] \
  || fail "the asset lists gave no test words"

# The three cases below change the shared world, so they run alone
# before the parallel cases start and restore what they changed.

# case private-missing: the private check script is missing
make_contrib_clone private-missing
commit_fix
rm "$SKILLCOPY/scripts/check-private.sh"
out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
rc=$?
expect_eq 2 "$rc" "private-missing exit: $out"
case "$out" in
  "STOP: check-private.sh is missing"*) ;;
  *) fail "private-missing line: $out" ;;
esac
write_standin_private
ok private-missing

# case private-quiet: a private check that exits 1 without a PRIVATE
# line is still a finding, and its output is printed
make_contrib_clone private-quiet
commit_fix
cat > "$SKILLCOPY/scripts/check-private.sh" <<'EOF'
#!/bin/bash
printf 'quiet finding\n'
exit 1
EOF
chmod +x "$SKILLCOPY/scripts/check-private.sh"
out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
rc=$?
expect_eq 1 "$rc" "private-quiet exit: $out"
case "$out" in
  *"quiet finding"*) ;;
  *) fail "private-quiet output: $out" ;;
esac
case "$out" in
  *"FORK private "*) ;;
  *) fail "private-quiet finding: $out" ;;
esac
write_standin_private
ok private-quiet

# case fork-path-removed-history: a path our fork added in one commit
# and removed in a later one is still refused, because the added paths
# are read from every commit of sofa-time. The world is restored after
# the case.
make_contrib_clone fork-path-removed-history
printf 'gone\n' > "$MAIN/.github/gone.md"
git -C "$MAIN" add .github/gone.md
git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in fork adds a file"
git -C "$MAIN" rm -q .github/gone.md
git -C "$MAIN" -c commit.gpgsign=false commit -qm "stand-in fork removes the file"
printf 'note\n' > "$CONTRIB/.github/gone.md"
git -C "$CONTRIB" add .github/gone.md
git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
expect_finding fork-path-removed-history 1 "" "FORK fork-path .github/gone.md"
git -C "$MAIN" reset -q --hard HEAD~2
ok fork-path-removed-history

# case clean: one clean fix commit passes
case_clean() {
  make_contrib_clone clean
  commit_fix
  before=$(git -C "$UPSTREAM" for-each-ref)
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  expect_eq 0 "$rc" "clean exit: $out"
  expect_eq "OK: check-contribution" "$out" "clean line"
  expect_eq "$before" "$(git -C "$UPSTREAM" for-each-ref)" "clean upstream refs"
  assert_no_posts clean
  ok clean
}

# case base-old: the branch starts behind upstream/main
case_base_old() {
  make_contrib_clone base-old
  git -C "$CONTRIB" reset -q --hard origin/main~1
  commit_fix
  expect_finding base-old 1 "" "FORK base "
  ok base-old
}

# case base-merge: the branch holds a merge
case_base_merge() {
  make_contrib_clone base-merge
  git -C "$CONTRIB" checkout -q -b side
  printf 'side\n' > "$CONTRIB/SIDE.md"
  git -C "$CONTRIB" add SIDE.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Side: a side commit"
  git -C "$CONTRIB" checkout -q contrib/7-base-merge
  commit_fix
  git -C "$CONTRIB" -c commit.gpgsign=false merge -q --no-ff side -m "Merge side into the fix" \
    || fail "base-merge: merge failed"
  expect_finding base-merge 1 "" "FORK base "
  ok base-merge
}

# case shared-commit: a commit of the branch is reachable from sofa-time
case_shared_commit() {
  make_contrib_clone shared-commit
  git -C "$CONTRIB" fetch -q "$MAIN" sofa-time || fail "shared-commit: fetch failed"
  git -C "$CONTRIB" merge -q --ff-only FETCH_HEAD || fail "shared-commit: merge failed"
  expect_finding shared-commit 1 "" "FORK shared-commit "
  ok shared-commit
}

# case fork-path-specs: a file under specs/ on the branch
case_fork_path_specs() {
  make_contrib_clone fork-path-specs
  mkdir -p "$CONTRIB/specs"
  printf 'note\n' > "$CONTRIB/specs/note.md"
  git -C "$CONTRIB" add specs/note.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-specs 1 "" "FORK fork-path specs/note.md"
  ok fork-path-specs
}

# case fork-path-rootfile: a root file of ours on the branch
case_fork_path_rootfile() {
  make_contrib_clone fork-path-rootfile
  printf 'note\n' > "$CONTRIB/$rootfile"
  git -C "$CONTRIB" add "$rootfile"
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-rootfile 1 "" "FORK fork-path $rootfile"
  ok fork-path-rootfile
}

# case fork-path-dynamic: a path our fork added under an upstream folder
case_fork_path_dynamic() {
  make_contrib_clone fork-path-dynamic
  printf 'note\n' > "$CONTRIB/.github/README.md"
  git -C "$CONTRIB" add .github/README.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-dynamic 1 "" "FORK fork-path .github/README.md"
  ok fork-path-dynamic
}

# case marker-line: a marker word in an added line
case_marker_line() {
  make_contrib_clone marker-line
  printf '// stand-in service\n// see %s\n' "$marker" \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding marker-line 1 "" "FORK marker "
  ok marker-line
}

# case marker-filename: a marker word in a file name
case_marker_filename() {
  make_contrib_clone marker-filename
  mkdir -p "$CONTRIB/docs"
  printf 'note\n' > "$CONTRIB/docs/$marker-notes.md"
  git -C "$CONTRIB" add "docs/$marker-notes.md"
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding marker-filename 1 "" "FORK marker "
  ok marker-filename
}

# case marker-message: a marker word in a commit message
case_marker_message() {
  make_contrib_clone marker-message
  commit_fix
  git -C "$CONTRIB" -c commit.gpgsign=false commit -q --allow-empty -m "Downloads: show the reason" -m "see $marker"
  expect_finding marker-message 1 "" "FORK marker "
  ok marker-message
}

# case marker-branch: a marker word in the branch name
case_marker_branch() {
  make_contrib_clone "marker-$marker"
  commit_fix
  expect_finding marker-branch 1 "" "FORK marker branch"
  ok marker-branch
}

# case marker-text: a marker word in a text
case_marker_text() {
  make_contrib_clone marker-text
  commit_fix
  printf 'see %s\n' "$marker" > "$SANDBOX/text.md"
  expect_finding marker-text 1 "$SANDBOX/text.md" "FORK marker text:1"
  ok marker-text
}

# case marker-table: a table name of migrations/fork/ in an added line
case_marker_table() {
  make_contrib_clone marker-table
  printf '// stand-in service\n// uses %s\n' "$table" \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding marker-table 1 "" "FORK marker "
  ok marker-table
}

# case private-finding: the stand-in private check answers 1
case_private_finding() {
  make_contrib_clone private-finding
  printf '// stand-in service\n// see %s\n' "$word" \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding private-finding 1 "" "FORK private "
  ok private-finding
}

# case private-stop: the stand-in private check answers 2
case_private_stop() {
  make_contrib_clone private-stop
  commit_fix
  out=$(unset HOLYARRS_PRIVATE_WORDS; bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  expect_eq 2 "$rc" "private-stop exit: $out"
  case "$out" in
    *"STOP:"*) ;;
    *) fail "private-stop line: $out" ;;
  esac
  ok private-stop
}

# case author-two: two authors on the branch
case_author_two() {
  make_contrib_clone author-two
  commit_fix
  printf '// stand-in service\n// the fix holds\n// a second fix\n' \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -q \
    --author="Other Person <other@example.invalid>" -m "Downloads: a second reason"
  expect_finding author-two 1 "" "FORK author "
  ok author-two
}

# case author-wrong: the author is not the configured identity
case_author_wrong() {
  make_contrib_clone author-wrong
  printf '// stand-in service\n// the fix holds\n' \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -q \
    --author="Other Person <other@example.invalid>" -m "Downloads: show the reason a grab failed"
  expect_finding author-wrong 1 "" "FORK author "
  ok author-wrong
}

# case trailer: a refused trailer line in a commit message
case_trailer() {
  make_contrib_clone trailer
  commit_fix
  git -C "$CONTRIB" -c commit.gpgsign=false commit -q --allow-empty \
    -m "Downloads: show the reason" -m "$trailer stand-in"
  expect_finding trailer 1 "" "FORK trailer "
  ok trailer
}

# case title-nocolon: a commit title without the area shape
case_title_nocolon() {
  make_contrib_clone title-nocolon
  printf '// stand-in service\n// the fix holds\n' \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "fixed the download reason"
  expect_finding title-nocolon 1 "" "FORK title "
  ok title-nocolon
}

# case title-lower: a commit title with a lowercase area
case_title_lower() {
  make_contrib_clone title-lower
  printf '// stand-in service\n// the fix holds\n' \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "downloads: show the reason"
  expect_finding title-lower 1 "" "FORK title "
  ok title-lower
}

# case text-no-newline: a marker word on the last line of a text
# without a newline at its end still stops the branch
case_text_no_newline() {
  make_contrib_clone text-no-newline
  commit_fix
  printf 'clean first line\nsee %s' "$marker" > "$SANDBOX/text.md"
  expect_finding text-no-newline 1 "$SANDBOX/text.md" "FORK marker text:2"
  ok text-no-newline
}

# case fork-path-added-removed: a path of ours that one commit adds and
# a later commit removes is still in the history that goes to HolyArrs
case_fork_path_added_removed() {
  make_contrib_clone fork-path-added-removed
  printf 'note\n' > "$CONTRIB/.github/README.md"
  git -C "$CONTRIB" add .github/README.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  git -C "$CONTRIB" rm -q .github/README.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: drop the note again"
  expect_finding fork-path-added-removed 1 "" "FORK fork-path .github/README.md"
  ok fork-path-added-removed
}

# case fork-path-rename: the old name of a rename is read too, so a
# path of ours that a later commit renames away is still found
case_fork_path_rename() {
  make_contrib_clone fork-path-rename
  printf 'note\n' > "$CONTRIB/.github/README.md"
  git -C "$CONTRIB" add .github/README.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  git -C "$CONTRIB" mv .github/README.md docs/readme.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: move the note"
  expect_finding fork-path-rename 1 "" "FORK fork-path .github/README.md"
  ok fork-path-rename
}

# case marker-plusplus: an added line whose own text starts with ++
# is read as a line, not as a file header, and its place names the
# real file and line
case_marker_plusplus() {
  make_contrib_clone marker-plusplus
  printf 'clean line\n++ see %s here\n' "$marker" > "$CONTRIB/docs/hostile.md"
  git -C "$CONTRIB" add docs/hostile.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  expect_eq 1 "$rc" "marker-plusplus exit: $out"
  case "$out" in
    *":docs/hostile.md:2"*) ;;
    *) fail "marker-plusplus place: $out" ;;
  esac
  ok marker-plusplus
}

# case marker-atat: an added line that starts with @@@ is read as a
# line, not as a commit header
case_marker_atat() {
  make_contrib_clone marker-atat
  printf 'clean line\n@@@ %s note\n' "$marker" > "$CONTRIB/docs/hostile.md"
  git -C "$CONTRIB" add docs/hostile.md
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding marker-atat 1 "" "FORK marker "
  ok marker-atat
}

# case fork-path-space: a file name with a space under a folder of ours
case_fork_path_space() {
  make_contrib_clone fork-path-space
  mkdir -p "$CONTRIB/fork"
  printf 'note\n' > "$CONTRIB/fork/my file.md"
  git -C "$CONTRIB" add "fork/my file.md"
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-space 1 "" "FORK fork-path fork/my file.md"
  ok fork-path-space
}

# case fork-path-quote: a file name with quotes under a folder of ours
case_fork_path_quote() {
  make_contrib_clone fork-path-quote
  mkdir -p "$CONTRIB/fork"
  printf 'note\n' > "$CONTRIB/fork/my \"file\".md"
  git -C "$CONTRIB" add 'fork/my "file".md'
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-quote 1 "" 'FORK fork-path fork/my "file".md'
  ok fork-path-quote
}

# case fork-path-tab: a file name with a tab under a folder of ours
case_fork_path_tab() {
  make_contrib_clone fork-path-tab
  mkdir -p "$CONTRIB/fork"
  tabname=$(printf 'fork/a\tb.md')
  printf 'note\n' > "$CONTRIB/$tabname"
  git -C "$CONTRIB" add "$tabname"
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-tab 1 "" "$(printf 'FORK fork-path fork/a\tb.md')"
  ok fork-path-tab
}

# case fork-path-nonascii: a file name with non-ASCII letters under a
# folder of ours
case_fork_path_nonascii() {
  make_contrib_clone fork-path-nonascii
  mkdir -p "$CONTRIB/fork"
  printf 'note\n' > "$CONTRIB/fork/über.md"
  git -C "$CONTRIB" add "fork/über.md"
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  expect_finding fork-path-nonascii 1 "" "FORK fork-path fork/über.md"
  ok fork-path-nonascii
}

# case marker-space-name: a marker word in a file whose name holds a
# space is found with its exact place, file and line number
case_marker_space_name() {
  make_contrib_clone marker-space-name
  printf 'clean line\nsee %s here\n' "$marker" > "$CONTRIB/docs/odd name.md"
  git -C "$CONTRIB" add "docs/odd name.md"
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  expect_eq 1 "$rc" "marker-space-name exit: $out"
  case "$out" in
    *":docs/odd name.md:2"*) ;;
    *) fail "marker-space-name place: $out" ;;
  esac
  ok marker-space-name
}

# case stop-merges: a failing rev-list --merges stops the check with
# exit 2, never OK
case_stop_merges() {
  make_contrib_clone stop-merges
  commit_fix
  plant_git_fail '*--merges*'
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  rm -f "$SANDBOX/bin/git"
  expect_eq 2 "$rc" "stop-merges exit: $out"
  case "$out" in
    *"STOP:"*) ;;
    *) fail "stop-merges line: $out" ;;
  esac
  ok stop-merges
}

# case stop-ours-revlist: a failing rev-list of our commits stops the
# check with exit 2, never OK
case_stop_ours_revlist() {
  make_contrib_clone stop-ours-revlist
  commit_fix
  plant_git_fail '*rev-list*sofa-time*'
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  rm -f "$SANDBOX/bin/git"
  expect_eq 2 "$rc" "stop-ours-revlist exit: $out"
  case "$out" in
    *"STOP:"*) ;;
    *) fail "stop-ours-revlist line: $out" ;;
  esac
  ok stop-ours-revlist
}

# case stop-awk: a failing awk stops the check with exit 2, never OK.
# The planted marker word proves that a working awk would find it.
case_stop_awk() {
  make_contrib_clone stop-awk
  printf '// stand-in service\n// see %s\n' "$marker" \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  plant_fail_tool awk
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  rm -f "$SANDBOX/bin/awk"
  expect_eq 2 "$rc" "stop-awk exit: $out"
  case "$out" in
    *"STOP:"*) ;;
    *) fail "stop-awk line: $out" ;;
  esac
  ok stop-awk
}

# case stop-sort: a failing sort stops the check with exit 2, never OK
case_stop_sort() {
  make_contrib_clone stop-sort
  printf '// stand-in service\n// see %s\n' "$marker" \
    > "$CONTRIB/app/backend/internal/downloads/service.go"
  git -C "$CONTRIB" add app/backend/internal/downloads/service.go
  git -C "$CONTRIB" -c commit.gpgsign=false commit -qm "Downloads: show the reason a grab failed"
  plant_fail_tool sort
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  rm -f "$SANDBOX/bin/sort"
  expect_eq 2 "$rc" "stop-sort exit: $out"
  case "$out" in
    *"STOP:"*) ;;
    *) fail "stop-sort line: $out" ;;
  esac
  ok stop-sort
}

# case stop-gitlog-author: a failing git log in the author loop stops
# the check with exit 2, never a finding made of empty data
case_stop_gitlog_author() {
  make_contrib_clone stop-gitlog-author
  commit_fix
  plant_git_fail '*--format=%an*'
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  rm -f "$SANDBOX/bin/git"
  expect_eq 2 "$rc" "stop-gitlog-author exit: $out"
  case "$out" in
    *"STOP:"*) ;;
    *) fail "stop-gitlog-author line: $out" ;;
  esac
  ok stop-gitlog-author
}

# case title-recipe: the pull request recipe ties the title to the one
# commit that check-contribution.sh has checked, and shows the command
# that prints it
case_title_recipe() {
  make_contrib_clone title-recipe
  commit_fix
  recipe="$SKILL_ROOT/references/recipes/prepare-pull-request.md"
  grep -q -F 'log -1 --format=%s' "$recipe" \
    || fail "title-recipe: the recipe shows no command that prints the title"
  grep -q -F 'title of the one commit' "$recipe" \
    || fail "title-recipe: the recipe does not tie the title to the one commit"
  titlerun=$(git -C "$CONTRIB" log -1 --format=%s)
  expect_eq "Downloads: show the reason a grab failed" "$titlerun" "title-recipe command"
  out=$(bash "$CHECKCONTRIB" "$CONTRIB" 7 2>&1)
  rc=$?
  expect_eq 0 "$rc" "title-recipe check exit: $out"
  ok title-recipe
}

run_case clean case_clean
run_case base-old case_base_old
run_case base-merge case_base_merge
run_case shared-commit case_shared_commit
run_case fork-path-specs case_fork_path_specs
run_case fork-path-rootfile case_fork_path_rootfile
run_case fork-path-dynamic case_fork_path_dynamic
run_case marker-line case_marker_line
run_case marker-filename case_marker_filename
run_case marker-message case_marker_message
run_case marker-branch case_marker_branch
run_case marker-text case_marker_text
run_case marker-table case_marker_table
run_case private-finding case_private_finding
run_case private-stop case_private_stop
run_case author-two case_author_two
run_case author-wrong case_author_wrong
run_case trailer case_trailer
run_case title-nocolon case_title_nocolon
run_case title-lower case_title_lower
run_case text-no-newline case_text_no_newline
run_case fork-path-added-removed case_fork_path_added_removed
run_case fork-path-rename case_fork_path_rename
run_case marker-plusplus case_marker_plusplus
run_case marker-atat case_marker_atat
run_case fork-path-space case_fork_path_space
run_case fork-path-quote case_fork_path_quote
run_case fork-path-tab case_fork_path_tab
run_case fork-path-nonascii case_fork_path_nonascii
run_case marker-space-name case_marker_space_name
run_case stop-merges case_stop_merges
run_case stop-ours-revlist case_stop_ours_revlist
run_case stop-awk case_stop_awk
run_case stop-sort case_stop_sort
run_case stop-gitlog-author case_stop_gitlog_author
run_case title-recipe case_title_recipe

collect_cases

printf 'PASS test-check-contribution (%d cases)\n' "$cases"

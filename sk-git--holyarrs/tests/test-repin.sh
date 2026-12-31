#!/bin/bash
# test-repin.sh: a repin on stand-in repositories. It adds a stand-in
# release with an unsigned merge, runs fork/repin.sh from inside a
# stand-in clone that holds commits in app/, fork/ and specs/, and
# expects all of them on the new base, a forced push line with a
# lease, a signature on each of our commits and no changed remote.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

make_sandbox repin
make_key
write_global_config complete

# signatures verify as G in this case
pub=$(ssh-keygen -y -f "$KEY_FILE")
printf '%s %s\n' "0+stand-in@users.noreply.github.com" "$pub" > "$SANDBOX/allowed_signers"
git config --global gpg.ssh.allowedSignersFile "$SANDBOX/allowed_signers"

build_world
add_upstream
disable_upstream_push
git -C "$WORKTREE" fetch -q --tags upstream

# our history is signed: replace the unsigned build commit
base=$(git -C "$WORKTREE" describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*' sofa-time)
git -C "$WORKTREE" reset -q --soft "$base"
git -C "$WORKTREE" commit -qm "stand-in fork commit"

# our commits in app/, fork/ and specs/, each signed. fork/repin.sh
# travels with them, like it does in the real repository.
mkdir -p "$WORKTREE/app"
printf 'stand-in app file\n' > "$WORKTREE/app/stand-in.txt"
git -C "$WORKTREE" add app/stand-in.txt
git -C "$WORKTREE" commit -qm "stand-in app commit"
cp "$REPO_ROOT/fork/repin.sh" "$WORKTREE/fork/repin.sh"
printf 'stand-in tool\n' > "$WORKTREE/fork/stand-in-tool.sh"
git -C "$WORKTREE" add fork/repin.sh fork/stand-in-tool.sh
git -C "$WORKTREE" commit -qm "stand-in fork tools commit"
printf 'stand-in spec\n' > "$WORKTREE/specs/stand-in-spec.md"
git -C "$WORKTREE" add specs/stand-in-spec.md
git -C "$WORKTREE" commit -qm "stand-in specs commit"

# the bare fork holds our state before the move (test setup push)
git -C "$FORK_URL" update-ref -d refs/heads/sofa-time
git -C "$WORKTREE" push -q origin sofa-time
old_remote=$(git -C "$WORKTREE" rev-parse refs/remotes/origin/sofa-time)

# a new stand-in release with an unsigned merge, in the upstream bare
git clone -q "$UPSTREAM_URL" "$SANDBOX/seed2"
git -C "$SANDBOX/seed2" config user.name "Stand In"
git -C "$SANDBOX/seed2" config user.email "stand-in@example.invalid"
git -C "$SANDBOX/seed2" config commit.gpgsign false
defbranch=$(git -C "$SANDBOX/seed2" symbolic-ref --quiet --short HEAD)
git -C "$SANDBOX/seed2" checkout -q -b side
printf 'stand-in side file\n' > "$SANDBOX/seed2/SIDE.txt"
git -C "$SANDBOX/seed2" add SIDE.txt
git -C "$SANDBOX/seed2" commit -qm "stand-in side commit"
git -C "$SANDBOX/seed2" checkout -q "$defbranch"
git -C "$SANDBOX/seed2" merge -q --no-ff side -m "stand-in unsigned merge"
git -C "$SANDBOX/seed2" tag 1.4.27
git -C "$SANDBOX/seed2" push -q "$UPSTREAM_URL" "$defbranch" 1.4.27

# the refs of the remotes before the move
before_fork=$(git -C "$FORK_URL" for-each-ref)
before_upstream=$(git -C "$UPSTREAM_URL" for-each-ref)

# a temporary copy of the skill with a stand-in private check, and
# wrappers that record every git and gh call
mkdir -p "$SANDBOX/skill"
cp -R "$SKILL_ROOT/scripts" "$SANDBOX/skill/scripts"
cp -R "$SKILL_ROOT/assets" "$SANDBOX/skill/assets"
cat > "$SANDBOX/skill/scripts/check-private.sh" <<'EOF'
#!/bin/bash
# Stand-in for scripts/check-private.sh. Same contract: exit 0 is
# clean, exit 1 is a finding, exit 2 is STOP.
printf 'OK: check-private 4 commits, 5 files\n'
exit 0
EOF
real_git=$(PATH="$ORIG_PATH" command -v git)
cat > "$SANDBOX/bin/git" <<EOF
#!/bin/bash
printf '%s\n' "\$*" >> "$SANDBOX/git-calls.log"
exec "$real_git" "\$@"
EOF
chmod +x "$SANDBOX/bin/git"
cp "$TESTS_DIR/standin-gh" "$SANDBOX/bin/gh"
chmod +x "$SANDBOX/bin/gh"
export GH_CALLS_LOG="$SANDBOX/gh-calls.log"
export GH_ANSWERS_DIR="$SANDBOX/answers"
mkdir -p "$GH_ANSWERS_DIR"
: > "$SANDBOX/git-calls.log"
: > "$GH_CALLS_LOG"

# the repin, run from inside the stand-in clone
out=$(cd "$WORKTREE" && bash fork/repin.sh 1.4.27 2>&1)
rc=$?
expect_eq 0 "$rc" "repin exit"
printf '%s\n' "$out" | grep -qF "moved 1.4.26 -> 1.4.27" || fail "repin: no moved line"
printf 'ok repin-run\n'

# all our commits are on the new base, each signed
count=$(git -C "$WORKTREE" rev-list --count 1.4.27..sofa-time)
expect_eq 4 "$count" "repin commit count"
for sha in $(git -C "$WORKTREE" rev-list 1.4.27..sofa-time); do
  sig=$(git -C "$WORKTREE" log --format=%G? -1 "$sha")
  expect_eq "G" "$sig" "repin signature of $sha"
done
files=$(git -C "$WORKTREE" log --format= --name-only 1.4.27..sofa-time | sort -u)
for f in app/stand-in.txt fork/repin.sh fork/stand-in-tool.sh specs/stand-in-spec.md; do
  printf '%s\n' "$files" | grep -qxF "$f" || fail "repin: $f is not on the new base"
done
printf 'ok repin-commits\n'

# the unsigned merge of the stand-in release sits below the new base
sig=$(git -C "$WORKTREE" log --format=%G? -1 1.4.27)
expect_eq "N" "$sig" "stand-in release merge is unsigned"
printf 'ok repin-base-unsigned\n'

# the push check prints the forced push with the lease on the old id
out=$(bash "$SANDBOX/skill/scripts/push-check.sh" "$WORKTREE" sofa-time 2>&1)
rc=$?
expect_eq 0 "$rc" "push-check exit"
printf '%s\n' "$out" | grep -qxF "FORCED PUSH, only the owner runs this: git -C $WORKTREE push --force-with-lease=sofa-time:$old_remote origin sofa-time" \
  || fail "push-check: no forced push line with the lease"
printf '%s\n' "$out" | grep -qxF "OK: push-check" || fail "push-check: no OK line"
printf 'ok repin-push-check\n'

# no ref of the remotes changed, and no push or write call was recorded
expect_eq "$before_fork" "$(git -C "$FORK_URL" for-each-ref)" "repin fork refs changed"
expect_eq "$before_upstream" "$(git -C "$UPSTREAM_URL" for-each-ref)" "repin upstream refs changed"
if grep -qE '(^| )push( |$)' "$SANDBOX/git-calls.log"; then
  fail "repin: a push was recorded"
fi
if grep -q '^WRITE ' "$GH_CALLS_LOG"; then
  fail "repin: a write call was recorded"
fi
printf 'ok repin-no-remote-change\n'

printf 'PASS test-repin (5 cases)\n'

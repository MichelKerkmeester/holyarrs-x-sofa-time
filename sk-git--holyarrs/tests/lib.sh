# Stand-in repositories for the tests of this skill.
# Every case runs with its own HOME and GIT_CONFIG_GLOBAL, so no hook,
# account or setting of the machine is used. Nothing here reaches a network.

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SKILL_ROOT=$(cd "$TESTS_DIR/.." && pwd)
REPO_ROOT=$(cd "$SKILL_ROOT/.." && pwd)

. "$SKILL_ROOT/scripts/lib.sh"

# ORIG_PATH keeps the path of the caller, so a case adds only its own bin
ORIG_PATH=$PATH

# new_case_root: a temporary root for one test file, removed on exit.
new_case_root() {
  SANDBOX_ROOT=$(mktemp -d "${TMPDIR:-/tmp}/sk-git-holyarrs-test.XXXXXX") || exit 1
  trap 'rm -rf "$SANDBOX_ROOT"' EXIT
}

# make_sandbox <name>: a fresh case folder with its own HOME and git
# config. Sets SANDBOX and points HOME, GIT_CONFIG_GLOBAL and PATH at it.
make_sandbox() {
  SANDBOX="$SANDBOX_ROOT/$1"
  mkdir -p "$SANDBOX/home" "$SANDBOX/bin" "$SANDBOX/keys" "$SANDBOX/remotes"
  export HOME="$SANDBOX/home"
  export GIT_CONFIG_GLOBAL="$SANDBOX/gitconfig"
  export GIT_CONFIG_NOSYSTEM=1
  : > "$GIT_CONFIG_GLOBAL"
  export PATH="$SANDBOX/bin:$ORIG_PATH"

  # a stand-in gh that records its calls and does nothing else
  printf '#!/bin/bash\necho "$@" >> "%s/gh-calls.log"\n' "$SANDBOX" > "$SANDBOX/bin/gh"
  chmod +x "$SANDBOX/bin/gh"

  # a made-up word list, so no real word of the owner is needed
  printf 'purple-turtle\nsilent-compass\nvelvet-orbit\n' > "$SANDBOX/private-words.txt"
  export HOLYARRS_PRIVATE_WORDS="$SANDBOX/private-words.txt"
}

# make_key: a throwaway signing key, so no key of the machine is used.
# Sets KEY_FILE.
make_key() {
  ssh-keygen -q -t ed25519 -N "" -f "$SANDBOX/keys/id_ed25519" || return 1
  KEY_FILE="$SANDBOX/keys/id_ed25519"
}

# write_global_config <complete|no-signing|no-key|bad-email>: the stand-in
# account of the case, written to the case git config.
write_global_config() {
  git config --global user.name "Stand In"
  case "$1" in
    complete)
      git config --global user.email "0+stand-in@users.noreply.github.com"
      git config --global commit.gpgsign true
      git config --global user.signingkey "$KEY_FILE"
      git config --global gpg.format ssh
      ;;
    no-signing)
      git config --global user.email "0+stand-in@users.noreply.github.com"
      ;;
    no-key)
      git config --global user.email "0+stand-in@users.noreply.github.com"
      git config --global commit.gpgsign true
      git config --global gpg.format ssh
      ;;
    bad-email)
      git config --global user.email "stand-in@example.invalid"
      git config --global commit.gpgsign true
      git config --global user.signingkey "$KEY_FILE"
      git config --global gpg.format ssh
      ;;
    *)
      printf 'write_global_config: unknown profile %s\n' "$1" >&2
      return 1
      ;;
  esac
}

# build_world: the stand-in remotes and the work clone.
# Sets WORKTREE, UPSTREAM_URL and FORK_URL.
# The work clone gets no local identity, so the case git config decides
# what the scripts read. The build commits are never signed, so the
# case config cannot break the build.
build_world() {
  # a bare HolyArrs repository with a release tag
  local seed="$SANDBOX/seed"
  git init -q "$seed"
  git -C "$seed" config user.name "Stand In"
  git -C "$seed" config user.email "stand-in@example.invalid"
  printf 'stand-in\n' > "$seed/VERSION"
  git -C "$seed" add VERSION
  git -C "$seed" -c commit.gpgsign=false commit -qm "stand-in release"
  git -C "$seed" tag 1.4.26
  mkdir -p "$SANDBOX/remotes/HolyArrs"
  git clone -q --bare "$seed" "$SANDBOX/remotes/HolyArrs/HolyArrs.git"
  UPSTREAM_URL="$SANDBOX/remotes/HolyArrs/HolyArrs.git"

  # our commit on sofa-time, with the ignore files of the real repository
  local scratch="$SANDBOX/scratch"
  git clone -q "$UPSTREAM_URL" "$scratch"
  git -C "$scratch" config user.name "Stand In"
  git -C "$scratch" config user.email "stand-in@example.invalid"
  git -C "$scratch" checkout -q -b sofa-time
  mkdir -p "$scratch/fork" "$scratch/sk-git--holyarrs" "$scratch/sk-nas--holyarrs"
  mkdir -p "$scratch/specs/004-holyarrs-git-skill/002-skill-skeleton-and-modes"
  cp "$REPO_ROOT/fork/.gitignore" "$scratch/fork/.gitignore"
  cp "$REPO_ROOT/sk-git--holyarrs/.gitignore" "$scratch/sk-git--holyarrs/.gitignore"
  cp "$REPO_ROOT/sk-nas--holyarrs/.gitignore" "$scratch/sk-nas--holyarrs/.gitignore"
  cp "$REPO_ROOT/specs/.gitignore" "$scratch/specs/.gitignore"
  printf '# Stand-in fork rules\n' > "$scratch/fork/AGENTS.md"
  printf -- '---\nname: sk-git-holyarrs\n---\n' > "$scratch/sk-git--holyarrs/SKILL.md"
  printf '# Stand-in spec\n' > "$scratch/specs/004-holyarrs-git-skill/002-skill-skeleton-and-modes/spec.md"
  git -C "$scratch" add fork specs sk-git--holyarrs sk-nas--holyarrs
  git -C "$scratch" -c commit.gpgsign=false commit -qm "stand-in fork commit"

  # a bare fork repository that holds our commit
  mkdir -p "$SANDBOX/remotes/owner"
  FORK_URL="$SANDBOX/remotes/owner/skilled_app_holyarrs-x-sofatime.git"
  git init -q --bare "$FORK_URL"
  git -C "$scratch" push -q "$FORK_URL" sofa-time
  git -C "$FORK_URL" symbolic-ref HEAD refs/heads/sofa-time

  # the work clone on sofa-time, with the machine folders in its exclude
  git clone -q "$FORK_URL" "$SANDBOX/work"
  WORKTREE="$SANDBOX/work"
  printf '/local\n/ref\n!/specs/\n' > "$WORKTREE/.git/info/exclude"

  # the world must be complete, or every case that uses it is wrong
  git -C "$WORKTREE" rev-parse --verify -q refs/heads/sofa-time >/dev/null \
    || fail "build_world: no sofa-time branch in the work clone"
  [ -f "$WORKTREE/fork/AGENTS.md" ] \
    || fail "build_world: no fork commit in the work clone"
  [ -f "$WORKTREE/specs/.gitignore" ] \
    || fail "build_world: no specs commit in the work clone"
}

# add_upstream: adds the HolyArrs remote to the work clone.
add_upstream() {
  git -C "$WORKTREE" remote add upstream "$UPSTREAM_URL"
}

# disable_upstream_push: switches push to upstream off, like the owner does.
disable_upstream_push() {
  git -C "$WORKTREE" remote set-url --push upstream "$PUSH_OFF"
}

# add_stranger_origin: points origin at a repository that is neither
# HolyArrs nor our fork.
add_stranger_origin() {
  git init -q --bare "$SANDBOX/remotes/stranger/project.git"
  git -C "$WORKTREE" remote set-url origin "$SANDBOX/remotes/stranger/project.git"
}

# fail <case>: prints FAIL and ends the test file with exit 1.
fail() {
  printf 'FAIL %s\n' "$1"
  exit 1
}

# expect_eq <expected> <actual> <case>: fails when the two differ.
expect_eq() {
  if [ "$1" != "$2" ]; then
    fail "$3: expected [$1] but got [$2]"
  fi
}

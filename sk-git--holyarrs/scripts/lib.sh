# Shared functions for the scripts of this skill.
# This file only defines functions and names. It runs nothing on its own.

# Names the scripts need. Every script reads the same ones here.
UPSTREAM_SUFFIX="HolyArrs/HolyArrs"
ORIGIN_SUFFIX="/skilled_app_holyarrs-x-sofatime"
NOREPLY_DOMAIN="users.noreply.github.com"
PUSH_OFF="DISABLED"

# work_root <dir>: prints the root of the work tree that holds dir.
work_root() {
  git -C "$1" rev-parse --show-toplevel 2>/dev/null
}

# normalize_url <url>: strips trailing slashes and one trailing .git,
# so a local bare repository compares like a hosted one.
normalize_url() {
  local url=$1
  while [ "${url%/}" != "$url" ]; do url=${url%/}; done
  url=${url%.git}
  while [ "${url%/}" != "$url" ]; do url=${url%/}; done
  printf '%s' "$url"
}

# remote_url <repo> <name>: prints the fetch url of a remote, or nothing.
remote_url() {
  git -C "$1" remote get-url "$2" 2>/dev/null
}

# url_ends <url> <suffix>: true when the normalized url ends with the suffix.
url_ends() {
  local url
  url=$(normalize_url "$1")
  case "$url" in
    *"$2") return 0 ;;
    *) return 1 ;;
  esac
}

# classify_url <url>: prints holyarrs, ours or unknown.
classify_url() {
  if url_ends "$1" "$UPSTREAM_SUFFIX"; then
    printf 'holyarrs'
  elif url_ends "$1" "$ORIGIN_SUFFIX"; then
    printf 'ours'
  else
    printf 'unknown'
  fi
}

# current_branch <repo>: prints the branch name, or nothing when detached.
current_branch() {
  git -C "$1" symbolic-ref --quiet --short HEAD 2>/dev/null
}

# tree_is_clean <repo>: true when the work tree has no change.
# GIT_OPTIONAL_LOCKS=0 keeps the read from writing the index.
tree_is_clean() {
  [ -z "$(GIT_OPTIONAL_LOCKS=0 git -C "$1" status --porcelain 2>/dev/null)" ]
}

# is_contrib_branch <branch>: true when the branch is a contrib branch.
is_contrib_branch() {
  case "$1" in
    contrib/*) return 0 ;;
    *) return 1 ;;
  esac
}

#!/bin/bash
# check-skill.sh: checks that the skill is complete.
# The nine recipes exist in references/recipes/ and each one is routed
# in ROUTER.md. The playbook keeps the form of the standard: the index
# at manual-testing-playbook/manual-testing-playbook.md and every
# scenario file in a category folder below it. Every script in
# scripts/ has a test in tests/. Every relative link in the Markdown
# files resolves. One STOP: line per problem and exit 1. A complete
# skill prints OK: check-skill and exits 0. It changes nothing.
#
# A script has a test when a non-comment line of a file in tests/
# names it, or when a script that has a test sources it. The second
# rule covers lib.sh, which the tests reach through the scripts that
# source it. The check reads the skill folder that holds this script,
# so a copy of the skill checks itself.

set -u

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SKILL_ROOT=$(cd "$SCRIPT_DIR/.." && pwd)

tmp=$(mktemp -d "${TMPDIR:-/tmp}/check-skill.XXXXXX") || exit 2
trap 'rm -rf "$tmp"' EXIT
: > "$tmp/problems"

stop() {
  printf 'STOP: %s\n' "$1" >> "$tmp/problems"
}

# --- The nine recipes exist and are routed ---

recipes='answer-review check-private commit prepare-issue prepare-pull-request push repin start-work take-over-a-fix'

router="$SKILL_ROOT/ROUTER.md"
[ -f "$router" ] || stop "no router at ROUTER.md"

for name in $recipes; do
  [ -f "$SKILL_ROOT/references/recipes/$name.md" ] \
    || stop "missing recipe references/recipes/$name.md"
  if [ -f "$router" ]; then
    grep -qF "recipes/$name.md" "$router" \
      || stop "recipe $name is not routed in ROUTER.md"
  fi
done

# --- The playbook keeps the form of the standard ---

# The standard puts the index at the playbook root and every scenario
# file in a category folder below it. A scenario file at the root is
# the old form, so it stops the check. The find is sorted, so the STOP
# lines keep one order.
playbook_dir="$SKILL_ROOT/manual-testing-playbook"

if [ -d "$playbook_dir" ]; then
  [ -f "$playbook_dir/manual-testing-playbook.md" ] \
    || stop "no playbook index at manual-testing-playbook/manual-testing-playbook.md"
  scenarios=0
  while IFS= read -r file; do
    rel=${file#"$SKILL_ROOT"/}
    [ "$rel" = "manual-testing-playbook/manual-testing-playbook.md" ] && continue
    case "${rel#manual-testing-playbook/}" in
      */*) scenarios=$((scenarios + 1)) ;;
      *) stop "scenario file $rel sits at the playbook root, move it into a category folder" ;;
    esac
  done < <(find "$playbook_dir" -name '*.md' -type f | sort)
  [ "$scenarios" -gt 0 ] \
    || stop "no scenario file in a category folder under manual-testing-playbook/"
else
  stop "no playbook folder manual-testing-playbook/"
fi

# --- Every script has a test ---

scripts_dir="$SKILL_ROOT/scripts"
tests_dir="$SKILL_ROOT/tests"
[ -d "$scripts_dir" ] || stop "no scripts folder"
[ -d "$tests_dir" ] || stop "no tests folder"

# named_in_tests <base>: true when a non-comment line of a file in
# tests/ names scripts/<base>. A comment that names a script is not a
# test, so comment lines do not count.
named_in_tests() {
  grep -rnF "scripts/$1" "$tests_dir" 2>/dev/null \
    | grep -vE '^[^:]+:[0-9]+:[[:space:]]*#' >/dev/null 2>&1
}

# sources <script> <base>: true when <script> sources the script
# named <base>. The source line stands at the start of the line.
sources() {
  grep -E "^[[:space:]]*\.[[:space:]]+.*$2" "$1" >/dev/null 2>&1
}

# covered holds the basenames with a test. The loop runs to a fixed
# point, so a script sourced by a covered script is covered too.
covered=" "
changed=1
while [ "$changed" = 1 ]; do
  changed=0
  for script in "$scripts_dir"/*.sh; do
    [ -f "$script" ] || continue
    base=$(basename "$script")
    case "$covered" in *" $base "*) continue ;; esac
    if named_in_tests "$base"; then
      covered="$covered$base "
      changed=1
      continue
    fi
    for other in "$scripts_dir"/*.sh; do
      [ -f "$other" ] || continue
      obase=$(basename "$other")
      case "$covered" in *" $obase "*) ;; *) continue ;; esac
      if sources "$other" "$base"; then
        covered="$covered$base "
        changed=1
        break
      fi
    done
  done
done

for script in "$scripts_dir"/*.sh; do
  [ -f "$script" ] || continue
  base=$(basename "$script")
  case "$covered" in
    *" $base "*) ;;
    *) stop "no test for scripts/$base" ;;
  esac
done

# --- Every relative link resolves ---

# Links that leave the skill folder or point at a network place are
# not relative links and are not checked here.
while IFS= read -r md; do
  dir=$(dirname "$md")
  while IFS= read -r link; do
    target=${link%%#*}
    target=${target%%\"*}
    case "$target" in
      ./*) path="$dir/${target#./}" ;;
      ../*) path="$dir/$target" ;;
      *) continue ;;
    esac
    [ -e "$path" ] || stop "broken link $target in ${md#"$SKILL_ROOT"/}"
  done < <(grep -oE '\]\((\./|\.\./)[^)]+' "$md" 2>/dev/null | sed 's/^](//')
done < <(find "$SKILL_ROOT" -name '*.md' -type f 2>/dev/null)

# --- Report ---

if [ -s "$tmp/problems" ]; then
  cat "$tmp/problems"
  exit 1
fi
printf 'OK: check-skill\n'
exit 0

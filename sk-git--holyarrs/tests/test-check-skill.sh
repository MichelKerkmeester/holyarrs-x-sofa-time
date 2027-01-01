#!/bin/bash
# test-check-skill.sh: the completeness check on the real skill and on
# copies with one thing removed. A missing recipe, an unrouted recipe,
# a script without a test, a broken link and a playbook outside the
# form of the standard each stop the check with exit 1. The copies
# stand in a temporary folder. Nothing here reaches a network.

set -u

TESTS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
. "$TESTS_DIR/lib.sh"

new_case_root

CHECK="$SKILL_ROOT/scripts/check-skill.sh"
cases=0

# run_check <case> <skill root> <expected exit> <expected output>
run_check() {
  local case_name=$1 root=$2 want_exit=$3 want_out=$4
  local out rc
  out=$(bash "$root/scripts/check-skill.sh" 2>&1)
  rc=$?
  expect_eq "$want_exit" "$rc" "$case_name exit"
  expect_eq "$want_out" "$out" "$case_name output"
  cases=$((cases + 1))
  printf 'ok %s\n' "$case_name"
}

# copy_skill <name>: a copy of the whole skill folder. Sets COPY.
copy_skill() {
  COPY="$SANDBOX_ROOT/$1"
  mkdir -p "$COPY"
  cp -R "$SKILL_ROOT/." "$COPY/"
}

# new_form_fixture <copy>: replaces the playbook and the feature
# catalog of a copy with small ones in the form of the standard. The
# real catalog and the real playbook link to each other, so a copy
# that kept them would report those links as broken the moment a case
# changed one side, and the expected output would name more than the
# one defect the case introduces. The fixture holds no links, so every
# case starts from the same clean tree and its output names one
# problem. The real skill keeps its own catalog and playbook, so the
# pass case below still reads them.
new_form_fixture() {
  local dir="$1/manual-testing-playbook"
  rm -rf "$dir"
  mkdir -p "$dir/fixture-category"
  printf '# Playbook\n' > "$dir/manual-testing-playbook.md"
  printf '# Scenario\n' > "$dir/fixture-category/fixture-scenario.md"
  rm -rf "$1/references/feature-catalog"
  mkdir -p "$1/references/feature-catalog"
  printf '# Catalog\n' > "$1/references/feature-catalog/feature-catalog.md"
}

# the real skill is complete
run_check pass "$SKILL_ROOT" 0 "OK: check-skill"

# a missing recipe stops the check
copy_skill missing-recipe
new_form_fixture "$COPY"
rm -f "$COPY/references/recipes/push.md"
run_check missing-recipe "$COPY" 1 "STOP: missing recipe references/recipes/push.md"

# a recipe without a route stops the check
copy_skill unrouted-recipe
new_form_fixture "$COPY"
grep -vF 'recipes/push.md' "$COPY/ROUTER.md" > "$COPY/ROUTER.md.new"
mv "$COPY/ROUTER.md.new" "$COPY/ROUTER.md"
run_check unrouted-recipe "$COPY" 1 "STOP: recipe push is not routed in ROUTER.md"

# a script without a test stops the check. The name is assembled at
# run time, so this file never names the script and the copy cannot
# find a test for it in its own tests folder.
copy_skill untested-script
new_form_fixture "$COPY"
newscript=brand-"new.sh"
printf '#!/bin/bash\n# a script no test names\nexit 0\n' > "$COPY/scripts/$newscript"
run_check untested-script "$COPY" 1 "STOP: no test for scripts/$newscript"

# a broken relative link stops the check
copy_skill broken-link
new_form_fixture "$COPY"
printf '[x](./no-such-file.md)\n' >> "$COPY/README.md"
run_check broken-link "$COPY" 1 "STOP: broken link ./no-such-file.md in README.md"

# a playbook without its index stops the check. The README links to the
# index, so the link check also reports the broken link.
copy_skill playbook-no-index
new_form_fixture "$COPY"
rm -f "$COPY/manual-testing-playbook/manual-testing-playbook.md"
run_check playbook-no-index "$COPY" 1 "STOP: no playbook index at manual-testing-playbook/manual-testing-playbook.md
STOP: broken link ./manual-testing-playbook/manual-testing-playbook.md in README.md"

# a scenario file at the playbook root stops the check. The root holds
# the index alone in the form of the standard, so the file belongs in
# a category folder.
copy_skill playbook-root-scenario
new_form_fixture "$COPY"
printf '# Old form scenario\n' > "$COPY/manual-testing-playbook/old-form.md"
run_check playbook-root-scenario "$COPY" 1 "STOP: scenario file manual-testing-playbook/old-form.md sits at the playbook root, move it into a category folder"

# a playbook without a category folder stops the check. A scenario
# file below the root is what makes the folder a playbook.
copy_skill playbook-no-category
new_form_fixture "$COPY"
rm -rf "$COPY/manual-testing-playbook/fixture-category"
run_check playbook-no-category "$COPY" 1 "STOP: no scenario file in a category folder under manual-testing-playbook/"

printf 'PASS test-check-skill (%s cases)\n' "$cases"

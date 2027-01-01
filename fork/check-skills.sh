#!/usr/bin/env bash
# check-skills.sh [--write] [skill folder]...: checks our skills against the standards for
# a skill, a feature catalog, a manual testing playbook, the document form and the
# changelog shape.
#
# Without a folder it takes every tracked sk-*/ folder at the root. The folder of
# a skill may hold a double hyphen while its name holds a single one. The standard
# wants both equal, so each skill is checked in a throwaway copy that carries its
# name. Nothing in the repository is changed, except with --write: that writes the
# generated files leaf-manifest.json and leaf-aliases.json again. On a hub, which
# carries a mode-registry.json, a missing leaf-aliases.json is no error.
#
# The seven parts per skill are: skill, root, catalog, playbook, links, docs and
# changelog. The docs part runs validate_document.py on each markdown file of the
# skill. The changelog part runs check_changelog_shape.py on each changelog/v*.md.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2
root=$PWD
doc=$root/.skilled/skills/sk-doc
[ -f "$doc/sk-create-skill/scripts/validate_skill_package.py" ] || { echo "ERROR: check-skills needs the link .skilled to a checkout of Skilled"; exit 2; }
work=$(mktemp -d "${TMPDIR:-/tmp}/check-skills.XXXXXX") || exit 2
trap 'rm -rf "$work"' EXIT

write=
[ "${1:-}" = --write ] && { write=1; shift; }
for arg in "$@"; do
  case $arg in
    --write) echo "ERROR: --write comes first: bash fork/check-skills.sh --write [skill folder]..."; exit 2 ;;
    -*) echo "ERROR: unknown flag '$arg'. The only flag is --write."; exit 2 ;;
  esac
done
if [ $# -eq 0 ]; then
  while IFS= read -r d; do set -- "$@" "$d"; done < <(git ls-files 'sk-*/SKILL.md' | awk -F/ 'NF==2 {print $1}')
fi
[ $# -gt 0 ] || { echo "ERROR: no skill found"; exit 2; }

# The copies stand at the root of a stand-in repository, so a relative link in a
# skill still finds the files of the real one.
mkdir "$work/repo" "$work/out"
for entry in * .skilled; do ln -s "$root/$entry" "$work/repo/$entry"; done

names=(); dirs=()
for dir in "$@"; do
  dir=${dir%/}
  dir=${dir#./}
  [ -f "$dir/SKILL.md" ] || { echo "ERROR: $dir holds no SKILL.md"; exit 2; }
  name=$(sed -n 's/^name: *//p' "$dir/SKILL.md" | head -1)
  if [ "$name" != "$(printf %s "$dir" | sed 's/--/-/g')" ]; then
    echo "FAIL $dir name: SKILL.md says '$name', the folder asks for '$(printf %s "$dir" | sed 's/--/-/g')'"; exit 1
  fi
  rm -f "$work/repo/$name"
  mkdir "$work/repo/$name"
  # Only files Git knows or would add: private local folders stay out of the check.
  git ls-files -z -co --exclude-standard -- "$dir" | while IFS= read -r -d '' f; do
    [ -e "$f" ] || continue
    to="$work/repo/$name/${f#"$dir"/}"; mkdir -p "$(dirname "$to")"; cp -P "$f" "$to"
  done
  names+=("$name"); dirs+=("$dir")
done

run() { # <skill> <part> <command>...
  local skill=$1 part=$2; shift 2
  "$@" >"$work/out/$skill.$part" 2>&1
  echo $? >"$work/out/$skill.$part.rc"
}
cd "$work/repo" || exit 2
if [ -n "$write" ]; then
  for i in "${!names[@]}"; do
    n=${names[$i]}; mkdir -p "$work/write/$n"; cp -R "$n" "$work/write/$n/$n"
    node "$doc/sk-create-skill/scripts/ci-skill-root-metadata.cjs" --skills-dir "$work/write/$n" --fix >"$work/out/write" 2>&1
    for f in leaf-manifest.json leaf-aliases.json; do
      if [ "$f" = leaf-aliases.json ] && [ -f "$work/write/$n/$n/mode-registry.json" ] && [ ! -f "$work/write/$n/$n/$f" ]; then
        continue
      fi
      [ -f "$work/write/$n/$n/$f" ] || { echo "FAILED: no $f for $n"; tail -20 "$work/out/write"; exit 1; }
      cp "$work/write/$n/$n/$f" "$n/$f"; cp "$n/$f" "$root/${dirs[$i]}/$f"; echo "wrote ${dirs[$i]}/$f"
    done
  done
fi
# The catalog check stands in the skill mode. An older Skilled checkout still has it in a mode of its own.
catalog=$doc/sk-create-skill/scripts/validate_catalog_package.py
[ -f "$catalog" ] || catalog=$doc/sk-create-feature-catalog/scripts/validate_catalog_package.py
for n in "${names[@]}"; do
  run "$n" skill python3 "$doc/sk-create-skill/scripts/validate_skill_package.py" "$PWD/$n" --strict &
  if [ -f "$n/references/feature-catalog/feature-catalog.md" ]; then
    run "$n" catalog python3 "$catalog" --repo-root "$PWD" --skills-root "$PWD" --package "$n" --strict &
  else
    run "$n" catalog sh -c 'echo "references/feature-catalog/feature-catalog.md is missing"; exit 1' &
  fi
  if [ -f "$n/manual-testing-playbook/manual-testing-playbook.md" ]; then
    run "$n" playbook node "$doc/sk-create-manual-testing-playbook/scripts/validate-playbook-package.cjs" --repo-root "$PWD" --skills-root "$PWD" --package "$n/manual-testing-playbook" --strict &
  else
    run "$n" playbook sh -c 'echo "manual-testing-playbook/manual-testing-playbook.md is missing"; exit 1' &
  fi
  run "$n" links python3 "$root/fork/check-skill-links.py" "$n" &
  # The docs part validates each markdown file of the skill against the document standard.
  run "$n" docs bash -c '
    skill=$1; doc=$2; bad=0
    while IFS= read -r -d "" f; do
      if ! python3 "$doc/scripts/validate_document.py" "$f" >/dev/null 2>&1; then
        echo "BAD ${f#$skill/}"
        bad=1
      fi
    done < <(find "$skill" -name "*.md" -type f -print0)
    exit $bad
  ' _ "$n" "$doc" &
  # The changelog part checks the shape of each changelog entry.
  if [ -d "$n/changelog" ]; then
    run "$n" changelog bash -c '
      skill=$1; doc=$2; bad=0
      for f in "$skill"/changelog/v*.md; do
        [ -f "$f" ] || continue
        if ! python3 "$doc/sk-create-changelog/scripts/check_changelog_shape.py" "$f" >/dev/null 2>&1; then
          echo "BAD ${f#$skill/}"
          bad=1
        fi
      done
      exit $bad
    ' _ "$n" "$doc" &
  else
    run "$n" changelog sh -c "echo \"no changelog folder\"; exit 0" &
  fi
  # The root check judges every child of a folder, so each skill gets a folder of its own.
  mkdir -p "$work/root/$n"; cp -R "$n" "$work/root/$n/$n"
  run "$n" root node "$doc/sk-create-skill/scripts/ci-skill-root-metadata.cjs" --skills-dir "$work/root/$n" &
done
wait

bad=0
for n in "${names[@]}"; do
  for part in skill root catalog playbook links docs changelog; do
    if [ "$(cat "$work/out/$n.$part.rc")" = 0 ]; then echo "PASS $n $part"
    else bad=$((bad + 1)); echo "FAIL $n $part"; sed "s#$work/repo/##g; s/^/    /" "$work/out/$n.$part" | tail -"${CHECK_SKILLS_LINES:-20}"; fi
  done
done
[ $bad -eq 0 ] && { echo "OK: check-skills ${#names[@]} skills"; exit 0; }
echo "FAILED: check-skills $bad of $((7 * ${#names[@]})) checks"; exit 1

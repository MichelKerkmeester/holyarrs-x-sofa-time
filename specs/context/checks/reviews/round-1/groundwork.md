# Groundwork review

## Scope checked

- Read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md`.
- Read all 13 parent specs and all 105 non-research child phase folders, 315 child documents (`spec.md`, `plan.md`, `tasks.md`) plus 13 `phases.json` files.
- Compared topics 001, 002 and 003 with each other and with every feature topic 004 to 013 for the three fixed places: `fork/sk-code--holyarrs/`, `fork/holyarrs/design-system/` and `fork/AGENTS.md`.
- Checked the claims about the source and tools in topics 001 to 003 against `fork/holyarrs` at 1.4.22 and `.skilled`, `reference/transcriber` and `reference/transcriber/design-system`.
- Checked every named npm script, Go package, Go test name and flag, Playwright project, script under `design-system/scripts`, and the phases that create them.

## What was checked against the source

- Counts: 89 routes with `+page.svelte`, 42 Settings routes, 47 other routes, 8 `+page.ts` redirects, 91 `lib/ui` Svelte parts (81 root and 10 `sk/`), 42 root helpers, 93 icon names, 503 Vitest files, 106 Playwright specs, 62 English message files, 15,562 English keys, 25 backend modules, 13 core packages, 245 main migrations, 4 event migrations, last main migration `0291`, 3,193 backend test files, and the snapshot line counts 249, 919, 196, 80 and 2,820. All matched.
- Source facts and citations in topics 001 to 003 were spot checked: tokens.css 696 lines, 363 declarations and 186 tokens, `MAX_CORE_FILES = 41`, route test folders, `MIGRATION` loader behavior, `words_test.go` scope, `precompress.mjs` and `server-words.mjs` path handling, `structurecheck` flags `-update` and `-seed`, and the packages and scripts named by the phase Verify lines.
- Existing `app/frontend/package.json` scripts were compared with every `npm --prefix app/frontend run ...` command. `design:check` is missing and its phase is forbidden to add it.
- Existing Go test functions were compared with every `-run` filter. Existing Playwright projects were compared with every `--project` name and with each phase's project creation. Existing design-system and skill file names were compared with every feature spec path.

## Commands run

```sh
python3 -m json.tool specs/review/groundwork.json
wc -l specs/001-*/*/spec.md specs/001-*/*/plan.md specs/001-*/*/tasks.md
find fork/holyarrs/app/frontend/src/routes -name '+page.svelte' | wc -l
find fork/holyarrs/app/frontend/src/routes -name '+page.ts' | wc -l
find fork/holyarrs/app/frontend/src/lib/ui -name '*.svelte' | wc -l
find fork/holyarrs/app/frontend/src -name '*.test.ts' | wc -l
find fork/holyarrs/app/tests -name '*.spec.ts' | wc -l
find fork/holyarrs/app/backend -name '*_test.go' | wc -l
ls fork/holyarrs/app/backend/internal/core/database/migrations/main/*.sql | wc -l
ls fork/holyarrs/app/backend/internal/core/database/migrations/events/*.sql | wc -l
grep -oE -- '--[a-zA-Z0-9-]+:' fork/holyarrs/app/frontend/src/lib/core/tokens.css | wc -l
python3 .skilled/skills/sk-doc/sk-create-skill/scripts/validate_skill_package.py reference/transcriber/sk-code--skilled-transcriber --strict
bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/003-fork-agents-file/005-activate-skill-pointers --strict
node .skilled/bin/compiled-route.cjs --hub sk-code --prompt "holyarrs build and repin"
node .skilled/skills/sk-doc/sk-create-skill/scripts/ci-skill-root-metadata.cjs
node .skilled/commands/doctor/scripts/parent-skill-check.cjs .skilled/skills/sk-code
node .skilled/bin/compiled-route-guard.cjs
node .skilled/bin/compiled-route-sync.cjs --check
bash .skilled/skills/sk-code/sk-code-skilled/scripts/run-all-drift-guards.sh
```

A Python scan of all child documents also ran over every inline command, backticked path, fenced command, `-run` value, `--project` value, npm script name, phase folder reference, and shell path containing parentheses or brackets.

## Results recorded

20 findings are in `specs/review/groundwork.json`, worst first: 3 blockers and 10 major, then 7 minor.

The main blockers are the skill name `sk-code--holyarrs` failing the current strict package validator, the missing and forbidden `design:check` npm script used by design-system phases 007 to 013, and the route probes expecting `compiled-route.cjs` to list the private HOLYARRS surface when that tool only routes the compiled hub policy.

The tool runs also showed that `validate_skill_package.py` prints `Result: PASS` only inside captured `package_skill.py` output and not on a successful top-level run, that `validate.sh --strict` prints `RESULT: PASSED`, and that the current `.skilled` metadata and drift guards report baseline failures outside this fork. Those baseline tool failures were not treated as spec findings where the spec already forbids editing `.skilled`; the documented output mismatch is recorded as a minor finding.

`python3 -m json.tool specs/review/groundwork.json` exits 0.

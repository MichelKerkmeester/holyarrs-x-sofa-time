---
title: "Feature Specification: Phase 8: build-test-repin-recipes"
description: "Add four copy-ready HolyArrs fork recipes for strings, pages with browser tests, held-back features and release moves, then route them from the skill."
trigger_phrases:
  - "build test repin recipes"
  - "phase 8 build test repin recipes"
  - "holyarrs add strings recipe"
  - "holyarrs page and browser test recipe"
  - "holyarrs held back feature recipe"
  - "holyarrs release move recipe"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: build-test-repin-recipes

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 8 of 10 |
| **Predecessor** | 007-frontend-recipes |
| **Successor** | 009-checklists-templates-playbook |
| **Handoff Criteria** | The four recipe files exist with checked citations, `ROUTER.md` names them, the skill contract keeps its single-hyphen name, and the private surface probes still detect HOLYARRS. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: Write the four build, test and repin recipes under `sk-code--holyarrs/references/recipes/`, add their intents to `ROUTER.md`, and add the `0.1.6.0` changelog entry. No app code, table, route, test or upstream file changes.

**Dependencies**:
- `specs/001-holyarrs-code-skill/005-build-test-repin-references` for the cited build, test, browser, generated-file and release-move rules.
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, router and metadata baseline.
- `specs/001-holyarrs-code-skill/006-backend-and-shared-recipes` and `specs/001-holyarrs-code-skill/007-frontend-recipes` for the recipes written before this phase that share `ROUTER.md`.
- `specs/002-holyarrs-design-system` for the design system folder `design-system/` and its `node design-system/scripts/check.mjs` check named by the page recipe.
- Read-only HolyArrs source at release 1.4.26.
- The private skill probes.

**Deliverables**:
- `references/recipes/add-strings.md`, `references/recipes/add-a-page-and-test.md`, `references/recipes/add-a-held-back-feature.md`, `references/recipes/move-to-a-newer-release.md`.
- Updated `ROUTER.md` with intents for the four recipes.
- `changelog/v0.1.6.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The build and release references state the rules but a builder still has to assemble each recurring change by hand. Four common tasks can drift today: adding strings, adding a page with a browser test, adding a held-back feature, and moving the fork to a newer release.

### Purpose
Give a builder four copy-ready recipes with cited upstream paths so each recurring task follows the real HolyArrs 1.4.26 checks on the first try.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls sk-code--holyarrs/references/recipes 2>&1
ls: sk-code--holyarrs/references/recipes: No such file or directory
rg -n '"build"|"test:e2e:phone-audit"' app/frontend/package.json
9:		"build": "node scripts/vendor-hls.mjs && node scripts/pack-lang.mjs && vite build && node scripts/check-words.mjs && node scripts/precompress.mjs",
16:		"test:e2e:phone-audit": "npm run build && playwright test --config ../tests/setups/phone-audit.config.ts"
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write `references/recipes/add-strings.md` with the English message files under `app/frontend/src/lib/core/i18n/messages/en/`, the `t`/`tn`/`Words`/`ltr` helpers, `i18n.test.ts`, `page-words.mjs`, `check-words.mjs`, `pack-lang.mjs`, `check-lang.mjs` and `server-words.mjs` with `server-lines.json`.
- Write `references/recipes/add-a-page-and-test.md` with the thin route page, module `index.ts` import, message file, `structure-graph.ts` `ROUTES` row, screen owner row with `go test ./app/backend/internal/core/parts`, new Playwright project `testMatch` entry, `phone-audit.spec.ts` `pages` or `notAudited` row, `axe` and `noSidewaysScroll` checks, light, dark, phone and right-to-left checks, and the path-without-spaces build warning.
- Add the sync rule to the page recipe: when a screen or a rule changes, update `design-system/` and this code skill in the same piece of work and run `node design-system/scripts/check.mjs` from the repository root.
- Write `references/recipes/add-a-held-back-feature.md` with `held_features.go` constants, `RegisterHeldFeatures`, `FeatureOn`, `HOLYARRS_FLAGS`, the off-by-default route and page behavior, and `held_features_test.go`.
- Write `references/recipes/move-to-a-newer-release.md` with `fork/repin.sh` rules, branch `sofa-time`, status, undo, descendant check, `--onto` rebase, abort and restore, `refs/repin`, the owner-only git write rule, migration number checks and generated-file regeneration.
- Update `ROUTER.md` with intents and resources for all four recipes and add `changelog/v0.1.6.0.md`.

### Out of Scope
- Any edit to a file of HolyArrs - the source stays read-only at release 1.4.26 and the recipes only document its files.
- Backend, frontend or shared core recipes - phases 006 and 007 own those files.
- Checklists, templates, the manual playbook and the citation checker - phases 009 and 010 own them.
- Running `fork/repin.sh` or any git write - a real release move is a git write done by the owner.
- Tables, routes, screens and message files - this phase adds no app behavior and defines no table from `specs/context/decisions/shared-decisions.md`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `sk-code--holyarrs/references/recipes/add-strings.md` | Create | Recipe for English strings and language packs |
| `sk-code--holyarrs/references/recipes/add-a-page-and-test.md` | Create | Recipe for a route page with browser and phone checks |
| `sk-code--holyarrs/references/recipes/add-a-held-back-feature.md` | Create | Recipe for a switch-only feature |
| `sk-code--holyarrs/references/recipes/move-to-a-newer-release.md` | Create | Recipe for a release move with conflict and migration checks |
| `sk-code--holyarrs/ROUTER.md` | Modify | Add intents and resources for the four recipes |
| `sk-code--holyarrs/changelog/v0.1.6.0.md` | Create | Release notes for the build, test and repin recipes |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The four recipe files exist with the five resource frontmatter fields and version `1.0.0.0`. | `ls sk-code--holyarrs/references/recipes/add-strings.md sk-code--holyarrs/references/recipes/add-a-page-and-test.md sk-code--holyarrs/references/recipes/add-a-held-back-feature.md sk-code--holyarrs/references/recipes/move-to-a-newer-release.md` lists four files and `rg -l '^version: 1.0.0.0$' sk-code--holyarrs/references/recipes/*.md` lists the four files. |
| REQ-002 | `add-strings.md` covers the English message folder, the translation helpers, the build checks and the server line file with upstream citations. | `rg -q 'messages/en' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'page-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'check-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'pack-lang.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'check-lang.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'server-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -q 'server-lines.json' sk-code--holyarrs/references/recipes/add-strings.md && echo ok` prints `ok`. |
| REQ-003 | `add-a-page-and-test.md` covers the page, module import, message file, route map, screen owner row with its test, Playwright project entry, phone audit coverage, accessibility and layout checks, and the path-without-spaces warning. | `rg -q 'structure-graph.ts' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'testMatch' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'phone-audit.spec.ts' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'notAudited' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'axe' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'precompress' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'core/parts' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && echo ok` prints `ok`. |
| REQ-004 | The page recipe carries the design system sync rule for a screen or rule change. | `rg -q 'design-system/' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -q 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && echo ok` prints `ok`. |
| REQ-005 | `add-a-held-back-feature.md` covers the switch file, registry, environment flag, off-by-default behavior and test. | `rg -q 'held_features.go' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'RegisterHeldFeatures' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'FeatureOn' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'HOLYARRS_FLAGS' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'held_features_test.go' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && echo ok` prints `ok`. |
| REQ-006 | `move-to-a-newer-release.md` covers the repin script rules, owner-run move, abort behavior, migration number check and generated-file refresh. | `rg -q 'repin.sh' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -q 'sofa-time' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -q 'rebase --abort' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -q 'migration' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -q 'openapi.json' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && echo ok` prints `ok`. |
| REQ-007 | `ROUTER.md` maps build, test and repin prompts to the new recipes, keeps the guarded machine router and sets version `1.0.6.0`. | `rg -q 'add-strings.md' sk-code--holyarrs/ROUTER.md && rg -q 'move-to-a-newer-release.md' sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.6.0$' sk-code--holyarrs/ROUTER.md` exits 0, `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`. |
| REQ-008 | The skill contract keeps its single-hyphen name and ROUTER link after the recipes and router change. | `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | The recipe search from `phases.json` matches the four new files. | `rg -n "server-words\|page-words\|held_features\|repin.sh" .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md` exits 0 and prints matching lines from all four recipes. |
| REQ-010 | The new skill docs use plain wording, have no em dash and point to the word checks without copying the banned list. | `! rg -q '\x{2014}' sk-code--holyarrs/references/recipes/add-strings.md sk-code--holyarrs/references/recipes/add-a-page-and-test.md sk-code--holyarrs/references/recipes/add-a-held-back-feature.md sk-code--holyarrs/references/recipes/move-to-a-newer-release.md sk-code--holyarrs/ROUTER.md sk-code--holyarrs/changelog/v0.1.6.0.md && rg -q 'check-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && echo clean` prints `clean`. |
| REQ-011 | The changelog entry records the four recipes. | `rg -q '0.1.6.0' sk-code--holyarrs/changelog/v0.1.6.0.md && echo ok` prints `ok`. |
| REQ-012 | No file of HolyArrs changes during this phase. | `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`. |
| REQ-013 | Every file cites its sources in the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, which the checker of phase 010 reads. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/*.md` prints no lines. |
| REQ-014 | The held-back recipe names the web side of a switch and the release move recipe names the `upstream` remote the script needs. | `rg -q 'session.held' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -q 'upstream' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && echo ok` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link.
- **SC-002**: The private surface and file-label probes still detect HOLYARRS.
- **SC-003**: Each recipe names real HolyArrs files and lines for release 1.4.26.
- **SC-004**: `ROUTER.md` routes strings, page and test, held-back feature and release-move prompts to the recipes.
- **SC-005**: No file of HolyArrs is modified.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/005-build-test-repin-references` | The recipes would repeat uncited rules and could disagree with the references | Finish phase 005 first, link each recipe to its reference file and cite the same upstream lines. |
| Dependency | `specs/002-holyarrs-design-system` for the `design-system/` folder and `node design-system/scripts/check.mjs` | The sync rule would name a folder or command that is not built yet | Keep the folder and command names fixed by the design system spec and check them once topic 002 builds the folder. |
| Risk | A move to a newer release changes upstream command files, held-feature names or `fork/repin.sh` | Recipes go stale and mislead a builder after `fork/repin.sh` | No upstream file is edited. After each move reopen `Makefile`, `package.json`, `playwright.config.ts`, `phone-audit.spec.ts`, `held_features.go` and `repin.sh`, refresh the recipe lines and citations, bump the changelog and rerun the skill contract check and checker. |
| Risk | A recipe copies per-feature guidance that belongs to the feature specs | Two copies drift apart | Keep these recipes to recurring tasks only, as review note 001 asks, and link the feature folders by path instead of copying them. |
| Risk | The web build fails on a folder path with a space | A builder follows the recipe and sees a false failure | The page recipe states the review correction: build and test from a clone whose path has no spaces until `app/frontend/scripts/precompress.mjs` is repaired. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the page recipe include a full sample Playwright spec? Decision: no. It points to the project snippet and the frontend test plan templates added in phase 009 and uses the existing `app/tests/` helpers by name.
- Should the strings recipe list the other language pack files? Decision: no. It names `HolyArrs/HolyArrs-Languages` and says packs must be published before a release, as `AGENTS.md` says.
- Should a release move be run by this phase? Decision: no. A real move is a git write done by the owner. `move-to-a-newer-release.md` gives the steps and the rollback.
<!-- /ANCHOR:questions -->

---

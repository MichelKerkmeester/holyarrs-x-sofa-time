---
title: "Feature Specification: Phase 5: build-test-repin-references"
description: "Give the fork a cited reference pack for HolyArrs builds, tests, browser tests, generated files, release moves and private skill discovery, so a builder runs the right commands and avoids stale snapshots."
trigger_phrases:
  - "holyarrs build and repin references"
  - "holyarrs testing and generated files reference"
  - "holyarrs private surface setup"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: build-test-repin-references

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 5 of 10 |
| **Predecessor** | 004-frontend-references |
| **Successor** | 006-backend-and-shared-recipes |
| **Handoff Criteria** | Every Verify line in tasks.md passes and each new reference cites the HolyArrs source by file and line |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: This phase adds only Markdown reference files under `fork/sk-code--holyarrs/references` and edits the existing `fork/sk-code--holyarrs/ROUTER.md`. It changes no file of HolyArrs and defines no table, route or screen.

**Dependencies**:
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` provides the skill root, `ROUTER.md`, `changelog/` and the `.skilled/skills/local-sk-code--holyarrs` link.
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/research.md` holds the checked findings for release 1.4.26.
- `specs/002-holyarrs-design-system` owns the separate design system folder under `design-system/`. This phase does not touch it.
- `specs/003-fork-agents-file` owns the fork rule file pointers. This phase does not edit it.

**Deliverables**:
- 8 cited reference files under `fork/sk-code--holyarrs/references`.
- Updated `fork/sk-code--holyarrs/ROUTER.md` entries for build, test, repin and private surface tasks.
- `fork/sk-code--holyarrs/changelog/v0.1.3.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Work on the fork has backend and frontend references after the earlier phases but no cited guide for builds, full tests, structure checks, browser tests, generated files or release moves. A builder must read long upstream docs and can miss the structure tag, the 25 minute test limit, the path with a space build failure or the conflict rules of `fork/repin.sh`.

### Purpose
Give a builder one cited reference pack that names the exact HolyArrs 1.4.26 commands, files and traps for build, test, repair and release moves.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
$ test -d fork/sk-code--holyarrs && echo present || echo missing
missing
$ rg -n 'make test|go test -tags structure|test:e2e:phone-audit' Makefile AGENTS.md docs/dev/testing.md app/frontend/package.json
docs/dev/testing.md:45:   go test -tags structure ./app/backend/tools/structurecheck
docs/dev/testing.md:51:The full `go test ./...` runs long. Use `make test`, which sets a 25 min timeout. Go's default is 10 min.
docs/dev/testing.md:83:npm --prefix app/frontend run test:e2e:phone-audit
app/frontend/package.json:16:		"test:e2e:phone-audit": "npm run build && playwright test --config ../tests/setups/phone-audit.config.ts"
AGENTS.md:45:  go test -tags structure ./app/backend/tools/structurecheck
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write cited references for build and run, testing, structure checks, browser tests, generated files, backend repin work, release moves and private surface setup.
- Record the review corrections in the matching references: the structure command uses `-tags structure`, full Go tests use `make test` with its 25 minute limit, and the web build fails on a path with a space in `precompress.mjs` and `server-words.mjs`.
- Route build, test, repin and private surface prompts to the new files from `ROUTER.md`.
- Record the changes in `changelog/v0.1.3.0.md`.

### Out of Scope
- Any edit to a file of HolyArrs - the skill sits beside the app at `fork/sk-code--holyarrs` and a release move never touches it.
- Copy-ready recipes and checklists - phases 006 to 009 own those files.
- The citation checker - phase 010 owns it.
- Pushing anything - the builder commits on the machine, and pushing needs the word of the owner (shared decision 120).
- Tables, routes and screens - this phase adds none.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/sk-code--holyarrs/references/build-and-run.md` | Create | Build, run and held-back flag commands |
| `fork/sk-code--holyarrs/references/testing.md` | Create | Go, web and structure test commands and limits |
| `fork/sk-code--holyarrs/references/structure-checks.md` | Create | Structure rules, limits, snapshots and update commands |
| `fork/sk-code--holyarrs/references/browser-tests.md` | Create | Playwright projects, setup servers, fakes, phone audit and helpers |
| `fork/sk-code--holyarrs/references/generated-files.md` | Create | Generated files, their sources, update commands and checks |
| `fork/sk-code--holyarrs/references/backend-repin-and-release-move.md` | Create | Backend snapshots, routes and migrations after a release move |
| `fork/sk-code--holyarrs/references/repin-and-release-moves.md` | Create | `fork/repin.sh` behavior, conflicts and undo rules |
| `fork/sk-code--holyarrs/references/private-surface-setup.md` | Create | Private `local-*` setup, symlink rules, markers and the skill checks |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Add prompt routes for build, test, repin and private surface references |
| `fork/sk-code--holyarrs/changelog/v0.1.3.0.md` | Create | Changelog entry for this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The build and test references name the exact commands `make ui`, `make build`, `make test`, `go test -tags structure ./app/backend/tools/structurecheck` and `npm --prefix app/frontend run test:e2e:phone-audit`. | `rg -n 'make test|tags structure|test:e2e:phone-audit' fork/sk-code--holyarrs/references/*.md` prints matching lines in at least two files |
| REQ-002 | The build reference records the path with a space failure in `precompress.mjs` and `server-words.mjs` and tells the builder to use a clone path without spaces. | `rg -n 'precompress|server-words|path with a space' fork/sk-code--holyarrs/references/build-and-run.md` prints matching lines |
| REQ-003 | The structure checks reference names the snapshot files under `app/backend/tools/structurecheck/testdata` and the `-update` command limited with `-run`. | `rg -n 'baseline-migrations.txt|route-table.txt|-update' fork/sk-code--holyarrs/references/structure-checks.md` prints matching lines |
| REQ-004 | The browser tests reference names the explicit `testMatch` project rule, the phone audit command and the `axe` and `noSidewaysScroll` helpers. | `rg -n 'testMatch|phone-audit|noSidewaysScroll' fork/sk-code--holyarrs/references/browser-tests.md` prints matching lines |
| REQ-005 | The generated files reference lists each generated file, its source and its update command. | `rg -n 'openapi.json|server-lines.json|baseline-migrations.txt|fit.json' fork/sk-code--holyarrs/references/generated-files.md` prints matching lines and `rg -q 'route-groups.txt' fork/sk-code--holyarrs/references/generated-files.md` exits 0 |
| REQ-006 | The repin references name `fork/repin.sh` abort behavior, the hand rebase command and the rule to regenerate generated files instead of hand-merging them. | `rg -n 'repin.sh|rebase --onto|regenerate' fork/sk-code--holyarrs/references/repin-and-release-moves.md fork/sk-code--holyarrs/references/backend-repin-and-release-move.md` prints matching lines |
| REQ-007 | The private surface setup reference names `fork/sk-code--holyarrs`, `.skilled/skills/local-sk-code--holyarrs`, `SPECKIT_PRIVATE_SKILL_ROOTS`, `surface_detection` and the skill's own checks, and says that no `--fix` script, hub guard or leaf manifest is run. | `rg -n 'local-sk-code--holyarrs|SPECKIT_PRIVATE_SKILL_ROOTS|surface_detection|check-file-labels' fork/sk-code--holyarrs/references/private-surface-setup.md` prints matching lines |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | `ROUTER.md` maps build, test, browser test, repin and private surface prompts to the new reference files. | `rg -n 'build-and-run|browser-tests|repin-and-release-moves|private-surface-setup' fork/sk-code--holyarrs/ROUTER.md` prints lines for each file |
| REQ-009 | The phase changelog records the new reference files. | `test -f fork/sk-code--holyarrs/changelog/v0.1.3.0.md && echo present` prints `present` |
| REQ-010 | The private skill contract keeps its single-hyphen name and ROUTER link. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok` |
| REQ-011 | Every file cites its sources in the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, which the checker of phase 010 reads. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/*.md` prints no lines. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link.
- **SC-002**: All 8 new reference files exist and each path named in a source citation exists from the root of the repository.
- **SC-003**: `rg -n 'make test|tags structure|precompress|phone-audit|repin.sh' .skilled/skills/local-sk-code--holyarrs/references/*.md` finds matches for all five terms.
- **SC-004**: The private surface and file-label probes still detect HOLYARRS.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` | No skill root or `ROUTER.md` to extend | Wait until phase 002 passes its tasks, then start phase 005 |
| Dependency | HolyArrs source at release 1.4.26 | Line citations and counts can change on a release move | Use file and line citations and rerun the phase 010 citation checker after each move |
| Risk | The web build fails on a path with a space | Build and browser test steps fail on a checkout under such a path | Document the `precompress.mjs` and `server-words.mjs` path read and tell the builder to use a clone path without spaces until repaired |
| Risk | A reference repeats a wrong command such as a plain `go test ./...` | Builders hit Go's 10 minute default or skip structure checks | Write `make test` with 25 minutes and `-tags structure`, then check with the Verify lines |
| Risk | A reference duplicates a recipe from a later phase | The skill carries two answers | Keep commands and rules here and point to phases 006 to 009 for copy-ready recipes |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does the citation checker run in CI or only before skill releases? Decision deferred to phase 010.
- How does a real repin conflict on generated files behave? Phase 010 and a scratch clone with upstream tag access must check it.
<!-- /ANCHOR:questions -->

---

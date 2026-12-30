---
title: "Feature Specification: Phase 4: frontend-references"
description: "Write cited frontend reference docs for HolyArrs 1.4.26 and wire them into the private skill router so a builder can follow the Svelte, message, token, RTL, accessibility and test rules."
trigger_phrases:
  - "frontend references"
  - "phase 4 frontend references"
  - "holyarrs frontend rules"
  - "holyarrs svelte i18n messages"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: frontend-references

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
| **Phase** | 4 of 10 |
| **Predecessor** | 003-backend-references |
| **Successor** | 005-build-test-repin-references |
| **Handoff Criteria** | All seven frontend reference files exist with checked citations, the skill contract keeps its single-hyphen name, the private surface probes still detect HOLYARRS, `ROUTER.md` names the frontend resources, and the sync rule for the design system folder and code skill is written. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: Write the seven frontend reference documents under `fork/sk-code--holyarrs/references/frontend/`, add the frontend intent to `ROUTER.md`, and add the `0.1.2.0` changelog entry. No app code, component, page, message, token or browser test is changed.

**Dependencies**:
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, metadata, skill contract check and router, as `phases.json` names.
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` for the checked findings and review corrections.
- Read-only HolyArrs source at release 1.4.26, especially `app/frontend/` and `app/tests/`.
- The private skill probes.

`specs/002-holyarrs-design-system` is not a prerequisite. It owns the companion folder `design-system/`, which the references only name. Its part docs phase builds on these references.

**Deliverables**:
- `references/frontend/architecture-and-modules.md`, `references/frontend/state-and-runes.md`, `references/frontend/routes-and-guards.md`, `references/frontend/i18n-and-messages.md`, `references/frontend/ui-tokens-rtl-a11y.md`, `references/frontend/testing-and-checks.md`, `references/frontend/traps-and-release-moves.md`.
- Updated `ROUTER.md`.
- `changelog/v0.1.2.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The skill scaffold has no frontend rules. A builder must reread the SvelteKit web app by hand and can miss the module layers, the `index.ts` borders, the full `lib/core` cap, the message-file rule, logical right-to-left styles, the phone audit list or Playwright explicit project matches.

### Purpose
Give a builder seven short frontend reference files with file and line citations, reached from the skill router, so frontend work follows the real HolyArrs rules and the voice of the design system on first read.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork/sk-code--holyarrs/references/frontend 2>&1
ls: fork/sk-code--holyarrs/references/frontend: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write `architecture-and-modules.md` with the SvelteKit SPA setup, package versions, the frontend `LAYER` map, `index.ts` borders, `lib/ui` two-module rule, `lib/core` cap of 41 files and only `i18n` and `trailer` subfolders, naming rules, route-local test folders and `routeModule` mapping.
- Write `state-and-runes.md` with Svelte 5 runes, no old store syntax, `$state` records and mutators, `createX` factories, `SvelteSet`, session state and `can`, `onSignedOut`, typed props, snippets, `$bindable`, `$props.id()`, `Button` and `Sheet` patterns.
- Write `routes-and-guards.md` with thin pages, root layout module imports through `#lib/<module>/index.ts`, redirects in `+page.ts`, `$derived` permission checks from `session.can` and role, navigation entries, settings sections, no guard hook, and the phone audit page list.
- Write `i18n-and-messages.md` with English message files under `messages/en`, counts with their counting commands, dotted namespaces, `import.meta.glob`, `t`, `tn`, `pluralKey`, `pluralOr`, `Words`, `ltr`, RTL locales, `i18n.test.ts`, `page-words.mjs`, `pack-lang.mjs`, `check-words.mjs`, `check-lang.mjs`, `server-words.mjs` and external language packs.
- Write `ui-tokens-rtl-a11y.md` with `tokens.css`, `app.css`, `--tap`, logical properties, `--dir`, physical flip scope, focus ring, `sr-only`, axe WCAG 2.2 A and AA rules, `noSidewaysScroll`, existing RTL specs and the rule to update `design-system/` and this code skill together when a screen or shared rule changes.
- Write `testing-and-checks.md` with package scripts, Vitest node tests, Playwright `testDir`, explicit project `testMatch`, setup dependency, phone audit commands and page coverage, build order, and the path-with-space warning from the review.
- Write `traps-and-release-moves.md` with the known frontend traps, the design system and code skill sync rule, and the release move procedure for stale citations and generated files.
- Update `ROUTER.md` with a frontend intent and resource map for all seven files.
- Add `changelog/v0.1.2.0.md`.

### Out of Scope
- Any change to a file of HolyArrs - the source stays read-only at release 1.4.26.
- Building the design system folder - `specs/002-holyarrs-design-system` owns its files and checks.
- Component, page, route or message creation - this phase writes no app screen and no message file.
- Frontend recipes and build or repin references - phases 005 and 007 own them.
- Tables, routes, permissions and Kid account rules - this phase defines none and leaves the shared tables in `specs/context/decisions/shared-decisions.md` to their owners.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/sk-code--holyarrs/references/frontend/architecture-and-modules.md` | Create | App structure, module layers, borders and naming |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Create | Svelte 5 runes, state, session and component patterns |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Create | Pages, redirects, permission checks, navigation and settings |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Create | English messages, helpers, checks and language packs |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Create | Tokens, logical CSS, right-to-left, accessibility and design system sync |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Create | Package scripts, Vitest, Playwright and phone audit |
| `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` | Create | Frontend traps, sync rule and release move handling |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Add frontend intent, signals and resource map |
| `fork/sk-code--holyarrs/changelog/v0.1.2.0.md` | Create | Release notes for the frontend references |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | All seven frontend reference files exist with the five reference frontmatter fields and version `1.0.0.0`. | `ls fork/sk-code--holyarrs/references/frontend/*.md` lists seven paths and `rg -l '^version: 1.0.0.0$' fork/sk-code--holyarrs/references/frontend/*.md` lists seven paths. |
| REQ-002 | Every frontend reference cites real HolyArrs paths and line ranges for release 1.4.26, including the terms `structure-graph`, `page-words`, `pack-lang` and `tokens.css`. | `rg -n "structure-graph|page-words|pack-lang|tokens.css" .skilled/skills/local-sk-code--holyarrs/references/frontend/*.md` exits 0 and prints matching lines, and each file has a Sources section with paths that exist. |
| REQ-003 | The seven references cover the verified rules: Svelte 5 runes, SvelteKit 3 SPA, no old store syntax, module layers, `index.ts` border, `lib/ui` two-module rule, `lib/core` cap 41, 62 English message files and 15,591 keys with counting commands beside the counts, logical CSS and `--dir`, axe WCAG 2.2 A and AA, Playwright explicit projects, phone audit page coverage, the path-with-space warning, and the design system sync rule. | `rg -q 'MAX_CORE_FILES' fork/sk-code--holyarrs/references/frontend/architecture-and-modules.md && rg -q '15,591' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && rg -q 'WCAG 2.2' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && rg -q 'testMatch' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md && echo ok` prints `ok`. |
| REQ-004 | `ROUTER.md` maps a frontend intent to all seven reference files and keeps the guarded router and unknown fallback. | `rg -q 'frontend/i18n-and-messages.md' fork/sk-code--holyarrs/ROUTER.md` exits 0, `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`. |
| REQ-005 | The skill contract keeps its single-hyphen name and ROUTER link after the frontend references are added. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-006 | The sync rule is present: when a screen or shared rule changes, update `design-system/` and `fork/sk-code--holyarrs/` in the same piece of work. | `rg -q 'design-system/' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md && rg -q 'same piece of work' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md && echo ok` prints `ok`. |
| REQ-007 | The new docs use plain wording, have no em dash, and point to the word scripts instead of copying the banned list. | `! rg -q '\x{2014}' fork/sk-code--holyarrs/references/frontend/*.md && rg -q 'page-words' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && echo clean` prints `clean`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Each reference has a Sources section with HolyArrs paths and line ranges. | `rg -l -e '\[SOURCE: app/' -e '\[SOURCE: docs/' fork/sk-code--holyarrs/references/frontend/*.md` lists seven paths. |
| REQ-009 | The changelog entry records the frontend references. | `rg -q '0.1.2.0' fork/sk-code--holyarrs/changelog/v0.1.2.0.md && echo ok` prints `ok`. |
| REQ-010 | No upstream file changes and no new app component or message file is created. | `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`. |
| REQ-011 | Every file cites its sources in the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, which the checker of phase 010 reads. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/frontend/*.md` prints no lines. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link.
- **SC-002**: The private surface and file-label probes still detect HOLYARRS.
- **SC-003**: All seven frontend reference files cite checked release 1.4.26 paths and line ranges.
- **SC-004**: The design system and code skill sync rule stands in `traps-and-release-moves.md`.
- **SC-005**: No file of HolyArrs is modified.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` | The references cannot be added to a missing skill root or router | Finish phase 002 first and verify its skill contract check passes. |
| Risk | `specs/002-holyarrs-design-system` is not a prerequisite | The design system folder may not hold its docs yet when this phase runs | Keep upstream `tokens.css`, `lib/ui` and test files as the citation source, and name `design-system/` only as the companion folder to update. |
| Dependency | `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` and read-only HolyArrs 1.4.26 | Wrong counts, page lists or line ranges mislead a builder | Open each cited file, write the counting command beside each count, and reopen on release moves. |
| Risk | A move to a newer HolyArrs release changes message counts, route lists and line numbers | Citations, counts and page coverage go stale after `fork/repin.sh` | No upstream file is edited, so a move is conflict free. After each move reopen the cited files, refresh line ranges, message counts and phone audit notes, bump the changelog and rerun the skill contract check and citation checks. |
| Risk | A reference copies a banned word or an em dash | The phase 010 citation checker fails the package | Point to `app/frontend/scripts/page-words.mjs`, `check-words.mjs` and `app/backend/cmd/holyarrs/words_test.go` without copying the word list, and run the em dash search. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the design system folder be cited as the main source for token and component docs? Decision: keep upstream source citations authoritative for release 1.4.26 and name `design-system/` as the companion folder owned by `specs/002-holyarrs-design-system`.
- Should the reference docs write exact counts? Decision: yes. Put the counting command beside each number, such as 62 English message files and 15,591 keys, and re-count on a release move.
- Should per-feature frontend recipes live here? Decision: no. Phase 007 adds frontend recipes and each feature phase adds what it teaches.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Phase 4: manifest-and-part-pages"
description: "Generate components.json for every lib/ui Svelte part and shared helper, and fill generated Props, Tokens, Where-used, folder-list and manifest-list blocks in part and layer READMEs."
trigger_phrases:
  - "holyarrs component manifest"
  - "generate part pages"
  - "phase 4 manifest and part pages"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: manifest-and-part-pages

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
| **Phase** | 4 of 14 |
| **Predecessor** | 003-token-export-and-guide |
| **Successor** | 005-capture-screenshots |
| **Handoff Criteria** | `components.json` lists all 91 parts and 43 helpers, every generated block matches its source, and `--check` passes for both scripts |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Add `build-manifest.mjs`, `component-pages.mjs` and their tests, fill `components.json`, create or update part READMEs and layer READMEs, and update the root README marker list and scripts README. Hand-written part prose, pictures, page docs and route coverage stay with later phases.

**Dependencies**:
- Phase `../003-token-export-and-guide/` for `tokens/tokens.json` values in token blocks
- Source tree `app/frontend/src/lib/ui/` with 81 root parts, 10 `sk/` parts and 43 root helpers
- `app/frontend/node_modules` from `npm --prefix app/frontend ci` for `typescript` and `svelte/compiler`
- `001/frontend-recipes` for `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`, which gets the pointer update

**Deliverables**:
- `design-system/scripts/build-manifest.mjs` and `test_build_manifest.mjs`
- `design-system/scripts/component-pages.mjs` and `test_component_pages.mjs`
- `design-system/components.json` with 91 components and 43 internals
- `design-system/components/<layer>/<part>/README.md` for 91 parts and `components/<layer>/README.md` folder lists
- Updated `design-system/README.md` manifest list and `design-system/scripts/README.md`
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs has 91 shared Svelte parts and 43 shared helpers in `app/frontend/src/lib/ui`, but no manifest and no part pages. Props, tokens and callers live only in source, and `/dev/ui` imports just 20 of the 81 root parts and none of the 10 `sk/` parts.

### Purpose
List every shared part and helper in `components.json` and generate true Props, Tokens, Where-used, folder-list and manifest-list blocks from the source.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls design-system/components.json 2>&1
ls: design-system/components.json: No such file or directory
find app/frontend/src/lib/ui -maxdepth 1 -name '*.svelte' | wc -l
81
find app/frontend/src/lib/ui/sk -name '*.svelte' | wc -l
10
find app/frontend/src/lib/ui -maxdepth 1 -name '*.ts' ! -name '*.test.ts' | wc -l
43
grep -c "from '#lib/ui/" app/frontend/src/routes/dev/ui/+page.svelte
20
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Read all 91 `lib/ui` Svelte files and 43 root non-test TS helpers without editing them.
- Write `components.json` with top-level keys `description`, `holyarrsVersion`, `generatedBy`, `tiers`, `layers`, `components` and `internals`.
- Assign a layer to every part from a checked table and a tier from a fixed rule.
- Extract props, string-literal axes, snippets, imported parts and helpers, `var(--...)` tokens and file hashes.
- Generate five block kinds between exact `component-pages` markers and preserve all hand prose outside markers.
- Show a `var(--...)` name that `tokens.json` does not hold as a local variable. On 1.4.26 the parts use 53 such names in 29 files, set in the part or at run time.
- Write every required section heading in the part skeleton, with `Not written yet.` where phases 008 and 009 add prose.
- Create part README skeletons and layer README folder lists when `--apply` runs, and fill the root manifest list.
- Reject a planned id from `planned.json` that leaks into `components.json` or generated lists.

### Out of Scope
- Token parsing and the token guide - owned by `../003-token-export-and-guide/`
- Screenshots and `pictures.json` - owned by `../005-capture-screenshots/`, with part pictures in `../014-part-gallery-pictures/`
- Route coverage and code symlinks - owned by `../006-links-and-pages/`
- Hand-written part prose and complete part docs - owned by `../008-part-docs-atoms/` and `../009-part-docs-organisms/`
- Shared parts outside `lib/ui`, such as `lib/accounts/Table.svelte` and frame parts - documented in later guides or page docs
- Edits to `app/frontend`, `package.json` or `docs/dev` - review note 002 keeps upstream files untouched

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/build-manifest.mjs` | Create | Scan `lib/ui`, infer fields and write or check the manifest |
| `design-system/scripts/test_build_manifest.mjs` | Create | Fixture and real-source tests for manifest fields |
| `design-system/scripts/component-pages.mjs` | Create | Render, splice and check the five generated block kinds |
| `design-system/scripts/test_component_pages.mjs` | Create | Splice, render, dry-run and CLI tests |
| `design-system/components.json` | Modify | Fill with all 91 components and 43 internals |
| `design-system/components/<layer>/<part>/README.md` | Create | One part page per part with generated blocks |
| `design-system/components/<layer>/README.md` | Modify | Layer folder lists plus new skeletons layer README |
| `design-system/README.md` | Modify | Hand links and generated manifest list |
| `design-system/scripts/README.md` | Modify | Script commands, marker kinds and layer rule |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Pointer to the part page scripts |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `components.json` lists 91 components (81 root plus 10 `sk/`) and 43 internals (root non-test `.ts` helpers). | `node design-system/scripts/build-manifest.mjs --check` from the repository root exits 0 and prints `manifest check: ok (91 components, 43 internals)`. |
| REQ-002 | Every component entry holds `name`, `component`, `layer`, `tier`, `file`, `page`, `gallery`, `props`, `axes`, `slots`, `parts`, `model`, `tokens`, `lines` and `hash` with the planned types. | `node --test design-system/scripts/test_build_manifest.mjs` checks Button, Icon, Sheet, SkCard and a helper fixture. |
| REQ-003 | Every internals entry holds `name`, `file`, `kind`, `exports`, `usedBy`, `reason` and `hash`. | The manifest test checks a `ts` helper, a `svelte-state` helper and the 43 real helpers. |
| REQ-004 | `--apply` writes only `design-system/components.json`, and `--check` writes nothing and exits 1 on any stale field or unknown layer name. | The manifest test edits a temp copy of a part file and sees exit 1 with no file write. |
| REQ-005 | `component-pages.mjs --check` verifies all 96 generated targets: 91 part READMEs, 4 part-layer READMEs and the root README. | `node design-system/scripts/component-pages.mjs --check` exits 0 and prints `component pages check: ok (96 pages)`. |
| REQ-006 | Each part README has filled `properties`, `tokens` and `where-used` blocks between exact markers. Each part-layer README has a `folder-list` block. The root README has a `manifest-list` block. | The marker count test finds 91 properties starts, 91 tokens starts, 91 where-used starts, 4 folder-list starts and 1 manifest-list start. |
| REQ-007 | Splice preserves hand prose outside markers, appends missing blocks, and exits 1 on an unclosed marker. | `node --test design-system/scripts/test_component_pages.mjs` covers all three cases. |
| REQ-008 | The Tokens table lists only names that exist in `tokens/tokens.json`. Other `var(--...)` names are listed as local variables and never fail. A name that stands in the table of the current README, is still used by the part and is gone from `tokens.json` fails `--check` with the part path and name. | The component-pages test adds `var(--local-thing)` to a fixture part and sees exit 0 and the name in the local line. It then removes a listed token from a fixture `tokens.json` and sees exit 1 naming it. |
| REQ-009 | A planned id from `planned.json` is rejected in `components.json` and in generated lists. | The test adds a planned id to a temp manifest and sees exit 1 with `planned id leaked`. |
| REQ-010 | `--apply` creates a missing part README from the skeleton and never rewrites hand prose. `--dry-run DIR` writes skeletons only under DIR. | `node --test design-system/scripts/test_component_pages.mjs` proves both in a temp folder. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | Both script test files pass with `node --test`. | `node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs` exits 0. |
| REQ-012 | `scripts/README.md` names every script, flag, marker kind and layer rule. | `rg -n 'build-manifest|component-pages|folder-list|manifest-list|skeletons' design-system/scripts/README.md` prints matches for each term. |
| REQ-013 | Hand text in the new docs has no em dash, no semicolon and no banned word. Generated blocks are not checked, because type text holds semicolons and caller paths can hold app words. | `find design-system/scripts/README.md design-system/components -name README.md -exec awk '/component-pages:.*:start/{g=1} !g{print FILENAME": "$0} /component-pages:.*:end/{g=0}' {} + \| rg '—\|;\|\b(Monitored\|Wanted\|Cutoff\|Quality Profile\|Root Folder\|Download Client\|Interactive Search\|Manual Import\|Grabbed\|Connections\|Discover\|Series\|Activity\|Collections)\b'` prints no line. |
| REQ-014 | The manifest and part-page rule stays in sync with the code skill. | The sync task updates `design-system/scripts/README.md` and `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`. |
| REQ-015 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T013 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-016 | No script or test holds a fixed total of parts, helpers or pages, so a later feature part needs only its layer line. | `node --test design-system/scripts/test_build_manifest.mjs` passes a fixture tree with one extra part that is in the layer table, and fails one that is not with `unknown part`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node design-system/scripts/build-manifest.mjs --check` prints `manifest check: ok (91 components, 43 internals)` from the repository root.
- **SC-002**: `node design-system/scripts/component-pages.mjs --check` prints `component pages check: ok (96 pages)` from the repository root.
- **SC-003**: `node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `typescript` and `svelte/compiler` in `app/frontend/node_modules` | Parsers fail before `npm --prefix app/frontend ci` runs | Exit 2 with the install command, name the dependency in `scripts/README.md` |
| Dependency | Phase 003 `tokens/tokens.json` | Token blocks cannot print light and dark values | Run phase 003 first and fail with a clear message when the file is absent |
| Risk | Layer and tier assignment is our own choice | Reviewers may disagree with a layer | Keep the checked layer table in one place, store it in `components.json`, and fail on an unknown name |
| Risk | A newer release adds, renames or removes a part or prop | Manifest and pages go stale | `--check` exits 1, and the release move regenerates blocks and updates hand prose in one commit |
| Risk | A writer edits inside markers by hand | Next `--apply` removes the edit | `scripts/README.md` states the rule, and the check test covers unclosed markers |
| Risk | Where-used lines run long for common parts such as Button and Icon | Pages grow large | Keep one code-span line per caller, sorted, with no prose duplication |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Layer placement for the 91 parts has no source of truth. Decision: freeze a checked name-to-layer table in `build-manifest.mjs`, with 26 atoms, 28 molecules, 27 organisms and 10 skeletons, the layer lists of phases 008 and 009.
- Tier split: choose tier 2 for a part with `$state` or a layer of `organisms`, else tier 1. Record the rule in `components.json` `tiers`.
- Skeleton part pages: give each of the 10 `sk/` parts a full page under `components/skeletons/`. Phase 009 fills their prose.
- Shared parts outside `lib/ui`: leave them out of `components.json` for now, as the research recommends. Name them in later guides or page docs.
- Capture harness for the 71 parts not shown by `/dev/ui`: phase 014 owns the part preview and records it in `scripts/README.md`.
<!-- /ANCHOR:questions -->

---

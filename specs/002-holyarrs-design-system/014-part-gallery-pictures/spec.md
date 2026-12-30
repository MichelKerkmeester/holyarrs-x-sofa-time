---
title: "Feature Specification: Phase 14: part-gallery-pictures"
description: "Draw all 91 shared parts with sample content on a local preview page, and store one picture per part with light and dark at desktop and phone width."
trigger_phrases:
  - "part gallery pictures"
  - "phase 14 part gallery pictures"
  - "holyarrs part preview"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 14: part-gallery-pictures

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
| **Phase** | 14 of 14 |
| **Predecessor** | 005-capture-screenshots |
| **Successor** | 006-links-and-pages |
| **Handoff Criteria** | `pictures.json` holds 91 part entries and 356 page entries, every part folder holds its gallery picture, and every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 14** of the Design system for the HolyArrs fork specification. Its folder number is 14, but it is built right after phase 5 and before phase 6.

**Scope Boundary**: Add a local preview page for the `lib/ui` parts, its sample content, and the part pictures in `capture-screenshots.mjs`. Page pictures belong to phase 5. No app file changes.

**Dependencies**:
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `capture-screenshots.mjs`, `pictures.json` and the hash rule.
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` for `components.json`, the part folders and the `gallery` field.
- `app/frontend/node_modules` for `vite`, `@sveltejs/vite-plugin-svelte`, `svelte` and `@playwright/test`.

**Deliverables**:
- `design-system/scripts/part-preview.mjs` and `test_part_preview.mjs`.
- `design-system/preview/` with the page, three stubs and four fixture files.
- One gallery PNG for each of the 91 parts.
- 91 part entries in `design-system/pictures.json`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The part pages of phase 4 link a picture that does not exist. The app's own `/dev/ui` page imports only 20 of the 91 parts, so a capture of the running app cannot show the rest.

### Purpose
Draw every part with invented sample content and store one checked picture of it in its folder.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls design-system 2>&1
find app/frontend/src/lib/ui -name '*.svelte' | wc -l | tr -d ' '
grep -c "from '#lib/ui/" app/frontend/src/routes/dev/ui/+page.svelte
(cd app/frontend/src/lib/ui && grep -lE "from '[$]app/" *.svelte sk/*.svelte)
(cd app/frontend/src/lib/ui && grep -lE "api\.(get|post|put|del)|fetch\(" *.svelte sk/*.svelte | wc -l | tr -d ' ')
(cd app/frontend/src/lib/ui && grep -l 'Snippet' *.svelte sk/*.svelte | wc -l | tr -d ' ')
ls: design-system: No such file or directory
91
20
Confirm.svelte
SaveBar.svelte
Sheet.svelte
TitleTabs.svelte
12
35
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Serve one part at a time from a Vite server on `127.0.0.1`, built from `app/frontend` packages and `app.css`.
- Keep sample content for all 91 parts in four fixture files, one per layer.
- Stand in for `$app/navigation`, `$app/state`, `$app/paths` and server calls, so no HolyArrs server runs.
- Capture one 2x2 gallery per part with light and dark at desktop and phone width.
- Add part entries to `pictures.json` and check their hashes in `--check`.

### Out of Scope
- Page pictures and the throwaway install - owned by `005-capture-screenshots`.
- A new app route for parts - a route under `app/frontend/src/routes` would be a new app page.
- A change to `/dev/ui` or any part - upstream files stay as they are.
- Part prose - owned by `008-part-docs-atoms` and `009-part-docs-organisms`.
- Pictures of hover and focus states - one gallery shows the resting state, and the prose describes the others.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/part-preview.mjs` | Create | Vite preview server and `--list` |
| `design-system/scripts/test_part_preview.mjs` | Create | Node tests for coverage and stubs |
| `design-system/preview/index.html` | Create | Preview page |
| `design-system/preview/main.ts` | Create | Mount one part from the address |
| `design-system/preview/stubs/app-navigation.ts` | Create | Stand-in for `$app/navigation` |
| `design-system/preview/stubs/app-state.ts` | Create | Stand-in for `$app/state` |
| `design-system/preview/stubs/app-paths.ts` | Create | Stand-in for `$app/paths` |
| `design-system/preview/fixtures/atoms.ts` | Create | Sample content for 26 atoms |
| `design-system/preview/fixtures/molecules.ts` | Create | Sample content for 28 molecules |
| `design-system/preview/fixtures/organisms.ts` | Create | Sample content for 27 organisms |
| `design-system/preview/fixtures/skeletons.ts` | Create | Sample content for 10 skeletons |
| `design-system/scripts/capture-screenshots.mjs` | Modify | Add part galleries, `--parts` and part names for `--only` |
| `design-system/scripts/test_capture_screenshots.mjs` | Modify | Add part cases |
| `design-system/pictures.json` | Modify | Add 91 part entries |
| `design-system/components/<layer>/<part>/<gallery>.png` | Create | One gallery per part |
| `design-system/scripts/README.md` | Modify | Preview, fixture and gallery rules |
| `fork/sk-code--holyarrs/references/browser-tests.md` | Modify | Name the part preview command |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Every part in `components.json` has one fixture. A missing or extra fixture fails with the part name. | `node design-system/scripts/part-preview.mjs --list` prints `parts 91 fixtures 91` and exits 0. |
| REQ-002 | The preview needs no HolyArrs server and no outside service. A server call without sample data in its fixture fails with the part name and address. Every request outside `127.0.0.1` is blocked and fails the capture. | `node --test design-system/scripts/test_part_preview.mjs` passes the unknown call and outside request cases. |
| REQ-003 | `$app/navigation`, `$app/state` and `$app/paths` resolve to the stubs, so `Confirm`, `SaveBar`, `Sheet` and `TitleTabs` draw. | `node design-system/scripts/capture-screenshots.mjs --apply --only Sheet` exits 0. |
| REQ-004 | A part that throws, logs a console error or draws nothing fails the capture. A fixture with `empty: true` may draw nothing and says why in a comment. | The capture test passes the three failing cases and the `empty` case. |
| REQ-005 | Every part has one real gallery PNG at `components/<layer>/<part>/<gallery>.png`, under 2 MB, with light and dark at desktop and phone width. | `node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.filter(x=>x.kind==='part').length, p.pictures.length)"` prints `91 447`. |
| REQ-006 | `--check` exits 1 and names the part when its file, a local import, `tokens.css`, `app.css`, its fixture file or its picture changed. | The capture test changes an imported child part in a fixture tree and sees exit 1. It also adds a part without an entry and sees `missing`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | `--only <name>` takes a component name and `--parts` takes all parts. Neither needs `HA_URL`. | `node design-system/scripts/capture-screenshots.mjs --only Button --check` prints `pictures 1 ok`. |
| REQ-008 | The scripts README and the code skill pointer name the preview, the fixture rule and the gallery layout. | `rg -n 'part-preview' design-system/scripts/README.md` prints at least one line, and the same search in `fork/sk-code--holyarrs/references/browser-tests.md` does too. |
| REQ-009 | No file under `app` changes. | `git status --porcelain -- app` prints no line. |
| REQ-010 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T017 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `part-preview.mjs --list` prints `parts 91 fixtures 91`.
- **SC-002**: `capture-screenshots.mjs --check` prints `pictures 447 ok`.
- **SC-003**: Both test files pass with `node --test`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phase 5 capture script and ledger | No place to write part entries | Build phase 5 first |
| Risk | A part needs context or app state that only the running app sets | It draws nothing or throws | Set that state in `main.ts` from the fixture. The capture fails by name, so none is missed. |
| Risk | Overlays such as `Sheet`, `Menu`, `Popover` and `Confirm` stand outside their box | A cropped or empty picture | Their fixture sets `frame: 'viewport'` and opens them |
| Risk | Animations and dates change the bytes on each run | Needless picture changes | Reduced motion, disabled animations and a fixed clock |
| Risk | A newer release adds or renames a part or prop | The fixture list is stale | `--list` fails by part name, and a changed prop shows in `--check` |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Where does the preview live? Decision: under `design-system/`, so no app file changes.
- One picture or four per part? Decision: one 2x2 sheet, because each part folder has one `<gallery>.png`.
- Does the preview look exactly like the app? UNKNOWN until built. It loads the same `app.css`. A person looks at all 91 pictures once.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Phase 8: part-docs-atoms"
description: "The 54 small shared parts in app/frontend/src/lib/ui have no design-system README, so builders must read every Svelte source file to learn use, states, sizes, words and accessibility. This phase writes the hand prose for every atom and molecule around the generated blocks from phase 004."
trigger_phrases:
  - "part docs atoms"
  - "phase 8 part docs atoms"
  - "holyarrs atom and molecule readmes"
  - "design system part docs"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: part-docs-atoms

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
| **Phase** | 8 of 14 |
| **Predecessor** | 007-shape-words-and-driver |
| **Successor** | 009-part-docs-organisms |
| **Handoff Criteria** | Every atom and molecule README passes `check-readme-shape.mjs` and `component-pages.mjs --check`, and every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Writes hand prose only in the 54 atom and molecule part READMEs under `design-system/components/`. It does not edit app code, generated marker blocks, `components.json`, scripts, pictures, page docs, guides or front pages.

**Dependencies**:
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` creates `components.json`, the layer folders, generated blocks and code links.
- `specs/002-holyarrs-design-system/014-part-gallery-pictures/` creates part pictures and their `pictures.json` entries.
- `specs/002-holyarrs-design-system/006-links-and-pages/` creates folder link checks and route coverage.
- `specs/002-holyarrs-design-system/007-shape-words-and-driver/` creates `check-readme-shape.mjs` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` owns `fork/sk-code--holyarrs/`, which changes only if a screen or rule changes. This phase depends on `001/frontend-references`.

**Deliverables**:
- Hand-written README prose for 26 atoms under `design-system/components/atoms/<part>/README.md`.
- Hand-written README prose for 28 molecules under `design-system/components/molecules/<part>/README.md`.
- Required use, anatomy, state, accessibility and engineering sections beside the generated Properties, Tokens and Where it is used blocks.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The web app has 81 root Svelte parts in `app/frontend/src/lib/ui` and 10 loading parts in `app/frontend/src/lib/ui/sk`. None has a Markdown README in the source tree. A builder who changes or reuses an atom or molecule must read its `.svelte` file and every caller to learn its variants, states, sizes, words and accessibility rules. Without written part pages, new screens drift from the existing patterns.

### Purpose
Give every atom and molecule a short, checked README beside its code link, picture and generated blocks, so a builder can reuse the part without reading all of its source first.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls design-system 2>&1
ls: design-system: No such file or directory
$ find app/frontend/src/lib/ui -maxdepth 1 -name '*.svelte' | wc -l
      81
$ find app/frontend/src/lib/ui -maxdepth 1 -name '*.md' | wc -l
       0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write READMEs for these 26 atoms: ActionButton, AdminLinkButton, ArtPill, ArtPlaceholder, Avatar, Badge, BrandMark, Button, ConnectHelp, Field, Icon, IconButton, Isolated, KeepTick, OrbitMark, PersonText, PillButton, Poster, ProgressBar, RowIcon, SettingsTile, Skeleton, StatusDot, StatusIcon, TestTag, Words.
- Write READMEs for these 28 molecules: AddChoices, CardBadges, Chip, ChoiceBar, EmptyState, FilterChips, FolderSeen, FollowButton, FormActions, LibrarySection, LoadError, MoreOptions, PageHeader, PersonCircle, RatingsStrip, SegmentedControl, SettingGroup, SettingPick, SettingRow, SettingsGroup, SettingsLinks, StatusCard, StatusLabel, StatusPill, TitleSection, TitleTabs, VersionRoutingFields, VersionRows.
- Give every form the shared shape: title, one-line description, gallery picture, `Fact | Value` table with rows `Layer`, `Kind`, `Svelte component`, `Code` and `Follows`, then the section order `When to use it`, `Anatomy`, `Variants` (optional), `Sizes` (optional), `States`, `Behaviour` (optional), `Keyboard and screen reader`, `Properties`, `Tokens`, `Where it is used`, `Notes for engineers` (optional).
- Name every part folder in kebab case, as phase 004 creates it, such as `action-button`. The lists above give the component names.
- Replace every `Not written yet.` line of the phase 004 skeleton.
- Keep the five generated blocks from `component-pages.mjs` untouched between `<!-- component-pages:<kind>:start -->` and `:end` markers.
- Describe the real source facts: props from the `$props()` type, classes and tokens from the `.svelte` style block, words from `app/frontend/src/lib/core/i18n/messages/en/ui.json` or the component literals, focus and disabled states, touch sizes, and right-to-left behaviour where the code has it.
- Follow the shape limits from `scripts/README.md`: sentence at most 22 words, paragraph 2 to 40 words, bullet 2 to 35 words, table cell at most 25 words, at most 8 bullets under one heading, heading depth at most 3, no semicolons, no em dashes, and no banned app words.

### Out of Scope
- Organisms and skeletons - owned by `009-part-docs-organisms`.
- Icons, guides, `DESIGN.md` and `START.md` - owned by `010-icons-guides-front-pages`.
- Page READMEs and screenshots - owned by `011-page-docs-main` and `012-page-docs-settings`.
- Changes to upstream app files such as `app/frontend/src`, `docs/dev` or `package.json` - topic 002 edits no upstream file.
- New tables, routes, permissions or app behaviour - this phase writes Markdown documentation only.
- Editing generated marker bodies by hand - `component-pages.mjs` owns them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/components/atoms/<part>/README.md` | Modify | Fill hand prose outside generated blocks for the 26 atoms: ActionButton, AdminLinkButton, ArtPill, ArtPlaceholder, Avatar, Badge, BrandMark, Button, ConnectHelp, Field, Icon, IconButton, Isolated, KeepTick, OrbitMark, PersonText, PillButton, Poster, ProgressBar, RowIcon, SettingsTile, Skeleton, StatusDot, StatusIcon, TestTag, Words |
| `design-system/components/molecules/<part>/README.md` | Modify | Fill hand prose outside generated blocks for the 28 molecules: AddChoices, CardBadges, Chip, ChoiceBar, EmptyState, FilterChips, FolderSeen, FollowButton, FormActions, LibrarySection, LoadError, MoreOptions, PageHeader, PersonCircle, RatingsStrip, SegmentedControl, SettingGroup, SettingPick, SettingRow, SettingsGroup, SettingsLinks, StatusCard, StatusLabel, StatusPill, TitleSection, TitleTabs, VersionRoutingFields, VersionRows |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Write a README for each of the 26 atoms and 28 molecules in the layer folders from phase 004. | `find design-system/components/atoms design-system/components/molecules -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 54. `rg -l 'Not written yet' design-system/components/atoms design-system/components/molecules` prints no line. |
| REQ-002 | Each README carries the required section order, a picture before the first section, the facts table and the shape limits. | `(node design-system/scripts/check-readme-shape.mjs)` prints `issues 0` and exits 0. `rg -l '^## Keyboard and screen reader$' design-system/components/atoms design-system/components/molecules | wc -l` prints 54. |
| REQ-003 | Preserve each generated Properties, Tokens and Where it is used block and every folder code link. | `(node design-system/scripts/component-pages.mjs --check)` exits 0. |
| REQ-004 | Use the app words from `app/frontend/src/lib/core/i18n/messages/en/ui.json` and the component source, with no banned words and no semicolons or em dashes. | `(node design-system/scripts/check-readme-shape.mjs)` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | Describe keyboard and screen reader behaviour, label and aria props, touch sizes and right-to-left behaviour where the source has them. | `rg -l '^## Keyboard and screen reader$' design-system/components/atoms design-system/components/molecules | wc -l` prints 54. `rg -n 'flip' design-system/components/atoms/icon/README.md` prints at least one line. |
| REQ-006 | If writing reveals a changed screen or rule, update the design system folder and the code skill in the same change, with both in one commit. | `test -f design-system/START.md && test -f fork/sk-code--holyarrs/SKILL.md && (node design-system/scripts/check.mjs)` exits 0. |
| REQ-007 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T016 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-008 | The pages of one family name each other in `When to use it`, and `empty-state` and `load-error` say which case is theirs. | `rg -q 'load-error' design-system/components/molecules/empty-state/README.md` and `rg -q 'empty-state' design-system/components/molecules/load-error/README.md` both exit 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: All 54 atom and molecule READMEs exist with hand prose and the required sections, and `check-readme-shape.mjs` exits 0.
- **SC-002**: `component-pages.mjs --check` exits 0 and `(node design-system/scripts/check.mjs)` exits 0.
- **SC-003**: `git status --porcelain -- app docs deploy` prints no lines, so no upstream file changed.
- **SC-004**: Every README has the `Keyboard and screen reader` section, and the Icon page names the right-to-left flip rule.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `004-manifest-and-part-pages`, `014-part-gallery-pictures`, `006-links-and-pages` and `007-shape-words-and-driver` | Folders, markers, pictures, code links or checks may be missing | Run the phase order first and confirm the setup tasks before writing prose |
| Risk | Hand prose drifts from the Svelte source | Medium | Read the `.svelte`, prop type, messages and generated blocks for every part, then run `component-pages.mjs --check` |
| Risk | A writer edits inside a generated marker block | Medium | Edit only hand prose outside the markers and prove it with `component-pages.mjs --check` |
| Risk | Layer names differ from the manifest | Medium | Use `components.json` and the existing folders from phase 004 as the layer source |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should a part with no hover, focus or choice state still have a States section? Decision: yes, write one line that the part is not interactive.
- Does every part need Variants and Sizes sections? Decision: include them only when the source has variants or sizes, because the shape allows both sections to be optional.
<!-- /ANCHOR:questions -->

---

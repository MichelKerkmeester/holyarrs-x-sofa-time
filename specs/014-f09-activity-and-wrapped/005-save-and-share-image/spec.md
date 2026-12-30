---
title: "Feature Specification: Phase 5: Save and share image"
description: "Let a signed-in person save the Wrapped card as a PNG and share it as an image where the browser allows, that shows the Wrapped card and no server name, host or origin."
trigger_phrases:
  - "save and share wrapped image"
  - "wrapped card png download"
  - "share wrapped card image"
  - "phase 5 save and share image"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: Save and share image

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
| **Phase** | 5 of 7 |
| **Predecessor** | 004-wrapped-card |
| **Successor** | 006-stored-month-summaries |
| **Handoff Criteria** | The Wrapped card saves as a PNG named `wrapped-YYYY-MM.png` and shares as an image where the browser allows. The image shows the card of the pictures and no server name, host or origin. Every Verify line in `tasks.md` passes and `node design-system/scripts/check.mjs` exits 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Viewing activity and Wrapped specification.

**Scope Boundary**: Add client-side image export of the Wrapped card, the Share and Save controls and their tests. Do not change the month API, the Wrapped card content, stored summaries, profile visibility or design-system scripts.

**Dependencies**:
- `specs/014-f09-activity-and-wrapped/002-month-read-api/` for the `GET /api/v1/my/month` answer and its `summary` and `totals` fields.
- `specs/014-f09-activity-and-wrapped/003-your-month-screen/` for Viewing activity, `month.svelte.ts`, `index.ts`, messages, screen owner, phone audit entry and the Playwright `month` project.
- `specs/014-f09-activity-and-wrapped/004-wrapped-card/` for `WrappedCard.svelte` and its `actions` Snippet.
- `specs/002-holyarrs-design-system/` for the Viewing activity page doc, screenshot capture, `pictures.json` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` for the frontend references and the skill citation check.
- No dependency on feature topic tables. This phase owns no table.

**Deliverables**:
- `app/frontend/src/lib/mediaservers/wrapped-image.ts`, `wrapped-image.test.ts` and `WrappedActions.svelte`.
- Updated `index.ts`, `messages/en/mediaservers.json`, `lib/mediaservers/ViewingActivity.svelte` and `app/tests/mediaservers/month.spec.ts`.
- Updated design-system Viewing activity page doc, screenshots and `pictures.json`, and the frontend traps reference of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Wrapped card shows a finished month on screen but has no way to save it or send it as an image. A person who wants to keep or share the card can only take a screenshot that may include the app frame, the server name or the server address.

### Purpose
Let a signed-in person save the Wrapped card as a PNG and share it as an image where the browser allows, that shows the Wrapped card and no server name, host or origin.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/mediaservers/wrapped-image.ts app/frontend/src/lib/mediaservers/WrappedActions.svelte 2>&1
ls: app/frontend/src/lib/mediaservers/wrapped-image.ts: No such file or directory
ls: app/frontend/src/lib/mediaservers/WrappedActions.svelte: No such file or directory
$ rg -l "canShare" app/frontend/src -g '*.ts' -g '*.svelte' | wc -l | tr -d ' '
0
$ ls app/frontend/src/routes/profile 2>&1
ls: app/frontend/src/routes/profile: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- `wrapped-image.ts`: a whitelisted model and a 1080 by 1350 PNG that shows the card of the pictures: backdrop, the HolyArrs mark with "Wrapped", "{name}'s month", the month, the three numbers, the most watched show with its poster, busiest day and top genre.
- `WrappedActions.svelte` with "Share image" (only where the browser shares files) and "Save image", in the `actions` place of the Wrapped view.
- The line "Your server's name stays off the image." beside the buttons on desktop. On the phone it follows "Counted from your watch history." above them.
- It takes a period (`2026-11` or `2026`), so phase 007 uses it for the year card.
- Unit and browser tests, design system page, pictures and traps reference.

### Out of Scope
- Any change to the month route: phases 002 and 006 own it.
- The layout of the on-screen card: phase 004.
- A server-made image, a public link or a visibility setting. Nothing is uploaded.
- The progress bars, arrows and close button on the image: they are controls of the view.
- A new npm package: the canvas API is enough.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/mediaservers/wrapped-image.ts` | Create | Model, filename, share check, drawing, PNG |
| `app/frontend/src/lib/mediaservers/wrapped-image.test.ts` | Create | Node tests |
| `app/frontend/src/lib/mediaservers/WrappedActions.svelte` | Create | The two buttons and errors |
| `app/frontend/src/lib/mediaservers/index.ts` | Modify | Exports |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Modify | Button, error and footer keys |
| `app/frontend/src/lib/mediaservers/ViewingActivity.svelte` | Modify | Pass the actions into the Wrapped view |
| `app/tests/mediaservers/month.spec.ts` | Modify | Download and share checks |
| `design-system/pages/viewing-activity/README.md` | Modify | The controls and the image rule |
| `design-system/pages/viewing-activity/screenshots/` | Modify | Recapture |
| `design-system/pictures.json` | Modify | Hashes |
| `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` | Modify | Canvas export and privacy rule |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `toWrappedImageModel` copies only the shown name, heading, numbers, estimate flag, top show name, plays, poster and backdrop address, busiest day and top genre. Server name, host, origin and any other field never enter it. | `npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped-image.test.ts` passes, with a poisoned source case. |
| REQ-002 | Save image makes a 1080 by 1350 PNG and downloads `wrapped-YYYY-MM.png` (a year: `wrapped-YYYY.png`, else `wrapped.png`). | The browser spec checks the name and the PNG signature `89 50 4E 47 0D 0A 1A 0A`. |
| REQ-003 | Share image appears only when `navigator.share` exists and `navigator.canShare({ files })` accepts a PNG file. Clicking it shares a `File` with type `image/png` and the wrapped filename. Save image is always shown. | Unit test covers missing, throwing and true `canShare`. Playwright stubs both states and checks the button count and the shared file name and type. |
| REQ-004 | The image shows the card: backdrop, mark, name line, heading, three numbers, poster tile, busiest day and top genre. It draws no server name, address or button. A picture that cannot be loaded leaves a plain ground and the text. | The fake 2D context test asserts every drawn line and both picture calls, and the failed picture case. |
| REQ-005 | The actions sit with the Wrapped card on desktop and phone, in light and dark and right to left, with no sideways scroll and no axe violation. | `npm --prefix app/frontend run e2e -- --project=month` exits 0 with axe, phone width and `dir="rtl"` checks on the actions. |
| REQ-006 | The design-system Viewing activity page doc, screenshots and `pictures.json` show the Save and Share controls, and `references/frontend/traps-and-release-moves.md` records the canvas export pattern and privacy rule. | `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`. |
| REQ-011 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The footer lines of the two pictures stand on the view: desktop beside the buttons, phone above them. | Browser cases at both widths read the text. |
| REQ-009 | The PNG is built when the Wrapped view opens, so a press on Share calls `navigator.share` at once, inside the press. Until it is ready both buttons show as busy. | A browser case stubs `share` to record `navigator.userActivation.isActive` and reads `true`. |
| REQ-010 | After a save the person is told. A cancelled share says nothing. | Browser cases read the toast and the absence of an error. |
| REQ-007 | The renderer takes its colors from the current page tokens `--surface-1`, `--surface-2`, `--text`, `--text-muted` and `--accent` passed as a palette. No orange hex color literal is hard-coded in `wrapped-image.ts`. | `rg -n '#[[:xdigit:]]{6}' app/frontend/src/lib/mediaservers/wrapped-image.ts` prints no lines and the unit test passes a custom palette. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped-image.test.ts` exits 0 with the whitelist, filename, share check, drawing and PNG tests passed.
- **SC-002**: `npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month` exits 0 on a path without spaces. Save downloads `wrapped-YYYY-MM.png` with a PNG signature and Share appears only when the stub allows files.
- **SC-003**: `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
- **SC-004**: The poisoned source test proves no server name, host or origin string enters the model or the drawn text.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/014-f09-activity-and-wrapped/004-wrapped-card/` and `003-your-month-screen/` for the summary shape, page and model | The actions have no slot or summary fields to read | Consume only the 002 answer fields `month`, `summary` and `totals.estimated`. Hide the controls when `summary` is null. |
| Dependency | `specs/002-holyarrs-design-system/` for Viewing activity page docs, screenshots and checks | The design-system check fails after the page changes | Recapture with the capture script, run `component-links.mjs --apply` and run `node design-system/scripts/check.mjs` in the same change. |
| Risk | A browser lacks `navigator.share` or `navigator.canShare` for files | Share image has no target on desktop Firefox and some web views | Show Save image always. Show Share image only when the capability check passes. Test both states. |
| Risk | The image model accepts the whole month answer or page props and carries a server label | A server name or address leaks into a shared image | Whitelist fields in `toWrappedImageModel`. Feed a poisoned source with server, host and origin and assert none enters the model or drawn text. |
| Risk | `canvas.toBlob` returns null or the share call is cancelled | No file is saved or shared | Reject the save with the `saveFailed` key. Ignore `AbortError` from share and show `shareFailed` for other errors. |
| Risk | A picture from another host taints the canvas and blocks the PNG | No image at all | Draw only the app's own picture addresses (`sized` of `lib/core/tmdb-image.ts`). Any other address is left out. |
| Risk | Safari refuses a share that starts after a wait | Share image does nothing | Build the PNG before the press (REQ-009) |
| Risk | `navigator.share` exists only on a secure address | No Share image on plain `http` | Save image is always there. Recorded. |
| Risk | Long top show titles clip and right to left text draws wrong | The saved image is unreadable in right to left and for long names | Pass the current text direction. Truncate lines that exceed the card width with an ellipsis. Test with a long title and check the RTL page layout. |
| Risk | `app/frontend/scripts/precompress.mjs` and `server-words.mjs` fail on a path with a space | Build and Playwright fail for a checkout in such a folder | Build and run e2e from a clone path without spaces. |
| Risk | Edits to `index.ts` and `messages/en/mediaservers.json` conflict on a newer HolyArrs release | Manual conflict work on repin | Keep the edits to two export lines and one namespaced key group. On a newer release take the upstream file and re-add those lines. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which colors does the saved image use? Decision: read `--surface-1`, `--surface-2`, `--text`, `--text-muted` and `--accent` from the computed styles of the card when the image is built (on opening) and pass them as a palette. A theme change while the view is open is not followed.
- Where does a phone browser put a saved picture? UNKNOWN until tried on an installed iPhone web app.
- Should Share image appear on a desktop browser that cannot share files? Decision: no. Save image stays visible and Share image appears only when the browser accepts a PNG file in `navigator.canShare`.
- What size is the saved image? Decision: 1080 by 1350 pixels, so the card fits upright.
- What goes on the image? Decision: the card of the pictures, with the product mark and no name or address of the server.
- Does the picture of the person's name belong on it? Decision: yes, the pictures show "Maya's month". It is the person who saves it.
- Which locale formats the image text? Decision: `WrappedActions.svelte` formats the month, numbers and dates with `appLocale()` and builds the lines from the English keys through `t` and `pluralKey`.
<!-- /ANCHOR:questions -->

---

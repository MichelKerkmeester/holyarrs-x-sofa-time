---
title: "Feature Specification: Phase 3: visibility-settings-screen"
description: "People need one settings screen that shows the private start, lets them choose a made-up handle, open each part and list to a chosen audience, and go back to private. This phase adds the screen, its frontend module, messages, browser tests, design system page and code skill updates."
trigger_phrases:
  - "visibility settings screen"
  - "profile visibility settings page"
  - "who can see you screen"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: visibility-settings-screen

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
| **Phase** | 3 of 15 |
| **Predecessor** | 002-visibility-settings-api |
| **Successor** | 004-same-server-profiles |
| **Handoff Criteria** | `/settings/profile-visibility` opens for a signed-in person and shows the private start, the handle step, the three level cards, the part audience rows, a per-list audience block and the two dialogs of the pictures. Going private calls the delete route and resets the screen. The profile Playwright project, phone audit, design system page and code skill references all pass their checks. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Public profiles and following specification.

**Scope Boundary**: Only the frontend settings screen and its supporting frontend module, messages, tests, design system page and skill references. No backend route or table changes. No hosted publishing or preview page. No public profile page.

**Dependencies**:
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the eleven routes, owner switch and answer fields.
- `specs/015-f10-public-profiles/001-research-public-profiles/research/research.md` sections 4, 6, 9 and 10.
- `specs/002-holyarrs-design-system/` for `design-system/`, its scripts and page format.
- `specs/001-holyarrs-code-skill/004-frontend-references/` and subsequent frontend recipe phases for the named skill files.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for the list names and ids shown in the lists block through the API.
- `specs/013-f08-personal-profile/008-edit-profile-screen/` for `ProfileEdit.svelte`, where the old visibility switches become a link to this page, and `profile-settings.ts`, which keeps the save of the cover.
- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for `ProfileView.svelte` and its note under `/profile`.
- `specs/014-f09-activity-and-wrapped/003-your-month-screen/` for `VisibleTo.svelte`, the choice "Visible to" that becomes a link here (shared decisions section 7.71).

**Deliverables**:
- New frontend module `src/lib/profiles/` with `types.ts`, `api.ts`, `visibility.svelte.ts`, `VisibilityCard.svelte`, `HandleField.svelte`, `AudiencePicker.svelte` and `index.ts`.
- New route `src/routes/settings/profile-visibility/+page.svelte`.
- Settings section entry, message file `messages/en/profiles.json`, structure graph entries, screen owner, phone audit entry and Playwright `profiles` project with `tests/profiles/visibility.spec.ts`.
- Design system page `design-system/pages/settings/profile-visibility/` with README, screenshots, `pages.json` and `pictures.json` updates, plus code skill reference updates.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The visibility API from phase 002 has no screen, so a person cannot see that they start private, choose a made-up handle, open one part or one list to a chosen audience, or return to private. HolyArrs 1.4.26 has no `/settings/profile-visibility` page and no `profiles` frontend module. A screen is needed that keeps the private default clear in every state and never implies that data leaves the server when no hosted service exists.

### Purpose
Add the `/settings/profile-visibility` screen so a signed-in person can see the private start, pick a made-up handle, set audiences for their parts and lists, and return to private locally with clear privacy wording.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
(ls app/frontend/src/lib/profiles app/frontend/src/routes/settings/profile-visibility 2>&1 || true) && (rg -n 'profiles:|profile-visibility' app/frontend/src/structure-graph.ts app/frontend/src/lib/core/settings.ts || echo 'no profiles module or settings entry')
ls: app/frontend/src/lib/profiles: No such file or directory
ls: app/frontend/src/routes/settings/profile-visibility: No such file or directory
no profiles module or settings entry
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the `src/lib/profiles/` module with typed API calls, a runes state store, and the parts `VisibilityCard`, `PublicProfilePanel`, `ProfileCardPreview`, `HandleField` and `AudiencePicker`.
- Add the route `/settings/profile-visibility` with every control and text of the pictures `s-lvl`, `s-on`, `s-setp` and `s-off`, desktop and phone, as listed in Screen Texts in `plan.md`.
- Page "Who can see you", reached from Profile: three level cards Private (Default badge), This server only and Public, the three lines of "What still works in private", the line "None of your data leaves your server now.", and the person's switch "Show other people in HolyArrs" with "Off hides following, public lists and people everywhere".
- Dialog "Make your profile public?" (a full page on a phone) with its three reasons, the handle field with the suggestion and the "Free" mark, and the buttons "Keep it private" and "Continue".
- Section "Public profile": the switches "Public profile" and "Approve each follower", the "Who can see it" rows, the bio field, the "How others see you" card, the button "Check and make public" (an eye button on a phone) and the line "Never public: your library, downloads and requests."
- Dialog "Make your profile private again?" with its three consequences, the saved-picture note and the buttons "Stay public" and "Make private".
- Rows for Scores and Shows you follow, which the picture does not draw and other phases need.
- The owner also sees the switch "Allow profiles on this server", which is the owner switch of phase 002.
- Beside that switch, say what happens to names in the Calendar (shared decisions 100 and 104): "While this is on, the Calendar shows a follower's name only after that person shares 'Shows you follow'. While it is off, it shows names as before."
- Show a clear warning on the screen that whoever runs this server may be able to read its database, also for parts set to Only me.
- Replace the switches of the feature 8 Edit profile sheet that say what others see with one link to `/settings/profile-visibility`. `saveProfileSettings` in `profile-settings.ts` and its `PUT /api/v1/my/profile-settings` stay, because they are the only way to save the cover (shared decisions section 7.53). They send back the five stored booleans from the `GET` answer unchanged.
- Turn "Visible to" on Viewing activity into a link to this page. Its privacy note follows the `watched` part.
- Replace the fixed note on `/profile` (`profile.note.private`) with a line and a link to this page.
- A `watchlist` list in the lists block shows the message key `requests.personalLists.watchlist`, not its stored name.
- Export `showPeople()` from the profiles module, so the screens of phases 004, 007, 008, 009, 013 and 014 hide people when the switch is off.
- Register the module at layer 10 and map the settings route in `structure-graph.ts`, add the section under the Profile group in `settings.ts`, add the screen owner row and the phone audit page entry.
- Add the `profiles` Playwright project and `tests/profiles/visibility.spec.ts`, covering light and dark, desktop and phone, and right to left layout.
- Add the English message file `messages/en/profiles.json` with the `profiles.*` keys and no banned words.
- Add the design system page README with the four named PNG files (`desktop-light.png`, `desktop-dark.png`, `phone-light.png`, `phone-dark.png`), update `pages.json` and `pictures.json`, and update the named code skill references.

### Out of Scope
- Backend tables, routes, owner switch logic and Kid checks - owned by `../002-visibility-settings-api/`.
- Sending anything to an online service. HolyArrs has none yet, so "Check and make public" and "Open preview" are shown disabled with "Not available yet" until `../012-profile-preview/` turns them on.
- The line "This uses a HolyArrs account, separate from your server sign-in." HolyArrs has no account service. The dialog says that publishing is not available yet instead.
- The address `holyarrs.com/u/<handle>` under the switch. No such page exists.
- The row "Made for HolyArrs" ("Checked with your GitHub account"). HolyArrs has no GitHub sign-in and cannot check who owns a plugin.
- Same-server profile page and directory - owned by `../004-same-server-profiles/`.
- Follow requests, blocks and reports - owned by `../007-follow-requests-and-privacy/`.
- Hidden-title controls - owned by `../006-hide-title/`.
- A per-feature code skill recipe - review note 001 says no recipe per planned feature exists. This phase updates the existing frontend references and router instead.
- Translated language packs - only the English source file is edited here. Packs are generated by the app's pack script from English.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/profiles/index.ts` | Create | Public exports of the profiles module |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | Create | Runes state store for the visibility screen |
| `app/frontend/src/lib/profiles/api.ts` | Create | Typed wrappers for the eleven visibility routes |
| `app/frontend/src/lib/profiles/types.ts` | Create | Audience, part, visibility and owner switch types |
| `app/frontend/src/lib/profiles/VisibilityCard.svelte` | Create | Level cards, private facts, show-people switch and owner switch |
| `app/frontend/src/lib/profiles/PublicProfilePanel.svelte` | Create | Public profile switches, part rows, lists block, bio and publish button |
| `app/frontend/src/lib/profiles/ProfileCardPreview.svelte` | Create | The "How others see you" card with cover, picture, name, handle and public lists |
| `app/frontend/src/lib/profiles/HandleField.svelte` | Create | Handle field with suggestion, refresh, validation and save |
| `app/frontend/src/lib/profiles/AudiencePicker.svelte` | Create | Four audience choices for one part or one list |
| `app/frontend/src/routes/settings/profile-visibility/+page.svelte` | Create | Screen route, state guards and go-back-private confirm |
| `app/frontend/src/lib/profile/ProfileEdit.svelte` | Modify | Replace the switches that say what others see with a link to `/settings/profile-visibility` |
| `app/frontend/src/lib/profile/profile-settings.ts` | Modify | `saveProfileSettings` stays for the cover and sends the five stored booleans unchanged |
| `app/frontend/src/lib/profile/profile-settings.test.ts` | Modify | Test that a cover save keeps the five stored booleans |
| `app/tests/profile/edit.spec.ts` | Modify | Keep name, avatar and cover cases. Remove the switch cases |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Modify | Replace the `profile.note.private` note with a line and a link |
| `app/tests/profile/profile.spec.ts` | Modify | Expect the new note and link |
| `app/frontend/src/lib/mediaservers/VisibleTo.svelte` | Modify | The choice becomes a link to `/settings/profile-visibility` |
| `app/frontend/src/lib/mediaservers/visibility.svelte.ts` | Modify | Read the `watched` part from `GET /api/v1/my/profile-visibility`. Remove the write |
| `app/frontend/src/lib/mediaservers/ViewingActivity.svelte` | Modify | The privacy note follows the `watched` part |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Modify | Link label and note texts |
| `app/tests/mediaservers/month.spec.ts` | Modify | Expect the link and the note instead of the menu |
| `app/frontend/src/structure-graph.ts` | Modify | Add `profiles: 10` and route mapping |
| `app/frontend/src/lib/core/settings.ts` | Modify | Add the settings section under the Profile group |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Create | English `profiles.*` message keys, including `profiles.visibility.operatorNotice` |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add the link label and the new note on `/profile` |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `/settings/profile-visibility` as `Core` so the screen owner test passes |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/settings/profile-visibility` to the audited pages |
| `app/frontend/playwright.config.ts` | Modify | Add the `profiles` project |
| `app/tests/profiles/visibility.spec.ts` | Create | Browser tests for the screen states and privacy wording |
| `design-system/pages/settings/profile-visibility/README.md` | Create | Page doc with layout, states and rules |
| `design-system/pages/settings/profile-visibility/screenshots/` | Create | Desktop and phone screenshots of the four states |
| `design-system/pages/pages.json` | Modify | Add the page row and screenshot list |
| `design-system/pictures.json` | Modify | Add the new pictures |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the profile settings route rule |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the `profiles` project and phone audit entry |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Point the profile visibility intent to the updated references |
| `app/frontend/src/lib/requests/RatingSheet.svelte` | Modify | Toast text once others can see scores |
| `app/frontend/src/lib/requests/ratings.test.ts` | Modify | Both toast texts |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | The short toast text |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Add the `/settings/profile-visibility` route and a `profiles` frontend module at layer 10 with a route mapping in `structure-graph.ts`. Add the settings section under the Profile group in `settings.ts`. Replace the switches that say what others see in feature 8 `ProfileEdit.svelte` with one link to `/settings/profile-visibility`. Keep `saveProfileSettings` in `profile-settings.ts` for the cover, sending the five stored booleans from `GET` unchanged, and keep `tests/profile/edit.spec.ts` on name, avatar and cover. | `(npm --prefix app/frontend run test)` passes and prints `ok`, `rg -n 'profiles: 10' app/frontend/src/structure-graph.ts` prints one line, and `(rg -q 'profile-visibility' app/frontend/src/lib/profile/ProfileEdit.svelte && rg -q 'saveProfileSettings' app/frontend/src/lib/profile/profile-settings.ts && echo link)` prints `link`. |
| REQ-002 | The level view shows the three cards with their exact texts, Default badge on Private, the three private facts, "None of your data leaves your server now.", the operator database warning and the person's "Show other people in HolyArrs" switch. The owner also sees "Allow profiles on this server". | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes, including `level cards`, `show people switch` and `owner switch`. |
| REQ-003 | Choosing Public opens the dialog with the three reasons, a suggested handle, "A made-up handle keeps your real name out.", the "Free" mark from `GET .../handle/check`, and "Keep it private" and "Continue". "Continue" saves the handle with `PUT ./handle` and then the level with `PUT ./level`. A taken or invalid handle shows its error. "Keep it private" changes nothing. | The `handle dialog` browser test passes and `(rg -c 'handle/suggestion|handle/check' app/frontend/src/lib/profiles/api.ts)` prints `2`. |
| REQ-004 | The Public profile section shows both switches, "Name, picture and bio" marked "Always shown", a four-way picker for Favourites, Totals and level, What you watched, Scores and Shows you follow, the Lists row with "n of m public" that opens a sheet with the picker "All lists, at most" for the `lists` part and one picker per list, the bio field, the card "How others see you" and the line "Never public: your library, downloads and requests." At level `server` the Everyone choice is disabled. | The `parts and lists` browser test passes at levels `server` and `public`. |
| REQ-005 | Choosing Private, or switching Public profile off, opens "Make your profile private again?" with "Your public copy is deleted", "Following stops", "Your own data stays", their texts, "Someone may have saved a picture of your page. We can't delete that.", "Stay public" and "Make private". "Make private" calls `DELETE /api/v1/my/profile-visibility` and shows the private start without a reload. | The `going private` browser test passes. |
| REQ-006 | A feature-off answer from the API shows an unavailable state and hides all controls. A Kid answer with `can_publish:false` shows the Kid notice and hides handle, audience and owner controls. | The `profiles` browser test for feature off and Kid notice passes. |
| REQ-007 | The page works in light and dark, on desktop and phone, and in right to left layout. It uses logical CSS properties and no sideways scroll at 360 or 390 pixels. Add the page to the phone audit list and add a `profiles` project to `playwright.config.ts`. | `(npm --prefix app/frontend run test:e2e:phone-audit)` passes and `rg -n "'/settings/profile-visibility'" app/tests/whole-app/phone-audit.spec.ts` prints one line. |
| REQ-008 | Add `messages/en/profiles.json` with the `profiles.*` keys used by the screen and settings entry, including `profiles.visibility.operatorNotice` that says the server operator may be able to read the database, also for Only me parts. The text avoids banned words and states that no data leaves the server while the person stays private. | `(node -e "const m=require('./app/frontend/src/lib/core/i18n/messages/en/profiles.json'); console.log(Object.keys(m).some(k=>k.startsWith('profiles.'))&& 'profiles.visibility.operatorNotice' in m?'keys ok':'missing')")` prints `keys ok`, and `npm --prefix app/frontend run lint` passes. |
| REQ-009 | Add the design system page README with layout, states and privacy rules, capture desktop and phone screenshots for the four states, and update `pages.json` and `pictures.json`. | `(node design-system/scripts/check.mjs)` exits 0. |
| REQ-010 | Update the named code skill references and router with the settings page rule, the `profiles` Playwright project and the phone audit entry. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-019 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The screen reuses shared parts from `#lib/ui` only for buttons, cards, fields, sheets, confirm and avatars, uses existing tokens from `core/tokens.css`, and adds no new token name or `lib/core` file. | `(npm --prefix app/frontend run test)` passes the core structure and UI usage tests. |
| REQ-012 | The screen never calls a preview, publish or hosted copy route and never claims that a hosted copy exists. "Check and make public" is disabled with "Not available yet". | `(rg -n '/preview|/publish|public-copy' app/frontend/src/lib/profiles app/frontend/src/routes/settings/profile-visibility | wc -l | tr -d ' ')` prints `0`. |
| REQ-013 | "Visible to" on Viewing activity is a link to `/settings/profile-visibility` (shared decisions section 7.71). Its chip and privacy note follow the `watched` part and still say that the owner and admins can see server playback. Nothing there writes `show_activity`. | `(npm --prefix app/frontend run e2e -- --project=month)` passes, and `(rg -q 'profile-visibility' app/frontend/src/lib/mediaservers/VisibleTo.svelte && ! rg -q 'my/profile-settings' app/frontend/src/lib/mediaservers/visibility.svelte.ts && echo link)` prints `link`. |
| REQ-014 | The note on `/profile` no longer says that others see name, picture and favourites. It links to `/settings/profile-visibility`. | `(! rg -q 'profile\.note\.private' app/frontend/src/lib/profile/ProfileView.svelte && echo gone)` prints `gone`. |
| REQ-015 | A control never shows a choice the server does not hold. After a failed write the picker or switch returns to the saved value and the toast "Couldn't save. Nothing changed." shows. | The browser case `failed save keeps the old choice` makes one `PUT .../parts/{part}` fail and checks the checked segment and the toast. |
| REQ-016 | A stale page repairs itself: after `level_private`, `public_required`, `audience_wider_than_part` or an unknown list, and when the page becomes visible again, the answer is read anew. | The browser case `second tab` goes private in one page and changes a part in the other, which then shows the private start. |
| REQ-017 | The owner switch "Allow profiles on this server" has a line beside it that says what happens to names in the Calendar, in both positions of the switch and also in the feature-off state (shared decisions 100 and 104). The line is the accessible description of the switch. | The browser case `owner switch says what happens to Calendar names` in `visibility.spec.ts` finds the line with the switch off and on. |
| REQ-018 | The toast after a saved score says `Score saved. Only you can see it.` only while that is true. When the `scores` part is open to anybody but the person, it says `Score saved.` | `(cd app/frontend && npx vitest run ratings)` passes a case for both texts. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A signed-in person opens `/settings/profile-visibility` and sees the private start with Private selected, can choose Public and save a handle, and the owner sees the feature switch.
- **SC-002**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=profiles)` and `npm --prefix app/frontend run test:e2e:phone-audit` exit 0.
- **SC-004**: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/015-f10-public-profiles/002-visibility-settings-api/` | The screen has no API without it | Wait for phase 002 and use the exact answer fields in its `plan.md`. |
| Dependency | `specs/002-holyarrs-design-system/` | No design system folder or check script | Wait for the design system phases and use its page README shape and capture pipeline. |
| Risk | The build fails when the folder path contains a space | Medium | Build and test from a clone path without spaces, as review note general says. |
| Risk | The screen implies data leaves the server or shows a hosted state before any hosted service exists | High | Keep the publish button disabled with clear wording, never call preview or publish routes, and test the wording. |
| Risk | Upstream `structure-graph.ts`, `settings.ts`, `table_screens.go`, `phone-audit.spec.ts` and `playwright.config.ts` conflict on a move to a newer release | Medium | Keep edits to one block or one row each and reapply after `fork/repin.sh` stops. Keep all screen code in new files. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does the Public choice do before an online service exists? Decision: it opens the handle dialog and the Public profile section, so every choice can be made. Nothing is sent, and the publish button is disabled with "Not available yet".
- Where do the two switches appear? Decision: "Show other people in HolyArrs" is each person's own switch, as in the picture. The owner switch is a second row, "Allow profiles on this server", for the owner only.
- Which cover does the "How others see you" card use? Decision: the favourite's backdrop that feature 8 stores in `profile_settings` (shared decisions section 7.53). Without one the band is plain.
- What wording does the go-back-private confirmation use? Decision: the words of the picture. Until a hosted copy exists, its first line says that nothing was published yet.
- What does the settings entry call the page? Decision: Profile visibility, with the allowed words from the message file. It avoids the banned words in `app/backend/cmd/holyarrs/words_test.go`.
<!-- /ANCHOR:questions -->

---

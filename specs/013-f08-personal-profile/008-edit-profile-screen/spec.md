---
title: "Feature Specification: Phase 8: edit-profile-screen"
description: "An Edit profile page with picture, name, a cover taken from a favourite and the five switches for what others can see."
trigger_phrases:
  - "edit profile screen"
  - "profile cover and visibility"
  - "phase 8 edit profile screen"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: edit-profile-screen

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
| **Phase** | 8 of 12 |
| **Predecessor** | 007-profile-edit-view-api |
| **Successor** | 009-see-it-as-others |
| **Handoff Criteria** | `/profile/edit` saves picture, name, cover and the five switches, and `/profile` shows the cover. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Personal profile specification.

**Scope Boundary**: The Edit profile page, the Edit profile button and the cover on `/profile`. No new route and no table.

**Dependencies**:
- `../007-profile-edit-view-api/` for `GET` and `PUT /api/v1/my/profile-settings`.
- `../003-own-profile-first-cut/` for `/profile`, `profile.json` and the `profile` Playwright project.
- The existing picture upload and `AvatarCrop.svelte` in `lib/accounts`.
- Shared decisions 53 and 54.

**Deliverables**:
- `/profile/edit`, `ProfileEdit.svelte`, `ProfileCover.svelte`, `profile-settings.ts`.
- Edit profile button and cover on `/profile`.
- Screen owner, phone audit entry, design system page and additions to the general code skill recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The profile cannot be changed from the profile, has no cover, and the person cannot choose what others see.

### Purpose
One page, as the concept page draws it: picture, name, cover from your favourites and what others on this server can see.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/profile app/frontend/src/lib/profile 2>&1
ls: app/frontend/src/lib/profile: No such file or directory
ls: app/frontend/src/routes/profile: No such file or directory
rg -l "account/avatar" app/frontend/src/lib/accounts/Account.svelte
app/frontend/src/lib/accounts/Account.svelte
rg -l "AvatarCrop" app/frontend/src/lib/accounts/SigninLoginForm.svelte
app/frontend/src/lib/accounts/SigninLoginForm.svelte
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the page `/profile/edit` with a `Profile > Edit profile` back path.
- Picture with `Change picture`, reusing `AvatarCrop`, the existing upload and its file rules. A `Name` field saved with the existing name save. Nothing is stored before `Save`.
- `Cover, from your favourites`: one thumbnail for each entry of `cover_choices`, the chosen one ringed. Without choices the line `Add a favourite to pick a cover.`
- `What others on this server can see` with five switches and their lines: `Favourites` (`Shows and movies with a heart`), `Shared lists` (`Only with the people you picked`), `Totals and level` (`Episodes, movies and hours`), `Viewing activity` (`Which days you watched`), `Scores` (`Your own ratings, never your notes`).
- One `Save` button for name, picture, cover and switches, in the page header on desktop and fixed at the bottom on a phone, off while nothing changed. A failed save keeps what was typed and shows a toast. Leaving with unsaved changes asks first, with the sheet of `SaveBar`.
- On a phone the page draws no tab bar, as the picture shows. A back button and `Save` stand instead.
- A Kid sees picture, name and cover only, because nobody else ever sees a Kid profile.
- Loading, load failed, offline and half saved states, keyboard and screen reader rules and the English words, all in `plan.md`.
- On `/profile`: the `Edit profile` button on desktop, the cover behind the picture, and on a phone the gear opens `/profile/edit`, because the phone picture has no Edit button.
- `/profile/edit` gets a screen owner row and a phone audit entry (shared decision 63).

### Out of Scope
- `See it as others do` - phase `../009-see-it-as-others/` adds the button, because it builds the page it opens.
- A cover upload, a crop screen for the cover and a `user_covers` table. Shared decision 53 drops them.
- Language and start page fields, which stay in Account.
- Public profiles and audiences - feature 10. Its phase `015/003-visibility-settings-screen` later replaces the five switches with a link to its page.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/profile/edit/+page.svelte` | Create | Thin page |
| `app/frontend/src/lib/profile/ProfileEdit.svelte` | Create | The form and Save |
| `app/frontend/src/lib/profile/ProfileCover.svelte` | Create | Cover picture and cover picker |
| `app/frontend/src/lib/profile/profile-settings.ts` | Create | Types, read, save and draft rules |
| `app/frontend/src/lib/profile/profile-settings.test.ts` | Create | Unit tests |
| `app/frontend/src/lib/profile/index.ts` | Modify | Export the parts |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Modify | Edit button, cover, phone gear target |
| `app/frontend/src/lib/accounts/index.ts` | Modify | Export `AvatarCrop`, `saveDisplayName`, `displayNameError`, `shownName` |
| `app/frontend/src/lib/ui/SaveBar.svelte` | Modify | Optional `variant` prop, default unchanged |
| `app/frontend/src/routes/+layout.svelte` | Modify | No tab bar on `/profile/edit` |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add `profile.edit.*` |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/profile/edit": Core` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile/edit` |
| `app/tests/profile/edit.spec.ts` | Create | Browser cases |
| `design-system/pages/profile/README.md` | Modify | Cover and button |
| `design-system/pages/profile/screenshots/` | Modify | Recapture |
| `design-system/pages/profile/edit/README.md` | Create | Page doc |
| `design-system/pages/profile/edit/screenshots/` | Create | Four PNG pictures |
| `design-system/pages/pages.json` | Modify | Add `/profile/edit` |
| `design-system/pictures.json` | Modify | Add the entries |
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Modify | Add what the Edit profile page teaches |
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
| REQ-001 | `/profile/edit` shows the way back to `/profile`, picture, `Change picture`, `Name`, the cover choices, the five switches with their lines and `Save`. A phone shows no tab bar there. | `(npm --prefix app/frontend run e2e -- --project=profile)` passes `edit.spec.ts`. |
| REQ-002 | Without saved settings `Favourites` and `Shared lists` are on and the other three off. `Save` sends all five and the cover, and a reload shows them. | The same run passes the save case. |
| REQ-003 | The picked cover shows on `/profile`. Without choices the page shows the hint line. | The same run passes the cover cases. |
| REQ-004 | A name the app refuses shows its message under the field and `Save` is off. A failed save keeps the drafts, and the parts saved before the failure count as saved. A failed first load shows a retry and no form, so defaults can never overwrite saved choices. | `(npm --prefix app/frontend run test)` passes `profile-settings.test.ts`; `edit.spec.ts` passes a failed name save, a failed settings save after a good name save and a failed load. |
| REQ-005 | Desktop `/profile` has `Edit profile`. On a phone the gear opens `/profile/edit` and `Save` stays at the bottom. | `edit.spec.ts` passes at both widths. |
| REQ-011 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | `Save` is off until something differs from what is saved and while a save runs. Leaving with changes asks first. A wrong or large picture is refused with the words Account uses. | `edit.spec.ts` passes the three cases. |
| REQ-008 | A Kid gets no switches, and the save sends the stored five values unchanged. | `edit.spec.ts` passes a Kid session and reads the request body. |
| REQ-009 | The cover choices are one radio group: arrow keys move, the chosen one is ringed and each is named by its title. Each switch is named by its title and described by its line. | `edit.spec.ts` picks a cover with the keyboard and finds the switches by name. |
| REQ-006 | The page works in light, dark and right to left, has a screen owner, is in the phone audit and in the design system. | `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
| REQ-010 | The toast after a saved score says `Score saved. Only you can see it.` only while that is true. When the person has the Scores switch on, it says `Score saved.` | `(cd app/frontend && npx vitest run ratings)` passes a case for both texts. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A person picks a cover and switches, saves, and another person sees exactly that. A favourite shows to others once it is a day old (shared decision 81).
- **SC-002**: `npm --prefix app/frontend run build` prints `word check: clean`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../007-profile-edit-view-api/` | Nothing to save to | Build after it. |
| Risk | Save is several calls and one fails | Half saved | Save settings last, say which part failed, keep the drafts. |
| Risk | Phone audit finds a small tap target on a thumbnail | Fails | Thumbnails are buttons of at least 44 pixels. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- A page or a sheet? Decision: a page, as the concept page draws it with its own back path.
- Which choice is ringed when none was ever saved? Decision: the first one, which is the cover others get by default. Saving does not store it unless the person picks.
- What does a Kid see? Decision: no switches, because a Kid profile is never shown to others.
- Two tabs? Decision: the last save wins. The page reads again on each visit.
- What does the gear do on a phone? Decision: it opens Edit profile. Settings and Account stay reachable through Manage and later through the profile places of phase 011.
<!-- /ANCHOR:questions -->

---

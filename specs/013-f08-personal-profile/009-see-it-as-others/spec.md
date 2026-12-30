---
title: "Feature Specification: Phase 9: see-it-as-others"
description: "A page that shows one person as others see them, the See it as others do preview, the share button and a link from a shared list to its owner."
trigger_phrases:
  - "see it as others do"
  - "other person profile page"
  - "profile preview"
  - "phase 9 see it as others do"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: see-it-as-others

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
| **Phase** | 9 of 12 |
| **Predecessor** | 008-edit-profile-screen |
| **Successor** | 010-level-and-badges |
| **Handoff Criteria** | `/profile/{id}` shows only the opened parts, the preview shows the banner, and a shared list links to its owner. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Personal profile specification.

**Scope Boundary**: The other-person page, the preview, the share button and one link on a shared list. No new route.

**Dependencies**:
- `../007-profile-edit-view-api/` for `GET /api/v1/users/{id}/profile`.
- `../008-edit-profile-screen/` for the Edit profile page and its `actions` snippet.
- `../005-open-favourites-screen/` for the favourite cards.
- `specs/009-f04-watchlist-and-lists/` for `GET /api/v1/my/lists`, `GET /api/v1/my/lists/people` and `ListHero.svelte`.
- Shared decisions 17, 18, 21, 54 and 81.

**Deliverables**:
- `/profile/[id]`, `ProfileOther.svelte`, `ProfileLists.svelte`.
- Preview button, share button and owner link.
- Screen owner, design system page and additions to the general code skill recipe and references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs has no page about another person. A person who shares a list cannot be looked up, and nobody can check what others see of them.

### Purpose
Add `/profile/{id}` as the concept page draws it, with a preview of your own, and reach it from where people already meet: a shared list and a shared link.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/profile/\[id\] app/frontend/src/lib/profile/ProfileLists.svelte 2>&1
ls: app/frontend/src/lib/profile/ProfileLists.svelte: No such file or directory
ls: app/frontend/src/routes/profile/[id]: No such file or directory
rg -n '"GET /api/v1/users"' app/backend/internal/accounts/scopes.go app/backend/internal/accounts/scope_routes.go
app/backend/internal/accounts/scopes.go:622:	"GET /api/v1/users":                        webserver.NeedUsers,
app/backend/internal/accounts/scope_routes.go:183:	"GET /api/v1/users":                               webserver.ScopeAdmin,
rg -n "users/\{id\}/profile" app/backend/internal/accounts app/backend/internal/mediafiles || echo "no /users/{id}/profile route"
no /users/{id}/profile route
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- `/profile/[id]`: cover, picture and name, then only the parts the answer holds: `Favourite TV shows` and `Favourite movies` as poster grids with name and `On server` or `Not on the server`; `Shared lists` rows with a cover, the name, `{n} titles, shared with you` and a chevron to `/lists/{id}`; totals and level; the days watched in the last 30 days; scores without notes. One not-found state for every 404. A network or server failure is a different state, with retry.
- Shared lists come from `GET /api/v1/my/lists`, keeping those whose `owner_id` is the shown person, and only when the answer says `shared_lists`.
- Preview: opening your own id shows the same page with a back path `Profile > As others see you`, the banner `This is what {names} see.` with an eye mark and `Close preview`. The names are the other adults from `GET /api/v1/my/lists/people`: up to two, then `and {n} others`. A person without a shown name is counted among the others. With nobody to name the banner says `other people on this server`. The preview draws the answer of the route, so it shows what is at least a day old (shared decision 81), and the banner says so.
- A person without a display name is headed `Someone on this server`. The sign-in name is never shown. In the preview the lists block shows your shared lists.
- `See it as others do` on `/profile/edit`, hidden for a Kid.
- The share button on `/profile`: it shares the address of `/profile/{own id}` with the device share sheet, else copies it and says so. Closing the share sheet says nothing. Hidden for a Kid.
- Loading, offline, nothing shared and large list states, and the English words, in `plan.md`.
- On a shared list page the owner's name links to `/profile/{owner_id}` (`ListHero.svelte` of feature 4).

### Out of Scope
- Public profiles, following and finding people - feature 10.
- The current download and My TV shows of another person. No switch opens them.
- Route changes - phase 007 owns the route.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/profile/[id]/+page.svelte` | Create | The page |
| `app/frontend/src/lib/profile/ProfileOther.svelte` | Create | The parts another person sees |
| `app/frontend/src/lib/profile/ProfileLists.svelte` | Create | Shared lists rows |
| `app/frontend/src/lib/profile/profile-other.ts` | Create | Types, filters and banner words |
| `app/frontend/src/lib/profile/profile-other.test.ts` | Create | Unit tests |
| `app/frontend/src/lib/profile/index.ts` | Modify | Export the parts |
| `app/frontend/src/lib/profile/ProfileEdit.svelte` | Modify | Preview button |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Modify | Share button |
| `app/frontend/src/lib/requests/ListHero.svelte` | Modify | Owner name links to the profile |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add `profile.other.*` |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/profile/[id]": Core` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile/[id]` to `notAudited` with the reason |
| `app/tests/profile/other.spec.ts` | Create | Browser cases |
| `design-system/pages/profile/[id]/README.md` | Create | Page doc |
| `design-system/pages/profile/[id]/screenshots/` | Create | Four PNG pictures |
| `design-system/pages/pages.json` | Modify | Add the page |
| `design-system/pictures.json` | Modify | Add the entries |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the page of another person teaches |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the route |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the spec and audit rule |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `/profile/[id]` draws cover, picture, name and exactly the parts in the answer. A missing part draws nothing. | `(npm --prefix app/frontend run e2e -- --project=profile)` passes `other.spec.ts` with each part on and off. |
| REQ-002 | Every 404 and a bad id show the same not-found state. A network or 5xx failure shows `LoadError` with retry. | The same run passes the not-found cases and a 500 with retry. |
| REQ-003 | The page never draws download, My TV shows or an edit control, and never a note. | The same run asserts they are absent. |
| REQ-004 | Shared lists show only when `shared_lists` is true, with picture, name, count and link. A failed list read leaves the rest. | `(npm --prefix app/frontend run test)` passes `profile-other.test.ts` and the e2e passes the list cases. |
| REQ-005 | The preview shows the back path, the banner with names and `Close preview`. A Kid has no preview button. | The e2e passes the preview cases with 0, 2 and 5 other adults. |
| REQ-006 | The share button shares or copies the profile address. The owner name on a shared list opens `/profile/{owner_id}`. | The e2e passes the share and owner link cases. |
| REQ-009 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | While the answer loads the page shows skeletons. A profile with no part shows name, picture and one line saying so. Favourites are a grid of 3 columns on a phone and 6 on a wide screen. More than 12 scores are cut to 12 with `Show all ({n})`. | `other.spec.ts` passes the four cases. |
| REQ-007 | The page works in light, dark, phone, desktop and right to left, with a screen owner and a design system page. | `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The preview shows what a second account sees.
- **SC-002**: A person on a shared list reaches the owner's profile in one press.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Feature 4 list page and routes | No list rows or owner link | Build after `009/lists-and-list-page` and `009/sharing-order-covers`. |
| Risk | The not-found state leaks which case it is | Privacy | One state and one text for all. |
| Risk | `ListHero.svelte` changes in feature 4 | Conflict | One small link edit. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Whom does the banner name? Decision: the other adults who can sign in, from the people route of feature 4.
- Does a failed read show the not-found state? Decision: only a 404. A retry state leaks nothing and does not tell an offline person that a profile is gone.
- Favourite shelves or grid? Decision: a grid, as the picture of this page shows.
<!-- /ANCHOR:questions -->

---

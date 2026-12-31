---
title: "Feature Specification: Phase 12: my-tv-shows-page"
description: "A page that shows all shows of the person with filters, order, progress, the next episode and Download."
trigger_phrases:
  - "my tv shows page"
  - "phase 12 my tv shows page"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 12: my-tv-shows-page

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
| **Phase** | 12 of 13 |
| **Predecessor** | 011-manage-into-profile |
| **Successor** | None |
| **Handoff Criteria** | `/profile/shows` draws the three main groups and Dropped with counts, filters, sort, progress, next episode, air words and Download, and `/profile` links to it. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 12** of the Personal profile specification.

**Scope Boundary**: One page, the `View all` link to it and its words, tests and pictures. It reads the route of phase 006. No new route and no table.

**Dependencies**:
- `../006-my-tv-shows/` for `GET /api/v1/my/shows`, `profile-shows.ts` and `ProfileShowCard.svelte`.
- `../005-open-favourites-screen/` for `ProfileDownload.svelte`.
- Shared decisions 41, 44, 46, 56, 58, 63, 103 and 106.
- `specs/008-f03-up-next/011-dropped-and-rewatched-shows/` for dropping a show.

**Deliverables**:
- `/profile/shows`, `ProfileShowsPage.svelte` and `profile-shows-view.ts`.
- The `View all ({n})` link on `/profile`.
- Screen owner, phone audit entry, design system page and additions to the general code skill recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The profile draws only a few shows. A person cannot see all of them, filter the ones that wait for new episodes, sort them or see when the next one airs.

### Purpose
Give `My TV shows` its own page as the concept page draws it.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/profile 2>&1
rg -n "'/profile/shows'|ProfileShowsPage" app/frontend/src app/backend/internal || echo 'no /profile/shows page'
ls: app/frontend/src/routes/profile: No such file or directory
no /profile/shows page
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- `/profile/shows` with the back path `Profile > My TV shows`, the title `My TV shows` and `{n} titles`.
- A sort choice: `Last watched` (default), `Name` and `Episodes left`.
- Filter chips `All {n}`, `In progress {n}`, `Waiting {n}`, `Finished {n}` and `Dropped {n}`. The chosen filter and sort stay in the address (`?group=` and `?sort=`).
- `In progress {n}`: cards with poster, progress bar, name, `S2 E4 +26 left` (`E3 +2 left` for a show with one season), `9/36`, and `On server` or a `Download` button.
- `Waiting for new episodes {n}`: cards with `S3 E1 Airs today`, `S4 E1 Airs tomorrow`, `S5 E1 Airs 25 Dec` or `No date yet`. Today and tomorrow follow the viewer's clock.
- `Finished {n}`: cards with a green check on the poster and `86 of 86 watched`. Under `All` it draws the first 6 and a `View all` link that chooses `Finished`.
- `Dropped {n}`: the last section, cards with poster, name, the progress bar in a neutral tone and `{watched}/{total}`, no next episode and no `Download`. Under `All` it draws the first 6 with `View all`. The card opens the title page, where the action of `008/dropped-and-rewatched-shows` stands. The chip and the section are left out when no show is dropped.
- A card opens the title: `/library/{id}` for a Library title, else `/title/show/{tmdb_id}` (shared decision 58). A show without either has no link.
- `Download` on a show in the Library whose next episode is missing opens its title page, where the Download button of feature 2 stands. On a show outside the Library it opens the add sheet, or the ask sheet for a person who may only ask (`ProfileDownload.svelte`).
- `View all ({n})` on the My TV shows section of `/profile`.
- Loading, failed, empty and empty-group states, and the words and layout rules in `plan.md`.
- A screen owner row and a phone audit entry (shared decision 63).

### Out of Scope
- Marking or hiding shows on this page. The concept picture has no control for it, and feature 1 and feature 2 own marking and hiding.
- A menu entry. The concept page reaches the page from Profile (shared decision 27 names four menu entries).

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/profile/shows/+page.svelte` | Create | Thin page |
| `app/frontend/src/lib/profile/ProfileShowsPage.svelte` | Create | Chips, sort and the three sections |
| `app/frontend/src/lib/profile/profile-shows-view.ts` | Create | Filter, sort, counts and air words |
| `app/frontend/src/lib/profile/profile-shows-view.test.ts` | Create | Unit tests |
| `app/frontend/src/lib/profile/ProfileShowCard.svelte` | Modify | Add the `tile` layout with the waiting and finished forms |
| `app/frontend/src/lib/profile/ProfileShows.svelte` | Modify | `View all ({n})` link |
| `app/frontend/src/lib/profile/index.ts` | Modify | Export the page part |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add `profile.myShows.*` |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/profile/shows": Core` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile/shows` |
| `app/tests/profile/shows.spec.ts` | Create | Browser cases |
| `design-system/pages/profile/shows/README.md` | Create | Page doc |
| `design-system/pages/profile/shows/screenshots/` | Create | Four PNG pictures |
| `design-system/pages/profile/screenshots/` | Modify | Recapture with `View all` |
| `design-system/pages/pages.json` | Modify | Add the page |
| `design-system/pictures.json` | Modify | Add entries |
| `sk-code--holyarrs/references/recipes/frontend/add-a-page.md` | Modify | Add what the My TV shows page teaches |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The page shows the title, the total, the chips with counts and the sections in order. The total and `All` count every show on the page, dropped ones included, and equal the sum of the In progress, Waiting, Finished and Dropped counts. An empty section is left out. | `(npm --prefix app/frontend run e2e -- --project=profile)` passes `shows.spec.ts` with 6, 4 and 28 stubbed shows. |
| REQ-002 | A chip shows only its group. The sort orders each section by last watched, name or episodes left. Both stay in the address after a reload. | `(npm --prefix app/frontend run test)` passes `profile-shows-view.test.ts` and the e2e passes the reload case. |
| REQ-003 | An in progress card shows bar, next episode, `+{left-1} left` (none when one is left), `watched/total`, and `On server` or `Download`. | The e2e passes the card cases, with one season and with more, with 27 left and with 1 left. |
| REQ-004 | A waiting card shows the air words for today, tomorrow and a later date, and `No date yet` without a date. | `profile-shows-view.test.ts` passes the four cases with a fixed clock near midnight. |
| REQ-005 | A finished card shows the check and `{n} of {n} watched`. Under `All` at most 6 are drawn, or the columns left beside 1 to 4 waiting shows on a wide screen, with `View all` when there are more. | The e2e passes with 4 and with 5 waiting shows. |
| REQ-006 | `Download` opens the title page for a Library show and the add or ask sheet otherwise. | The e2e passes both as owner and the ask case as member. |
| REQ-007 | `/profile` links to the page with `View all ({n})`. | The e2e follows the link. |
| REQ-012 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | A dropped show stands only under `Dropped`, in the chip and in the last section, and the main groups do not count it. Without a dropped show neither is drawn. | The e2e passes with 2 and with 0 dropped shows. |
| REQ-010 | While the read runs the page shows skeletons. A wrong `?group=` or `?sort=` falls back to `All` and `Last watched`. A chip with no show says so. | The e2e passes the three cases. |
| REQ-008 | A read failure shows a retry state, and no show shows an empty state with a link to the Library. | The e2e passes both. |
| REQ-009 | Light, dark, desktop, phone (two columns, no sideways scroll) and right to left work. The page has a screen owner and design system pictures. | `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A person finds every show they watched and sees which one waits and until when.
- **SC-002**: `npm --prefix app/frontend run build` prints `word check: clean`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../006-my-tv-shows/` | No data | Build after it. Do not add a second read. |
| Risk | Hundreds of shows draw at once | Slow on a phone | Posters load lazily. Finished is cut to 6 under `All`. |
| Risk | A date turns over at midnight | Wrong word | Work out today from the browser clock at render and test near midnight. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which sort choices besides `Last watched`? The picture shows only that one. Decision: `Name` and `Episodes left` too.
- Do waiting and finished cards say `On server`? Decision: no. The picture draws them without it, and shared decision 38 is about the profile page.
- Should `Download` on a Library show start a download at once? Decision: it opens the title page, one press more, because the choice of episodes lives there.
<!-- /ANCHOR:questions -->

---

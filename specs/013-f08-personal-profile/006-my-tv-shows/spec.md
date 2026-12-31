---
title: "Feature Specification: My TV shows on the profile"
description: "Phase 6 adds one read of the signed-in person's shows with group, progress and next episode, and draws My TV shows on /profile as the concept page shows it."
trigger_phrases:
  - "my tv shows"
  - "profile shows grouping"
  - "watched shows in progress waiting finished"
  - "phase 6 my tv shows"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: my-tv-shows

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
| **Phase** | 6 of 13 |
| **Predecessor** | 005-open-favourites-screen |
| **Successor** | 007-profile-edit-view-api |
| **Handoff Criteria** | `GET /api/v1/my/shows` answers every show the person watched with its group, progress and next episode, also with watch history off. `/profile` draws My TV shows rows on desktop and cards on a phone. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Personal profile specification.

**Scope Boundary**: The read of the person's shows and the My TV shows section on `/profile`. The page with filters and sorting is phase `../012-my-tv-shows-page/`. No table and no migration.

**Dependencies**:
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays`, the reader of everything a person watched (shared decision 45). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the zone of the query field `tz` as `loc`, and `title` as nil.
- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for `/profile`, the profile module, `ProfileTitle` and the Kid functions in `mediaservers`.
- `specs/013-f08-personal-profile/005-open-favourites-screen/` for `ProfileDownload.svelte`.
- `specs/008-f03-up-next/003-watch-page-list-view/` for `nextKind` and `stateKey`.
- `specs/008-f03-up-next/011-dropped-and-rewatched-shows/` for the table `dropped_titles` (`user_id`, `kind`, `tmdb_id`, `ref`, `dropped_at`, `import_run_id`) and its exported reader (shared decision 106).
- `specs/007-f02-title-page-buttons/010-aired-count-everywhere/` for the aired count on Library cards (shared decision 103).
- `specs/context/decisions/shared-decisions.md` items 34, 38, 41, 44, 45, 46 and 56.

**Deliverables**:
- `GET /api/v1/my/shows` in `mediaservers` with a slot read in `library`.
- `lib/profile/profile-shows.ts`, `ProfileShows.svelte` and `ProfileShowCard.svelte`.
- Message keys, tests, design system page doc and additions to the general code skill recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The profile does not say which shows the person is watching, how far they are or what comes next. The watched answer of HolyArrs cannot carry it. It holds counts per season only, and the frontend index is empty when watch history is off or no account is linked (`app/frontend/src/lib/mediafiles/watched.ts:21`), so own marks and imported plays would vanish.

### Purpose
Give one server answer for the person's shows and draw My TV shows on `/profile`: poster, name, progress such as `9/36`, the next episode with how many are left, and whether it is on the server.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n '!w\?\.enabled' app/frontend/src/lib/mediafiles/watched.ts
ls app/frontend/src/lib/profile 2>&1
rg -n 'GET /api/v1/my/shows' app/backend/internal || echo 'no my shows route'
21:	if (!w?.enabled || !w.linked) return none;
ls: app/frontend/src/lib/profile: No such file or directory
no my shows route
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/shows?tz=` with the rules in `plan.md`: one entry per watched show, in and out of the Library, with group (`in_progress`, `waiting`, `finished` or `dropped`), watched and total aired episodes, episodes left, the next episode, the next air day when waiting, and whether it is on the server.
- A show the person dropped stands in the group `dropped`, whatever its progress (shared decision 106). It leaves the section on `/profile` and its number there.
- Count aired episodes outside the specials. An episode is aired when its air day is known and not after today in the viewer's time zone (shared decisions 44, 46 and 103). Library cards count the same way since `007/aired-count-everywhere`, so no count carries the word `aired`.
- Show the next episode in the alternate numbering when the Library title uses one.
- Draw `My TV shows` with the number of shows on `/profile`: on desktop a list of rows with poster, name, `9/36`, a progress bar, `Next S2 E4 +26` and `On server` or `Next episode not on server`; on a phone a row of cards with the same facts and `On server` or `Download`. A show with one season reads `E3 +2`. The number after `+` is the episodes left after the next one, so `left - 1`: 27 left reads `+26` and one left reads no `+`. The exact words for every case are in `plan.md`.
- Order by last watched, shows in progress first, and draw at most 6.
- Keep titles that left the Library and mark them not on the server (shared decision 56). Filter for a Kid on the server.

### Out of Scope
- The `View all` link, the filters, the sort choice and the groups as sections - phase `../012-my-tv-shows-page/`.
- The month grid under My TV shows on the phone picture. That is Viewing activity, which phase `014/003-your-month-screen` builds on `/profile` (shared decisions 27 and 32).
- Marking episodes. Feature 1 owns the tick.
- Other people's shows.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/routes_my_shows.go` | Create | Handler and grouping rules |
| `app/backend/internal/mediaservers/routes_my_shows_test.go` | Create | Group, aired, alternate order, history off, removed and Kid tests |
| `app/backend/internal/mediaservers/routes.go` | Modify | Register the route beside the totals route |
| `app/backend/internal/library/myshows.go` | Create | Which episodes of given titles have a file in the main Version |
| `app/backend/internal/library/myshows_test.go` | Create | Slot state tests |
| `app/backend/internal/accounts/scopes_my_shows.go` | Create | Permission and read scope |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the route to the closed list |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Describe the route |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated |
| `docs/dev/api-routes.md` | Modify | Regenerated |
| `app/frontend/src/lib/profile/profile-shows.ts` | Create | Types, read and the next episode words |
| `app/frontend/src/lib/profile/profile-shows.test.ts` | Create | Unit tests for words and order |
| `app/frontend/src/lib/profile/ProfileShows.svelte` | Create | The section on `/profile` |
| `app/frontend/src/lib/profile/ProfileShowCard.svelte` | Create | One row or card, used again by phase 012 |
| `app/frontend/src/lib/profile/index.ts` | Modify | Export the parts |
| `app/frontend/src/routes/profile/+page.svelte` | Modify | Render `ProfileShows` |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add `profile.shows.*` |
| `app/tests/profile/profile.spec.ts` | Modify | Section browser cases |
| `design-system/pages/profile/README.md` | Modify | Document the section |
| `design-system/pages/profile/screenshots/` | Modify | Recapture the four pictures |
| `design-system/pictures.json` | Modify | Update the entries |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Modify | Add what the my shows route teaches |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/my/shows` lists every show with a watched episode from `ProfilePlays` without hidden rows, with watch history off and on, in and out of the Library. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsSources)` passes. |
| REQ-002 | `total` and `watched` count aired episodes outside season 0. A future or undated episode is not aired. The day is taken in `tz`. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsAired)` passes. |
| REQ-003 | A show with aired episodes left is `in_progress`. With none left it is `finished` when its status is `ended` and no episode is still to come, else `waiting`. A waiting show without a known next air day has an empty `air_day`. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsGroups)` passes, with a running show without any future date in `waiting`. |
| REQ-004 | The next episode is the first aired unwatched one above the highest watched one, else the first aired unwatched one. It carries display numbers from the alternate order when the title has one, and `on_server` and `state` from the main Version. The screen reads `state` with `nextKind` of `008/watch-page-list-view` and keeps no second list of states. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsNext)` passes. |
| REQ-005 | A Kid gets no show above the limit and no show outside the Library without a known rating. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsKid)` passes. |
| REQ-006 | The route needs a signed-in person, has read scope, part owner `Media`, is closed to plugins and takes no user id. A bad `tz` answers 400. | `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run TestEveryRouteHasAPart)` passes. |
| REQ-007 | `/profile` draws `My TV shows` with the number of shows, at most 6 rows on desktop and cards on a phone, with progress, the next words with `+{left-1}` and the server line of `plan.md`. No watched show hides the section. | `(npm --prefix app/frontend run e2e -- --project=profile)` passes the section cases at both widths, with 27 left reading `+26` and one left reading no `+`. |
| REQ-012 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | A dropped show has `group` `dropped`, sorts after every other show, and is not drawn or counted in the section of `/profile`. A dropped show marked again by hand is back in its group. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsDropped)` passes and the profile e2e shows no dropped card. |
| REQ-009 | While the answer loads the section shows skeletons under its heading. A failed first load shows `LoadError` with retry inside the section, a failed later load keeps the rows, and the rest of `/profile` stays. On a phone `Download` shows only to a person who may add or ask: on a show outside the Library it opens the sheet, on a Library show it opens the title page. | The profile e2e holds the answer, answers 500 and sees the retry, and follows `Download` on a Library show to its title page with no add sheet. |
| REQ-008 | Words live under `profile.shows.`, screens work in light, dark, phone, desktop and right to left, and the design system and the general code skill recipe record the section. | `(npm --prefix app/frontend run build && node design-system/scripts/check.mjs)` exits 0 and the phone audit passes. |
| REQ-011 | A play without a date counts as watched (shared decision 123). It is never `last_watched_at`: a show whose plays all have no date shows no last watched day and sorts after the dated ones in its group. | `(go test ./app/backend/internal/mediaservers -run TestMyShowsUndated)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A person with watch history off and imported plays sees their shows with the right next episode.
- **SC-002**: A running show that is caught up reads as waiting, not finished.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `006/synced-join-and-dedupe` for `ProfilePlays` | Without synced and Kodi rows the list is incomplete | Shared decision 45 gives the reader to that phase. This route merges nothing. |
| Risk | Many shows outside the Library mean many metadata lookups | Slow first load | The lookup is cached. Run at most 4 at a time with a time limit. A failed lookup keeps the show without counts. |
| Risk | A Kid sees a hidden show | High | Filter before the answer is built and test it. |
| Dependency | `008/dropped-and-rewatched-shows` | No dropped group | Build after it. This phase writes no SQL on `dropped_titles`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How many shows does the profile draw? Decision: 6, in progress first, newest watched first. The rest is on the page of phase 012.
- What does `+26` count? Decision: the episodes after the next one, as the picture shows (`9/36` with `+26`).
- What does `Download` do on a Library show whose next episode is missing? Decision: it opens the title page, the same as on the My TV shows page. The add sheet would only say the show is already in the Library.
- What does a show look like whose lookup failed? Decision: it stays listed under in progress with `total` 0, no bar and no next episode.
<!-- /ANCHOR:questions -->

---

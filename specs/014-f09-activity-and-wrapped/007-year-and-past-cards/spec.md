---
title: "Feature Specification: Phase 7: year-and-past-cards"
description: "Viewing activity shows the Wrapped cards of past months, a card for the year that opens on 1 January, the earlier month and year totals, and the six tiles under them."
trigger_phrases:
  - "year and past cards"
  - "phase 7 year and past cards"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: year-and-past-cards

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
| **Phase** | 7 of 7 |
| **Predecessor** | 006-stored-month-summaries |
| **Successor** | None |
| **Handoff Criteria** | Viewing activity shows everything the pictures `activity-d.jpg` and `activity-p1.jpg` show below and beside the grid. Every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Viewing activity and Wrapped specification.

**Scope Boundary**: Two read routes, the earlier month and year lines of the panel, the row "Wrapped", the year card and its view, the six tiles. One tile opens the Rating history sheet of `012/still-to-rate`. No new page and no table.

**Dependencies**:
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.
- `014/004-wrapped-card` for `WrappedCard.svelte`, `014/005-save-and-share-image` for `WrappedActions`, `014/006-stored-month-summaries` for `StoredMonths`.
- `006/009-watched-history-page` for `/settings/watched-history`.
- `009-f04-watchlist-and-lists/003-list-crud-api` and `006-lists-and-list-page` for `GET /api/v1/my/lists` and `/lists`.
- `012-f07-personal-ratings/003-ratings-api` and `005-still-to-rate` for `GET /api/v1/my/ratings`, `GET /api/v1/my/ratings/still`, `/profile/ratings` and the sheet `RatingHistory.svelte` in `lib/requests`.

**Deliverables**:
- `routes_wrapped.go`, `store_wrapped.go` and tests, with their registrations.
- `WrappedRow.svelte`, `EarlierMonths.svelte`, `ProfileTiles.svelte`, `wrapped.svelte.ts`, and the Rating history sheet of `012/005` mounted beside the tiles.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 006 a person can open one month at a time. The concept picture also shows past months as cards, a card for the year, the totals of earlier months and six ways onward. None of this has a route or a part.

### Purpose
Complete the page Viewing activity as the concept pictures show it.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/mediaservers/routes_wrapped.go app/frontend/src/lib/mediaservers/WrappedRow.svelte app/frontend/src/routes/profile
ls: app/backend/internal/mediaservers/routes_wrapped.go: No such file or directory
ls: app/frontend/src/lib/mediaservers/WrappedRow.svelte: No such file or directory
ls: app/frontend/src/routes/profile: No such file or directory
$ rg -n 'my/wrapped' app/backend app/frontend/src | wc -l | tr -d ' '
0
$ rg -n 'Saved filters, per member and library|let sortOpen' app/frontend/src/routes/library/+page.svelte
260:	let sortOpen = $state(false);
281:	// Saved filters, per member and library.
$ rg -n "p.get\('sort'\)" app/frontend/src/lib/mediafiles/library-url.ts
40:	const mine = p.get('sort') ? null : loadSort(me, k);
41:	const key = (p.get('sort') ?? mine?.key) as SortKey;
44:	const dir = p.get('sort') ? p.get('dir') : mine?.dir;
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Under the panel of the month: "November" and "October" with "{n} episodes, {m} movies", and the year so far ("2026").
- The row "Wrapped": a card per finished month with plays, with its artwork, "Monthly", "November 2026", "21 episodes, 3 movies", and "New" on last month. Then the year card "Yearly", "Your 2026", "Ready on 1 January" with a lock. On desktop two months and the year card are in view. The row scrolls, on the phone too.
- During January the card of the year just ended stands third, open and marked "New", where the locked card of the running year stands the rest of the year.
- With no finished month and no year, the row says when the first Wrapped is ready. The line under the Open button of phase 004 goes with the button.
- A month card opens the Wrapped view of that month. A year card of a finished year opens the same view with "{name}'s year", with Share image and Save image.
- Six tiles under the row, six across on desktop and three on the phone: "Watched history", "Personal lists (n)", "Still to rate (n)", "Rating history (n)", "Saved filters", "Top rated".
- The tile "Rating history (n)" opens the sheet `RatingHistory` of `012/still-to-rate`, which lists the person's scores newest first and opens each one to change or delete it. The count is `total` of that route, not the number of rows of one answer.
- The same block on the phone profile page, through `ViewingActivity`.

### Out of Scope
- A new table. The year adds up months.
- A second Rating history list or page: `012/005` owns the sheet, its rows and its editing.
- A telling of the year before it ends: the picture locks it until 1 January.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/routes_wrapped.go` | Create | The two routes |
| `app/backend/internal/mediaservers/store_wrapped.go` | Create | Months and years of one person |
| `app/backend/internal/mediaservers/routes_wrapped_test.go` | Create | Tests |
| `app/backend/internal/mediaservers/routes.go` | Modify | Register before the vault guard |
| `app/backend/internal/accounts/scopes_wrapped.go` | Create | Permission and read scope |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Both routes in `closed` |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate and describe |
| `docs/dev/api-routes.md` | Modify | Regenerate |
| `app/frontend/src/lib/mediaservers/wrapped.svelte.ts` | Create | Types, state, loaders |
| `app/frontend/src/lib/mediaservers/wrapped.test.ts` | Create | Tests of order and labels |
| `app/frontend/src/lib/mediaservers/WrappedRow.svelte` | Create | The row of cards |
| `app/frontend/src/lib/mediaservers/EarlierMonths.svelte` | Create | The lines under the panel |
| `app/frontend/src/lib/mediaservers/ProfileTiles.svelte` | Create | The six tiles |
| `app/frontend/src/lib/mediaservers/ViewingActivity.svelte` | Modify | Place the three parts, drop the Open button and its running-month line |
| `app/frontend/src/lib/mediaservers/index.ts` | Modify | Exports |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Modify | Mount the Rating history sheet for the phone block |
| `app/frontend/src/routes/profile/viewing/+page.svelte` | Modify | Mount the Rating history sheet |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export `RatingHistory` if `012/005` has not |
| `app/frontend/src/routes/library/+page.svelte` | Modify | `?panel=filters` opens Sort and filter |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Modify | Row, lines and tile keys |
| `app/tests/mediaservers/month.spec.ts` | Modify | Browser cases |
| `design-system/pages/viewing-activity/README.md` | Modify | Row and tiles |
| `design-system/pages/viewing-activity/screenshots/` | Modify | Recapture |
| `design-system/pictures.json` | Modify | Hashes |
| `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` | Modify | What the two routes teach |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/holyarrs-cli/wrapped_test.go` | Create | Both routes through `api` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/my/wrapped?tz=` answers the finished months with plays, newest first, and the years, for the session person only, with the Kid filter. | `(go test ./app/backend/internal/mediaservers -run TestWrappedList)` passes, with stored months whose sources are gone, a Kid and a second person. |
| REQ-002 | `GET /api/v1/my/wrapped/{year}?tz=` answers the summary of a finished year, and 404 for a running or future year and for a year without plays. Its most watched show and top genre come from all plays of the year, not from the winners of each month. | `-run TestWrappedYear` passes, with a show that is second in every month and first in the year. |
| REQ-003 | The panel lines and the row show the texts, pictures, "New" mark and lock of the pictures, in that order. | Vitest `wrapped.test.ts` and `month` browser cases pass, on 22 December and on 2 January. |
| REQ-004 | A card opens its month or year. The year view has Share image and Save image, and saves `wrapped-YYYY.png`. | A browser case opens both and saves the year. |
| REQ-005 | Six tiles lead to Watched history, Lists, Still to rate, Rating history, the Library's saved filters and the Library's movies by score. The three counts are live, and a failed read leaves the tile without a number. | A browser case checks each address, each count and a failed read. |
| REQ-006 | The Rating history tile opens the sheet of `012/005` on desktop and phone, and its count is right with more than 100 scores. | A browser case stubs `total: 142` with one row, reads "(142)" and opens the sheet at both widths. |
| REQ-007 | Both routes have permission, read scope, part and closed plugin entry, and no capped file grows. | Accounts, `TestEveryRouteMappedOrClosedForPlugins`, OpenAPI, structure and `go test ./app/backend/internal/core/parts` pass. |
| REQ-011 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Desktop and phone, light, dark, right to left, no sideways scroll of the page, no axe violation. | Browser cases and the phone audit pass. |
| REQ-009 | Design system page and route recipe describe the parts. | `node design-system/scripts/check.mjs` and `check-citations.cjs` exit 0. |
| REQ-010 | Both routes have a place in `fork/holyarrs-cli/route-places.txt`, with the reference and a test and no new short command (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -l 'my/wrapped' fork/sk-cli--holyarrs` prints at least one file, and the route place check of topic 005 passes. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(make test)` exits 0.
- **SC-002**: `run test`, `check`, `lint`, `build` and the `month` project of the frontend exit 0.
- **SC-003**: The design system and citation checks exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Pages and routes of topics 006, 009 and 012 | A tile leads nowhere | Build after those phases |
| Risk | Working out every month on each visit is slow for a long history | Medium | Read the person's plays once and group them. One lookup per title, cached. |
| Risk | A library change upstream moves `sortOpen` | Low | One line, proven by the browser case |
| Risk | A limited view sees a stored month with a hidden title | High | A limited view reads no stored row |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What does "New" mean? Decision: the card of the calendar month before the current one, and in January also the card of the year just ended.
- Does the running year count the running month? Decision: yes. The panel line "2026" and the locked card need it.
- What can a stored month with erased sources add to a year? Decision: its totals, busiest day, its top show with that show's plays, and its top genre with the month's plays. The year is then close, not exact.
- Which earlier lines does the panel show? Decision: the two finished months before the shown month, and that month's year so far.
- Where do "Saved filters" and "Top rated" lead? Decision: HolyArrs keeps saved filters in the Sort and filter panel of the Library, and sorts by score there. The tiles open those.
- Where is Rating history? Decision: `012/005` builds it as a sheet, and this phase only opens it (shared decision 6.1). `lib/mediaservers` is layer 6 and `lib/requests` is layer 8 (`app/frontend/src/structure-graph.ts:12-35`), so the tile calls `onratinghistory`, and the page and `ProfileView` mount the sheet.
- Can the owner of feature 8 place the tiles elsewhere? Open. This phase places them where the pictures of feature 9 show them.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Phase 14: follow-details"
description: "The Following page and the title page built by earlier phases show only who watched what. This phase adds state, scores, season position, list events, filters, public lists and the Popular tab as the pictures show them."
trigger_phrases:
  - "follow details"
  - "phase 14 follow details"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 14: follow-details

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
| **Phase** | 14 of 15 |
| **Predecessor** | 013-public-profile-and-find |
| **Successor** | 015-profile-messages |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, and the pictures `s-feed`, `s-title` and `s-lists` are matched text for text except what Out of Scope names. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 14** of the Public profiles and following specification.

**Scope Boundary**: Complete the Following page, the people block on the title page and the Lists tabs so that they match the pictures. Add two read routes. Add no table, no migration, no outbound call and no menu entry. Nothing here needs an online service.

**Dependencies**:
- `specs/015-f10-public-profiles/008-following-feed/` for the feed, title people, followed lists, `FollowingFeed.svelte`, `PeopleOnTitle.svelte`, `ListsTabs.svelte` and the episode reach helper.
- `specs/015-f10-public-profiles/009-recommend-title/` for `Recommended.svelte` on the Following page.
- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox/` for the local list read `GET /api/v1/profiles/{handle}/lists/{list_id}` only, which needs no service.
- `specs/015-f10-public-profiles/011-public-lists-screen/` for the list page and `requests.ListSaveCounts`.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for `requests.ListsOfPerson` with `Kind`, `CreatedAt` and `Imported`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `mediaservers.ProfilePlays`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.
- `specs/012-f07-personal-ratings/002-ratings-table-store/` for `requests.RatingsForProfile`.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the `titleExtras` place.
- `specs/context/decisions/shared-decisions.md` sections 6 and 7.

**Deliverables**:
- `GET /api/v1/title-lists/{kind}/{tmdb_id}` and `GET /api/v1/popular-lists`, and more fields on the feed and title people answers.
- `FeedCard.svelte`, `FeedFilters.svelte`, `TitlePublicLists.svelte`, `PopularLists.svelte` and the page `/profiles/following/popular`.
- Tests, messages, design system pages and skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The earlier phases list what followed people watched, but the pictures promise more: whether a title is on your server, their score, where they are in a show, new lists and a filter. Without these a person cannot use the Following page or a title page to choose what to watch.

### Purpose
Make the Following page, the title page and the Lists tabs show what the pictures show, using only what each person opened.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "title-people|FollowingFeed|PeopleOnTitle|profiles/following" app/backend app/frontend/src || echo none
none
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Give each feed card the state "On your server" or a "Download" button, the score "n/10" when shared, "Finished season {n}", and a card "{name} is ahead of you in {show}" with "Hidden until you get there. You are at S{s} E{e}" that names no later episode.
- Add the feed cards "{name} made the list {list}" with four posters and "Open list", and "{name} watched {n} movies" with posters and "Show all".
- Add the filter chips "Everything", "Shows", "Movies" and "Lists", and the notes "Only you see what is on your server. Nobody you follow does." and "Imports and older viewings stay out of this page." The page covers the last 30 days.
- On the title page, show under "People you follow" the line "{x} average", each person's position ("Finished all {n} seasons", "Ahead of you, in season {s}", "Behind you, in season {s}", "Watching, in season {s}", "Watched", "On the watchlist") and score.
- On the title page, show "In public lists" with "View all ({n})" and rows of poster, list name and "{m} titles · by {name}".
- Add the tab "Popular" to the Lists pages: lists of people on this server the viewer may see, ordered by how many saved them.

### Out of Scope
- "you are at S2 E4" in the title page facts, the season list and "Download seasons 4 to 6", as `s-title` draws them - they belong to features 1, 2 and 3, not to following.
- "Open list" and Follow for people of another server - no phase reads their activity (shared decisions section 7.60).
- Comments, reactions and like counts - the concept forbids them.
- Notifications about new feed cards - no picture shows one.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/profiles/feed_events.go` | Create | Card kinds, season facts, position, average, public list and popular list reads |
| `app/backend/internal/profiles/feed_events_test.go` | Create | Tests of every rule in `plan.md` |
| `app/backend/internal/profiles/routes_follow.go` | Modify | Filter on the feed and two new routes |
| `app/backend/internal/profiles/types.go` | Modify | New answer fields |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Permission and read scope of the two routes |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Both routes on the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Both routes as `Core` |
| `app/backend/internal/core/parts/table_screens.go` | Modify | `/profiles/following/popular` as `Core` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Generated |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Generated |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Generated |
| `docs/dev/api-routes.md` | Modify | Generated |
| `app/frontend/src/lib/profiles/FollowingFeed.svelte` | Modify | Cards, notes and filters |
| `app/frontend/src/lib/profiles/FeedCard.svelte` | Create | One card of each kind |
| `app/frontend/src/lib/profiles/FeedFilters.svelte` | Create | The four chips |
| `app/frontend/src/lib/profiles/PeopleOnTitle.svelte` | Modify | Average, position and score |
| `app/frontend/src/lib/profiles/TitlePublicLists.svelte` | Create | "In public lists" |
| `app/frontend/src/lib/profiles/PopularLists.svelte` | Create | Popular list cards |
| `app/frontend/src/lib/profiles/ListsTabs.svelte` | Modify | Third tab "Popular" |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Filter and two reads |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Card, position and list types |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Exports |
| `app/frontend/src/routes/profiles/following/popular/+page.svelte` | Create | Popular page |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass `TitlePublicLists` into `titleExtras` |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Modify | The same snippet |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | English words |
| `app/tests/profiles/follow-details.spec.ts` | Create | Browser cases for the pictures |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add the popular page |
| `design-system/pages/profiles/following/README.md` | Modify | Card kinds, filters and Popular |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Positions and public lists |
| `design-system/pages/pages.json` | Modify | Popular page entry |
| `design-system/pictures.json` | Modify | Refreshed pictures |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | The new browser spec |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:watch-set -->
### Watch Set
```text
app/backend/internal/profiles/feed_events.go
app/frontend/src/lib/profiles/FeedCard.svelte
app/tests/profiles/follow-details.spec.ts
```
<!-- /ANCHOR:watch-set -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | No card or row shows anything a person did not open. Scores need the `ratings` part, lists need the `lists` part and the list audience, positions need the `watched` part. Blocks, hidden titles, Kids and removed people are left out. | `(go test ./app/backend/internal/profiles -run TestFollowDetailsShowOnlyOpenedParts)` prints `ok`. |
| REQ-002 | An "ahead" card carries no episode number past the viewer's reach. An "Ahead of you" row carries only the season. | `(go test ./app/backend/internal/profiles -run TestAheadCardNamesNoLaterEpisode)` prints `ok`. |
| REQ-003 | Imported plays and imported lists make no card. Imported plays still count for a person's position and totals. | `(go test ./app/backend/internal/profiles -run TestImportsMakeNoCard)` prints `ok`. |
| REQ-004 | "Finished season {n}" and "Finished all {n} seasons" need a play for every aired episode. Aired means the air day is known and not after today. | `(go test ./app/backend/internal/profiles -run TestFinishedUsesAiredEpisodes)` prints `ok`. |
| REQ-005 | Both new routes need a signed-in non-Kid person, have read scope, part owner `Core` and a closed plugin entry, and answer 404 `feature_off` when the owner switch is off. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope\|TestEveryRouteMappedOrClosedForPlugins')` and `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart\|TestOpenAPIGenerated')` print `ok`. |
| REQ-013 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | The Following page shows every card kind, state, chip and note of `s-feed` on desktop and phone. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes `following page matches the picture`. |
| REQ-007 | The title page shows the average, positions, scores and "In public lists" of `s-title` at both `/title/{kind}/{tmdb}` and `/library/{id}`. | The same run passes `title page matches the picture at both addresses`. |
| REQ-008 | The Lists pages show "Mine", "People you follow" and "Popular", and each popular card shows four posters, name, person and "{n} of {m} on your server". | The same run passes `lists tabs match the picture`. |
| REQ-009 | The page `/profiles/following/popular` has a screen owner row. With "Show other people in HolyArrs" off, none of this phase's parts show. | `(go test ./app/backend/internal/core/parts)` prints `ok` and the browser run passes `people switched off`. |
| REQ-010 | Cards, positions, scores, the average and the two list reads show nothing younger than 24 hours. Every list row carries `kind`, and a Watchlist shows the message key. | `(go test ./app/backend/internal/profiles -run TestFollowDetailsDelayedADay)` prints `ok`. |
| REQ-011 | Chips, "Show all" and the button for a missing title behave as What Each Press Does in `plan.md` says. | The browser cases `filter stays after back` and `member without download rights` pass. |
| REQ-012 | `ProfilePlays` gives a play without a date with a zero `WatchedAt` (shared decision 123). It is not treated as a day old news: It counts for a position and makes no card. | `(go test ./app/backend/internal/profiles -run TestCardsUndated)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/profiles)` prints `ok`.
- **SC-002**: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 with `follow-details.spec.ts`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | The reader of a show's episodes with air days that phase 008 uses for reach. Its name is UNKNOWN until that phase is built | No "Finished" or position text | Reuse the same reader. Without air days show no "Finished" text. |
| Risk | A list name or card leaks a private list | High | One audience check for feed, title lists and popular lists, tested per audience. |
| Risk | The feed reads many people, lists and ratings on each page | Med | Read the last 30 days only, page by 30 cards, read each person's lists and ratings once per request. |
| Risk | Edits to the two title route pages conflict on a newer release | Low | One snippet use in each file, applied again by hand after `fork/repin.sh`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- May this phase start before the online service is chosen? Decision: no. It depends on `015/hosted-copy-and-outbox` and `015/public-lists-screen`, which are blocked (shared decision 105), so it waits and `loop.md` leaves it out.
- What are "older viewings" that stay out? Decision: the page covers plays and lists of the last 30 days by the viewer's day. A play marked today with an older date outside that window never shows.
- What does "Popular" rank? Decision: lists the viewer may see on this server, by the number of people who saved them, then by name. A list nobody saved is left out.
- What does the average count? Decision: the shared scores of the followed people in the rows, one decimal. No scores means no average line.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Phase 8: Following feed, title people and followed lists"
description: "Show an approved follower's plays on the same server, hiding unreached episodes, show shared title people and shared lists, and keep every field inside the opened audiences."
trigger_phrases:
  - "following feed"
  - "title people row"
  - "followed lists"
  - "phase 8 following feed"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: Following feed, title people and followed lists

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
| **Phase** | 8 of 15 |
| **Predecessor** | 007-follow-requests-and-privacy |
| **Successor** | 009-recommend-title |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the privacy tests pass, and the feed, title people row and followed lists show only shared fields. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the Public profiles and following specification.

**Scope Boundary**: Add the three read routes for the following feed, title people and followed lists, their privacy checks, and the three screens or rows that show them. Add the profile and Lists tabs and the title page row seam. Do not add tables, outbound calls, public profiles outside the server, recommendations or hosted copies.

**Dependencies**:
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for `public_profiles`, `public_profile_parts`, `public_profile_hidden_titles` and the audience helper.
- `specs/015-f10-public-profiles/004-same-server-profiles/` for the same-server profile read base and the `profiles` route helpers.
- `specs/015-f10-public-profiles/007-follow-requests-and-privacy/` for `profile_follows`, `profile_blocks`, approved follow state and block checks.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for the exported play read that returns hidden state and the imported flag and works with watch history off.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the exported `requests.ListsOfPerson` list reader added in that phase in the `requests` package that owns lists.
- `specs/012-f07-personal-ratings/002-ratings-table-store/` for `requests.RatingsForProfile`, which returns `imported` and never returns `note`.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the named `titleExtras` place on `TitlePage.svelte`.
- `specs/009-f04-watchlist-and-lists/011-lists-page-shelves/` for the rebuilt Lists page, which gets `ListsTabs` here and keeps its title, Rows and Covers control and "+ New list".
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for page docs and skill pointers.

**Deliverables**:
- `profiles` routes `GET /api/v1/profiles/following`, `GET /api/v1/profiles/following/lists` and `GET /api/v1/title-people/{kind}/{tmdb_id}` with `NeedSignedIn`, read scope, `Core` part owner and the Kid and feature-off rules.
- `FollowingFeed.svelte`, `PeopleOnTitle.svelte`, `/profiles/following` and `/profiles/following/lists`.
- The title route passes `PeopleOnTitle` into the named `titleExtras` place from feature 2 phase `002-download-labels-check-releases`.
- Design system page docs for `profiles/following`, `profiles/following/lists` and the title page row plus the code skill recipe and references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has follows for titles, TMDB shows and albums only (`app/backend/internal/core/database/migrations/main/0053_follows.sql`, `follows` table). No route shows what an approved follower played on this server. No title page row shows who finished or leads on a title, and no page lists lists shared by people a person follows.

### Purpose
Let a signed-in non-Kid person see what approved followed people played on the same server, with only shared fields and unreached episodes hidden, and browse their shared lists.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -n "api/v1/profiles|profiles/following|PeopleOnTitle|FollowingFeed" app/backend app/frontend/src || echo none
rg -n "follows" app/backend/internal/core/database/migrations/main/0053_follows.sql | head -3
rg -n "Following|following" "app/frontend/src/routes/(frame)/nav.ts" || echo none
none
4:CREATE TABLE follows (
10:CREATE INDEX follows_title ON follows(title_id);
none
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the three read routes in `profiles/routes_follow.go` for the feed, followed lists and title people, with keyset cursor paging and `limit` between 1 and 100.
- Read approved followed people only, skip blocks in both directions, skip removed or disabled people, skip hidden titles and skip imported plays.
- Group plays by day, person and title. Each line holds up to ten episodes of one show and carries `episode_count` for the rest. Hide every episode after the viewer's furthest reached episode in the viewer's chosen order, with specials on their own numbers and outside-order episodes hidden.
- Show only shared fields. Ratings come only when the person opened the `ratings` part and never include `note`. Display name and avatar come only when the person opened the `profile` part.
- Show title people in the named `titleExtras` place from `specs/007-f02-title-page-buttons/002-download-labels-check-releases` without editing `TitlePage.svelte`. Show the followed lists page with local on-server counts worked out on the viewer's server and never sent to the maker.
- Add the tabs "You", "Following" and "Find people" to the profile pages, as the pictures `s-feed` and `s-find` draw them, and the tabs "Mine" and "People you follow" to the Lists pages, as `s-lists` draws them. No menu entry is added (shared decisions section 6.27). The "Find people" tab appears when phase 013 adds its page, and "Popular" when phase 014 adds it.
- Add page docs and screenshots for the three changed screens or rows, plus the code skill recipe and references.

### Out of Scope
- Storing new tables - this phase reads the tables of features 1, 4, 7 and 10 and defines none.
- Public pages on a hosted service - phases `010-hosted-copy-and-outbox`, `011-public-lists-screen`, `012-profile-preview` and `013-public-profile-and-find` own them and are blocked until the owner decides who runs an online service.
- Opening one public list page at `/profiles/[handle]/lists/[list_id]` - owned by `011-public-lists-screen`, blocked on the online service.
- Sending recommendations - owned by `009-recommend-title`.
- Find people by overlap - owned by `013-public-profile-and-find`.
- The calendar privacy fix and the follow request screens - owned by `004-same-server-profiles` and `007-follow-requests-and-privacy`.
- Comments, reactions, likes and message text - none exist in feature 10.
- State on each feed card ("On your server", Download), scores, "Finished season N", "is ahead of you", list events, "watched N movies", the filter chips, "Recommended to you", the season position and average on the title page, "In public lists" and the "Popular" tab - added by `../014-follow-details/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/profiles/routes_follow.go` | Modify | Add the feed, followed lists and title people handlers |
| `app/backend/internal/profiles/store_follows.go` | Modify | Add the three read queries and audience, block and hidden filters |
| `app/backend/internal/profiles/routes_public.go` | Modify | Add shared visibility helpers used by the three reads |
| `app/backend/internal/profiles/service.go` | Modify | Add response types, cursor helpers and audience checks |
| `app/backend/internal/profiles/feed_test.go` | Create | Feed, cursor, unreached episode, imported play and title people tests |
| `app/backend/internal/profiles/public_test.go` | Modify | Add shared-field and Kid tests for the new reads |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add `NeedSignedIn` permissions and `ReadRoutes` entries for three GET routes |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the three GET routes to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Set three route owners to `Core` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate the API contract for the new routes |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerate the JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate route docs with `go run ./app/backend/tools/apidoc` |
| `app/frontend/src/lib/profiles/FollowingFeed.svelte` | Create | Day and person feed rows with show episode lines |
| `app/frontend/src/lib/profiles/PeopleOnTitle.svelte` | Create | People row for one title |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Add the three read calls and cursor query |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Add `FeedItem`, `FeedPage`, `TitlePerson`, `FollowedList` types |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export the two components and new types |
| `app/frontend/src/routes/profiles/following/+page.svelte` | Create | Following feed page |
| `app/frontend/src/routes/profiles/following/lists/+page.svelte` | Create | Lists from followed people page |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass `PeopleOnTitle` into the named `titleExtras` place |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Add feed, title people and list keys under `profiles.*` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | List `/profiles/following` and `/profiles/following/lists` |
| `app/tests/profiles/following.spec.ts` | Modify | Add browser tests for feed, lists and title people |
| `design-system/pages/profiles/following/README.md` | Create | Page doc for the following feed |
| `design-system/pages/profiles/following/screenshots/` | Create | Desktop and phone pictures for the following feed |
| `design-system/pages/profiles/following/lists/README.md` | Create | Page doc for followed lists |
| `design-system/pages/profiles/following/lists/screenshots/` | Create | Desktop and phone pictures for followed lists |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Add the people row section to the title page doc |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/` | Modify | Refresh the title page pictures with the people row |
| `design-system/pages/pages.json` | Modify | Add the two profile page entries and update the title page entry |
| `design-system/pictures.json` | Modify | Add pictures for the two pages and the title page row |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Document the feed, title people and followed list patterns |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Record the cursor store and day grouping pattern |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the privacy and Kid test commands |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row for `/profiles/following` and `/profiles/following/lists` as `Core` |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Modify | Pass the same title snippets as the title page route, because both routes draw the same page |
| `app/frontend/src/lib/profiles/ProfileTabs.svelte` | Create | Tabs "You", "Following" and "Find people" |
| `app/frontend/src/lib/profiles/ListsTabs.svelte` | Create | Tabs "Mine" and "People you follow" |
| `app/frontend/src/routes/profile/+page.svelte` | Modify | Show `ProfileTabs` on the own profile page of feature 8 |
| `app/frontend/src/routes/lists/+page.svelte` | Modify | Show `ListsTabs` on the Lists page of feature 4 |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### Privacy Rules To Keep

The research names these fixed rules word for word. Each has one test that this phase keeps.

| Rule | Words from the research | Test |
|------|-------------------------|------|
| PR-02 | "Others see the day, never the time, and only a day later." | `TestFollowingFeedDayOnlyAndDelayed` |
| PR-03 | "Imported history never appears as new activity." | `TestFollowingFeedExcludesImportedPlays` |
| PR-10 | "Never sent: your library, downloads, requests, server address, email and sign-in name." | `TestFollowingFeedUsesSharedFieldsOnly` |
| PR-12 | "An episode you haven’t reached stays hidden." | `TestFollowingFeedHidesUnreachedEpisodes` |
| PR-13 | "Until someone approves you, you see only what they opened to everyone." | `TestFollowingFeedOnlyUsesApprovedFollowers` |
| PR-14 | "You see only what this person opened. What you have in common is worked out on your own server." | `TestTitlePeopleRowHonoursSharedFields` |
| PR-22 | "Who finished it, who is ahead of you, and what score they gave, as far as they share it." | `TestTitlePeopleRowHonoursSharedFields` |

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/profiles/following` returns only plays from approved follows, grouped by day, person and title, with a cursor and `limit` from 1 to 100. | `go test ./app/backend/internal/profiles -run 'TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestFeedPagesByCursor|TestFollowingFeedOnlyUsesApprovedFollowers'` exits 0. |
| REQ-002 | The feed hides every episode after the viewer's furthest reached episode in the viewer's chosen order. Specials keep their own numbers and outside-order episodes stay hidden. | `TestFollowingFeedHidesUnreachedEpisodes` and `TestFollowingFeedHidesUnreachedEpisodesInChosenOrder` pass, and the specials case passes. |
| REQ-003 | The feed excludes plays whose `import_run_id` is not null (the feature 1 reader `Imported` flag), skips hidden titles, skips blocked people in both directions and returns only day values in the viewer's time zone with a 24 hour delay. | `TestFollowingFeedExcludesImportedPlays`, `TestFollowingFeedDayOnlyAndDelayed` and `TestFollowingFeedUsesSharedFieldsOnly` pass. |
| REQ-004 | `GET /api/v1/title-people/{kind}/{tmdb_id}` returns followed people with shared fields only: handle, name and avatar only when the `profile` part is open, finished and ahead flags, and scores only when the `ratings` part is open, never `note`. | `TestTitlePeopleRowHonoursSharedFields` passes and the JSON keys match `testdata/json-keys.txt`. |
| REQ-005 | `GET /api/v1/profiles/following/lists` returns opened lists of followed people with only shared fields and local on-server counts that never leave the server. | `go test ./app/backend/internal/profiles -run 'TestFollowedListsUsesOpenedAudiences|TestFollowedListsCountsOnServer'` exits 0. |
| REQ-006 | Every new route has `NeedSignedIn`, read scope, `Core` part owner, a closed plugin entry and the Kid rule: a Kid viewer gets 404. A removed or disabled target and a feature switch off return 404. | `go test ./app/backend/internal/profiles -run TestKidViewerIsRefused` and `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` exit 0. |
| REQ-007 | The Following page is reached through the tabs "You" and "Following" on the profile pages, and followed lists through the tabs "Mine" and "People you follow" on the Lists pages. The menu files are not changed. Both pages work on desktop and phone, in light, dark and right to left. | `git diff --name-only -- 'app/frontend/src/routes/(frame)/nav.ts' app/tests/whole-app/appframe.spec.ts` prints nothing and `npm --prefix app/frontend run e2e -- --project=profiles` exits 0. |
| REQ-008 | Page docs for the two new pages and the title page row exist with fresh pictures and the code skill records the new recipe and tests. | `node design-system/scripts/check.mjs` exits 0. |
| REQ-019 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | The title page shows `PeopleOnTitle` through the named `titleExtras` place and `TitlePage.svelte` is not edited. | `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing and `rg -q 'titleExtras' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte'` prints one line. |
| REQ-010 | Generated route docs, OpenAPI and snapshots match the code. | `go test -tags structure ./app/backend/tools/structurecheck` and `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` exit 0. |
| REQ-011 | The feed groups up to ten episodes of one show on one line and carries the full `episode_count`. | `TestFollowingFeedGroupsTenEpisodesOnOneLine` passes. |
| REQ-012 | Every new page has a screen owner row: `/profiles/following` and `/profiles/following/lists` as `Core` in `core/parts/table_screens.go`. | `(go test ./app/backend/internal/core/parts)` prints `ok`. |
| REQ-013 | Everything this phase adds to the title page shows at both addresses, `/title/{kind}/{tmdb}` and `/library/{id}` (shared decisions section 7.58). The title route page and `LibraryTitlePage.svelte` of `012/score-tile-and-sheet` pass the same snippets. | The browser test of this phase opens one Library title at both addresses and finds the added part on each. |
| REQ-014 | Title people shows nothing younger than 24 hours, and imported plays never give a watched day (shared decisions sections 7.56 and 7.81). | `(go test ./app/backend/internal/profiles -run TestTitlePeopleDelayedADay)` prints `ok`. |
| REQ-015 | Followed lists carry `kind`. A Watchlist shows the message key, and an item outside the Library shows its name and poster. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes with a followed Watchlist that holds a title outside the Library. |
| REQ-016 | The cursor and the row order carry no play time. | `(go test ./app/backend/internal/profiles -run TestFeedCursorHoldsNoTime)` prints `ok`. |
| REQ-017 | The Following page has the loading, nobody followed, nothing new, error and "Load more" states of Page States and Words. | The browser case `following page states` passes. |
| REQ-018 | `ProfilePlays` gives a play without a date with a zero `WatchedAt` (shared decision 123). It is not treated as a day old news: It counts for how far a person has come and makes no feed row and no `watched_day`. | `(go test ./app/backend/internal/profiles -run TestFeedUndated)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `go test ./app/backend/internal/profiles -run 'TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestFeedPagesByCursor|TestTitlePeopleRowHonoursSharedFields|TestKidViewerIsRefused'` exits 0.
- **SC-002**: `go test ./app/backend/internal/accounts -run TestEveryGETHasAnExplicitScope` and `go test -tags structure ./app/backend/tools/structurecheck` exit 0.
- **SC-003**: `npm --prefix app/frontend run check` and `npm --prefix app/frontend run build` exit 0.
- **SC-004**: `node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe/` exported play read with `import_run_id` mapped to `Imported bool` and hidden state | Feed cannot read plays without naming feature 1 tables | Call only the exported reader. Read only `mediaservers.ProfilePlays` and merge nothing here (shared decisions section 7.45). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`. `title` is nil, except that title people passes the key of its title. |
| Dependency | `specs/015-f10-public-profiles/002-visibility-settings-api/` exported `requests.ListsOfPerson` reader | Followed lists cannot load lists owned by feature 4 | Call `requests.ListsOfPerson` added by phase 002 in a new file in `requests`, with `PersonList` and `ListKey` as in `plan.md`. Do not query `user_lists` or `user_list_items` in `profiles`. |
| Dependency | `specs/012-f07-personal-ratings/002-ratings-table-store/` `RatingsForProfile` | Title people scores are missing | Use the exported reader. Drop the score field when absent and never read `note`. |
| Risk | Viewer episode order differs from TMDB order | Unreached episodes could show | Compute reach with the same rule as `shows/routes_episodes.go` `byOrder`: use `metadata.Episode.AltSeason` and `AltEpisode`, keep specials on their own numbers, hide outside-order episodes. Test both orders and specials. |
| Risk | Imported plays appear as new activity | PR-03 breach | Skip every play whose `import_run_id` is not null, using the reader's `Imported` flag, before grouping. Test with an imported play older than a manual play. |
| Risk | Private part or blocked person leaks through a join | PR-13 and PR-14 breach | One shared audience helper for all three reads. Check blocks in both directions. Test pending, approved, blocked and only_me cases. |
| Risk | A direct edit to `TitlePage.svelte` conflicts with feature 2 and can exceed the 800-line cap | Structure test fails | Do not edit `TitlePage.svelte`. Pass `PeopleOnTitle` from the title route into the named `titleExtras` place added by `007-f02-title-page-buttons/002-download-labels-check-releases`. |
| Risk | Upstream edits conflict on a newer release | Merge stops on the profile page, title page and snapshots | Keep edits additive, regenerate snapshots instead of merging them, and record the steps in `plan.md`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which episode order does the feed use for a show outside the Library? Decision: use the metadata order with `AltSeason` and `AltEpisode`, specials on their own numbers, and hide outside-order episodes. The same rule applies inside and outside the Library.
- How many episodes make one show line? Decision: up to ten episodes in `episodes`, with `episode_count` for the full count.
- Does the feed include a show with no TMDB id? Decision: yes, keyed by `ref`, and the link stays plain text until a kind and TMDB id exist. Follow the feature 1 key rule.
- How does the title people row show a show score? Decision: use the season 0 show score when present, else the first shared season score. All season rows stay in `season_scores`.
- Does the followed lists page open one list detail? Decision: not in this phase. The detail route is owned by `011-public-lists-screen` and waits on the online service decision. The list cards show the first three item keys.
<!-- /ANCHOR:questions -->

---

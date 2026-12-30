---
title: "Feature Specification: Still to rate endpoint and page"
description: "Let a signed-in person see watched movies and finished show seasons with no own score at /profile/ratings, newest first, score them with one press and open their rating history."
trigger_phrases:
  - "still to rate"
  - "phase 5 still to rate"
  - "profile ratings page"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: still-to-rate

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
| **Phase** | 5 of 6 |
| **Predecessor** | 004-score-tile-and-sheet |
| **Successor** | 006-rating-prompt |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(node design-system/scripts/check.mjs)` exits 0 and the code skill contract check passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Personal ratings specification.

**Scope Boundary**: Add `GET /api/v1/my/ratings/still`, add the `/profile/ratings` page with the list, count, score buttons, rating history and empty states, and link the rating sheet to that page. Do not add the automatic prompt, new tables, or profile navigation.

**Dependencies**:
- `specs/012-f07-personal-ratings/003-ratings-api/` for the own ratings store, four routes, permission rows, scopes and wiring.
- `specs/012-f07-personal-ratings/004-score-tile-and-sheet/` for `RatingSheet.svelte`, the `ratings` client and its message keys.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `mediaservers.ProfilePlays`, the one reader of everything a person watched (shared decisions section 7 item 45). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the frontend recipe and the recipe router.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the page README shape, pictures and checks.
- `specs/012-f07-personal-ratings/002-ratings-table-store/` defines `user_ratings` and is read through the 003 store helpers.

**Deliverables**:
- A bounded, Kid-filtered `GET /api/v1/my/ratings/still` route with tests.
- The `/profile/ratings` page with `StillToRateList.svelte`, `RatingHistory.svelte`, count, score buttons and three empty states.
- Updated OpenAPI, route table, API docs, screen owner and route map.
- A design system page README with four pictures and updated code skill files.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A signed-in person can score a title only after opening its title page. There is no single list of watched movies and finished show seasons that still have no own score, so a skipped title is easy to forget. `GET /api/v1/my/watched` knows Library titles only, while shared decisions section 3 keys tracking by TMDB id, so this phase reads `ProfilePlays`. HolyArrs 1.4.26 has `GET /api/v1/my/watched`, but it returns Library title ids and watched episode counts only (`app/backend/internal/mediaservers/watched_mine.go:15-25`), and no `/profile/ratings` page exists.

### Purpose
Give a signed-in person one page at `/profile/ratings` that lists watched movies and finished show seasons with no own score, newest watched first, scores one with a single press and removes it from the list and count.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/routes/profile/ratings 2>&1
ls: app/frontend/src/routes/profile/ratings: No such file or directory
$ rg -n 'my/ratings/still' app/backend app/frontend || echo 'no still route or client'
no still route or client
$ rg -n '/profile/ratings' app/backend/internal/core/parts/table_screens.go app/frontend/src/structure-graph.ts || echo 'no page owner or route rule'
no page owner or route rule
$ rg -n 'type MyWatched' -A 4 app/backend/internal/mediaservers/watched_mine.go
15:type MyWatched struct {
16-	// Enabled says the owner keeps watch history on.
17-	Enabled bool `json:"enabled"`
18-	// Linked says the person has an account on a media server here, or
19-	// Trakt history; a person who signs in with a password only has none.
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/ratings/still`. It takes an optional `tz`, the time zone of the viewer, so that `today` and the dates follow their clock (shared decisions section 7 item 46). It reads everything the person watched with `mediaservers.ProfilePlays`, also titles outside the Library or removed from it, and merges nothing itself. `WatchedBy` gives only the `enabled` and `linked` flags.
- A movie counts when it has a play that is not hidden. A season is finished when it has aired episodes, every aired episode outside specials is watched and no episode is still to come (shared decisions section 7 item 44). An episode is aired when its air day is known and not after today. An episode is still to come when its air day is after today, or unknown while the show is not ended or canceled.
- A show that is ended or canceled, with every season finished and no season scored, is one row for the whole show (season 0), as `The Sopranos` in the picture. A show with any season score lists its unscored seasons.
- Exclude titles without a TMDB id, show specials, unfinished seasons and rows already rated, including imported rows.
- Order by the newest watched date, unknown dates last.
- Apply the `kind` and `tmdb_id` filter before any lookup. Movies need no lookup to qualify. Names and posters are looked up only for the rows of the returned page. Show facts come from the Explore cache (24 hours) and one request makes at most 40 lookups that are not in it. The answer says `complete:false` while rows wait for a lookup or a lookup failed.
- Filter still items for Kids with `KidAllowed` under the 24-lookup and per-person minute limits.
- Add `/profile/ratings` as in the pictures. Heading `Still to rate`, breadcrumb `Profile > Still to rate`, the line `30 titles you finished. One press saves the score.` on desktop and `30 titles you finished` on phone. Each row has the poster, the name with `, season {n}` for a season, and a line: `Movie, watched {date}`, `Movie, watched again {date}` or `Finished {date}` on desktop, `Watched {date}`, `Watched again {date}` or `Finished {date}` on phone.
- On a wide list each row has ten score buttons and one press saves. On phone and narrow windows each row has `Rate`, which opens `RatingSheet`. Both show the toast with Undo from `004-score-tile-and-sheet`.
- A saved row leaves the list without a new read of the whole list. A score another tab gave meanwhile is never overwritten by one press.
- The poster and name of a row open the title page.
- Show six rows first and a `Show {n} more` button for the rest.
- A title that is not in the Library is marked `Not on the server` (shared decisions section 7 item 56).
- On phone the top bar has the title, the back button and a list button. The list button opens `Rating history`: the person's own scores from `GET /api/v1/my/ratings`, newest first, each with poster and name, and each opening `RatingSheet` to change or delete it.
- Show watch-off, unlinked and nothing-to-rate empty states.
- Add a link to `/profile/ratings` in `RatingSheet.svelte` as the route in before feature 8's profile page. Feature 8's profile page owns the link to Still to rate with its number (shared decisions section 6 items 29 and 38).
- Add optional `limit` and `offset` to the still and history answers and return `total`. History rows gain `name`, `poster` and `on_server`, and a title that is not in the Library is marked `Not on the server` there too.
- Export `RatingHistory.svelte` from `lib/requests/index.ts`, so feature 9 opens this one and builds no second one.
- The Undo of a changed score sends the previous `import_run_id` back, through `saveWithUndo` of `004-score-tile-and-sheet`.
- Each `StillItem` says `from_server`: true when the newest play of the item was not made in HolyArrs and not imported (`Own` and `Imported` of `ProfilePlay` are false). `006-rating-prompt` asks at the next visit only for these.
- `GET /api/v1/my/ratings/{kind}/{tmdb_id}` of `003-ratings-api` also answers `name` and `poster` of the title, empty when the lookup fails. It keeps its Kid rule. `006-rating-prompt` draws the question with them right after a tick.
- Update the design system page docs, pictures and the code skill in the same commit.

### Out of Scope
- The automatic finished movie and season question - owned by `006-rating-prompt`.
- The `/profile` page and profile navigation, including the Still to rate link with its number that shared decisions section 6 item 38 places on the profile - owned by `specs/013-f08-personal-profile/`. The breadcrumb link to `/profile` leads there once that page is built.
- The sidebar in the desktop picture - HolyArrs has it, and features 3, 4, 8 and 9 add its entries.
- A new table or schema change - `user_ratings` is defined by `002-ratings-table-store`.
- Household or public averages - deferred to later features.
- Watch mark changes or downloads - outside personal ratings.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/ratings.go` | Modify | Add still types, query validation, candidate build, lookup cache, sort, bounds, Kid filter and history names. |
| `app/backend/internal/requests/routes_ratings.go` | Modify | Register `GET /api/v1/my/ratings/still` and add bounds to the history handler. |
| `app/backend/internal/requests/still_to_rate_test.go` | Create | Go tests for the still rules, filters, bounds and Kid rule. |
| `app/backend/cmd/holyarrs/ratings_wiring.go` | Modify | Add `Watched`, `Plays`, `Details`, `SeasonEpisodes`, `KidAllowed` and `InLibrary` callbacks. |
| `app/backend/internal/accounts/scopes_ratings.go` | Modify | Add the still permission and read scope entries in `init()`. |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the still route to the closed list. |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add the route owner and `screenOwners["/profile/ratings"] = Media`. |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate the still route entry and the new query and answer fields. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot row. |
| `docs/dev/api-routes.md` | Modify | Regenerate API route docs. |
| `app/frontend/src/lib/requests/StillToRateList.svelte` | Create | Count, rows, score buttons, `Show {n} more` and empty states. |
| `app/frontend/src/lib/requests/RatingHistory.svelte` | Create | Sheet with the person's own scores. |
| `app/frontend/src/lib/requests/RatingSheet.svelte` | Modify | Add a link to `/profile/ratings`. |
| `app/frontend/src/lib/requests/ratings.ts` | Modify | Add still types, API calls, keys and row lines. |
| `app/frontend/src/lib/requests/ratings.svelte.ts` | Modify | Add still state, refresh after save or clear and signed-out guard. |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export `StillToRateList`, `RatingHistory` and the still helpers. |
| `app/frontend/src/routes/profile/ratings/+page.svelte` | Create | Thin page that loads still items and renders `StillToRateList`. |
| `app/frontend/src/structure-graph.ts` | Modify | Map `routes/profile/ratings` to `requests` before any `routes/profile` rule. |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | Add English text under `requests.ratings.*` for the page and count. |
| `app/frontend/src/lib/requests/still-to-rate.test.ts` | Create | Vitest tests for keys, sorting, bounds, count and empty states. |
| `app/tests/requests/still-to-rate.spec.ts` | Create | Playwright tests for list, save removal, empty states and Kid visibility. |
| `app/frontend/playwright.config.ts` | Modify | Add the spec to the `ratings` project `testMatch`. |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile/ratings` to `pages`. |
| `design-system/pages/pages.json` | Modify | Add the `/profile/ratings` route entry. |
| `design-system/pages/profile/ratings/README.md` | Create | Page README in the fixed page shape. |
| `design-system/pages/profile/ratings/screenshots/*.png` | Create | Four real pictures: desktop and phone, light and dark. |
| `design-system/pictures.json` | Modify | Record the new picture hashes and sources. |
| `design-system/guides/routes.md` | Modify | Update the route count and route list for the new page. |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add the route rule order, with the still page as the example. |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the `/profile/ratings` route rule order. |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Record the `requests.ratings.*` keys. |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the new specs and phone audit entry. |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A signed-in person gets `GET /api/v1/my/ratings/still` with `enabled`, `linked`, `items`, `total` and `complete`. | `(go test ./app/backend/internal/requests -run 'Still')` exits 0. The test checks the five answer fields and a 401 for a signed-out caller. |
| REQ-002 | Still items are watched movies and finished show seasons, or a whole ended show, with no own rating, one per `(kind, tmdb_id, season)`, from `ProfilePlays`, also outside the Library. A season is finished as shared decisions section 7 item 44 says. | The still Go test covers a movie, a movie outside the Library with its name, a removed title, a finished season, a half-aired season that is left out, an episode that airs on the viewer's today but not yet on the UTC day, an ended show with an undated episode, an undated episode of a returning show, an ended show as one row, an ended show with one scored season, a special, a title with no TMDB id, a hidden play, a rated or imported row and a failed lookup that sets `complete:false`. The test exits 0. |
| REQ-003 | Kids see only still items within their age limit and hidden Library parts, with unknown ratings hidden within the 24-lookup answer budget. | The still Go test runs a Kid view with allowed, blocked and unknown ratings and checks only allowed items return. `(go test ./app/backend/internal/requests -run 'Still')` exits 0. |
| REQ-004 | The still route has permission `webserver.NeedSignedIn`, read scope, plugin closed status and part owner `Media`, and the generated API files include it. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope')` exits 0. `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryRouteHasAPermission')` exits 0. `(rg -l 'my/ratings/still' app/backend/cmd/holyarrs/openapi.json app/backend/tools/structurecheck/testdata/route-table.txt docs/dev/api-routes.md | wc -l)` prints `3`. |
| REQ-005 | The `/profile/ratings` page matches the pictures: count line, poster, name, date line, newest first, ten one-press buttons on desktop, `Rate` on phone, `Show {n} more`, and it removes a scored row and lowers the count. Undo brings it back. It shows watch-off, unlinked and nothing-to-rate empty states and `Not on the server`. A failed lookup never shows the nothing-to-rate state. One press does not overwrite a score given elsewhere. The phone list button opens `Rating history`. | `(npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=ratings)` exits 0. A list with items renders even when `enabled` is false. |
| REQ-006 | `/profile/ratings` has a screen owner and a route map rule that wins over any later `routes/profile` rule. | `(go test ./app/backend/internal/core/parts -run TestEveryScreenHasAPart)` exits 0. `(rg -n -F 'profile\/ratings' app/frontend/src/structure-graph.ts)` prints one line. `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `phone-audit.spec.ts` lists `/profile/ratings` in `pages`. |
| REQ-007 | The design system page docs, four real pictures and code skill describe the new page in the same commit. | `(node design-system/scripts/check.mjs)` exits 0. The skill contract keeps `name: sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link. |
| REQ-012 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-07` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Both the still list and `GET /api/v1/my/ratings` accept optional `limit` and `offset`, reject bad values with 400, default to 100, cap at 200 and return `total`. | The Go tests in `still_to_rate_test.go` cover default 100, cap 200, a page at offset, bad `limit`, bad `offset` and bad `kind` or `tmdb_id`. `(go test ./app/backend/internal/requests -run 'Still')` exits 0. |
| REQ-009 | The still list supports optional `kind` and `tmdb_id` filters for one title, requires both together, and looks up nothing for other titles. | The still Go test requests one show by kind and TMDB id, gets only its rows and counts no lookup for any other title. A request with only `tmdb_id` returns 400. |
| REQ-010 | A still item has `from_server` true only when its newest play is neither own nor imported. With an own and a synced play at the same time, the own one counts. | The still Go test covers a server play, an own tick, an imported play and a season ticked except for a last episode played on the server. `(go test ./app/backend/internal/requests -run 'Still')` exits 0. |
| REQ-011 | The title read answers `ratings`, `name` and `poster`, from the Library title else the title details, empty strings when the lookup fails, and stays 404 for a title a Kid may not see. | The still Go test covers a Library title, a title outside it, a failed lookup and a Kid. `(go test ./app/backend/internal/requests -run 'Still|Rating')` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run 'Still')` exits 0 with every still rule covered.
- **SC-002**: `(go test ./app/backend/internal/accounts ./app/backend/cmd/holyarrs ./app/backend/internal/core/parts)` exits 0 for permission, scope, plugin, OpenAPI, part and screen tests.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: `(npm --prefix app/frontend run build)`, `check`, `lint`, `test` and `e2e -- --project=ratings` exit 0.
- **SC-005**: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 with `/profile/ratings` in `pages`.
- **SC-006**: `(node design-system/scripts/check.mjs)` exits 0 and the skill keeps `name: sk-code-holyarrs` and its `./ROUTER.md` link.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/012-f07-personal-ratings/003-ratings-api/` and `004-score-tile-and-sheet/` | High | Reuse their store, routes, permissions, `RatingSheet` and client. Do not fork or write in their folders. |
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe/` | High | Inject `ProfilePlays` and `WatchedBy` as callbacks and do no merging here. |
| Dependency | `specs/002-holyarrs-design-system/011-page-docs-main/` | Med | Wait for the page shape, picture capture and `check.mjs`. Do not hand-write a second checker. |
| Risk | Show lookups on a large history are slow or use TMDB's limit | High | Filter first, use the 24-hour Explore cache, look up at most 40 uncached items per request, look up names only for the returned page, and test the bounds. While `complete` is false the count can be lower than the truth. |
| Risk | Watch history off hides own plays if empty-state rules are wrong | Med | Show items whenever `items` is non-empty even with `enabled:false`. Show the watch-off state only when `items` is empty. Test both. |
| Risk | Feature 8 later adds a `routes/profile` rule and captures this page | Med | Place the `routes/profile/ratings` rule before any `routes/profile` rule and keep a route map test. |
| Risk | A missed permission, scope, part or plugin closed row fails several route tests | Med | Add all four rows in one task, regenerate generated files, and run the named route and structure tests before commit. |
| Risk | The new page changes the route count in the design system guides | Low | Update `pages.json`, the page folder, `pictures.json` and `guides/routes.md` in the same commit and run `check.mjs`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which order and page size does the still list use? Decision: newest watched first, unknown dates last, then kind, TMDB id and season. The API default is 100 and the cap 200. The page asks for 6 and then the rest, as `Show 24 more` in the picture.
- What does the list button in the phone picture open? Decision: `Rating history`, the one list this feature has besides Still to rate. The desktop picture has no such button, so desktop has none. The owner may want it elsewhere.
- What happens when a Kid's answer uses all 24 TMDB rating lookups? Decision: items after the budget stay hidden, same as `KidAllowed`. The response stays 200 with no error.
- What shows when watch history is off but the person has own plays? Decision: items return and the page shows the list when `items` is non-empty. The watch-off empty state appears only when `items` is empty.
- Do imported ratings count as rated? Decision: yes. Any `user_ratings` row excludes its key from Still. Feature 5 removes imported rows through `DeleteRatingsByImport`.
- Are notes allowed for Kids? Decision: v1 keeps the same 280-character note rule for every signed-in account. Notes stay private.
- Where does a person reach the page before feature 8 adds `/profile`? Decision: from a link in `RatingSheet.svelte` and by direct address `/profile/ratings`. Feature 8's profile page owns the link to Still to rate with its number, as shared decisions section 6 item 38 says. This phase builds no `/profile` link.
- How is an aired episode counted? Decision: air day known and not after today on the viewer's clock, from `tz`. No page shows episode counts, so no screen needs the word `aired` (shared decisions section 6 item 34).
<!-- /ANCHOR:questions -->

---

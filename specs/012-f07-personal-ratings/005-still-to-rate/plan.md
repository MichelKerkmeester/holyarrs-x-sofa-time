---
title: "Implementation Plan: Still to rate endpoint and page"
description: "Add a bounded, Kid-filtered still-to-rate route over everything a person watched and a /profile/ratings page with one-press scores, rating history and clear empty states."
trigger_phrases:
  - "still to rate plan"
  - "profile ratings page plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: still-to-rate

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, TypeScript with Svelte 5.57.2 and SvelteKit 3.1.1 |
| **Framework** | HolyArrs Go modules, SvelteKit web app, Vitest 5.0.4 and Playwright 1.64.0 |
| **Storage** | SQLite `holyarrs.db`. Reads `user_ratings` and, through `ProfilePlays`, the person's plays. Adds no table or column. |
| **Testing** | Go tests, structurecheck, Vitest, Playwright `ratings` project, phone audit, design system check and skill contract check |

### Overview
Add one read route in `requests` that turns everything the person watched into still-to-rate items. Add a thin `/profile/ratings` page with `StillToRateList.svelte` and `RatingHistory.svelte`. Prove the work with Go tests for every still rule, Vitest and Playwright for the page, and the design system and skill checks.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `(rg -n 'api/v1/my/ratings' app/backend/internal/requests/routes_ratings.go | wc -l)` prints `4` from `003-ratings-api`.
- [ ] `(test -f app/frontend/src/lib/requests/RatingSheet.svelte && test -f app/frontend/src/lib/requests/ratings.ts && echo ok)` prints `ok` from `004-score-tile-and-sheet`.
- [ ] `(test -f design-system/pages/pages.json && test -f design-system/scripts/check.mjs && echo ok)` prints `ok` from `002-holyarrs-design-system/011-page-docs-main`.
- [ ] `ls .skilled/skills/local-sk-code--holyarrs >/dev/null && echo ok` prints `ok`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests -run 'Still' -count=1)` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered module API with a thin Svelte page

### Key Components
- **`RatingsHandlers` in `requests/routes_ratings.go` and still types in `requests/ratings.go`**: This phase extends `RatingsHandlers` from `003-ratings-api` with `KidAllowed`, `Watched`, `Plays`, `Details` and `SeasonEpisodes` and `InLibrary` callbacks. The new `still` handler validates query fields, builds candidates and returns the answer.
- **`stillCandidates` in `requests/ratings.go`**: Builder over `[]mediaservers.ProfilePlay`, the own ratings key set and two lookup functions for show facts, so tests count the lookups. It keeps no cache of its own. Show and movie facts stand in the Explore cache (`a.discover`, `details` entries live 24 hours, `discover/ttl.go:16-18`), so a title page and this list share one copy. The builder counts the lookups that miss that cache, at most 40 per request and four at a time.
- **`ratings_wiring.go` in `cmd/holyarrs`**: Wires `Plays` to `mediaservers.ProfilePlays(ctx, a.s.Store.Read(), userID, time.Time{}, time.Time{}, loc, title)`, without bounds and in the viewer's zone, with `title` nil unless the request names one title, `InLibrary` to `mediafiles.TitleByTMDB`, which skips removed titles and also gives the name and first picture of a Library title, `Watched` to `mediaservers.WatchedBy` for the two flags, `Details` to `discover.TitleDetails(ctx, &a.discover, a.s.Metadata, kind, id)`, and `SeasonEpisodes` to `metadata.SeasonListerFor(ctx, a.s.Metadata)` with the `season|<tmdb_id>|<season>` entry in `a.discover`, the same key as `discover/details.go:650`. Both callbacks take `fetch bool` and return `(value, ok, error)`: with `fetch` false they only read the cache, and `ok` is false on a miss. It reuses `a.kidAllowed`.
- **`StillToRateList.svelte`**: Count line, rows with poster, name and date line, ten score buttons where the list is at least 820px wide (a CSS container query) and `Rate` with `RatingSheet` below that, `Show {n} more`, the `Not on the server` mark and the three empty states. While the answer says `complete:false` it asks again two seconds after the last answer, at most five times.
- **`RatingHistory.svelte`**: A sheet titled `Rating history`, with a bound `open` prop, exported from `lib/requests/index.ts` for feature 9, over `GET /api/v1/my/ratings` with 20 rows and a `Show more` button. A row is one button with poster, name (with `, season {n}`), the line `{score}/10, rated {date}` from `created_at`, which is the sort order, and `Not on the server` when `on_server` is false. It opens `RatingSheet` on its season. While it loads it shows `PageLoader`, a failed read shows `LoadError` with retry, and no scores shows `EmptyState`. When a score changed, closing the history calls `refreshStill()`.
- **`routes/profile/ratings/+page.svelte`**: Thin page. Calls `setTopCrumbs({ label: profile, href: '/profile' }, stillTitle)` from `lib/core/top-crumbs.svelte.ts`, draws on phone a `.topbar` with back, title and a list `IconButton` registered with `registerPageTopbar`, calls `refreshStill()` on mount and renders `StillToRateList`.
- **`ratings.ts` and `ratings.svelte.ts`**: API types, query builder, keys, sort and the shared still state with refresh after save or clear and a signed-out guard.
- **`RatingSheet.svelte`**: Gains a link to `/profile/ratings`. The existing score and note form stays unchanged.
- **`table_fork.go` and `structure-graph.ts`**: Screen owner `Media` for `/profile/ratings` and the `requests` route rule.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None new. Reads `user_ratings`, defined by `002-ratings-table-store`. Plays come only through `ProfilePlays`. |
| Table columns and types | As `002-ratings-table-store` defines them. No change. |
| Route methods | New `GET /api/v1/my/ratings/still`. Existing from `003-ratings-api`: `GET /api/v1/my/ratings`, `GET /api/v1/my/ratings/{kind}/{tmdb_id}`, `PUT /api/v1/my/ratings/{kind}/{tmdb_id}`, `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}`. |
| Request and answer fields | Still query: optional `limit` (integer 1 to 200, default 100), `offset` (integer 0 or more, default 0), `kind` (`movie` or `show`) and `tmdb_id` (digits, needs `kind`), `tz` (IANA zone name of the viewer, empty means `UTC`). Still answer: `{"enabled":bool,"linked":bool,"items":array of StillItem,"total":int,"complete":bool}`. `StillItem`: `kind`, `tmdb_id`, `season` (0 for a movie or a whole show), `name`, `poster` (may be empty), `watched_at` (UTC, empty when unknown), `again` (bool, a movie with two or more plays), `on_server` (bool, `ProfilePlay.TitleID` is not 0), `imported` (bool, every play of the item came from an import), `from_server` (bool, the newest play of the item has `Own` and `Imported` false). Title read answer of `003-ratings-api`, extended here: `{"ratings":[...],"name":string,"poster":string}`. History answer keeps `ratings`, adds `total`, and each row gains `name`, `poster` and `on_server`. |
| Permission | All five rating routes use `webserver.NeedSignedIn` in `accounts.RoutePerms` through `accounts/scopes_ratings.go`. Signed-out callers get 401. |
| Scope | `GET /api/v1/my/ratings/still` and `GET /api/v1/my/ratings` join `accounts.ReadRoutes` as read scope. PUT and DELETE stay write scope from `003-ratings-api`. `GET /api/v1/my/ratings/still` joins the `closed` array in `accounts/plugin_scopes.json`, because `/api/v1/my/` is a closed plugin prefix. |
| Part owner | `Media` in `core/parts/table_fork.go` for the still route, and `screenOwners["/profile/ratings"] = Media` in the same file with the page. |
| Kid rule | `accounts.KidMax(r)` gives the signed-in person's `metadata.View`. The still list builds `[]mediafiles.RatingRef` for all candidates and calls `KidAllowed(ctx, view, refs, 0)`. Items with a disallowed or unknown rating and items in hidden Library parts drop. `KidAllowed` keeps its 24 lookups per answer and each person's minute budget. History keeps the filter of `003-ratings-api`, which also uses `KidAllowed`. |
| Component names | New: `StillToRateList.svelte`, `RatingHistory.svelte`, `routes/profile/ratings/+page.svelte`. Modified: `RatingSheet.svelte`, `ratings.ts`, `ratings.svelte.ts`, `index.ts`, `structure-graph.ts`. Existing parts reused: `Sheet`, `Button`, `IconButton`, `Poster`, `EmptyState`, `LoadError`, `PageHeader`, `PageLoader`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/requests.json` only. Keys under `requests.ratings.*`: `stillTitle` (`Still to rate`), `stillCount` (`{n} titles you finished`), `stillCountOne` (`1 title you finished`), `stillOnePress` (`One press saves the score.`), `stillShowMore` (`Show {n} more`), `stillMovieWatched` (`Movie, watched {date}`), `stillMovieAgain` (`Movie, watched again {date}`), `stillWatched` (`Watched {date}`), `stillAgain` (`Watched again {date}`), `stillFinished` (`Finished {date}`), `stillSeasonName` (`{name}, season {n}`), `stillRate` (`Rate`), `stillScoreLabel` (`Score {name} {n} out of 10`), `notOnServer` (`Not on the server`), `history` (`Rating history`), `historyMore` (`Show more`), `profile` (`Profile`), `openStill`, `stillEmptyTitle`, `stillEmptyBody`, `stillWatchOffTitle`, `stillWatchOffBody`, `stillUnlinkedTitle`, `stillUnlinkedBody`, `stillError`, `stillChecking`, `stillCheckFailed`, `stillAlready`, `historyLine`, `historyEmptyTitle`, `historyEmptyBody`, `historyError`. Their texts stand under `Page states and texts`. An unknown date leaves only `Movie`, `Watched` or `Finished` (keys `stillMovie`, `stillWatchedNoDate`, `stillFinishedNoDate`). No banned words. |

### Still Rules and Data Flow
1. `GET /api/v1/my/ratings/still` reads the signed-in person from `webserver.From`. The route needs `NeedSignedIn`, so no user id comes from the request.
2. `Plays` returns `[]mediaservers.ProfilePlay`. Drop rows with `Hidden` true, an empty `TMDBID`, or a kind other than `movie` and `show`. For shows drop season 0 (specials). `Watched` returns `Enabled` and `Linked`.
3. Apply the optional `kind` and `tmdb_id` filters now, before any lookup. A request with both passes them to `Plays`, which gives them to `ProfilePlays` as `title`.
4. Group by `(kind, tmdb_id, season)`. Each group keeps the newest `WatchedAt`, the set of episode numbers, whether there are two or more movie plays, whether every play is `Imported`, whether the newest play has `Own` and `Imported` false (`from_server`, an own play wins a tie), and whether any `TitleID` is not 0.
5. Read the person's own rows with `listRatings` from `requests/store_ratings.go`. A movie group with a row drops out. A season group with a row for its season drops out.
6. For each show take status and seasons from `Details` through the cache. For every season group read `SeasonEpisodes` through the cache. A season is finished when at least one episode is aired, every aired episode number is watched, and no episode is still to come. `today` is the current day in `tz`. When the status is `Ended` or `Canceled` and every season of 1 or higher is finished: with no season score the show is one item with season 0 and the newest date, unless it has a season 0 score, which drops the show. With a season score, the unscored seasons stay. In every other case each finished season without a score is an item.
7. A lookup that fails or is over the budget of 40 leaves its item out and sets `complete:false`, so an unreachable TMDB never reads as nothing to rate. `metadata.ErrNotFound` leaves the item out for good and does not change `complete`.
8. Apply `KidAllowed` when the view is limited, before paging, so `total` counts only items the person may see.
9. Sort by `watched_at` newest first, empty dates last, then `kind`, `tmdb_id` and `season`.
10. Take the page at `offset` with `limit`, then fill `name` and `poster` for those rows only: from the Library title when there is one, else from `Details` under the same budget. A row whose name is still to be looked up is left out of this answer and sets `complete:false`. Only a title TMDB does not know keeps its TMDB id as name. `total` counts all items.
11. On the frontend the page asks `limit=6` first. `Show {n} more` asks `offset={rows shown}&limit=200` and appends, with `n` the smaller of the rest and 200, and stays while rows shown is below `total`. The page sends `tz` from `Intl.DateTimeFormat().resolvedOptions().timeZone` with every still request and shows dates with `date()` from `lib/core/format.ts`. `tzdata` is already built in (`cmd/holyarrs/tzdata.go`).
12. Empty states: show the list when `items` is non-empty even if `enabled` is false. When `items` is empty and `complete` is true show the watch-off text for `enabled:false`, the unlinked text for `enabled:true` and `linked:false`, and the nothing-to-rate text otherwise.

### Page states and texts
- One press: the row's buttons are disabled while it saves. The store first reads the title's rows again. When a row for that season already exists (another tab or device), nothing is written, the row leaves the list and a toast says `stillAlready`, so a note is never overwritten. Otherwise `saveWithUndo` saves. A failed save keeps the row and shows a `fail` toast with `requests.ratingSheet.saveFailed`.
- After a save the page removes that row and lowers `total` itself. It does not ask the server again, which would work out the whole list for one removed row. Undo puts the row back at its place. A saved season that matches no row (chosen in the sheet's `Score for`) calls `refreshStill()`. When rows run out on screen and `total` is higher, the next ones are asked.
- Focus moves to the same score (or `Rate`) of the next row, after the last row to `Show {n} more`, else to the heading. The count line is `aria-live="polite"`.
- The poster and name are one link to `/title/{kind}/{tmdb_id}`. The ten buttons stand in a group labelled with the row name, and each is named by `stillScoreLabel`.
- Loading: `PageLoader`. A failed or offline read: `LoadError` with retry and `stillError`. No rows yet and `complete:false`: `stillChecking`, not an empty state. After five tries: the rows there are, then `stillCheckFailed` with a `Try again` button.
- Phone: the back button goes back, and to `/` when the page was opened directly.

| Key under `requests.ratings.` | English value |
|---|---|
| `openStill` | `Still to rate` |
| `stillEmptyTitle` | `Nothing left to rate` |
| `stillEmptyBody` | `What you finish shows up here until you score it.` |
| `stillWatchOffTitle` | `Watch history is off` |
| `stillWatchOffBody` | `There is nothing to list. You can rate a title from its own page.` |
| `stillUnlinkedTitle` | `No watch history yet` |
| `stillUnlinkedBody` | `Mark something as watched, or link your account on a media server. You can rate a title from its own page at any time.` |
| `stillError` | `Could not load this page` |
| `stillChecking` | `Checking what you finished` |
| `stillCheckFailed` | `Some titles could not be checked.` |
| `stillAlready` | `Already rated. Your score was kept.` |
| `historyLine` | `{score}/10, rated {date}` |
| `historyEmptyTitle` | `No scores yet` |
| `historyEmptyBody` | `Scores you give show up here.` |
| `historyError` | `Could not load your scores` |

`Try again` is `requests.ratingSheet.retry` of `004-score-tile-and-sheet`.

The concept pictures decide the layout. Screens of other apps behind the added behaviour: IMDb, Ratings (each row carries the own score and the date rated) and Netflix, Viewing activity (scores change in place from the list, with Show more).

### Title Read
`GET /api/v1/my/ratings/{kind}/{tmdb_id}` runs its Kid check first, as in `003-ratings-api`. Then it fills `name` and `poster` from `InLibrary`, else from `Details` with `fetch` true. A failed lookup leaves both empty and the answer stays 200 with the rows. `004-score-tile-and-sheet` reads only `ratings`.

### Query Validation and Bounds
- `limit`: blank or absent becomes 100. A non-integer or a value below 1 returns 400. A value above 200 clamps to 200.
- `offset`: blank or absent becomes 0. A non-integer or a value below 0 returns 400.
- `kind`: optional. Anything other than `movie` or `show` returns 400.
- `tz`: optional IANA zone name, read with `time.LoadLocation`. Blank means `UTC`. An unknown name returns 400.
- `tmdb_id`: optional, must be digits. It requires `kind`. Sending only `tmdb_id` or only `kind` with no `tmdb_id` returns 400.
- `GET /api/v1/my/ratings` keeps newest first and takes the same `limit`, `offset` and `total` rules. Each row of `ratings` keeps the fields of `003-ratings-api` and gains `name`, `poster` and `on_server`. `name` and `poster` are filled for the returned page only, as in rule 10, and `on_server` comes from `InLibrary` for the same rows. A history row whose name is still to be looked up is kept with its TMDB id as name, because history must not hide a score.

### Upstream Files and Release Conflict
- Upstream files edited by this phase: `app/backend/internal/requests/ratings.go`, `app/backend/internal/requests/routes_ratings.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`, `app/frontend/src/lib/requests/RatingSheet.svelte`, `app/frontend/src/lib/requests/index.ts`, `app/frontend/src/lib/core/i18n/messages/en/requests.json`, `app/frontend/src/structure-graph.ts`, `app/frontend/playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`.
- Fork-owned files from earlier phases: `app/backend/cmd/holyarrs/ratings_wiring.go`, `app/backend/internal/accounts/scopes_ratings.go`, `app/backend/internal/core/parts/table_fork.go`, `app/frontend/src/lib/requests/ratings.ts`, `app/frontend/src/lib/requests/ratings.svelte.ts`, `RatingSheet.svelte`, `RatingHistory.svelte` and the new page and list parts. Upstream does not know `user_ratings` or `/my/ratings`.
- Move to a newer release: `fork/repin.sh` rebases the clean `sofa-time` branch and aborts with the conflicted file names. For `plugin_scopes.json`, `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md`, take the new upstream file and regenerate with `(go generate ./app/backend/cmd/holyarrs)`, `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update)` and `(go run ./app/backend/tools/apidoc)`. For `structure-graph.ts`, reinsert `[/^routes\/profile\/ratings\b/, 'requests']` above any `routes/profile` rule and run the structure tests. For `messages/en/requests.json`, keep upstream keys and add the `requests.ratings.*` keys again. For `phone-audit.spec.ts`, add `/profile/ratings` to `pages`. For `playwright.config.ts`, extend the `ratings` project match array without touching other projects. Recheck that upstream has not added a table named `user_ratings`, a route under `/api/v1/my/ratings` or a `routes/profile` rule that sits above ours. Keep every new SQL or API rule in fork files so conflicts stay one-line re-applies.

### Design System and Code Skill
- Update `design-system/pages/pages.json` with the route `/profile/ratings`, folder `profile/ratings`, name `Still to rate`, code pattern for the page and screenshots pattern for the four PNG files.
- Create `design-system/pages/profile/ratings/README.md` in the fixed page shape from `011-page-docs-main` and four real pictures under `design-system/pages/profile/ratings/screenshots/`: `desktop-light.png`, `desktop-dark.png`, `phone-light.png`, `phone-dark.png`.
- Update `design-system/pictures.json` with the picture hashes and sources.
- Update `design-system/guides/routes.md` for the new route count and route row.
- Update `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `references/frontend/routes-and-guards.md`, `references/frontend/i18n-and-messages.md`, `references/frontend/testing-and-checks.md` in the same commit.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/ratings/still`. Why: it only reads.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile/ratings` with the Still to rate rows, desktop with ten buttons and phone with `Rate`.
- Rating history on phone and desktop.
- The row that leaves after a press with its toast.
- States: loading, partial answer, load failed, nothing to rate, watch history off, not linked, a title not on the server and a Kid.

Example screens, what to take from each:

- `context/inspiration/phone/Goodreads - Shelf detail - 02.webp`: one row per title with your score.
- `context/inspiration/phone/IMDb - Ratings - 03.webp`: poster, name, score and date on a row.
- `context/inspiration/phone/IMDb - Ratings - 02.webp`: an empty page that says what to do.
- `context/inspiration/phone/Letterboxd - Diary - 02.webp`: dense rows that stay calm.
- `context/inspiration/phone/Apple Podcasts - Ratings and reviews - 02.webp`: a history list with date and score.
- `context/inspiration/phone/IMDb - Rating a movie - 02.webp`: the question for one title with little around it.
- `context/inspiration/phone/Goodreads - Rating a book (Onboarding) - 02.webp`: scoring many titles one after another.
- `context/inspiration/desktop/Netflix - Viewing activity - 03.webp`: date, title and score per row, changed in place.
- `context/inspiration/desktop/Netflix - Viewing activity - 01.webp`: the way into the two histories.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the four routes, `RatingSheet`, `ProfilePlays` and design system scripts. Implementation adds the backend route, tests, wiring, scope and part rows, regenerates snapshots, then adds the client, page, route map, tests, page docs and skill updates. Verification runs the Go, structure, frontend, phone audit, design system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. Build and test the web app from a clone whose path has no spaces, because `app/frontend/scripts/precompress.mjs` and the `server-words` check read an encoded path and fail on a path with spaces.

| Command | Expected result |
|---|---|
| `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs -run 'Still|Rating|OpenAPI|Part|Permission')` | Exits 0 and covers aired and unaired episodes, finished seasons and titles outside the Library. |
| `(go test ./app/backend/internal/core/parts -run TestEveryScreenHasAPart)` | Exits 0. |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | Exits 0, including `TestRouteTableUnchanged` and `TestFileSizeCap`. |
| `(npm --prefix app/frontend run build)` | Exits 0, including the banned word check. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run test)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=ratings)` | Exits 0 and runs the ratings, still-to-rate and prompt specs. |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | Exits 0 and covers `/profile/ratings` at 360 and 390 pixels. |
| `(node design-system/scripts/check.mjs)` | Exits 0. |
| `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` | Prints `ok`. |

The full Go suite needs `make test` with its 25 minute limit and is not needed for this phase alone. The structure check command includes `-tags structure`, as the HolyArrs docs use.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Earlier phases in this topic: `specs/012-f07-personal-ratings/002-ratings-table-store/`, `003-ratings-api/` and `004-score-tile-and-sheet/` for the table, store, routes, permissions, wiring, `RatingSheet` and message prefix.
- Feature 1 phase `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays` and `WatchedBy`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.
- Feature 8 phase `specs/013-f08-personal-profile/003-own-profile-first-cut/` owns the `/profile` page and its link to Still to rate with its number, as shared decisions section 6 item 38 says. This phase builds no `/profile` link.
- Design system phase `specs/002-holyarrs-design-system/011-page-docs-main/` for the page README shape, pictures, `pictures.json` and `check.mjs`.
- Code skill phase `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the `add-a-page.md` recipe.
- Existing Go imports only: `requests` may import `accounts`, `mediafiles`, `mediaservers` and `metadata`, and receives `Details` and `KidAllowed` callbacks from `cmd/holyarrs`. No new Go module or npm package.
- Playwright, Vitest, the design system scripts and the skill root installed by earlier phases.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the still route returns wrong items, a Kid sees a hidden title, the page blocks a later phase, or a check fails in a way that cannot be repaired in place before commit. Revert the commits of this phase with `git revert <commit>`. No table or column is added or changed, so no schema rollback is needed. Rating rows saved by the page stay in `user_ratings` for phases `003-ratings-api` and `004-score-tile-and-sheet`. Reverting removes the `/profile/ratings` page, the `StillToRateList.svelte` file, the route row, the screen owner, the route map rule, the regenerated snapshots and the design system and skill edits. If only the docs or pictures are wrong, restore those files from the previous commit and rerun `(node design-system/scripts/check.mjs)`.
<!-- /ANCHOR:rollback -->

---

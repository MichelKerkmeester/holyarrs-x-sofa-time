---
title: "Implementation Plan: Phase 7: year-and-past-cards"
description: "Add two read routes for past months and years, and the row, lines and tiles on Viewing activity."
trigger_phrases:
  - "year and past cards plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: year-and-past-cards

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, TypeScript 6, Svelte 5 runes |
| **Framework** | `mediaservers` module and SvelteKit |
| **Storage** | None new. Reads plays and `user_month_summaries`. |
| **Testing** | Go tests, Vitest, Playwright `month`, phone audit, design system check |

### Overview
Serve past months and years from the same rules as the month, then draw the lower half of the picture.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(make test && npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=month)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Monolith read routes

### Key Components
- **Shaped by**: the Apple Music recap page (month cards and a year card on one page, the running period saying when it is ready), the YouTube Music recap with too little data (it says so) and the Goodreads year cover (year, name and totals together).
- **`store_wrapped.go`**: `readWrapped(ctx, userID, view, loc, now)` calls `h.readMonths(ctx, userID, view, loc, time.Time{}, time.Time{})` of phase 002 once. It reads no plays itself. For an unlimited view a month from `StoredMonths` with `sources_gone = 1` and more plays than the live one replaces the live one, also when the live read has no such month. A year adds up its months, the running month included: totals (`estimated` when any is), `about_hours` from the summed `watch_ms`, the per-show and per-genre counts that each `MonthAnswer` keeps, then top show, top genre and busiest day with the tie rules of phase 002. A stored month adds what the spec's open questions say. `months` in the answer holds only ended months; `years` holds every year with a play, `ready` false for the running one.
- **`routes_wrapped.go`**: `wrappedRoutes(m)`, registered from `routes.go` before the vault guard.
- **`accounts/scopes_wrapped.go`**, **`core/parts/table_fork.go`**: a new scopes file (shared decision 10) and rows in the `init()` of this topic in the one fork parts file (shared decision 85).
- **`wrapped.svelte.ts`**: `loadWrapped(tz)`, `loadYear(year, tz)`, `rowCards(data, today)` with the order: two newest months, the year card of the third place, older months, other past years newest first. The third place holds the running year (locked), or in January the year just ended when it has plays. In January the locked card of the new year is left out.
- **`WrappedRow.svelte`**: a heading `Wrapped` and a list in a horizontal scroll row (scroll snap, two and a bit cards at desktop width as the picture, one and a bit on the phone). Each open card is one button named "{name}, {counts}" plus "New" when marked. It shows the backdrop through `sized(url, 'backdrop')` with `loading="lazy"`, a gradient, kind word, name and counts, and a plain ground without a backdrop. The locked card is not a button and reads "Your {year}, ready on 1 January". Tab moves card to card and the row follows the focus. A pressed card is busy while its month or year loads (`GET /api/v1/my/month` or `.../wrapped/{year}`), then opens `WrappedCard`; a failure toasts `openFailed` and leaves the row. Loading the row shows card skeletons; a failed read shows `LoadError` with retry in its place while the month, lines and tiles stay. No cards: `firstWrapped`.
- **`EarlierMonths.svelte`**: lines under the panel, placed by `ViewingActivity`: the two calendar months before the shown month, each only when `months` has it, then the total of the shown month's year. Full layout only, as the phone picture has none. Nothing is drawn while the wrapped read runs or when it failed.
- **`ProfileTiles.svelte`**: tiles with `Icon`, label and count, and a prop `onratinghistory`. A list of links and one button, in a grid of six columns, three on the phone. Counts load each on their own. Personal lists counts the entries of `api.get('/my/lists')` with `kind: 'personal'` and `owner_id` 0 (own lists, not the Watchlist). Still to rate uses `total` of `api.get('/my/ratings/still?limit=1&tz=...')` only when `complete` is true, and asks again up to five times when not, as the list of `012/005` does. Saved filters and Top rated are not drawn while `partOff('movies')`. Rating history uses `api.get('/my/ratings?limit=1')` (`total`, never the length of `ratings`, which stops at 100 by default). Links: `/settings/watched-history`, `/lists`, `/profile/ratings`, the Rating history sheet through `onratinghistory` (a button, not a link), `/library?kind=movie&panel=filters`, `/library?kind=movie&sort=score&dir=desc`. Lists fields are those of `009/list-crud-api`.
- **`routes/library/+page.svelte`**: `let sortOpen = $state(page.url.searchParams.get('panel') === 'filters')`.
- **Rating history**: `RatingHistory` of `012/005` from `lib/requests/index.ts`. Add that one export line if `012/005` has not. `ViewingActivity` passes `onratinghistory` to the tiles. `routes/profile/viewing/+page.svelte` and `lib/profile/ProfileView.svelte` hold the open state and mount the sheet, because `lib/mediaservers` may not import `lib/requests`. The props of the sheet are read from `012/005` when built.
- **Code skill**: add what the routes teach to `references/recipes/add-a-route-and-permission.md`. No recipe per feature (shared decision 76).
- **Messages**: under `mediaservers.month.`.

| Key | English |
|-----|---------|
| `wrappedRow.title`, `.monthly`, `.yearly` | `Wrapped`, `Monthly`, `Yearly` |
| `wrappedRow.yourYear`, `.new`, `.readyOn` | `Your {year}`, `New`, `Ready on 1 January` |
| `wrappedRow.counts` | `{episodes}, {movies}` (each from the count keys of phase 003) |
| `wrappedRow.firstWrapped` | `Your first Wrapped is ready when {month} ends.` |
| `wrappedRow.openFailed` | `Could not open this Wrapped. Try again.` |
| `wrapped.whoseYear`, `wrapped.mineYear` | `{name}’s year`, `My year` |
| `tiles.history`, `.lists`, `.still` | `Watched history`, `Personal lists`, `Still to rate` |
| `tiles.ratings`, `.filters`, `.topRated` | `Rating history`, `Saved filters`, `Top rated` |
| `tiles.count` | `({n})` |

A year view has the five pages of phase 004 with the year as heading; the busiest day shows with its weekday, day and month.

### Route contract

Both: `NeedSignedIn`, scope read, part `Media`, plugin `closed`, no user id, Kid view `accounts.KidMax(r)`.

| Route | Request | Answer |
|-------|---------|--------|
| `GET /api/v1/my/wrapped` | `tz` optional, default `UTC` | `{months: [{month, episodes, movies, backdrop}], years: [{year, episodes, movies, backdrop, ready}]}` |
| `GET /api/v1/my/wrapped/{year}` | `tz` | `{year, totals: {plays, episodes, movies, watch_ms, estimated}, summary}` with the summary of phase 002. 404 unless the year ended and has plays |

A bad year or zone is 400. The zone rules and lookup limit are those of phase 002.

### Upstream files and repin conflict
Upstream files edited: `mediaservers/routes.go`, `library/+page.svelte`, `lib/requests/index.ts`, `plugin_scopes.json`, the message file and generated files. Re-add the lines and regenerate.

### Data Flow
`ViewingActivity` calls `loadWrapped` once and feeds the row and the lines. A card loads its own month or year on tap.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/wrapped`, `GET /api/v1/my/wrapped/{year}`. Why: it only reads.

### CLI place

Both routes get their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. The reference is `sk-cli--holyarrs/references/commands.md` and the test is `fork/holyarrs-cli/wrapped_test.go`. They get no short command (shared decision 122). Group `see`, so they run at once. No short command.
### Mockups

Round `feature-09` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `014/007`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Viewing activity with the earlier months, the year line, the Wrapped row and the six tiles. States: loading, error, no finished month, filled, "New" mark, locked year, open year in January, Kid.
- Year view of Wrapped with its actions.
- The Rating history sheet opened from its tile.
- The same block on the phone profile page.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Apple Music - Filtering replay - 03.webp`: a year card on top of the recap page.
- `context/inspiration/phone/Spotify - Wrapped - 02.webp`: a large card with a chip that makes the recap easy to find.
- `context/inspiration/phone/Goodreads - 2025 year in books - 02.webp`: year cover with the year and two totals.
- `context/inspiration/phone/Airbuds Widget - Weekly recap - 02.webp`: a line that says when the next one arrives.
- `context/inspiration/desktop/Apple Music - Replay monthly - 06.webp`: large year card closing the page.
- `context/inspiration/desktop/Apple Music - Replay monthly - 02.webp`: the running month says it is still in progress.
- `context/inspiration/phone/Fable - Profile (2) - 03.webp`: year card with best streak and a chart.
- `context/inspiration/phone/IMDb - Profile - 03.webp`: count tiles that lead to ratings and lists.
- `context/inspiration/phone/Letterboxd - Member profile - 03.webp`: one row per section with its count.
- `context/inspiration/phone/Fable - Profile (2) - 04.webp`: earlier months read at a glance.
- `context/inspiration/desktop/YouTube - History - 01.webp`: history and lists rows with View all on desktop.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`. Setup confirms the parts and routes it builds on. Implementation adds routes, parts, page, tests and docs. Verification runs Go, frontend and document checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Commands run from the root of the repository.

- `(go test ./app/backend/internal/mediaservers -run 'TestWrapped')` with a fixed `now`.
- `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)`
- `(make test)`
- `(npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=month && npm --prefix app/frontend run test:e2e:phone-audit)`
- `(node design-system/scripts/check.mjs)`
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `014/wrapped-card`, `014/save-and-share-image`, `014/stored-month-summaries`.
- `006/watched-history-page`, `009/list-crud-api`, `009/lists-and-list-page`, `012/ratings-api`, `012/still-to-rate` (the routes and the `RatingHistory` sheet).
- No new Go module or npm package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a card shows another person's or a hidden title, a tile leads to an error, or the Library page changes without `?panel=filters`. Revert the phase commit and regenerate the route files. No table or stored data changes.
<!-- /ANCHOR:rollback -->

---

---
title: "Implementation Plan: Phase 2: month-read-api"
description: "Add read-only personal month and day routes to the mediaservers module. The handler parses month and time zone, reads the one reader of Feature 1 and exact playback days, filters for Kids, buckets in Go and returns daily totals plus a summary."
trigger_phrases:
  - "personal month read api plan"
  - "my month route plan"
  - "month buckets and summary plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: month-read-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5 (`go.mod:3`) |
| **Framework** | Standard `net/http` mux with the HolyArrs `webserver` and `database` helpers |
| **Storage** | Reads `user_plays` through Feature 1 and the existing `plex_playbacks`. No new table. |
| **Testing** | Go `testing`, `database.Open(t.TempDir(), ...)` and `httptest` |

### Overview
Add `GET /api/v1/my/month` and `GET /api/v1/my/month/day` in `mediaservers`. They return one person's month with day buckets and summary, and the titles of one day, in the zone the browser names. Prove it with Go tests and refresh the route snapshots.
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
- [ ] `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/... && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestNoBannedWords' && go test -tags structure ./app/backend/tools/structurecheck)` exits 0 with every listed package `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Monolith (mediaservers module route and store)

### Key Components
- **`routes_month.go`**: `func (h *Handlers) monthRoutes(m)`, `month(w, r)` and `monthDay(w, r)`. Takes the caller from `webserver.From(r.Context())`. Adds the field `MonthGenres func(ctx context.Context, kind, tmdbID string) []string` to `Handlers`.
- **`store_month.go`**: the answer structs and three functions. `monthPlays(ctx, userID, view, loc, from, to) ([]monthPlay, error)` is the only place that reads the sources (plays, own marks, playback rows), drops doubles and filters for the view. `readMonths(ctx, userID, view, loc, from, to) ([]MonthAnswer, error)` calls it once and returns one answer per month with a play, oldest first. A zero `from` or `to` is no bound. Each `MonthAnswer` also keeps, in unexported fields that are not sent, the play count of every show and every genre of that month, so phase 007 can add months into a year. `readMonth(ctx, userID, view, month, loc)` calls it with the month bounds and returns that month, or an empty answer. `view` is `accounts.KidMax(r)`. Phases 006 and 007 call `readMonths` without a request, so no month is worked out in two ways.
- **`month_day.go`**: `readDay(ctx, userID, view, date, loc) (DayAnswer, error)` calls `monthPlays` with the bounds of the month of `date`, so doubles come out as in the month, then keeps the plays whose local date is `date` and groups them by title with the key of the top show rule, movies and shows apart.
- **`month_viewings.go`**: pure functions `viewings(rows, length)` and `dropDoubles(reader, viewings)`.
- **`routes.go`**: call `h.monthRoutes(m)` before the `h.Vault == nil` return (`mediaservers/routes.go:43-46`).
- **`cmd/holyarrs/routes.go`**: set `MonthGenres` from `TMDB.Details` (`metadata/details.go:176`), through the same cache as the title lookup of feature 8.
- **Route maps**: for both routes, `accounts/scopes_month.go` adds `RoutePerms` and `ReadRoutes`, `core/parts/table_fork.go` adds `routeOwners`, `plugin_scopes.json` adds them to `closed`. `scopes.go` and `core/parts/table.go` are at 800 lines (shared decision 10).

### Route contract

`GET /api/v1/my/month`, `month` required `YYYY-MM`, `tz` optional IANA name, absent or empty means `UTC`. A year below 1900 or above 9999 is 400. Permission `NeedSignedIn`, scope read, part `Media`. No user id is read.

| Field | Type | Meaning |
|-------|------|---------|
| `month`, `timezone` | string | The accepted values |
| `history_enabled` | bool | `WatchHistoryOn` (`mediaservers/store_watch.go:26`) |
| `exact_days` | bool | False when any counted play is a synced last watched date, also from Trakt or Simkl |
| `source` | string | `"plays"` here. Phase 006 adds `"stored"`. |
| `days` | array | `{date, plays, episodes, movies, watch_ms, estimated}` for days with a play |
| `totals` | object | `{plays, episodes, movies, watch_ms, estimated}` |
| `summary` | object | `{episodes, movies, watch_ms, about_hours, top_show, busiest_day, top_genre}` |
| `summary.top_show` | object or null | `{kind, tmdb_id, ref, title_id, title, plays, poster, backdrop}`, empty strings when not known |
| `summary.busiest_day` | object or null | `{date, plays}` |
| `summary.top_genre` | string | `""` when no title has a genre |

`about_hours` is `(watch_ms + 1_800_000) / 3_600_000`.

### Day route contract

`GET /api/v1/my/month/day`, `date` required `YYYY-MM-DD`, `tz` as above. Permission, scope, part, plugin and Kid rule are those of the month route. No user id is read.

| Field | Type | Meaning |
|-------|------|---------|
| `date`, `timezone` | string | The accepted values |
| `history_enabled` | bool | As the month route |
| `exact_days` | bool | False when a play of this day is a synced last watched date |
| `total` | int | All plays of the day, also those left out by a cap |
| `titles` | array | At most 100, ordered by the first play of the day, then name |
| `more_titles` | int | Titles not listed |
| `titles[]` | object | `{kind, tmdb_id, ref, title_id, title, poster, plays, items, more_items}`. `title_id` 0 means not on the server. Unknown names and pictures are empty strings |
| `titles[].items` | array | At most 50, ordered by `watched_at`, then season and episode: `{season, episode, episode_name, watched_at}`. One per play |

- Numbers: for a Library episode, `season` and `episode` are the display numbers of `displayNumbers` in `plays_merge.go`, and `episode_name` comes from `mediafiles.EpisodesOfTitle`. Outside the Library they are the source numbers without a name. A movie has 0 and 0. A show viewing with an unknown episode has `episode` 0.
- `watched_at` is UTC in `database.TimeLayout`.
- Lookups run only for the titles of the day, with the limits of the month route.
- A day of an erased, stored month reads live and is empty. Phase 006 changes no day answer.

### Reading rules
- Month bounds: `start := time.Date(year, month, 1, 0, 0, 0, 0, loc)`, `end := start.AddDate(0, 1, 0)`. Bucket by `t.In(loc)`. No fixed 24 hour loop.
- Reader: `ProfilePlays(ctx, q, userID, from, to, loc, title)` from `006/synced-join-and-dedupe`, with `from = start.Add(-24*time.Hour)`, `to = end.Add(24*time.Hour)` and the requested zone as `loc`. The extra day lets a playback viewing at a month edge find its double. Drop `Hidden` and entries with a zero `WatchedAt` (the reader returns undated synced rows when no bound is set), and keep only entries in `[start, end)` after the double rule. With bounds of zero, pass zero bounds to the reader and read all playback rows. Own, synced, imported and Kodi rows are the reader's job (shared decision 45). The exact form is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`.
- Own mark: an entry is own when its `ProfilePlay` has `Own` true (shared decision 88). No second read of the own plays.
- Kid rule: a Library title is checked with its kind and rating from `mediafiles.TitleBriefs`, a title outside it with the rating of `h.ProfileTitle`. Both go through `view.Allows(kind, rating)`, as `006/personal-plays-api` does. An unknown rating fails only under an age limit (`view.Max`). A hidden part drops only its own kinds. `view.Limited()` never means Kid.
- Running time: the matched episode in `mediafiles.EpisodesOfTitle`, else `titles.runtime_minutes` through `mediafiles.LoadTitle`, else the lookup, else 0. `estimated` is true for every play.
- Names and art: Library title first, else the lookup, else the stored playback title, else empty. Never invent a name.
- Plays: every kept entry is one play, also a rewatch and a special of season 0. `episodes` counts plays of shows and `movies` plays of movies, so `plays` is their sum.
- Lookups: ask `h.ProfileTitle` and `MonthGenres` once per distinct title of the request, at most 6 at a time. The HTTP routes give `readMonths` a context with an 8 second limit for lookups; the jobs of phase 006 add none. A title that did not answer keeps empty names, no minutes and no genre. A view with an age limit (`view.Max`) drops it, because its rating is unknown.
- A play without a date has a zero `WatchedAt` and is on no day, as in the bullet Reader.
- Zone: `time.LoadLocation` (the binary carries the zone data, `cmd/holyarrs/tzdata.go:7`). Refuse `Local`.
- Top show: group by `title_id`, else `tmdb_id` or `ref`, else the lowercased stored title before ` · ` (shared decision 61). A text group joins a key group of the same name. Order by plays descending, then name, then key.
- Busiest day: plays descending, then date.
- Top genre: each play counts once for each genre of its title (`titles.genres`, else `MonthGenres`). Order by count descending, then name.

### Playback viewings
- Rows: `plex_playbacks` with `ended_at IS NOT NULL`, for the pairs of `accountsOf` (`watched_mine.go:121`) on servers where `monitorsPlayback(kind) && MonitorPlayback`, with `started_at` from 7 days before `start` to 7 days after `end`.
- Length: `duration_ms`, else the running time of the title. A Tautulli import has `duration_ms` 0 (`store_tautulli.go:45-47`). No length: the row does not count.
- Chain: rows of one `media_server_id`, `account_key` and `item_key` in start order. A row joins the open chain when it starts within 7 days after the chain was last seen and its `position_ms` is not lower than the chain's. A chain that is already watched takes a further row only within 24 hours and only when that row's `watch_ms` is under half the length.
- Watched: the larger of the highest `position_ms` and the sum of `watch_ms` is at least 80 percent of the length. The date is `started_at` of the row that reached it. Count it in the month of that date.
- Episode: match the stored title after ` · ` with the episode names of the title. Unknown stays unknown.
- Doubles: one to one, same title (and same episode when both know it), dates within 24 hours. An own play wins and the viewing is dropped. A viewing wins over a synced last watched entry. Further viewings stay, so rewatches count.

### Upstream files and repin conflict
Upstream files edited: `mediaservers/routes.go`, `cmd/holyarrs/routes.go`, `plugin_scopes.json`, `route-table.txt`, `openapi.json`, `docs/dev/api-routes.md`. On a conflict in `fork/repin.sh`, re-apply the one-line entries on the new file, then run `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`.

### Data Flow
Request, `NeedSignedIn`, parse, reader plays and playback rows, viewings, doubles, Kid filter, lookups, buckets and summary, `webserver.WriteJSON`. Lookups run outside any write transaction.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/month`, `GET /api/v1/my/month/day`. Why: they only read.

### CLI place

Both routes get their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. The reference is `fork/sk-cli--holyarrs/references/commands.md` and the test is `fork/holyarrs-cli/month_test.go`. They get no short command (shared decision 122). Group `see`, so they run at once.
### Mockups

No mockup needed: this phase changes no screen.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`. Setup confirms the two dependencies. Implementation adds the rules, store, route and registrations. Verification runs the Go tests, structure check, vet and `make test`.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from a clone path without spaces. Each must exit 0.

- `(go test ./app/backend/internal/mediaservers/...)` prints `ok` for the package. It covers the playback viewing rules, top show, genre and art, request validation, own rows only, hidden and over-limit Kid rows, watch history off, empty month, time zone boundaries, DST 23-hour and 25-hour days, rewatches, deleted titles, summary tie rules, duration estimates, `about_hours`, exact `plex_playbacks` plays, the last-watched fallback with `exact_days: false` and the double rule. `month_day_test.go` covers the day request, shape, time zone, undated plays, Kid, the caps and that every day total equals the month answer.
- `(go test ./app/backend/internal/accounts/...)` prints `ok`. It covers the scope and plugin closed-list tests. `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0 for the two new closed entries.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestNoBannedWords')` prints `ok`. It proves OpenAPI and hidden-route checks pass.
- `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`. It proves the route table and module rules pass.
- `(go vet ./...)` exits 0.
- `(make test)` exits 0 with the Makefile's 25 minute timeout, per `docs/dev/testing.md:51`.
- Regenerate after code edits: `(go test -tags structure ./app/backend/tools/structurecheck -update)`, `(go generate ./app/backend/cmd/holyarrs)` and `(go run ./app/backend/tools/apidoc)`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go 1.27.5 from `go.mod`. No new Go package.
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` (shared decision 78).
- `005/fork-feature-commands`, the last phase of topic 005 (shared decision 117).
- `006/synced-join-and-dedupe`: `ProfilePlays`.
- `013/own-profile-first-cut`: `h.ProfileTitle`, `AllowedTitleIDs`.
- Existing `plex_playbacks`, `accountsOf`, `monitorsPlayback` (`playback.go:160`), `mediafiles.TitleBriefs`, `LoadTitle`, `EpisodesOfTitle`.
- A built web app from a clone path without spaces when tests serve web files.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a month answer fails a Verify line, leaks another person's play, exposes an over-limit Kid play or breaks a route snapshot. Run `git revert <phase-commit>` from the repository root, or restore the edited upstream files, delete the new files of this phase and take the two routes out of the CLI. There is no table, migration or stored data to undo. Regenerate the three snapshot files after a manual revert so the removed route disappears from them.
<!-- /ANCHOR:rollback -->

---

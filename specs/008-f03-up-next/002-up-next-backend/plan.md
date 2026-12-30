---
title: "Implementation Plan: Up next backend"
description: "Add GET /api/v1/my/up-next with a watch-row store in mediaservers and a batched episode helper in library, then wire permission, scope, part owner, Kid filter and generated docs."
trigger_phrases:
  - "up next backend plan"
  - "my up-next route plan"
  - "phase 2 up next backend plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: up-next-backend

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, standard `net/http` mux, SQLite through `database.Store` |
| **Framework** | HolyArrs backend modules `library` and `mediaservers`, with core `webserver`, `parts`, `accounts` and `metadata` |
| **Storage** | Existing HolyArrs 1.4.26 tables only. No new table and no migration |
| **Testing** | Go tests beside each new file, `TestOpenAPIGenerated`, `apidoc`, structurecheck with `-tags structure`, and `make test` |

### Overview
Add one signed-in read route, `GET /api/v1/my/up-next`, in a new `mediaservers/routes_upnext.go`. `mediaservers/store_upnext.go` reads this person's watch rows and `library/upnext.go` turns them into next aired episodes, counts, poster links and main Slot states in one batched read. Prove it with library, store and handler tests, the route permission and scope tests, Kid tests and the generated snapshot checks.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `GET /api/v1/my/watched` stands at `app/backend/internal/mediaservers/routes.go:68` and `app/backend/internal/accounts/scopes.go:112`.
- [ ] The watch tables and `calendarState` stand at `app/backend/internal/core/database/migrations/main/` and `app/backend/internal/library/calendar.go:150`.
- [ ] The external function wiring `a.kidMax` and `a.allowedTitleIDs` stands in `app/backend/cmd/holyarrs/mediafiles_wiring.go` and `app/backend/cmd/holyarrs/discover_wiring.go`.
- [ ] `go build ./...` exits 0 before the change.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/library/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` exits 0.
- [ ] `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test ./app/backend/tools/apidoc/...)` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] `(make test)` exits 0 within its 25 minute limit.
- [ ] Docs updated (spec/plan/tasks) and code skill checks pass.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered read route with a module border.

### Key Components
- **`mediaservers/routes_upnext.go`**: Handler `myUpNext` reads the signed-in person from `webserver.From(r.Context())`, calls the store, applies the Kid filter and writes JSON. It follows `myWatched` at `app/backend/internal/mediaservers/watched_mine.go:182-190`.
- **`mediaservers/store_upnext.go`**: `UpNextBy` reads `links/watch_history`, linked media server accounts, Trakt, Simkl and owner Kodi and local marks into `map[int64]library.UpNextWatch`, then builds `UpNextAnswer`. It runs SQL only on the watch tables and reads library data through `library.UpNext`.
- **`library/upnext.go`**: `UpNext` reads titles, aired regular episodes and main Version Slot states for the watched title ids. It picks the next aired item, counts `watched`, `total` and `left`, chooses display numbers and builds the poster link. It reuses `calendarState` at `app/backend/internal/library/calendar.go:150`.
- **`mediaservers/routes.go`**: Adds `KidMax` and `AllowedTitleIDs` fields on `Handlers` with the same types as `discover/routes.go:34-35` and `discover/routes.go:74-77`, and registers `GET /api/v1/my/up-next` beside line 67.
- **`cmd/holyarrs/routes.go`**: Sets `a.media.KidMax = a.kidMax` and `a.media.AllowedTitleIDs = a.allowedTitleIDs` in `buildHandlers` after the media handler is built at line 99.
- **`accounts/scopes_upnext.go`, `core/parts/table_fork.go`, `accounts/plugin_scopes.json`**: The new file `scopes_upnext.go` and a new `init()` in `table_fork.go` add permission `NeedSignedIn`, the `ReadRoutes` entry and part owner `Media`. `plugin_scopes.json` lists the route as closed. `accounts/scopes.go`, `accounts/scope_routes.go` and `core/parts/table.go` stay unedited at their line cap.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None new. Feature 1 owns `migrations/fork/` and the own-plays and hidden-plays tables in `specs/006-f01-watched-history/`. This phase defines no table and adds no column. |
| Table columns and types | Read-only from the tables in the next table. No write statement and no schema change. |
| Route methods | `GET /api/v1/my/up-next`. No other method. |
| Request and answer fields | No request body, query parameter or path parameter. Answer fields are listed below. |
| Permission | `webserver.NeedSignedIn` in `accounts.RoutePerms` inside the new `app/backend/internal/accounts/scopes_upnext.go` `init()`, using the same value as `my/watched` at `scopes.go:112`. Unlisted routes are owner only, so the route must have its line. |
| Scope | `read`. Add the route to `ReadRoutes` in the same `scopes_upnext.go` `init()`, using the same value as `my/watched` at `scope_routes.go:319`. A GET missing there falls to admin scope through `RouteScope` at `scope_routes.go:246-261`. |
| Part owner | `Media` in `routeOwners` inside a new `init()` of `app/backend/internal/core/parts/table_fork.go`, using the same owner as `my/watched` at `table.go:525`. |
| Plugin list | `GET /api/v1/my/up-next` in the `closed` array of `app/backend/internal/accounts/plugin_scopes.json`. `TestEveryRouteMappedOrClosedForPlugins` checks it at `accounts/plugin_scopes_test.go:15-20`. |
| Kid rule | Handler calls `h.KidMax(r)`. When `max.Limited()` is true (an age limit or a hidden part, so it does not mean Kid) it collects show `title_id` values and calls `h.AllowedTitleIDs(ctx, max, ids)`, then keeps only allowed shows. `Allows` drops a show without a known rating only under an age limit (`view.Max`), and a hidden part drops only its own kinds, as `discover/calendar.go:113-129` does. An owner or admin gets an unlimited `metadata.View` from `accounts.KidMax` at `accounts/kid_max.go:14-24`. When a limit is active and `AllowedTitleIDs` is nil the handler returns an internal error instead of leaking shows. |
| Component names | Go handler `myUpNext`. Store function `UpNextBy`. Library function `library.UpNext`. Types `UpNextAnswer`, `UpNextShow`, `UpNextEpisode`, `UpNextWatch`, `UpNextPair`. |
| Message files | None. The backend sends state codes, not page words. Phase 003 maps state codes to words in `app/frontend/src/lib/core/i18n/messages/en/watch.json`. |

### Read Tables and Columns

| Table | Columns read and types | Use |
|---|---|---|
| `watch_state` | `media_server_id INTEGER`, `account_key TEXT`, `title_id INTEGER`, `kind TEXT`, `season INTEGER`, `episode INTEGER`, `last_watched_at TEXT` nullable | Linked media server accounts and owner Kodi account `kodiAccount`. |
| `trakt_watch_state` | `user_id INTEGER`, `title_id INTEGER`, `kind TEXT`, `season INTEGER`, `episode INTEGER`, `last_watched_at TEXT` nullable | The person's Trakt rows by `user_id`. |
| `simkl_watch_state` | `user_id INTEGER`, `title_id INTEGER`, `kind TEXT`, `season INTEGER`, `episode INTEGER`, `last_watched_at TEXT` nullable | The person's Simkl rows by `user_id`. |
| `watched_local` | `title_id INTEGER`, `season INTEGER`, `episode INTEGER`, `watched INTEGER` (0 or 1), `last_watched_at TEXT`, `updated_at TEXT` | Owner only, through `localWatches`. An unwatched mark removes a pair unless `playedSince` finds a later server play. |
| `titles` | `id INTEGER`, `kind TEXT`, `name TEXT`, `year INTEGER` nullable, `artwork TEXT` (JSON list), `source_ids TEXT` (JSON map), `backdrop TEXT`, `logo TEXT`, `genres TEXT` (JSON list), `episode_group_id TEXT` nullable, `keep_up_to_date INTEGER`, `state TEXT` | Show name, year, poster source, backdrop, logo, genres, show key ids, display order and the `state != 'removed'` filter. |
| `items` | `id INTEGER`, `title_id INTEGER`, `kind TEXT`, `numbers TEXT` (JSON with `season`, `episode`, `alt_season`, `alt_episode`), `name TEXT` nullable, `air_date TEXT` nullable, `air_day TEXT` nullable, `dropped_at TEXT` nullable, `keep_up_to_date INTEGER` | Aired regular episode candidates, next item and counts. |
| `slots` | `item_id INTEGER`, `version_id INTEGER`, `state TEXT`, `file_id INTEGER` nullable | Main Version Slot state through `calendarState` at `library/calendar.go:150`. |
| `versions` | `id INTEGER`, `title_id INTEGER`, `is_main INTEGER` | Main Version lookup for the Slot query. |
| `files` | `id INTEGER`, `state TEXT` | Missing-file check inside `calendarState`. |

### Answer Fields

| Level | Field | Go type and JSON type | Meaning |
|---|---|---|---|
| Top | `enabled` | `bool`, boolean | True when owner setting `links/watch_history` is `on`. False returns empty shows in this phase. Phase 008 adds own-play rows with `enabled:false`. |
| Top | `linked` | `bool`, boolean | True when the person has a linked media server account here, or Trakt, Simkl or owner Kodi rows, as `WatchedBy` sets it at `watched_mine.go:35-77`. Owner Kodi history also sets `linked` true. |
| Top | `days` | `int`, number | Split days reported to the client. This phase sends the default `30`. Phase 005 reads the saved setting. |
| Top | `shows` | `[]UpNextShow`, array | Always `[]` when empty, never null. |
| Show | `title_id` | `int64`, number | Library title id. |
| Show | `tmdb_id` | `string`, string omitted when empty | TMDB id from `titles.source_ids`, using the same numeric rule as feature 1 `playTarget`. Empty when absent. |
| Show | `ref` | `string`, string omitted when empty | Fallback key `source:id` from the first non-empty of `tvmaze`, `tvdb`, `imdb` in `titles.source_ids`. Empty when absent. |
| Show | `name` | `string`, string | Title name. |
| Show | `year` | `*int`, number omitted when nil | Title year when known. |
| Show | `poster` | `string`, string omitted when empty | Stored poster as a link. `poster:<name>` becomes `/api/v1/artwork/<name>` with `url.PathEscape`, following `library/artistpictures.go:163`. Other values stay as they are. |
| Show | `backdrop` | `string`, string omitted when empty | `titles.backdrop` as stored, as the Calendar sends it. |
| Show | `logo` | `string`, string omitted when empty | `titles.logo` as stored. |
| Show | `genres` | `[]string`, array omitted when empty | `titles.genres`. The Up next page filters on it. |
| Show | `single_season` | `bool`, boolean | True when every aired regular item of the show has display season 1. Cards then show "E3" without the season. |
| Show | `next` | `UpNextEpisode`, object | Always present because shows without a next aired item are dropped. |
| Show | `left` | `int`, number | `total - watched`. |
| Show | `watched` | `int`, number | Aired regular items of this show with a watch row for this person. |
| Show | `total` | `int`, number | Aired regular items of this show in the Library. |
| Show | `last_watched_at` | `*string`, string or null | Newest `last_watched_at` across this person's watch rows for the show. |
| Next | `item_id` | `int64`, number | Library item id of the next episode. |
| Next | `season` | `int`, number | Display season. Alt season when `episode_group_id` and both alt values exist, else raw season. |
| Next | `episode` | `int`, number | Display episode under the same rule. |
| Next | `tmdb_season` | `*int`, number omitted when absent | Raw TMDB season from `items.numbers` `$.season`. |
| Next | `tmdb_episode` | `*int`, number omitted when absent | Raw TMDB episode from `items.numbers` `$.episode`. |
| Next | `name` | `string`, string | Episode name. Empty when nil or `TBA`, as `library/calendar.go:487-489` does. |
| Next | `air_date` | `string`, `YYYY-MM-DD` | The air day of the next item, as the Selection Rules define it. Display only. |
| Next | `state` | `string`, string | Main Version Slot state from `calendarState`. Empty string when no Slot exists, which the client reads as not on the server. |
| Next | `keep_up_to_date` | `bool`, boolean | `item.keep_up_to_date && title.keep_up_to_date`, as the Calendar entry sets it. |

Empty watch history answer: `{"enabled":false,"linked":false,"days":30,"shows":[]}`. A person with history on but no linked account and no rows gets `enabled:true`, `linked:false`, `days:30`, `shows:[]`.

### Selection Rules
- A show enters only when it is a `show`, its `state` is not `removed`, and it has at least one watched regular pair with `season > 0`.
- The synced tables `watch_state`, `trakt_watch_state` and `simkl_watch_state` name an episode `kind = 'episode'`, not `show`. Read the watched pairs from those rows (`006/synced-join-and-dedupe` REQ-018).
- Specials with season 0 never count and are never the next item.
- Aired means `items.kind = 'episode'`, `dropped_at IS NULL`, `json_extract(numbers, '$.season') > 0` and an air day that is known and not after today (shared decision 44). The air day is `COALESCE(NULLIF(air_day,''), substr(air_date,1,10))`. An item with a day but no air time has `air_day` set, so reading only `air_date` would hide it. The handler passes today as the server's local date into `library.UpNext`, so tests fix the day.
- The highest watched pair is the maximum raw `(season, episode)` among the person's rows for the show. The next item is the first aired item ordered by raw `(season, episode)` above that pair.
- Titles with no next aired item drop out. This holds for this phase. Phase `../011-dropped-and-rewatched-shows/` brings a finished show back while it is watched again, and leaves dropped shows out.
- Titles removed from the Library drop out because `titles.state = 'removed'` at `library/delete.go:276`.
- Watch rows from several sources are deduplicated by show and raw pair. `last_watched_at` takes the newest non-null value. For an owner, a local `watched = 0` mark removes the pair unless `playedSince` finds a later server play, as `watched_mine.go:89-102` does.
- `shows` is ordered by `last_watched_at` newest first, null last, then `name`, then `title_id`. The pages sort again as the person chooses, but the answer stays stable between calls.
- Only shows with a watch pair for this person are read. The cost grows with what the person watched, not with the Library size.
- Title ids cross the SQL boundary as one JSON array argument with `json_each(?)`, so many shows do not hit the SQLite variable limit.
- Show display numbers come from the item numbers through `mediafiles` types, as `library/calendar.go:484-486` does. `mediaservers` does not import `shows`.

### Upstream Files and Release Conflict
- Upstream files edited: `app/backend/internal/mediaservers/routes.go`, `app/backend/cmd/holyarrs/routes.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`.
- New files are fork-owned and do not conflict: `library/upnext.go`, `library/upnext_test.go`, `mediaservers/store_upnext.go`, `mediaservers/store_upnext_test.go`, `mediaservers/routes_upnext.go`, `mediaservers/routes_upnext_test.go`, `accounts/scopes_upnext.go`, `core/parts/table_fork.go`.
- On a move to a newer release, keep all new files. For each edited upstream file, take the upstream version and reapply the small fork edit beside `my/watched`: one `HandleFunc` line at `routes.go:67`, one closed row in `plugin_scopes.json` beside `my/watched`, and the two Kid field assignments in `cmd/holyarrs/routes.go` after line 99. Keep the permission, scope and part rows in the new `scopes_upnext.go` and `table_fork.go` files so `accounts/scopes.go` and `core/parts/table.go` stay at 800 lines.
- Regenerate generated files instead of merging them by hand. From `app/backend/cmd/holyarrs` run `go test -run TestOpenAPIGenerated -update .` or `go generate ./app/backend/cmd/holyarrs` per `openapi.go:15`. From the repo root run `go test -tags structure ./app/backend/tools/structurecheck -update` then `go run ./app/backend/tools/apidoc`.
- If upstream changes columns of `watch_state`, `trakt_watch_state`, `simkl_watch_state`, `watched_local`, `items`, `slots`, `versions`, `titles` or `files`, reopen the new migrations before resolving code. Update the queries in `store_upnext.go` and `library/upnext.go` and rerun all tests. If upstream adds a new watch source, add it to the store read and to `linked` detection.
- The code skill files under `fork/sk-code--holyarrs/` are fork-owned and do not conflict. Update them in the same commit as the route.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/up-next`. Why: it only reads.

### HolyArrs CLI

This phase takes over the Up next command that `005/fork-feature-commands` first described (shared decision 122). `upnext` shows show, next episode, episodes left and last watched from `GET /api/v1/my/up-next` and runs at once. Empty reads `Nothing is up next.` With watch history off it reads `Watch history is off on this server. Your own marks still count.` On a server without the route it says so and ends with exit 5. The entry file `watched-and-up-next.md` is made by `006/personal-plays-api`. When that phase is not built yet, this one creates it. The routes need their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. `005/route-places-check` defines the file and `005/fork-feature-commands` the recipe.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the existing `my/watched` route, the watch tables and the skill files. Implementation adds the library helper, the store read, the handler, the route permission, scope, part owner and Kid wiring, regenerates snapshots and updates skill pointers. Verification runs the Go tests, OpenAPI and docs checks, structurecheck, `make test` and the skill checks.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root

| Command | Expected result |
|---|---|
| `go build ./...` | Exits 0. |
| `go vet ./...` | Exits 0. |
| `go test ./app/backend/internal/library/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...` | Exits 0. |
| `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` | Exits 0. |
| `go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` | Exits 0. |
| `go test ./app/backend/tools/apidoc/...` | Exits 0. |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exits 0. Use the tag as the HolyArrs docs do. |
| `make test` | Exits 0 within its 25 minute limit. |

Run these commands from the root of the repository

| Command | Expected result |
|---|---|
| `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

The web build fails when the folder path has a space because `app/frontend/scripts/precompress.mjs` and the `server-words` check read an encoded path. Build and test from a clone path without spaces.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/006-f01-watched-history/002-fork-migration-series/` comes first: it makes `core/parts/table_fork.go`, which this phase extends.
- `001/citation-checker-and-final-pass`, `002/maintenance-release-gate` and `005/fork-feature-commands` are done (shared decisions 78 and 117).
- Go toolchain and the repository's existing Go modules. No new Go module or npm package.
- Existing `metadata.View`, `accounts.KidMax`, `accounts.LinksOfPerson`, `mediafiles.Title`, `library.Reader` and `database.Store` in HolyArrs 1.4.26.
- `a.kidMax` and `a.allowedTitleIDs` from `app/backend/cmd/holyarrs/mediafiles_wiring.go:28,86` and `app/backend/cmd/holyarrs/discover_wiring.go`.
- Code skill folder `fork/sk-code--holyarrs/` built by `specs/001-holyarrs-code-skill/`.
- No table, migration, setting route or frontend build step.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: wrong next episode or counts, a show above a Kid limit, wrong `enabled` or `linked`, a failing structure check that blocks a later phase, or upstream code changed watch tables in a way this route cannot read. Revert the commit or commits of this phase with `git revert <commit>`. Because no table, migration or stored row changes in this phase, no data rollback is needed. If only the route is wrong, remove the `HandleFunc` line, the two Kid field assignments and the new `scopes_upnext.go` file and this topic's `init()` in `table_fork.go` (the whole file if no other topic has added one), remove the closed row, then rerun the OpenAPI, route table and API docs generation commands. The code skill edit is in the same commits and reverts with them.
<!-- /ANCHOR:rollback -->

---

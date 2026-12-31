---
title: "Implementation Plan: Live preview API for Simkl and Trakt"
description: "Add two read-only preview routes and a bounded live read service for Simkl and Trakt. Prove the counts, Library matches, blocked account refusals, permission and scope entries, part ownership and regenerated API docs with Go tests."
trigger_phrases:
  - "import history preview api plan"
  - "simkl and trakt preview counts plan"
  - "phase 2 preview api plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: preview-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27 (`go.mod` line 3), net/http |
| **Framework** | HolyArrs `requests` handlers, `core/webserver`, `metadata` Simkl and Trakt auth |
| **Storage** | None. No table and no migration. Reads `titles` through `mediafiles.TitlesBySourceID`. |
| **Testing** | Go `testing` with `httptest.Server`, structurecheck with `-tags structure` |

### Overview
Add `GET /api/v1/my/simkl/preview` and `GET /api/v1/my/trakt/preview` in a new `routes_my_import.go`. A new `import_preview.go` reads the source live through `SimklAuth.Read` or `TraktAuth.Read`, counts movies, episodes, ratings, Watchlist titles and lists, matches Library movies and shows through `TitlesBySourceID`, and reports `allowed` plus one `parts` entry for each of the seven import parts. Prove the answer shape, the `mayUseTrakt` refusal, the permission, scope, plugin-closed entry, part owner and regenerated API docs with Go tests.
No mockup needed: this phase changes no screen.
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
- [ ] `(go test ./app/backend/internal/requests -run TestImportPreview)` prints `ok`
- [ ] `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok`
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok`
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
New request handlers with a read-only service

### Key Components
- **`requests/routes_my_import.go`**: Adds `func (h *OutsideListHandlers) MyImportRoutes(m *http.ServeMux)`. It registers the two preview routes and their handlers. Each handler checks `mayUseTrakt`, checks the source client id, reads the live preview through `import_preview.go` and writes JSON.
- **`requests/import_preview.go`**: Defines `ImportPreview`, `ImportPreviewCounts` and `ImportPartPreview` and builds a preview for Simkl or Trakt. `ImportPreview` has `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts` and `parts`. `ImportPartPreview` has `available`, `count`, `library_matches`, and where they apply `shows`, `movies`, `missing` and `names`. It reads `mediaservers.WatchHistoryOn` first and calls no source when it is off. It stops matching after 2000 source items and maps ids with `mediafiles.TitlesBySourceID`. It defines `missingWatchlist`, which preview and the job of phase 005 share. It drops titles with a live Library title and watched titles. A movie is watched after one play. A show is watched when it has an aired episode outside specials and all of them are watched. The plays come from `mediaservers.MergeListPlays` and the watched history of the source. The aired episodes come from the count in `lists_progress.go` of `009/list-progress-and-kid`, in the same package. A show whose aired episodes cannot be read, or that the source returns without seasons and has no stored plays, is not watched.
- **`accounts/scopes_import.go`**: A new `init()` adds the two routes to `RoutePerms` as `webserver.NeedSignedIn` and to `ReadRoutes`. It avoids editing the full `RoutePerms` map in `scopes.go`.
- **`accounts/plugin_scopes.json`**: Adds both preview routes to the `closed` array.
- **`core/parts/table_fork.go`**: A new `init()` adds the two preview routes to `routeOwners` as `Core`. Later phases add screen and job owners in the same file.
- **`cmd/holyarrs/router.go`**: Calls `lists.MyImportRoutes(m)` beside `lists.MyTraktRoutes(m)` and `lists.SimklRoutes(m)`, inside the same `if a.s.Secrets != nil` block (`router.go:135-139`). Without secrets the handlers have no sign-in to read.
- **`server-lines.json`**: Every new line the server sends must be in it, or the i18n tests fail. Rebuild it with `node scripts/server-words.mjs`. The `403` and `409` answers reuse the lines of `mySimklGate` and `myTraktGate`.

### Data Flow
A signed-in browser asks `GET /api/v1/my/simkl/preview` or `GET /api/v1/my/trakt/preview`. `webserver.Gate` finds `NeedSignedIn` in `RoutePerms` and allows the route or refuses it. The handler calls `mayUseTrakt`. A refused account gets `403`. A missing client id gets `409`. Otherwise the service checks sign-in status and the watch history switch. With the switch off it answers zero counts. With the switch on it reads the live lists, counts items, maps title ids and writes the JSON answer. No table is written.

| Contract item | Value |
|---|---|
| Tables, columns and types | None. No table, column, index or migration is created. |
| Route methods, request fields and answer fields | Both routes are `GET` with no body. The one query field is `account_only=true`, which reads only the account name. A `200` answer has `source` (`"simkl"` or `"trakt"`), `allowed`, `signed_in`, `account` (string, the source account name), `watch_history_on`, `partial` (bools), `counts` with integers `watched_movies`, `watched_episodes`, `plantowatch`, `library_movies` and `library_shows`, and `parts` with seven entries keyed `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites` and `dropped`. The last two are `available:false` with zero counts for Simkl and Trakt. Each entry has `available`, `count` and `library_matches`. `watchlist` adds `shows`, `movies` and `missing` (titles with no Library match that are not watched). `lists` adds `names` (up to 50 strings). `403` blocked account, `409` missing owner client id, `502` source read failure. A signed-out or refused sign-in is `200` with `allowed:true` and `signed_in:false`. |
| Permission, scope, part owner and Kid rule | Permission `webserver.NeedSignedIn` for both routes in `accounts/scopes_import.go`. Scope `read` through `ReadRoutes`. Part owner `Core` through `core/parts/table_fork.go`. Both routes are listed in the closed array of `accounts/plugin_scopes.json`. Handler gate `mayUseTrakt` refuses Kids, restricted accounts without `PermAsk` and plugins with `403`. |
| Components and message files | No screen component and no new message file. Only `messages/en/server-lines.json` is rebuilt for the two `502` lines. |
| Upstream files edited | `app/backend/cmd/holyarrs/router.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`. All other files are new. |
| Conflict on a move to a newer release | `fork/repin.sh` rebases `sofa-time` onto the new tag with `git rebase --onto` (`fork/repin.sh:41`) and aborts on conflict (`fork/repin.sh:42-45`). New files `routes_my_import.go`, `import_preview.go`, `import_preview_test.go` and `scopes_import.go` are additive and can stay as they are, as can the fork file `table_fork.go`. In `router.go` the single call `lists.MyImportRoutes(m)` goes beside `lists.SimklRoutes(m)` and `lists.MyTraktRoutes(m)` (`router.go:137-138`). In `plugin_scopes.json` keep upstream closed rows and add both preview route strings to the closed array. On conflict keep upstream route calls and add our call back. Do not hand merge `openapi.json`, `route-table.txt` or `docs/dev/api-routes.md`. Run `go generate ./app/backend/cmd/holyarrs`, `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update` and `go run ./app/backend/tools/apidoc` after the rebase, then rerun the phase tests. |

Source read choice for the live preview:
- Simkl first calls `SimklAuth.Activities`, because Simkl wants that read before any list (`mediaservers/simkl_watch.go:72-76`). Then it reads `/sync/all-items/movies/completed?extended=full`, `/sync/all-items/shows?extended=full&episode_watched_at=yes`, `/sync/all-items/anime?extended=full&episode_watched_at=yes` and the three `/sync/all-items/{movies,shows,anime}/plantowatch?extended=full` status lists. A `404` from a status list counts zero, matching the existing Simkl watch reader.
- Simkl ratings: `/sync/ratings/{movies,shows,anime}/1,2,3,4,5,6,7,8,9,10`. Simkl account name and id: `/users/settings` (`user.name`, `account.id`). Simkl lists: `/lists/user/{account.id}`, own lists only (`role` is `owner`), then `/lists/{id}`. A 200 body with `error: premium_only` marks `lists` unavailable. These three come from Simkl's API documents (`api.simkl.org`) and were not tried against a real account. Read them again before building.
- Trakt reads `/users/settings` when the status has no username, `/users/{username}/stats` for `watched_movies` and `watched_episodes`, `/sync/watched/movies` and `/sync/watched/shows` for Library matches, `/sync/watchlist/movies` and `/sync/watchlist/shows` for the Watchlist, `/sync/ratings/movies` and `/sync/ratings/shows` for ratings, and `/users/{username}/lists` for lists and their names. When the stats call returns `404`, counts fall back to the list answers.
- Each `parts` entry has `count` for the items in that part and `library_matches` for those matched to a Library title. `lists` counts lists. `ratings` counts rated titles.
- Each source call uses a 10 second context and the whole preview 60 seconds. When the 60 seconds end after the watched history was read, the answer goes out with `partial:true` and the unread parts `available:false`. Before that it is the `502`. A list over 2000 items sets `partial:true`.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/simkl/preview`, `GET /api/v1/my/trakt/preview`. Why: it only reads.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the missing files and branch. Implementation adds the preview service, routes, permission entries, part owner and tests, then regenerates the API contract. Verification runs all phase test commands and checks the docs and absence of tables.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `(go test ./app/backend/internal/requests -run TestImportPreview)` and expect `ok`. Fake Simkl and Trakt servers cover counts, the seven `parts` entries, the account name, list names, the free and paid Simkl lists, Library matches, watch history off with no source call, missing client id, signed-out person, source error, the 2000 item cap and blocked Kids, restricted and plugin accounts. Run `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` and expect `ok`. Run `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` and expect `ok`. Run `(go test -tags structure ./app/backend/tools/structurecheck)` and expect `ok`. For the full Go suite use `make test` with its 25 minute limit. There is no frontend build in this phase. Later frontend builds must run from a clone path without spaces.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Go 1.27 and existing `metadata`, `mediaservers`, `mediafiles`, `accounts`, `core/webserver` and `core/parts` packages. No new Go module. Uses `httptest` in tests. Regeneration uses `go generate`, `go test -update` and `go run ./app/backend/tools/apidoc`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the preview returns wrong counts or Library matches, breaks the permission or scope tests, or leaks a blocked account through `mayUseTrakt`. Save nothing in data because no table exists. Revert the phase commit with `git revert <phase-commit-sha>` and rerun `go generate ./app/backend/cmd/holyarrs`, `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update` and `go run ./app/backend/tools/apidoc` to restore the generated docs.
<!-- /ANCHOR:rollback -->

---

- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
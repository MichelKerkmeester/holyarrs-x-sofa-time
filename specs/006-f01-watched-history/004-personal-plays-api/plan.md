---
title: "Implementation Plan: Phase 4: personal-plays-api"
description: "Add four signed-in personal play routes backed by the store functions from phase 3, with Kid filtering, scope and part entries, plugin closed entries and updated API snapshots. Prove it with route, account, OpenAPI and structure tests."
trigger_phrases:
  - "personal plays api plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: personal-plays-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `net/http` `ServeMux`, `database/sql`, `modernc.org/sqlite` |
| **Framework** | HolyArrs `mediaservers`, `accounts`, `parts`, `webserver` and `metadata` packages |
| **Storage** | SQLite `holyarrs.db` tables `user_plays` and `user_unwatched` from phase 3 |
| **Testing** | Go `testing`, `httptest`, OpenAPI generator test, structure check snapshot test |

### Overview
Add `routes_plays.go` with four handlers that read the signed-in user from the request context and call the store functions in `store_plays.go`. Register them in `mediaservers/routes.go` before the vault guard, add permissions and scopes in a new `accounts/scopes_plays.go`, add part owners in `core/parts/table_fork.go` with this topic's own `init()`, add plugin closed entries, then regenerate the OpenAPI file, route table snapshot and API route doc. Prove the result with route, scope, OpenAPI and structure tests.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/internal/mediaservers/routes.go`: add one line `h.playRoutes(m)` at the start of `Handlers.Routes`, before the vault check, and the field `OwnsImportRun` to `Handlers`.
- `app/backend/internal/accounts/plugin_scopes.json`: add the four routes to `closed`.
- `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`: generated files.

New files are `routes_plays.go`, `routes_plays_test.go`, and `accounts/scopes_plays.go`. `core/parts/table_fork.go` is extended with one `init()`. `core/parts/table.go` stays at its 800-line cap and is not edited. On a move to a newer release, `fork/repin.sh` stops on a conflict in `routes.go` or `plugin_scopes.json`. Reapply the single call line and the four closed-list rows, then regenerate the snapshots with the commands in Testing Strategy and rerun all listed tests. The new files do not conflict with upstream.

### Components and Message Files

No UI component and no message file changes in this phase. The client state and PlayTick part come in `specs/006-f01-watched-history/006-episode-tick`. Message keys come in `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` in the UI phases.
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
- [ ] `(go test ./app/backend/internal/mediaservers/...)` prints `ok`
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok`
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered Go monolith with thin HTTP routes and module store files.

### Key Components
- **`routes_plays.go`**: Four handlers, JSON input and output types, validation, date check, title lookup through `resolvePlayTitle`, and Kid filter through `accounts.KidMax(r)`.
- **`routes.go`**: Calls `h.playRoutes(m)` before the `h.Vault == nil` early return.
- **`accounts/scopes_plays.go`**: Adds `RoutePerms` and `ReadRoutes` entries in an `init` function, away from the large scope maps.
- **`core/parts/table_fork.go`**: Add an `init()` that sets the four routes as `Media` to `routeOwners`, like `table_trailers.go`. `006/fork-migration-series` made the file, so `table.go` stays at 800 lines.
- **`accounts/plugin_scopes.json`**: Adds the four routes to `closed`.
- **`store_plays.go`**: Holds all SQL and key lookup. `routes_plays.go` contains no SQL.

### Data Flow
A signed-in request passes the permission gate and part guard. The handler reads `who, _ := webserver.From(r.Context())` and uses only `who.UserID`. It validates the key and shape, looks up the title by kind and key through `resolvePlayTitle`, and applies the access rule below. It calls the phase 3 store function in one write or reads rows for the key. A second POST for the same key inserts another row and keeps the first row and date. Answers carry only the person's own rows.

### Access rule

One helper, `playAllowed(view, kind, libraryTitle, rating)`, is used by all four handlers, where `view := accounts.KidMax(r)`:
- A Library title: `view.Allows(kind, rating)`.
- No Library title: refused when `view.Max != ""` (a Kid, since there is no rating to check) or `view.Hides(kind)`.

For `DELETE` the row is read by id and user first; the rule runs on its kind and title. A refusal answers 404, the same as a missing row, so nothing tells a Kid that a title exists.

### Key form

`tmdb_id` matches `^[0-9]{1,10}$`. `ref` matches `^(tvmaze|tvdb|imdb):[A-Za-z0-9_-]{1,64}$`. A non-empty `tmdb_id` wins and `ref` is stored empty, so one item cannot end up with two hidden rows. In the `GET` path a key of digits only is a TMDB id, else a ref. `playsForKey` and `hiddenForKey` return the rows that match the key plus the rows whose `title_id` is the Library title the key resolves to. Each request body is capped with `http.MaxBytesReader` at 64 KB.

### Routes

| Method and path | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `POST /api/v1/my/plays` | `webserver.NeedSignedIn` | `write` | `Media` | Signed in. Allowed Library title only when `View.Allows` passes. Non-Library key refused with 404. |
| `DELETE /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `Media` | Own row only. Other person or missing id answers 404. |
| `GET /api/v1/my/watched/{kind}/{key}` | `webserver.NeedSignedIn` | `read` | `Media` | Library title filtered by `View.Allows`. Over-limit or hidden Library title answers 404. Rows only for the signed-in person. |
| `PUT /api/v1/my/unwatched` | `webserver.NeedSignedIn` | `write` | `Media` | Same title check as POST. Upserts only the signed-in person's hidden row. |

### Request and Answer Fields

`POST /api/v1/my/plays` request:
- `kind` string, `movie` or `show`, required.
- `tmdb_id` string, required when `ref` is empty.
- `ref` string, `source:id` such as `tvmaze:82`, required when `tmdb_id` is empty.
- `season` integer, default 0. Movie must be 0. Show must be 0 or more. One episode goes in `season` and `episode`.
- `episode` integer, default 0. Movie must be 0. Show must be 1 or more. The list form `episodes` arrives in phase 7.
- `watched_at` string, optional RFC 3339. Default now UTC. Later than now plus 5 minutes answers 400.
- Same tick twice (shared decision 89): without `watched_at`, an own play of the same person and the same episode or movie within the last two minutes is not doubled. The handler looks and inserts in one `Store.Write` and answers 201 with the id and `watched_at` of the play that exists. A request with `watched_at` is never held back.
- No `title_id` field is sent in the request. The server resolves the title from the key.
- `import_run_id` integer, optional. Omitted or null means added by hand. An Undo sends back the id of the play it puts back. It counts for every row of the request. The handler calls `h.OwnsImportRun(ctx, userID, runID)`, a field of type `func(context.Context, int64, int64) (bool, error)`. A false answer or a nil field answers 400 and writes nothing. `mediaservers` does not import `requests`, so feature 5 sets the field from `cmd/holyarrs` when it adds `import_runs`.

`POST /api/v1/my/plays` answer 201:
- `ids` int64 array with one item, the new `user_plays.id`. Phase 7 extends it to one id per row in request order.
- `title_id` integer or null, the linked non-removed Library title id.
- `watched_at` string in UTC `database.TimeLayout`.

`DELETE /api/v1/my/plays/{id}` request: path `id` integer. Answer 204 with no body. Missing row or another person's row answers 404.

`GET /api/v1/my/watched/{kind}/{key}` request: path `kind` movie or show, path `key` is a TMDB id or URL-encoded ref. Answer 200:
- `kind` string.
- `tmdb_id` string.
- `ref` string.
- `title_id` integer or null.
- `in_library` boolean, true when a non-removed Library title matches.
- `plays` array. Each row has `id` integer, `season` integer, `episode` integer, `watched_at` string, `source` string set to `own`, and `import_run_id` integer, omitted when NULL.
- `hidden` array. Each row has `season` integer, `episode` integer, `hidden_before` string.

`PUT /api/v1/my/unwatched` request:
- `kind` string, `movie` or `show`, required.
- `tmdb_id` string and `ref` string, at least one non-empty.
- `season` integer and `episode` integer with the same shape rule as POST.
- `hidden_before` string, optional RFC 3339. Default now UTC. Later than now plus 5 minutes answers 400.
Answer 200: `{"saved":true}`.

### Registration and Snapshot Updates

- `accounts/scopes_plays.go` sets all four routes to `webserver.NeedSignedIn` in `RoutePerms` and sets `ReadRoutes["GET /api/v1/my/watched/{kind}/{key}"] = true`. The other three methods get write scope from `RouteScope`.
- `core/parts/table_fork.go` adds the four routes as `Media` in its own `init()`.
- `accounts/plugin_scopes.json` adds the four routes to `closed`.
- `routes.go` calls `h.playRoutes(m)` before `if h.Vault == nil`.
- `openapi.json` gets operation ids `addMyPlay`, `deleteMyPlay`, `getMyWatchedKey` and `putMyUnwatched`, with summaries, descriptions, answers and path parameters.
- `route-table.txt` gets four lines:
  - `POST /api/v1/my/plays auth=signed_in scope=write assurance=false part=media`
  - `DELETE /api/v1/my/plays/{id} auth=signed_in scope=write assurance=false part=media`
  - `GET /api/v1/my/watched/{kind}/{key} auth=signed_in scope=read assurance=false part=media`
  - `PUT /api/v1/my/unwatched auth=signed_in scope=write assurance=false part=media`
- `docs/dev/api-routes.md` is rewritten by `go run ./app/backend/tools/apidoc`.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `add`: `POST /api/v1/my/plays`. Why: marking, rating or list work, which must never fall into Settings.
- `delete`: `DELETE /api/v1/my/plays/{id}`. Why: it takes something away.
- `see`: `GET /api/v1/my/watched/{kind}/{key}`. Why: it only reads.
- `delete`: `PUT /api/v1/my/unwatched`. Why: it takes a watched mark away.

The path rules of `ai/mcpkeys/groups.go` would give another group for `POST /api/v1/my/plays`, `PUT /api/v1/my/unwatched`. Add one line for each of these to the `overrides` map in that file.
### Plays Without a Date

- `POST` takes `date_unknown`, boolean, default false. It is sent without `watched_at`. Both together answer 400. It stores `watched_at = ''`.
- An Undo of an untick uses it to put back a play that had no date. No screen offers it as a choice.
- Such a POST is never held back by the two minute guard, and a play without a date never counts as made in the last two minutes.
- Every answer gives `watched_at` as `""` for such a play.

### Marks Made by Hand and Dropped Titles

Shared decision 106: marking by hand brings a dropped title back. `008/dropped-and-rewatched-shows` owns the table `dropped_titles` and does it with its trigger `dropped_titles_back_on_mark` `AFTER INSERT ON user_plays WHEN NEW.import_run_id IS NULL`. This phase builds no call and writes nothing to that table. It keeps what the trigger needs:

- Every mark made by hand adds a row with `INSERT`. There is no `INSERT OR REPLACE` and no upsert on `user_plays`.
- `import_run_id` is NULL for a mark made by hand. An import always sets it.
- The stored key is the one form of "Key form": `tmdb_id`, else `ref`.
- A synced play never writes `user_plays`.

### HolyArrs CLI

This phase takes over the watched mark commands that `005/fork-feature-commands` first described (shared decision 122). `watched mark movie|show <tmdb id> [--season <n> --episode <n>] [--at <time>]` posts to `/api/v1/my/plays` and runs at once. `watched unmark` uses `PUT /api/v1/my/unwatched` and `watched remove <play id>` uses `DELETE /api/v1/my/plays/{id}`, both after the yes. `watched show movie|show <tmdb id>` reads `GET /api/v1/my/watched/{kind}/{key}`. On a server without the routes a command sends nothing, says `This server does not have <feature>. It comes with our fork.` and ends with exit 5. The routes need their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. `005/route-places-check` defines the file and `005/fork-feature-commands` the recipe.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks the phase 3 store functions. Implementation adds scope, part and closed entries, route handlers and tests, then updates the OpenAPI file, route table and API doc. Verification runs the mediaservers, accounts, OpenAPI, structure and API doc tests.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repo root:
- `(go test ./app/backend/internal/mediaservers/...)` must print `ok` for the mediaservers package.
- `(go test ./app/backend/internal/accounts/...)` must print `ok` for the accounts package.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` must print `ok` for the command package.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok`.
- `(go test ./app/backend/tools/apidoc)` must print `ok`.

Regenerate snapshots after route changes:
- `(cd app/backend/cmd/holyarrs && go test -run TestOpenAPIGenerated -update .)`
- `(cd app/backend && go test -tags structure ./tools/structurecheck -run TestRouteTableUnchanged -update)`
- `(go run ./app/backend/tools/apidoc)`
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/006-f01-watched-history/003-plays-and-hidden-tables` for the two tables and store functions in `store_plays.go`.
- `specs/context/decisions/shared-decisions.md` sections 3 and 4 for route permission, Kid rule, rewatch rows and own user only.
- `specs/006-f01-watched-history/001-research-watched-history/research/research.md` for the vault guard, route owner tables, scope rules and Kid checks.
- Go toolchain and standard library only. No new module or package.
- Later phases `specs/006-f01-watched-history/005-synced-join-and-dedupe` and `007-dates-and-month-api` extend these routes and store calls.
- No message files change in this phase.
- `specs/006-f01-watched-history/002-fork-migration-series/` comes first: it makes `core/parts/table_fork.go`, which this phase extends.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a personal route leaks another person's rows, lets a Kid reach a hidden title, or breaks the permission gate. Revert the phase commit with `git revert <commit>`. No table changes belong to this phase, so no data restore is needed. If a snapshot stays behind after a revert, regenerate `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md` with the commands in Testing Strategy.
<!-- /ANCHOR:rollback -->

---

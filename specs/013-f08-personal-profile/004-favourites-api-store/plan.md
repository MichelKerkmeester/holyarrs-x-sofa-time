---
title: "Implementation Plan: Phase 4: favourites-api-store"
description: "Add the three my favourites routes over the favourites store, with key validation, Kid and hidden part filters, scope and part entries, generated API docs, and a shared Svelte favourites store for feature 2 and phase 005."
trigger_phrases:
  - "favourites api store plan"
  - "holyarrs my favourites routes plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: favourites-api-store

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5 backend and Svelte 5 runes with TypeScript 6 in `app/frontend` |
| **Framework** | HolyArrs `mediafiles` module (layer 3) and `accounts` module (layer 2), SvelteKit static app |
| **Storage** | Existing fork table `favourites` from phase 002. No new table. |
| **Testing** | Go tests in mediafiles, accounts and cmd/holyarrs, structure check, apidoc test, Vitest and frontend check and lint |

### Overview
Add `mediafiles/favourites.go` for key validation and answer helpers, and `mediafiles/routes_favourites.go` for the three routes mounted from `mediafiles/routes.go`. Register permission and read scope in a new accounts file, register Media ownership in a new parts file, close the routes to plugins, and refresh the generated API files. Add `lib/mediafiles/favourites.ts` and `favourites.svelte.ts` with tests and exports for feature 2 and phase 005.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] Phase 002 has created `favourites` and `mediafiles/store_favourites.go`
- [ ] The working tree is clean before regenerating the API files

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs)` exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0
- [ ] `(go test ./app/backend/tools/apidoc)` exits 0
- [ ] `(npm --prefix app/frontend run check)` and `lint` and `test` exit 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin handlers over owner stores

### Key Components
- **`mediafiles/favourites.go`**: `validFavouriteKey` validates `kind`, `tmdb_id` and `ref`. `favouriteAnswer` builds the item answer. It uses the `FavouriteKey` and `Favourite` types from `store_favourites.go` and the existing `artworkLinks` helper for the poster. When a row has a TMDB id and no Library title, it fills name, year, poster and backdrop from `h.TitleFacts(ctx, kind, tmdbID)`, a function field set in `cmd/holyarrs/routes.go` from the metadata provider and its cache. A nil field or a failed lookup leaves the fields out. `GET` collects the rows that need a lookup first and runs at most 4 lookups at a time, so a long list of outside titles does not wait for them one by one. It never drops a row for a slow or failed lookup.
- **`mediafiles/routes_favourites.go`**: `favouriteRoutes(m)` registers the three routes and the handlers `listFavourites`, `putFavourite` and `deleteFavourite`. Handlers read the signed-in caller with `webserver.From(r.Context())`, use `h.Store.Read()` for reads and `h.Store.Write(...)` for writes, and check Kids with `h.KidMax(r)` and `h.KidAllowed(...)` from `kid.go`.
- **`mediafiles/routes.go`**: one line in `Handlers.Routes` calls `h.favouriteRoutes(m)`.
- **`accounts/scopes_favourites.go`**: `init()` sets `RoutePerms` for the three routes to `webserver.NeedSignedIn` and sets `ReadRoutes["GET /api/v1/my/favourites"] = true`. The two write routes get the write scope by default from `accounts.RouteScope` in `scope_routes.go`.
- **`core/parts/table_fork.go`**: A new `init()` sets `routeOwners` for the three routes to `Media`, following `table_themes.go`. This avoids editing the upstream `table.go` map.
- **`accounts/plugin_scopes.json`**: add the three routes to the `closed` array. `/api/v1/my/` is a closed prefix in `plugin_scopes_test.go`, so the routes must be closed and never mapped.
- **Generated API files**: `cmd/holyarrs/openapi.json` via `go generate ./app/backend/cmd/holyarrs`, `tools/structurecheck/testdata/route-table.txt` via `go test -tags structure ./app/backend/tools/structurecheck -update`, and `docs/dev/api-routes.md` via `go run ./app/backend/tools/apidoc`. New OpenAPI operations need a summary, a description, request fields and answers before `TestOpenAPIGenerated` passes.
- **`lib/mediafiles/favourites.ts`**: types `FavouriteKind`, `FavouriteKey` and `Favourite`, the key builder `favouriteKey` and the request body builder `favouritePayload`.
- **`lib/mediafiles/favourites.svelte.ts`**: exported `$state` `favouritesNow`, `refreshFavourites`, `isFavourite`, `toggleFavourite`, `resetFavourites`, a per-key busy set and an `onSignedOut(resetFavourites)` hook. It holds the list keyed by `kind:tmdb_id:ref` and updates from the server answers.
- **`lib/mediafiles/index.ts`**: export the store and helpers so feature 2 and phase 005 import them only through `#lib/mediafiles/index.ts`.

### Tables, routes, permissions, scopes, parts and Kid rules

Tables: none added in this phase. This phase reads and writes `favourites` created by phase 002. It defines no table from `specs/context/decisions/shared-decisions.md`.

Routes and exact contracts:

| Method and route | Request | Answer | Permission | API scope | Part owner | Kid rule |
|------------------|---------|--------|------------|-----------|------------|----------|
| `GET /api/v1/my/favourites` | No body or query. Person id comes from the session. | `200` `{"favourites": [item, ...]}` ordered `created_at DESC, kind, tmdb_id, ref`. An empty list is `{"favourites": []}`. | `NeedSignedIn` | `read` through `ReadRoutes` | Media | `KidMax(r)` with `KidAllowed`: an age limit hides rows above it or with an unknown rating, a hidden part hides only its kinds. The rows stay in the table. |
| `PUT /api/v1/my/favourites` | JSON body `{"kind": "movie" or "show", "tmdb_id": "string", "ref": "string"}` where `tmdb_id` and `ref` are optional but at least one is non-empty. | `200` `{"favourite": item}` for the key after the insert or the existing row. | `NeedSignedIn` | `write` by default | Media | Validate the key, then run `KidAllowed` for the item with `KidMax(r)`. A hidden part, an above-limit title or an unknown rating for a Kid answers `404`. |
| `DELETE /api/v1/my/favourites` | Same JSON body as `PUT`. | `200` `{"favourite": null}` even when no row existed. | `NeedSignedIn` | `write` by default | Media | Delete only the caller's own key. A Kid or hidden part member may always remove their own row. |

Item fields for `GET` and the `PUT` answer:

| Field | Type | Rule |
|-------|------|------|
| `kind` | string | `movie` or `show` |
| `tmdb_id` | string | May be empty when `ref` is set |
| `ref` | string | May be empty when `tmdb_id` is set |
| `title_id` | number, omitted when absent | Library title id of the match |
| `backdrop` | string, omitted when empty | Wide picture, from the Library title or `TitleFacts` |
| `name` | string, omitted when absent | Library title name of the match |
| `year` | number, omitted when absent | Library title year of the match |
| `poster` | string, omitted when absent | First Library artwork link through `artworkLinks` |
| `on_server` | boolean | True when the matched Library title has a present file in its main Version (store rule of phase 002). False with a `title_id` means the title is in the Library and waits for its file |
| `created_at` | string | UTC time from the first `PUT` |

Validation rules:

- Read the body with `webserver.Decode` and answer 400 with plain words when JSON is bad or a field is wrong.
- `kind` must be `movie` or `show`.
- At least one of `tmdb_id` or `ref` must be non-empty.
- When `tmdb_id` is non-empty it must be a positive decimal number with no leading space and no plus sign, the same rule as `tmdbIDOK` in `requests/follows_tmdb.go`.
- When `ref` is non-empty it must be `source:id` with a lower-case source of letters and digits after the first letter, and a non-empty id with no whitespace.
- The signed-in id is the only person id used. No route takes a user id.
- `GET` uses `FavouritesOf` then filters. `PUT` uses `AddFavourite` with `database.FormatTime(time.Now())`, then reads `FavouriteOf`. `DELETE` uses `RemoveFavourite`.
- On error, answer 500 through `webserver.Internal(w, "api", err)`. When `webserver.From` is missing, answer 401 with `sign in first`.

The Kid check builds each `RatingRef` with `Rating` set to the store item's Library rating, so a `ref` only favourite of a Library title can pass (`kid.go:133-142`). `TestFavouritesKidRefOnlyLibraryShow` adds such a show, rated at the limit and above it.

Kid detail: `h.KidMax(r)` returns a `metadata.View` with `Max` for a member with an age limit and `Hidden` for hidden parts. `h.KidAllowed(ctx, view, refs, 0)` on `GET` skips rows with no rating for a Kid and rows in a hidden part. `h.KidAllowed(ctx, view, refs, 1)` on `PUT` accepts when the one item is allowed. A missing `KidMax` function or a nil `Store` in a test must fail closed or panic loudly, not allow rows.

### Frontend store contract

`favourites.ts` exports:

- `type FavouriteKind = 'movie' | 'show'`
- `type FavouriteKey = { kind: FavouriteKind, tmdb_id: string, ref: string }`
- `type Favourite = FavouriteKey & { title_id?: number, name?: string, year?: number, poster?: string, backdrop?: string, on_server: boolean, created_at: string }`
- `favouriteKey(key)` returns `${key.kind}:${key.tmdb_id}:${key.ref}`
- `favouritePayload(key)` returns a clean `FavouriteKey` with `tmdb_id` and `ref` defaulted to `''`.

`favourites.svelte.ts` exports:

- `favouritesNow = $state<{ byKey: Record<string, Favourite>, order: string[], loaded: boolean }>({ byKey: {}, order: [], loaded: false })`
- `refreshFavourites()` gets `/my/favourites`, rebuilds `byKey` and `order` in server order and sets `loaded` true. A failed request keeps the last state.
- `isFavourite(key)` returns whether `favouriteKey(key)` is in `byKey`.
- `toggleFavourite(key)` returns the new state. When the key is present it sends `api.request('/my/favourites', { method: 'DELETE', body: favouritePayload(key) })`, removes the key and returns false. When absent it sends `api.request<{ favourite: Favourite }>('/my/favourites', { method: 'PUT', body: favouritePayload(key) })`, stores the returned item first in order and returns true. A failed request leaves state unchanged and throws. A second call for the same key while one is in flight returns the current state and sends no second request.
- `resetFavourites()` clears `byKey` and `order` and sets `loaded` false. It is registered with `onSignedOut` from `#lib/core/session.svelte.ts`.

`api.del` in `core/api.ts:258` takes no body, so both `PUT` and `DELETE` use `api.request` with `method` and `body`.

Component names and message files: no new component and no message file change in this phase. The store is consumed by feature 2 in `lib/discover` and by phase 005 in `lib/profile`. Feature 2 puts its heart words in `messages/en/discover.json` in its own phase. No design system folder or code skill screen rule changes in this phase.

### Upstream files edited and release-move conflicts

Upstream files edited: `app/backend/internal/mediafiles/routes.go` (one line), `app/backend/internal/accounts/plugin_scopes.json` (three closed routes), `app/backend/cmd/holyarrs/openapi.json` (generated plus written operation text for three routes), `app/backend/tools/structurecheck/testdata/route-table.txt` (generated) and `docs/dev/api-routes.md` (generated). The new files carry the routes, validation, scopes and part owners.

On a move to a newer release, `fork/repin.sh` runs `git rebase --onto <new> <old> sofa-time` and aborts on a conflict. Keep the newer upstream files. Reapply the one line in `mediafiles/routes.go` and the three closed entries in `plugin_scopes.json`. Never hand-merge the generated files: run `go generate ./app/backend/cmd/holyarrs`, write the summaries, requests and answers for any new route operation again if the generator creates an empty entry, run `go test -tags structure ./app/backend/tools/structurecheck -update`, then `go run ./app/backend/tools/apidoc`. Run `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart'`, `go test -tags structure ./app/backend/tools/structurecheck` and `go test ./app/backend/tools/apidoc`.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/favourites`. Why: it only reads.
- `add`: `PUT /api/v1/my/favourites`. Why: marking, rating or list work, which must never fall into Settings.
- `delete`: `DELETE /api/v1/my/favourites`. Why: it takes something away.

The path rules of `ai/mcpkeys/groups.go` would give another group for `PUT /api/v1/my/favourites`. Add one line for each of these to the `overrides` map in that file.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 002 table and helpers and the absent route files. Implementation adds validation and handlers, wiring, scope and part entries, closed plugin routes, tests, regenerated API files and the frontend store with tests. Verification runs the Go package tests, API tests, structure check, apidoc test, frontend check, lint and Vitest.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root:
- `go test ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs` prints `ok` for each package.
- `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart'` prints `ok`.
- `go test -tags structure ./app/backend/tools/structurecheck` prints `ok`.
- `go test ./app/backend/tools/apidoc` prints `ok`.
- `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` exit 0.

The mediafiles route tests build a `Handlers` with a real temporary database and call the handlers through `h.Routes(m)` with `webserver.ContextWith` callers. They cover an empty list, add and list a movie by TMDB id, add a show by ref, list order, the exact item fields, a title outside the Library with and without a lookup answer, a `ref` only Library show for a Kid, a soft-removed title and re-added title, per-person isolation, idempotent `PUT` and `DELETE`, bad key bodies, a missing caller, Kid list filtering that keeps rows, Kid and hidden part `PUT` refusals with 404, a Kid deleting their own hidden row, and the route hits for all three handlers. The accounts and cmd tests cover permission, read and write scope, part owner and closed plugin routes. The frontend tests cover key building, refresh, add, remove with a JSON body, failure leaving state unchanged, a blocked double toggle and sign-out reset. Build the frontend from a clone path without spaces.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/013-f08-personal-profile/002-profile-tables-cleanup` for the `favourites` table and the `mediafiles/store_favourites.go` helpers.
- `specs/context/decisions/shared-decisions.md` section 3 for permissions, scopes, part owners, Kid rules and the banned word list.
- Existing Go packages `database`, `webserver`, `metadata` and `mediafiles`. No new Go module and no new npm package.
- Later phases `../005-open-favourites-screen/` and feature 2 `specs/007-f02-title-page-buttons` read the routes and store.
- `specs/013-f08-personal-profile/001-research-personal-profile/research/research.md` sections 2.3, 2.5, 4.1, 4.3 and phase 3 for the checked contracts.
- `specs/006-f01-watched-history/002-fork-migration-series/` comes first: it makes `core/parts/table_fork.go`, which this phase extends.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a route test fails, permission or scope is wrong, a Kid can see or add a hidden favourite, generated API tests drift, or the frontend store breaks check, lint or tests. Revert the single phase commit. The three routes disappear, the generated API files return to the previous state, and the store files are removed. The `favourites` table and its rows from phase 002 stay in the database and are unused, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

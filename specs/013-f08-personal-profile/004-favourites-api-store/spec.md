---
title: "Feature Specification: Phase 4: favourites-api-store"
description: "HolyArrs has no favourites for a person. Its existing media_favourites table only mirrors Jellyfin and Emby favourites for Library titles, so feature 2 and the profile favourites screen have no routes or store. This phase adds the three my favourites routes with Kid rules and the shared frontend favourites store."
trigger_phrases:
  - "favourites api store"
  - "phase 4 favourites api store"
  - "holyarrs my favourites routes and store"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: favourites-api-store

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
| **Phase** | 4 of 12 |
| **Predecessor** | 003-own-profile-first-cut |
| **Successor** | 005-open-favourites-screen |
| **Handoff Criteria** | `GET`, `PUT` and `DELETE /api/v1/my/favourites` work for Library and non-Library movies and shows with Kid filtering, permission, scope, part owner and tests. The generated API files are current. The frontend store is exported from `#lib/mediafiles/index.ts` for feature 2 and phase 005. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Personal profile specification.

**Scope Boundary**: The favourites HTTP routes, key validation, Kid and hidden part checks, scope, part owner, generated API docs and the frontend favourites store in `lib/mediafiles`. No screen and no message keys. The `favourites` table and store helpers come from the previous phase.

**Dependencies**:
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` for `favourites`, `mediafiles/store_favourites.go` and its exported `FavouritesOf`, `FavouriteOf`, `AddFavourite` and `RemoveFavourite` helpers.
- `specs/context/decisions/shared-decisions.md` section 3 for route permission, scope, part owner and Kid rule, and for shows keyed by kind and source key.
- `specs/013-f08-personal-profile/001-research-personal-profile/research/research.md` sections 2.3, 2.5, 4.1, 4.3, 4.6 and phase 3.
- Feature 2 `specs/007-f02-title-page-buttons` consumes the store and routes later. This phase does not edit its files.

**Deliverables**:
- `mediafiles/favourites.go` and `mediafiles/routes_favourites.go` with the three routes, key validation and answers.
- One registration line in `mediafiles/routes.go`.
- `accounts/scopes_favourites.go`, `core/parts/table_fork.go`, the three closed plugin routes and the generated API files.
- Frontend `mediafiles/favourites.ts`, `mediafiles/favourites.svelte.ts`, its test and exports from `mediafiles/index.ts`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs has no way for a person to keep their own favourites. The existing `media_favourites` table keys rows by a media server and a Library title, so it cannot store a title outside the Library and does not belong to a person. Feature 2 has no heart route or store to call, and the profile favourites screen in phase 005 has no list to read.

### Purpose
Let a signed-in person list, add and remove favourites for Library and non-Library movies and shows with Kid filtering, and give feature 2 and phase 005 one shared frontend store built on those routes.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n 'my/favourites|favouriteRoutes|FavouritesOf|store_favourites|routes_favourites' app/backend docs/dev app/frontend/src/lib/mediafiles || echo 'no favourite API, store or frontend files today'
test -e app/frontend/src/lib/mediafiles/favourites.svelte.ts || echo 'no favourites store'
test -e app/backend/internal/mediafiles/routes_favourites.go || echo 'no routes_favourites.go'
no favourite API, store or frontend files today
no favourites store
no routes_favourites.go
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/favourites`, `PUT /api/v1/my/favourites` and `DELETE /api/v1/my/favourites` in `app/backend/internal/mediafiles/routes_favourites.go`, mounted by one call in `mediafiles/routes.go`.
- Add key validation, answer building and Kid checks in `mediafiles/favourites.go` using the `favourites` store helpers from phase 002.
- Give every item with a TMDB id a name, year, poster and backdrop, also outside the Library, through a `TitleFacts` function wired from the metadata provider and its cache in `cmd/holyarrs/routes.go`. The profile draws those titles with a Download button.
- For a Kid, pass the matched Library title's rating in `RatingRef.Rating`. `KnownRating` reads the Library only by TMDB id (`app/backend/internal/mediafiles/kid.go:138-147`), so a favourite keyed only by `ref` would otherwise never pass.
- Register `NeedSignedIn` for the three routes and the read scope for `GET` in new `accounts/scopes_favourites.go`.
- Register the three routes as Media in a new `init()` in `core/parts/table_fork.go`.
- Add the three routes to the closed list in `accounts/plugin_scopes.json`.
- Refresh `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`, including summaries and answers for the three routes.
- Add `app/frontend/src/lib/mediafiles/favourites.ts` with types and key helpers, `favourites.svelte.ts` with the shared state and toggle, `favourites.test.ts` and the exports in `lib/mediafiles/index.ts`.

### Out of Scope
- The `/profile/favourites` screen and its link from `/profile` - phase `../005-open-favourites-screen/`.
- The heart on title pages and its messages - feature 2 in `specs/007-f02-title-page-buttons`.
- Profile settings and other-person profile routes - phase `../007-profile-edit-view-api/`.
- The `favourites` table, its migration and the SQL helpers - phase `../002-profile-tables-cleanup/`.
- Any change to `media_favourites` or the Jellyfin and Emby favourite sync.
- New message keys, new tokens, new shared UI parts, design system pages or code skill screen recipes - no screen or app rule changes in this phase.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediafiles/routes_favourites.go` | Create | Three route handlers with Kid and hidden part rules |
| `app/backend/internal/mediafiles/routes_favourites_test.go` | Create | Route tests for list, add, remove, validation, Kid rules, removed title and isolation |
| `app/backend/internal/mediafiles/favourites.go` | Create | Key validation and answer helpers |
| `app/backend/internal/accounts/scopes_favourites.go` | Create | `RoutePerms` and `ReadRoutes` entries for the three routes |
| `app/backend/internal/core/parts/table_fork.go` | Modify | `routeOwners` entries as Media |
| `app/backend/internal/mediafiles/routes.go` | Modify | Call `h.favouriteRoutes(m)` once and hold the `TitleFacts` field |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Wire `TitleFacts` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the three routes to the closed list |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Generated entries plus summaries, requests and answers for the three routes |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route snapshot with the three routes |
| `docs/dev/api-routes.md` | Modify | Regenerated API routes table |
| `app/frontend/src/lib/mediafiles/favourites.svelte.ts` | Create | Shared reactive favourites state, refresh, toggle and sign-out reset |
| `app/frontend/src/lib/mediafiles/favourites.ts` | Create | Favourite types, key builder and request body helper |
| `app/frontend/src/lib/mediafiles/favourites.test.ts` | Create | Unit tests for key builder, store refresh, add, remove, failure and reset |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export the favourites store and helpers |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The server registers `GET`, `PUT` and `DELETE /api/v1/my/favourites`. `GET` answers `{"favourites": [...]}` ordered `created_at DESC` with one item per favourite and `[]` when none. `PUT` answers `{"favourite": {...}}` and `DELETE` answers `{"favourite": null}`. | `(go test ./app/backend/internal/mediafiles -run 'TestFavouritesListAddRemove|TestFavouritesEmptyListShape')` passes. |
| REQ-002 | `PUT` and `DELETE` take JSON `{kind, tmdb_id, ref}`. `kind` must be `movie` or `show`, at least one of `tmdb_id` or `ref` must be non-empty, `tmdb_id` must be a positive decimal number when set, and `ref` must be `source:id` when set. A bad body answers 400 with plain words. | `(go test ./app/backend/internal/mediafiles -run TestFavouriteKeyValidation)` passes. |
| REQ-003 | All three routes have permission `NeedSignedIn`. `GET` has the read scope through `ReadRoutes`. `PUT` and `DELETE` have the write scope. Each handler uses only the signed-in person's id and accepts no user id in path or body. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteChecksItsScope')` and `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPermission|TestOpenAPIServed')` pass. |
| REQ-004 | All three routes are owned by the Media part through `core/parts/table_fork.go`. The route snapshot lists part `media` for each route. | `(go test ./app/backend/cmd/holyarrs -run TestEveryRouteHasAPart)` passes and `(rg -c 'my/favourites.*part=media' app/backend/tools/structurecheck/testdata/route-table.txt)` prints `3`. |
| REQ-005 | Under an age limit (`view.Max`, a Kid) `GET` omits rows above the limit or with an unknown rating. A hidden part omits only the rows of its kinds. The rows stay in the table. `PUT` refuses such a title with 404. `DELETE` lets a person remove their own row even when it is hidden or above the limit. | `(go test ./app/backend/internal/mediafiles -run 'TestFavouritesKidFiltering|TestFavouritesHiddenPart|TestFavouritesDeleteOwnHiddenRow')` passes. |
| REQ-006 | `PUT` is idempotent and keeps the first `created_at`. `DELETE` is idempotent and answers 200 with `{"favourite": null}` when no row exists. Two people keep separate lists and rows. A favourite of a soft-removed Library title still lists with `on_server` false and no `title_id`, and lists with its `title_id` again when the title is active, with `on_server` true when it has a file. | `(go test ./app/backend/internal/mediafiles -run 'TestFavouritesListAddRemove|TestFavouritesPerPersonAndIdempotent|TestFavouritesRemovedTitleStaysOutside')` passes. |
| REQ-007 | The three routes are in the closed list of `plugin_scopes.json`. `TestEveryRouteMappedOrClosedForPlugins` and `TestEveryServedRouteMappedOrClosedForPlugins` pass. | `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` and `(go test ./app/backend/cmd/holyarrs -run TestEveryServedRouteMappedOrClosedForPlugins)` pass. |
| REQ-008 | The generated API contract and docs list the three routes with summaries, request fields, answers, permission, scope and part. `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md` match the code. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestOpenAPIServed|TestNoHiddenRoutes' && go test -tags structure ./app/backend/tools/structurecheck && go test ./app/backend/tools/apidoc)` passes. |
| REQ-009 | The frontend store is exported from `#lib/mediafiles/index.ts` with `favouritesNow`, `refreshFavourites`, `isFavourite`, `toggleFavourite`, `resetFavourites`, `favouriteKey` and `favouritePayload`. It keys favourites by `kind:tmdb_id:ref`, uses `api.request` for `DELETE` with a JSON body, updates state only from the server answer, leaves state unchanged on failure, blocks a second toggle of the same key while one is in flight and resets on `onSignedOut`. | `(npm --prefix app/frontend run test)` exits 0 and `rg -n 'favouritesNow|toggleFavourite|favouriteKey' app/frontend/src/lib/mediafiles/index.ts` finds the exports. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | `GET` answers the exact item fields from `plan.md`: `kind`, `tmdb_id`, `ref`, optional `title_id`, `name`, `year`, `poster`, `backdrop`, `on_server` and `created_at`. A title outside the Library or removed has `on_server: false`. With a TMDB id it still carries name and pictures from `TitleFacts`; a failed lookup leaves them out and the list still answers 200. | `(go test ./app/backend/internal/mediafiles -run 'TestFavouritesListAddRemove|TestFavouritesOutsideLibraryFacts')` and the frontend `favourites.test.ts` pass. |
| REQ-013 | A Kid sees a favourite keyed only by `ref` whose Library show is rated at or below the limit, and does not see it above the limit. | `(go test ./app/backend/internal/mediafiles -run TestFavouritesKidRefOnlyLibraryShow)` passes. |
| REQ-011 | A missing or failed signed-in caller gets 401 and no row is written. | `(go test ./app/backend/internal/mediafiles -run TestFavouritesRequireSignedIn)` passes. |
| REQ-012 | The frontend store works in Vitest with a mocked `api.request` and covers a failed refresh that keeps the last list. | `(npm --prefix app/frontend run test)` exits 0 with `favourites.test.ts` passed. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs)` exits 0 and prints `ok`.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart')` exits 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: `(npm --prefix app/frontend run check)`, `lint` and `test` exit 0.
- **SC-005**: `(rg -c 'my/favourites.*part=media' app/backend/tools/structurecheck/testdata/route-table.txt)` prints `3`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/013-f08-personal-profile/002-profile-tables-cleanup` | No table or SQL helpers exist without it | Build that phase first. If a helper signature differs, adjust the route file and the tests only, never the table shape. |
| Risk | `NeedSignedIn` passes Kids and members with hidden parts | A Kid could add or see a title above their limit | Run `KidAllowed` in `GET` and `PUT` with `KidMax(r)` and refuse `PUT` with 404. Keep `DELETE` open to the owner of the row. |
| Risk | `GET` on a favourite outside the Library looks up TMDB ratings for a Kid | Slow list or hidden rows after the 24 lookup cap | `KidAllowed` uses the Library rating first, then caches, then the per-request cap. Rows left unknown stay hidden in the answer and remain in the table. |
| Risk | A soft-removed title matches no Library row | A favourite breaks or disappears from the list | Phase 002 joins only `state != 'removed'`, so the row lists with `on_server` false. The route test removes and re-adds a title. |
| Risk | `api.del` in the frontend sends no body | A `DELETE` without its key would do nothing | Use `api.request('/my/favourites', { method: 'DELETE', body })` and test the body in `favourites.test.ts`. |
| Risk | Main edits conflict on a newer release | `mediafiles/routes.go`, `plugin_scopes.json`, `routes.go` or generated API files conflict | Keep new code in the four new files, limit `routes.go` to one line, then regenerate `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md` after a repin. Never hand-merge generated files. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `PUT` with both `tmdb_id` and `ref` be accepted? Decision: yes. Both are stored in the key, and matching uses `tmdb_id` first.
- Should `DELETE` with a malformed key return 400 or 200? Decision: 400, the same validation as `PUT`. A valid key with no row returns 200 with `{"favourite": null}`.
- What does `PUT` return when the key already exists? Decision: the same favourite item with the original `created_at`, without a second row.
- Should a Kid be able to favourite a title not in the Library? Decision: only when `KidAllowed` finds a rating at or below the limit. A missing or unknown rating is refused with 404, so most non-Library titles are refused for a Kid.
- Which part owns the routes? Decision: Media, beside the Library titles, because the table belongs to `mediafiles` and the part check for Media is already on for the Library parts. No new part is created.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Own ratings API"
description: "People can keep private ratings in user_ratings, but 1.4.26 has no route to read, save or delete them. This phase adds four signed-in-only routes for a person's own rating history, one title's rows, save and delete, with Kid filtering and the matching permission, scope, part owner and snapshot updates."
trigger_phrases:
  - "own ratings API"
  - "my ratings routes"
  - "rated titles endpoint"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: ratings-api

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 3 of 6 |
| **Predecessor** | 002-ratings-table-store |
| **Successor** | 004-score-tile-and-sheet |
| **Handoff Criteria** | Four `/api/v1/my/ratings` routes exist with `NeedSignedIn`, read or write scope, the `Media` part owner and closed plugin entries. Handler, permission, scope, part, OpenAPI, route table and api doc tests pass, and Kids see and change only titles they may see. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Personal ratings specification.

**Scope Boundary**: Four HTTP routes for the signed-in person's own ratings, their validation and Kid filtering, package main wiring, route permissions, scopes, part owner, plugin closed entries and regenerated API documents. No Still to rate route, no frontend component or screen, no design system or code skill change.

**Dependencies**:
- `specs/012-f07-personal-ratings/002-ratings-table-store/` for `user_ratings` and the store helpers in `requests/store_ratings.go`.
- `specs/006-f01-watched-history/002-fork-migration-series/` for the fork migration series that applies `user_ratings`.
- `specs/context/decisions/shared-decisions.md` sections 2, 3 and 4 for permissions, scopes, part owners and Kid rules.
- `specs/012-f07-personal-ratings/001-research-personal-ratings/` for the checked 1.4.26 route and test locations.

**Deliverables**:
- `requests/ratings.go` and `requests/routes_ratings.go` with four routes, JSON types, validation and Kid filtering.
- `requests/routes_ratings_test.go` covering own rows, save, delete, validation, signed-out refusal and Kid filtering.
- `cmd/holyarrs/ratings_wiring.go` and one registration line in `cmd/holyarrs/router.go`.
- `core/parts/table_fork.go` with `Media` route owners.
- `accounts/scopes_ratings.go` with `NeedSignedIn` entries and read scopes.
- Four closed entries in `accounts/plugin_scopes.json`.
- Regenerated `cmd/holyarrs/openapi.json`, `tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The `user_ratings` table and store exist after phase 002, but no HTTP route reads or changes it. A signed-in person cannot read their rating history, read one title's rows, save a score or delete one row, and Kids need title filtering on these TMDB-keyed routes because the existing `KidGate` covers only `/titles/{id}` and album routes.

### Purpose
Give each signed-in person four private rating routes with `NeedSignedIn`, read or write scope, the `Media` part owner and Kid filtering, and keep the API documentation and route table in step.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (rg -n 'api/v1/my/ratings' app/backend || echo 'no rating routes'; rg -n 'requests.FollowHandlers' app/backend/cmd/holyarrs/router.go; ls app/backend/internal/core/parts/table_fork.go 2>&1 || true)
no rating routes
153:	(&requests.FollowHandlers{Svc: a.s.Asks, Person: a.person, Title: a.titleID, Changed: a.mh().FollowsChanged, Metadata: a.s.Metadata}).Routes(m)
ls: app/backend/internal/core/parts/table_fork.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `requests/ratings.go` with the rating JSON types, input decoding and validation, and reusable Kid view checks.
- Add `requests/routes_ratings.go` with `GET /api/v1/my/ratings`, `GET /api/v1/my/ratings/{kind}/{tmdb_id}`, `PUT /api/v1/my/ratings/{kind}/{tmdb_id}` and `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}`.
- Take an optional `import_run_id` on the PUT, so an Undo can put a score back with its origin. `RatingsHandlers` gets the field `OwnsImportRun` for the check. Feature 5 sets it (requested from `010/confirmed-import-job`). Until then every id is refused.
- Add `requests/routes_ratings_test.go` for own-only reads and writes, upsert, delete, all validation errors, signed-out refusal and Kid filtering.
- Add `cmd/holyarrs/ratings_wiring.go` and register the handlers in `cmd/holyarrs/router.go` beside `FollowHandlers`.
- Add an `init()` to `core/parts/table_fork.go` with the four routes owned by `Media`.
- Add `accounts/scopes_ratings.go` with an `init()` that adds `NeedSignedIn` to `RoutePerms` for all four routes and adds the two GET routes to `ReadRoutes`. Do not edit `accounts/scopes.go`, which is at the 800-line cap.
- Add the four routes to the `closed` list in `accounts/plugin_scopes.json`.
- Regenerate `cmd/holyarrs/openapi.json`, `tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`, and fill summaries and responses for the four new OpenAPI operations.

### Out of Scope
- `GET /api/v1/my/ratings/still` - phase `005-still-to-rate` adds it with its own permission, scope, part owner, OpenAPI entry and tests.
- The title page tile, rating sheet, prompt and `/profile/ratings` page - phases `004-score-tile-and-sheet`, `005-still-to-rate` and `006-rating-prompt` own the frontend.
- Sharing, public profiles, averages and note export - features 8 and 10 own visibility and this phase never exposes one person's ratings to another person. Public profile reads use `requests.RatingsForProfile` from `002-ratings-table-store`, which returns `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` and never `note`. This phase adds no score reader.
- Editing `accounts/scopes.go`, `accounts/scope_routes.go` or `core/parts/table.go` - those files stay unchanged. New `init()` files add the entries.
- Editing `mediafiles/kid.go` or adding routes to `KidGate` - handlers call the `KidMax` and `KidAllowed` callbacks directly.
- Design system and code skill changes - no screen and no new user-facing app rule in this phase.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/ratings.go` | Create | Rating JSON types, validation and Kid view helper |
| `app/backend/internal/requests/routes_ratings.go` | Create | Four own rating routes and handlers |
| `app/backend/internal/requests/routes_ratings_test.go` | Create | Handler tests for own rows, validation and Kid filtering |
| `app/backend/cmd/holyarrs/ratings_wiring.go` | Create | Build `RatingsHandlers` with store, person, KidMax and KidAllowed callbacks |
| `app/backend/cmd/holyarrs/router.go` | Modify | Register the ratings routes beside `FollowHandlers` |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Four route owners set to `Media` |
| `app/backend/internal/accounts/scopes_ratings.go` | Create | `RoutePerms` and `ReadRoutes` entries in `init()` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add four routes to `closed` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated paths and written summaries and responses |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerated API route document |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/holyarrs-cli/cmd_rate.go` | Create | The `rate` commands |
| `fork/holyarrs-cli/commandroutes.go` | Modify | Rows marked as fork routes |
| `fork/holyarrs-cli/main.go` | Modify | Command table and help |
| `fork/holyarrs-cli/group.go` | Modify | Take over the overrides added to `groups.go` |
| `fork/holyarrs-cli/standin_test.go` | Modify | A server with and without the routes |
| `fork/holyarrs-cli/features_test.go` | Modify | The score commands |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The new commands |
| `fork/sk-cli--holyarrs/commands/holyarrs/rate.md` | Create | `/holyarrs:rate` |
| `fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md` | Modify | One new entry |
| `fork/sk-cli--holyarrs/feature-catalog/mine/scores.md` | Create | Catalog entry |

The phase list places `accounts/scopes_ratings.go` in a later phase. This phase owns the four rating routes and adds their permissions, scopes and part owners now so the route table, OpenAPI and scope tests pass at the end of this phase. Phase 005 adds only its own still route entry in the same files.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | All four routes are registered, need `NeedSignedIn`, have read scope for the two GET routes and write scope for PUT and DELETE, have part owner `Media` and are in the plugin closed list. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope' && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestEveryRouteHasAPermission')` prints `ok` for both packages. |
| REQ-002 | `GET /api/v1/my/ratings` returns `{"ratings":[...]}` with only the signed-in person's rows newest first. `GET /api/v1/my/ratings/{kind}/{tmdb_id}` returns all own season rows for one title ordered by season. Empty lists are `[]`. | `(go test ./app/backend/internal/requests -run 'TestRatingHistoryAndOwnRows' -v)` prints `PASS` and `ok`. |
| REQ-003 | `PUT /api/v1/my/ratings/{kind}/{tmdb_id}` with JSON `{"season":2,"score":8,"note":"..."}` saves or replaces one own row, defaults an absent season to 0, accepts an absent note as empty, clears `import_run_id` when the body has none, and answers `{"rating":Rating}`. `Rating` gives `import_run_id` when the row has one, in every answer. | `(go test ./app/backend/internal/requests -run 'TestRatingSaveAndDelete' -v)` prints `PASS` and `ok`. |
| REQ-004 | `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}?season=2` deletes one own row, defaults an absent season to 0, answers `{"deleted":true}` and succeeds when no row matches. Other seasons stay. | `(go test ./app/backend/internal/requests -run 'TestRatingSaveAndDelete' -v)` prints `PASS` and `ok`. |
| REQ-005 | Invalid input returns 400: kind not `movie` or `show`, nonnumeric or nonpositive TMDB id, negative season, movie with nonzero season, missing or out of range score, and a note longer than 280 characters. | `(go test ./app/backend/internal/requests -run TestRatingValidationErrors -v)` prints `PASS` and `ok`. |
| REQ-006 | A Kid sees only allowed titles in the history list and gets 404 for a hidden or unresolvable title on GET, PUT and DELETE. A Kid's DELETE on a hidden or unresolvable title leaves the own row in place. A Kid may save a note with the same 280-character rule. A Kid still reads and saves a score for an allowed title outside the Library whose rating is in no cache, because `KidAllowed` looks it up. | `(go test ./app/backend/internal/requests -run TestRatingKidFiltering -v)` prints `PASS` and `ok`. |
| REQ-007 | Person A cannot read or change person B's rows. A caller without a signed-in person is refused by the permission gate. | `(go test ./app/backend/internal/requests -run 'TestRatingHistoryAndOwnRows|TestRatingSaveAndDelete' -v && go test ./app/backend/internal/requests -run TestRatingNeedsSignedIn -v)` prints `PASS` and `ok`. |
| REQ-008 | `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md` include the four routes with summaries and responses. `accounts/scopes.go` stays at 800 lines. | `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged && go test ./app/backend/tools/apidoc && wc -l < app/backend/internal/accounts/scopes.go)` prints `ok` for each test package and ends with `800`. |
| REQ-011 | `PUT` takes an optional `import_run_id`, so an Undo can put a score back with its origin (shared decisions section 7 items 74 and 77). It is saved only when `OwnsImportRun` says that the run belongs to the signed-in person. Another person's run, a value below 1 or an unset `OwnsImportRun` answers 400 and writes nothing. | `(go test ./app/backend/internal/requests -run TestRatingImportRun -v)` prints `PASS` and `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | `RatingsHandlers` receives `Store`, `Person`, `KidMax` and `KidAllowed` from package main and has the field `OwnsImportRun`. `requests` imports only lower layers and no `discover` package. | `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`. |
| REQ-010 | Notes are returned only to their owner through the signed-in routes. No route accepts a user id and no response includes another person's row. | `(go test ./app/backend/internal/requests -run 'TestRatingHistoryAndOwnRows|TestRatingSaveAndDelete' -v)` prints `PASS` for both tests. |
| REQ-012 | `holyarrs-cli` gets the score commands (shared decision 122): `rate` shows own scores, `rate movie\|show <tmdb id> <1 to 10> [--season <n>] [--note <text>]` puts to `/api/v1/my/ratings/{kind}/{tmdb_id}` and runs when asked for, `rate remove` shows a plan and waits for the yes. A save prints `Scored <what> <score> of 10.` The skill has `/holyarrs:rate`, the reference and a catalog entry. | `(cd fork/holyarrs-cli && go test ./... -run 'TestRate' -count=1)` prints `ok` and `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0. |
| REQ-013 | On a server without the score routes each `rate` command sends nothing, says `This server does not have scores. It comes with our fork.` and ends with exit 5. | `(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing' -count=1)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` exits 0 and prints `ok` for each package.
- **SC-002**: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope')` exits 0 and prints `ok`.
- **SC-003**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryRouteHasAPermission')` exits 0 and prints `ok`.
- **SC-004**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- **SC-005**: A Kid with a PG limit gets only allowed rows from the list and 404 from hidden title routes, while the owner reads and deletes their own rows normally.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/012-f07-personal-ratings/002-ratings-table-store/` | Blocked until `user_ratings` and store helpers exist | Build only after phase 002 tests pass. Use `listRatings`, `titleRatings`, `saveRating` and `deleteRating` instead of new SQL. |
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series/` | Routes cannot be tested on a real database without the fork series applied | Use `database.Open` in tests so `user_ratings` exists. |
| Risk | Kids bypass filtering because `KidGate` does not cover `/my/ratings` | High | Each handler asks the shared `ratingViewAllows` helper, which uses `KidMax` and `KidAllowed`. Test list filtering, title 404 and hidden DELETE row retention. |
| Risk | Upstream churn in `router.go` and `plugin_scopes.json` conflicts on a newer release | Medium | Keep the router edit to one registration line beside `FollowHandlers`. Add the four entries to the closed list by hand and rerun the plugin scope test. Regenerate snapshots and API docs instead of merging them. |
| Risk | A new route fails `TestEveryGETHasAnExplicitScope` or `TestEveryRouteMappedOrClosedForPlugins` | Medium | Add all four to `scopes_ratings.go` and `plugin_scopes.json` in the same commit. Run the three scope and plugin tests before the full package test. |
| Risk | Editing `accounts/scopes.go` breaks `TestFileSizeCap` at 800 lines | Medium | Do not touch `scopes.go`. Put entries in new `accounts/scopes_ratings.go` with its own `init()`. |
| Risk | OpenAPI summary or answer drift | Low | Run `go generate ./app/backend/cmd/holyarrs` from the repository root, fill the four summaries and responses in `openapi.json`, then run `TestOpenAPIGenerated`. Regenerate route table and API docs after the code settles. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which route set is in this phase? Decision: four routes only. `GET /api/v1/my/ratings/still` waits for phase `005-still-to-rate`.
- What does a Kid's DELETE do for a title that is removed from the Library and absent from caches? Decision: the title cannot be resolved to an allowed rating, so the route answers 404 and leaves the own row in place. This follows the recorded build decision in the research.
- Are notes allowed for Kids? Decision: yes, with the same 280-character rule for every account. Notes stay private and are returned only to their owner.
- Does `PUT` with an absent note clear the note? Decision: yes. The sheet sends the current note field, which is empty when the person typed none. A save replaces score and note. It sets `import_run_id` to the one in the body, or clears it when the body has none.
- What is the HTTP status and body for save and delete? Decision: 200 with `{"rating":Rating}` for PUT and 200 with `{"deleted":true}` for DELETE. Validation errors are 400 with a plain message.
- In what order are rows returned? Decision: history by `created_at DESC, kind, tmdb_id, season`. Title rows by `season ASC`.
- What is the Kid rule for list rows? Decision: `KidMax` returns a `metadata.View` and `KidAllowed` judges the titles with it (`app/backend/internal/mediafiles/kid.go:198-244`). It refuses hidden parts, knows cached ratings, looks up at most 24 missing ones per answer inside the person's minute budget, and hides what stays unknown. `KnownRating` alone is not enough: it never asks TMDB, so after the caches age a Kid would lose their own score of a title outside the Library. Title routes answer 404 for a refused title.
- Who owns the four routes in the part table? Decision: `Media`, through `core/parts/table_fork.go`, not `Core` in `table_my.go`.
- Which file holds the permissions? Decision: new `accounts/scopes_ratings.go` with an `init()` block. `accounts/scopes.go` stays at 800 lines.
<!-- /ANCHOR:questions -->

---

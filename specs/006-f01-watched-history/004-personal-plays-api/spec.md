---
title: "Feature Specification: Phase 4: personal-plays-api"
description: "The private plays tables exist, but a signed-in person cannot add or remove a play, read one title's episode state or hide a synced play. This phase adds the four minimal personal routes with session-only identity and Kid filtering."
trigger_phrases:
  - "personal plays api"
  - "phase 4 personal plays api"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: personal-plays-api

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
| **Phase** | 4 of 10 |
| **Predecessor** | 003-plays-and-hidden-tables |
| **Successor** | 005-synced-join-and-dedupe |
| **Handoff Criteria** | A signed-in person can add and delete their own plays, read one title's episode state and hide a synced play, with Kids filtered, and the listed Go tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Watched history specification.

**Scope Boundary**: The four minimal personal play routes, their scope and part entries, OpenAPI and route table updates, and tests. No synced merge, no date edit, no season batch, no month read and no frontend.

**Dependencies**:
- `specs/006-f01-watched-history/003-plays-and-hidden-tables` for `user_plays`, `user_unwatched` and the store functions in `store_plays.go`.
- `specs/context/decisions/shared-decisions.md` sections 3 and 4 for route permission, Kid rule, rewatch rows and own user only.

**Deliverables**:
- `routes_plays.go` and `routes_plays_test.go` with four routes and tests.
- `accounts/scopes_plays.go` with permission and read scope entries.
- Route owner entries in a new `init()` in `core/parts/table_fork.go`, plugin closed entries in `plugin_scopes.json`, and a route call in `mediaservers/routes.go` before the vault guard.
- Updated `openapi.json`, `testdata/route-table.txt` and `docs/dev/api-routes.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phase 3 creates personal play tables, but no HTTP route can read or change them, so no signed-in member can mark an episode or hide a synced play. HolyArrs also lets Kids reach `/my/*` routes through `NeedSignedIn`, so the new routes must filter Library titles and refuse marks outside the Library for Kids.

### Purpose
Give a signed-in person four minimal routes to add and delete their own plays, read one title's episode state and hide a synced play, always as their own user and with Kid filtering.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -n 'my/plays|my/watched|my/unwatched' app/backend/internal/mediaservers/routes.go app/backend/internal/accounts/scopes.go app/backend/internal/core/parts/table.go
app/backend/internal/mediaservers/routes.go:68:	m.HandleFunc("GET /api/v1/my/watched", h.myWatched)
app/backend/internal/core/parts/table.go:525:	"GET /api/v1/my/watched":                         Media,
app/backend/internal/accounts/scopes.go:112:	"GET /api/v1/my/watched":                            webserver.NeedSignedIn,
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `routes_plays.go` with handlers for `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}`, `GET /api/v1/my/watched/{kind}/{key}` and `PUT /api/v1/my/unwatched`.
- Take an optional `import_run_id` on the POST, so an Undo can put a play back with its origin. Add the field `OwnsImportRun` to `Handlers` for the check. Feature 5 sets it (requested from `010/confirmed-import-job`).
- Register the four routes from `mediaservers/routes.go` before the `h.Vault == nil` early return so they exist without a vault.
- Add `accounts/scopes_plays.go` with `RoutePerms` equal to `webserver.NeedSignedIn` for all four routes and the GET route in `ReadRoutes`.
- Add the four routes as `Media` in `core/parts/table_fork.go`, in this topic's own `init()`, so `core/parts/table.go` stays at its 800-line cap.
- Add the four routes to the closed list in `accounts/plugin_scopes.json`.
- Add tests in `routes_plays_test.go` and update the OpenAPI file, route table snapshot and API routes doc.
- Take `date_unknown: true` on the POST for a play whose day is not known. The stored `watched_at` is `''` and every answer gives `""`.
- Keep every mark made by hand a new `user_plays` row with `import_run_id` NULL, so that `008/dropped-and-rewatched-shows` can bring a dropped title back.

### Out of Scope
- Merging `watch_state`, Trakt, Simkl or Kodi rows into the answer, and the 24 hour dedupe - phase `005-synced-join-and-dedupe`.
- `PUT /api/v1/my/plays/{id}`, a season in one request, and `GET /api/v1/my/plays` - phase `007-dates-and-month-api`.
- Frontend state, ticks, sheets, the Watched history page and message files - phases `006-episode-tick`, `008-mark-controls-and-sheets`, `009-watched-history-page` and `010-marks-outside-library`.
- Changes to `PUT /api/v1/titles/{id}/watched`, `watched_local` or Kodi push - the owner path stays as it is.
- Design system and code skill updates - no screen change here.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/routes_plays.go` | Create | Four handlers, request and answer shapes, validation and Kid filter |
| `app/backend/internal/mediaservers/routes_plays_test.go` | Create | Routes, person isolation, validation and Kid tests |
| `app/backend/internal/accounts/scopes_plays.go` | Create | Permission and read scope entries for the four routes |
| `app/backend/internal/mediaservers/routes.go` | Modify | Call the play route registration before the vault guard and add the `OwnsImportRun` field |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add the four routes as Media part owners in a new `init()` for this topic. `006/fork-migration-series` made the file |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the four routes to the closed list |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated route entries with summaries and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Snapshot rows for the four routes |
| `docs/dev/api-routes.md` | Modify | Regenerated API route doc |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/holyarrs-cli/cmd_marks.go` | Create | `watched mark`, `unmark`, `show` and `remove` |
| `fork/holyarrs-cli/cmd_history.go` | Modify | `watched` keeps its old form without a sub command |
| `fork/holyarrs-cli/group.go` | Modify | Take over the `groups.go` overrides of these routes |
| `fork/holyarrs-cli/commandroutes.go` | Modify | Rows marked as fork routes |
| `fork/holyarrs-cli/main.go` | Modify | Command table and help |
| `fork/holyarrs-cli/standin_test.go` | Modify | A server with and without the routes |
| `fork/holyarrs-cli/marks_test.go` | Create | `TestMarks` and `TestFeatureMissing` |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/sk-cli--holyarrs/commands/holyarrs/watched.md` | Create | `/holyarrs:watched` |
| `fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md` | Modify | The new entry |
| `fork/sk-cli--holyarrs/feature-catalog/mine/watched-and-up-next.md` | Create | Catalog entry |
| `fork/sk-cli--holyarrs/manual-testing-playbook/library/mark-watched.md` | Create | Scenario HA-010 |
| `fork/sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md` | Modify | List HA-010 |

`TestEveryRouteMappedOrClosedForPlugins` requires every new route in the closed list of `plugin_scopes.json`, because `/api/v1/my/` routes cannot be called by plugins.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `POST /api/v1/my/plays` adds one play for the signed-in person from `kind`, `tmdb_id` or `ref`, shape fields `season` and `episode`, optional `watched_at` and optional `import_run_id`. A second post for the same item adds a new rewatch row and keeps the first row and date, except as REQ-012 says. It answers 201 with `ids`, `title_id` and `watched_at`, where `ids` is a one-item int64 array with the new play id. | `go test ./app/backend/internal/mediaservers -run TestMyPlaysAddAndDelete` passes and shows two rows for one key. |
| REQ-002 | `DELETE /api/v1/my/plays/{id}` deletes only the signed-in person's row and answers 204. Another person's id and a missing id answer 404. | `go test ./app/backend/internal/mediaservers -run TestMyPlaysOtherPersonCannotDelete` passes. |
| REQ-003 | `GET /api/v1/my/watched/{kind}/{key}` answers `kind`, `tmdb_id`, `ref`, `title_id`, `in_library`, `plays` and `hidden` for the signed-in person only. No user id comes from the query or body. | `go test ./app/backend/internal/mediaservers -run TestMyWatchedKeyOwnRowsOnly` passes. |
| REQ-004 | `PUT /api/v1/my/unwatched` upserts one hidden row for the signed-in person with `kind`, `tmdb_id` or `ref`, shape fields, and optional `hidden_before`. It answers 200 with `{"saved":true}`. | `go test ./app/backend/internal/mediaservers -run TestMyUnwatchedUpsert` passes. |
| REQ-005 | Invalid kind, blank key, bad movie or show shape, bad JSON and a future time more than 5 minutes ahead answer 400. | `go test ./app/backend/internal/mediaservers -run TestMyPlaysValidation` passes. |
| REQ-006 | A Kid may add, delete and hide their own rows for allowed Library titles. A Kid gets 404 for a Library title over their rating limit or for a non-Library key. A person with a hidden part gets 404 for that kind, in and outside the Library. An adult with only another part hidden keeps plays outside the Library. | `go test ./app/backend/internal/mediaservers -run TestMyPlaysKidFilter` passes and covers a Kid, an adult with Movies hidden and an adult with Music hidden. |
| REQ-007 | All four routes are registered even when `Vault` is nil, need `NeedSignedIn`, use write scope for non-GET and read scope for the GET, have part owner `Media` in `core/parts/table_fork.go`, and are closed to plugins. | `go test ./app/backend/internal/accounts/...` and `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` pass, plus `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes'`. |
| REQ-008 | The route table snapshot and `docs/dev/api-routes.md` hold the four rows with auth `signed_in`, the expected scope and part `media`. | `go test -tags structure ./app/backend/tools/structurecheck` and `go test ./app/backend/tools/apidoc` pass. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | `openapi.json` describes all four operations with a summary, permission, scope, part and at least one response. | `go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` passes. |
| REQ-010 | `POST /api/v1/my/plays` keeps the origin of a play that an Undo brings back. An `import_run_id` is saved only when that import run belongs to the signed-in person, else the answer is 400 and nothing is written. `Handlers.OwnsImportRun` makes the check. While feature 5 has not set it, every id is refused. Each play of `GET /api/v1/my/watched/{kind}/{key}` gives its `import_run_id` when it has one (`shared-decisions.md` section 7 items 74 and 77). | `go test ./app/backend/internal/mediaservers -run TestMyPlaysImportRun` passes and covers an own run, another person's run, no check set and the id in the answer. |
| REQ-011 | One item has one stored key. `tmdb_id` is digits only. `ref` is `source:id` with source `tvmaze`, `tvdb` or `imdb`. When `tmdb_id` is sent, `ref` is stored empty. Anything else answers 400. Phase `010-marks-outside-library` later also accepts `tmdb:<digits>` and turns it into `tmdb_id`. The read also returns rows linked to the Library title of the key, so a play saved by ref stays visible after the title gains a TMDB id. | `go test ./app/backend/internal/mediaservers -run TestMyPlaysKeyForm` passes. |
| REQ-012 | The same tick twice makes one play. A `POST` without `watched_at`, for an episode or movie of which the same person has an own play within the last two minutes, adds nothing and answers 201 with the play that exists. A `POST` with `watched_at` (`Watched again` with an own date, or an Undo) is never held back (`shared-decisions.md` section 7 item 89). | `go test ./app/backend/internal/mediaservers -run TestMyPlaysSameTickTwice` passes: two posts give one row and one id, a post with `watched_at` and a post by another person each add a row. |
| REQ-013 | `POST /api/v1/my/plays` with `date_unknown: true` stores `watched_at = ''` and answers 201 with `watched_at` `""`. With `watched_at` in the same body it answers 400. The read of the title answers `""` for that play. | `(go test ./app/backend/internal/mediaservers -run TestMyPlaysDateUnknown)` passes. |
| REQ-014 | A mark made by hand is a new row with `import_run_id` NULL, written with `INSERT`. Feature 1 writes nothing about dropped titles. | `(go test ./app/backend/internal/mediaservers -run TestMyPlaysAddAndDelete)` passes and reads a NULL `import_run_id`, and `! rg -in 'INSERT OR REPLACE INTO user_plays|ON CONFLICT.*user_plays|dropped_titles' app/backend/internal/mediaservers/store_plays.go app/backend/internal/mediaservers/routes_plays.go && echo clean` prints `clean`. |
| REQ-015 | The four routes have a place in `fork/holyarrs-cli/route-places.txt`, the short commands `watched mark|unmark|show|remove`, the reference and a test (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestMarks|TestFeatureMissing' -count=1)` prints `ok` and `rg -l 'my/plays' fork/sk-cli--holyarrs` prints at least one file. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediaservers/...)` exits 0 and prints `ok`.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` exits 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: `(go test ./app/backend/internal/accounts/...)` exits 0, including scope and plugin closed route tests.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/003-plays-and-hidden-tables` | Blocked without tables and store functions | Call `addOwnPlay`, `deleteOwnPlay`, `playsForKey`, `hiddenForKey`, `saveHiddenPlay` and `resolvePlayTitle` from `store_plays.go`. |
| Risk | Routes are missing when `Vault` is nil because `Handlers.Routes` returns early at line 44 | High | Register the play routes before the `if h.Vault == nil` check and add `TestPersonalPlayRoutesWithoutVault`. |
| Risk | A new route fails the permission, scope, part or plugin closed guards | High | Add `scopes_plays.go`, the `table_fork.go` owner rows, the `plugin_scopes.json` closed rows, and run the accounts and structure tests. |
| Risk | A Kid reads or marks an over-limit or non-Library title through `/my/*` | High | Apply `accounts.KidMax(r)` in every handler as `plan.md` says and test each case. Do not use `View.Limited()` to mean Kid: it is also true for an adult with any hidden part. |
| Risk | Upstream edits in `routes.go`, `plugin_scopes.json` and generated files conflict on a newer release | Medium | Keep the code edits to one call and four closed-list rows. Regenerate `openapi.json`, `route-table.txt` and `api-routes.md` after `fork/repin.sh`, then rerun the tests. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should `POST /api/v1/my/plays` accept a list of episodes in this phase? Decision: no. This phase adds one play per request. The season batch arrives in `specs/006-f01-watched-history/007-dates-and-month-api`.
- Which future time rule should the new routes use? Decision: use the same 5 minute future allowance as `routes_watched_local.go` lines 34 and 35. `watched_at` and `hidden_before` later than now plus 5 minutes answer 400.
- May an adult add a play for a title outside the Library? Decision: yes, with `title_id` null. A Kid may not, and gets 404.
- How does a person clear a hidden row in this phase? Decision: no delete route here. A later PUT with an earlier `hidden_before` lets the synced play show again. A full unhide action can follow with the date and list routes.
<!-- /ANCHOR:questions -->

---

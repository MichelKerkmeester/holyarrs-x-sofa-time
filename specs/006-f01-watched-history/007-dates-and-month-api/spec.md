---
title: "Feature Specification: Play dates and month history API"
description: "Let a signed-in person move an own play to another date, add a whole season in one request, and read one month of merged own and synced plays with exact source and date fields."
trigger_phrases:
  - "play dates and month api"
  - "change play date"
  - "month watched history api"
  - "phase 7 watched history"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Play dates and month history API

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
| **Phase** | 7 of 10 |
| **Predecessor** | 006-episode-tick |
| **Successor** | 008-mark-controls-and-sheets |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `(go test ./app/backend/internal/mediaservers/...)` exits 0, the OpenAPI and structure checks pass, and the generated route files match the code. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Watched history specification.

**Scope Boundary**: Add `PUT /api/v1/my/plays/{id}` and `GET /api/v1/my/plays`, extend the phase 4 `POST /api/v1/my/plays` with a date and a season list, extend the month merge, and update route permissions, part owner, OpenAPI, route snapshot and API route docs. No new table and no screen.

**Dependencies**:
- `../004-personal-plays-api/` for the minimal play routes, `scopes_plays.go` and the store from phase 3.
- `../005-synced-join-and-dedupe/` for the merge helper, person-scoped hidden check, fork indexes, shared `monthEntry` type, `monthOwnPlays` lookup and `mergeMonthPlays(ctx, q, userID, from, to, kind)`. This phase reuses them and defines no second copy.
- `../001-research-watched-history/research/research.md` for the phase 5 API and acceptance list.
- `specs/context/decisions/shared-decisions.md` for table ownership and the route rules.

**Deliverables**:
- New handlers and route registrations in `routes_plays.go`.
- Date update, batch add and month range helpers in `store_plays.go`.
- Month merge in `plays_merge.go`.
- Route permission and scope rows in `accounts/scopes_plays.go`, part owner rows in `core/parts/table_fork.go`, and closed plugin rows in `accounts/plugin_scopes.json`.
- Updated `openapi.json`, `testdata/route-table.txt` and `docs/dev/api-routes.md`.
- Updated tests in `routes_plays_test.go`, `store_plays_test.go` and `plays_merge_test.go`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 6 a person can tick one episode today and read one title's state. No route changes a play date, the phase 4 `POST /api/v1/my/plays` has no date choice or whole-season validation, and no route lists a month of plays. The date sheet in phase 8 and the Watched history page in phase 9 cannot be built without those routes.

### Purpose
Add a date edit route, a whole-season add through one request, and a month read of own and synced plays merged by the phase 5 rules with source, date, hidden state and display numbers.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n "my/plays|my/unwatched" app/backend/tools/structurecheck/testdata/route-table.txt || ls app/backend/internal/mediaservers/routes_plays.go app/backend/internal/mediaservers/store_plays.go 2>&1
ls: app/backend/internal/mediaservers/routes_plays.go: No such file or directory
ls: app/backend/internal/mediaservers/store_plays.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `PUT /api/v1/my/plays/{id}` to change `watched_at` on one own play, with one date validation rule shared with `POST`.
- Extend `POST /api/v1/my/plays` with optional `watched_at` and a non-empty `episodes` list for a whole season in one request, all in one transaction. A single play still uses `season` and `episode` from phase 4.
- Add `GET /api/v1/my/plays?month=YYYY-MM&kind=movie|show&tz=Area/City` with one month of merged own and synced entries, sorted newest first, with the exact fields in `plan.md`.
- Apply the phase 5 join rules in the month read: hidden synced rows are left out, own plus synced within 24 hours count once with own winning, own rewatch rows stay, synced rows need a title row (also a removed one) and a date, and the dedupe check looks 24 hours before the month start.
- Take the month bounds in the time zone `tz` of the viewer, an IANA name, UTC when empty (`shared-decisions.md` section 7 item 46).
- Give each entry `rewatch`: true when an earlier play of the same key is known. An own entry with an `import_run_id` gives it, so an Undo can send it back.
- Keep own and synced entries of titles that left the Library, with `title_id` 0 (`shared-decisions.md` section 7 item 56).
- Map stored TMDB or source episode numbers to display numbers in the month entries through the mediaservers-local helper in `plays_merge.go` that reads `mediafiles.Item.Numbers.AltSeason`, `AltEpisode`, `Season` and `Episode`. An `outside_order` item keeps raw numbers and `mediaservers` does not import `shows`.
- Register the two routes in `accounts/scopes_plays.go` with `NeedSignedIn`, read scope for the GET and write scope for the PUT, add `parts.Media` owner rows in `core/parts/table_fork.go` with its own `init()`, add both routes to the closed list in `accounts/plugin_scopes.json`, and regenerate `openapi.json`, `testdata/route-table.txt` and `docs/dev/api-routes.md`.
- Filter entries and writes for Kids with the caller's `metadata.View`.
- Add tests for date edit, season batch, month read, cross-boundary dedupe, hidden rows, rewatch, episode order, Kid filtering and other-person refusal.
- Refuse a `watched_at` before `1899-12-31T00:00:00Z` on `POST` and `PUT`. The floor of the picker is 1 January 1900, and one day of room covers time zones.
- Take `date_unknown: true` on `PUT`, so the Undo of a date change can give a play back its missing date.
- Add `month=none` to `GET /api/v1/my/plays` for the plays without a date, and the count `undated` to every answer of that route.

### Out of Scope
- New tables, columns or migrations - `user_plays` and `user_unwatched` come from `../003-plays-and-hidden-tables/` and the indexes from `../005-synced-join-and-dedupe/`.
- The date sheet, season tick, earlier-episode question and mark sheet UI - owned by `../008-mark-controls-and-sheets/`.
- The Watched history page and its entry menu - owned by `../009-watched-history-page/`.
- Marks outside the Library and ref key hardening - owned by `../010-marks-outside-library/`.
- Deleting a play route - `DELETE /api/v1/my/plays/{id}` stays as phase 4 built it.
- Exact-day `plex_playbacks` reads and the Your month page - feature 9 phase `014/month-read-api` reads `plex_playbacks` for the person's linked accounts when playback monitoring is on, next to own plays, and its page gives the note when monitoring is off, as `shared-decisions.md` section 6 item 33 says. This phase's month read stays own plays plus the merged synced watch tables and supplies the join rule.
- Design system files - no screen or shared UI rule changes here. The code skill rule pointer is conditional in `tasks.md`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/mediaservers/routes_plays.go` | Modify | Add the PUT and GET handlers, date and season validation, and extend POST |
| `app/backend/internal/mediaservers/routes_plays_test.go` | Modify | Route tests for PUT, GET, season POST, validation, person scope and Kid filter |
| `app/backend/internal/mediaservers/store_plays.go` | Modify | Update date, batch insert, month range and hidden lookups |
| `app/backend/internal/mediaservers/store_plays_test.go` | Modify | Store tests for date edit, batch transaction and range query |
| `app/backend/internal/mediaservers/plays_merge.go` | Modify | Month branch of the phase 5 merge, lookback dedupe and display mapping for the month list |
| `app/backend/internal/mediaservers/plays_merge_test.go` | Modify | Month merge tests for hidden, dedupe, rewatch and order mapping |
| `app/backend/internal/accounts/scopes_plays.go` | Modify | Add both routes to `RoutePerms` and the GET to `ReadRoutes` |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add both routes as `Media` in `routeOwners` through its existing `init()` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both routes to the closed list |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated route entries with summaries, requests and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route table lines for both routes |
| `docs/dev/api-routes.md` | Modify | Regenerated API route table rows |
| `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Modify only when a shared rule changes | Record the 5 minute date rule and scope choice in the code skill |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Built again with the new refusal line |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/holyarrs-cli/fork_routes_test.go` | Create | The two routes through `api`, with `date_unknown` and `month=none` |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `PUT /api/v1/my/plays/{id}` changes `watched_at` on one own play only. Missing, malformed or future `watched_at` beyond 5 minutes answers 400. Another person's play or a missing id answers 404. | `(go test ./app/backend/internal/mediaservers -run TestUpdatePlayDate -count=1)` exits 0 and covers success, bad date, future date, other person and missing id. |
| REQ-002 | `POST /api/v1/my/plays` accepts optional `watched_at` with the same 5 minute rule, the single `season` and `episode` fields from phase 4, or a non-empty `episodes` list. It rejects empty, duplicate or malformed items, rejects sending both forms at once, and writes all rows in one transaction. Without `watched_at` each item of `episodes` follows the two minute guard of phase 4, and `ids` carries the existing id for it (shared decision 89). It answers 201 with `ids` in request order, `title_id` and `watched_at`. | `(go test ./app/backend/internal/mediaservers -run TestAddSeasonPlays -count=1)` exits 0, posts one list twice without `watched_at` and finds no new row and the same ids, and checks one transaction, one answer list of ids, `title_id` and `watched_at`. |
| REQ-003 | `GET /api/v1/my/plays?month=YYYY-MM&kind=movie|show` returns the answer fields in `plan.md` by calling `mergeMonthPlays(ctx, q, userID, from, to, kind)` of phase 5. The month starts and ends at local midnight of `tz`. A missing or bad `month`, a bad `kind` and an unknown `tz` answer 400. | `(go test ./app/backend/internal/mediaservers -run TestMonthPlays -count=1)` exits 0 and checks each field and each 400 case, a play at 23:30 local on the last day in `America/New_York`, and `rewatch` for a second play. |
| REQ-004 | The month read applies the phase 5 join rules. Hidden synced rows are left out, own plus synced within 24 hours count once with own winning and `synced: true`, own rewatch rows stay separate, and an own play up to 24 hours before the month start can dedupe a synced row inside the month. | `(go test ./app/backend/internal/mediaservers -run TestMergeMonth -count=1)` exits 0 and covers hidden, dedupe, cross-boundary dedupe and rewatch. |
| REQ-005 | Month entries use stored TMDB or source numbers in `season` and `episode`, and add `display_season` and `display_episode` through the same mediaservers-local `mediafiles.Item.Numbers` helper as phase 5. An `AltSeason` and `AltEpisode` show and an `outside_order` episode maps as in phase 5. | `TestMergeMonth` exits 0 and checks a remapped episode and an outside-order episode. |
| REQ-006 | Entries sort by `watched_at` descending, then own id descending. Synced-only entries have no `id` and use id `0` in the sort. | `TestMonthPlays` exits 0 and checks the order across two days and two entries on one day. |
| REQ-007 | The two routes have permission `NeedSignedIn`, scope `read` for GET and `write` for PUT, part owner `parts.Media` in `core/parts/table_fork.go`, assurance `false`, and closed plugin entries in `accounts/plugin_scopes.json`. The route table and API docs show both. | `rg -n '^(PUT /api/v1/my/plays/\{id\}|GET /api/v1/my/plays) ' app/backend/tools/structurecheck/testdata/route-table.txt` prints two lines, `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok` and `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0. |
| REQ-008 | The OpenAPI file has both routes with a summary, responses and request fields. `TestOpenAPIGenerated` and `TestNoHiddenRoutes` pass. | `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok` and exits 0. |
| REQ-009 | The phase defines no table and no main migration. It reads and writes only `user_plays` and `user_unwatched` from phase 3. | `rg -n 'CREATE TABLE' app/backend/internal/mediaservers` prints no line and `git diff --name-only` lists only this phase scope and the generated files. |
| REQ-010 | Every route takes the person from the session only. A Kid cannot read or change a Library title outside their view and cannot read, add or change a non-Library play. A disallowed request answers 404. | `TestMonthPlays` and `TestMyPlays` exit 0 and cover a Kid with a named age limit, an adult with Movies hidden (no movie entry) and an adult with Music hidden (entries outside the Library stay). |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The shared date rule is one helper: empty becomes now for POST and is refused for PUT, RFC 3339 is parsed and stored in UTC `database.TimeLayout`, and a time more than 5 minutes ahead is refused. | `rg -n '5 \* time.Minute|parsePlayTime' app/backend/internal/mediaservers/routes_plays.go` prints at least two lines. |
| REQ-012 | When the date rule or route permission changes a shared rule, the same change updates `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` in the same commit. | The sync task in `tasks.md` names the file and `rg -n '5 minute' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` prints one line after the edit. |
| REQ-013 | The month read serves the route of this phase only and exports nothing. It reuses phase 5 `monthEntry`, `monthOwnPlays` and `mergeMonthPlays` over a half-open UTC range and adds no `watch_ms` field. Other topics read plays through `ProfilePlays` of phase 5 (`shared-decisions.md` section 7 item 69). | `! rg -n 'func MonthPlays|watch_ms' app/backend/internal/mediaservers/plays_merge.go && echo clean` prints `clean` and `rg -c 'type monthEntry' app/backend/internal/mediaservers/plays_merge.go` prints `1`. |
| REQ-014 | `POST` and `PUT` refuse a `watched_at` before `1899-12-31T00:00:00Z` with 400 and take `1900-01-01T12:00:00+14:00`. | `(go test ./app/backend/internal/mediaservers -run TestPlayDateFloor -count=1)` exits 0, and `rg -n 'from 1900 on' app/frontend/src/lib/core/i18n/messages/en/server-lines.json` prints one line. |
| REQ-015 | `PUT` with `date_unknown: true` removes the date of one own play. `GET /api/v1/my/plays?month=none` lists the plays without a date in the order of `plan.md`, each month answer has `undated`, and no dated month lists such a play on its own. | `(go test ./app/backend/internal/mediaservers -run TestUndatedPlays -count=1)` exits 0 and covers both, a Kid, `kind` and a play that a synced row took. |
| REQ-016 | Both routes have a place in `fork/holyarrs-cli/route-places.txt`, with no new short command, the reference and a test (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestForkPlayRoutes' -count=1)` prints `ok` and `rg -l 'my/plays' fork/sk-cli--holyarrs` prints at least one file. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/mediaservers/...)` prints `ok` and exits 0.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes')` prints `ok` and exits 0.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0.
- **SC-004**: `(go test ./app/backend/tools/apidoc/...)` prints `ok` and exits 0.
- **SC-005**: One PUT moves an own play date, one POST adds a whole season and returns `ids`, `title_id` and `watched_at`, and one GET returns one month of merged own and synced entries in newest-first order.
- **SC-006**: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` exits 0 and both new routes are closed to plugins.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../005-synced-join-and-dedupe/` merge helper and `../004-personal-plays-api/` route file | High | Use the exported merge types and store helpers. If a helper name differs, adapt only the call site and keep the JSON field names in `plan.md`. |
| Risk | A month read on a large watch table scans too many rows | Med | Use the phase 5 fork indexes, filter by account or user prefix and a half-open UTC string range on the fixed `database.TimeLayout` format. Test a month window. |
| Risk | Dedupe misses an own play just before the month starts | Med | Fetch own plays from 24 hours before the month start for dedupe and return only entries whose chosen date falls in the month. Test the boundary. |
| Risk | Episode order differs between TMDB and the chosen display order | High | Keep stored TMDB or source numbers and add display numbers through the mediaservers-local `mediafiles.Item.Numbers` helper in `plays_merge.go`, never importing `shows`. Test the remap and `outside_order`. |
| Risk | A newer HolyArrs release changes generated files or `accounts/plugin_scopes.json` | Med | Keep route handlers in our `routes_plays.go`, keep the two `routeOwners` rows in fork file `core/parts/table_fork.go`, reapply the closed-list rows, and rerun `go generate`, the route-table update and `apidoc` on conflict. |
| Risk | A Kid reads a play of a title above their limit through the month route | High | Filter each entry against `metadata.View.Allows` and apply the phase 4 access rule to entries outside the Library. Test a named age limit and a hidden part. |
| Risk | Month boundaries differ between UTC storage and a local day | Medium | The route turns `month` and `tz` into UTC bounds with `time.LoadLocation`. The server embeds the zone data (`cmd/holyarrs/tzdata.go`). Test a zone west and east of UTC. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Month boundaries: decision is the local month of the viewer's `tz`, turned into a UTC range over `watched_at`. The screen groups returned entries by local day.
- Lower date bound: decision is any valid past date is accepted, including the release date and days before it. Only a time more than 5 minutes ahead of server now is refused.
- Synced row with no date: decision is it cannot sit in a month list and is left out.
- Exact-day `plex_playbacks` source: decision is feature 9 phase `014/month-read-api` owns that read and the page note, as `shared-decisions.md` section 6 item 33 says. This phase's route does not read `plex_playbacks`.
- Missing `month` query: decision is 400. `kind` is optional and an empty `kind` means both movies and shows.
- Duplicate episode keys in one POST: decision is 400 for the whole request, no partial write.
- Evaluation of the month query on a very large table: not measured. Phase 5 indexes cover the account, user and date columns. A later EXPLAIN task can add a covering index if needed.
- Does a server refuse very old dates? Decision: yes, before 1900, with one day of room. It is the floor of the picker.
<!-- /ANCHOR:questions -->

---

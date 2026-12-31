---
title: "Feature Specification: Phase 2: visibility-settings-api"
description: "Every person needs private defaults, a made-up handle, a level, seven part audiences and per-list audiences before any profile screen can work. This phase adds the four fork tables, the eleven visibility routes, the owner switch, Kid refusals and person-delete cleanup."
trigger_phrases:
  - "visibility settings api"
  - "profile visibility backend"
  - "public profile visibility tables and routes"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: visibility-settings-api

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
| **Phase** | 2 of 15 |
| **Predecessor** | 001-research-public-profiles |
| **Successor** | 003-visibility-settings-screen |
| **Handoff Criteria** | The four fork tables exist, the eleven visibility routes answer with the permissions, scopes, part owners and Kid rules in `plan.md`, the owner switch hides every profile route with 404 code `feature_off`, person delete clears the four tables, and every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Public profiles and following specification.

**Scope Boundary**: Only the backend for local profile visibility. This phase adds four fork tables, a new `profiles` module, eleven routes, the owner kill switch, Kid refusals, person-delete cleanup, the one exported `requests.ListsOfPerson` reader in a new file in `requests`, and generated API snapshots. It adds no screen, no public profile read, no follow table and no outbound call.

**Dependencies**:
- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/`, the groundwork of shared decisions section 7.78.
- `specs/006-f01-watched-history/002-fork-migration-series/` for `migrations/fork/` and its `fork_schema_migrations` bookkeeping table.
- `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` for the rule that hides watched titles on the Watchlist.
- `specs/010-f05-import-history/005-confirmed-import-job/` for the import Undo that deletes lists.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for the list tables that the reader reads. This phase adds one exported reader `requests.ListsOfPerson` in a new file in `requests` and fills `Deps.Lists` in `wiring.go` from it, so `profiles` never writes SQL over a list table.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup/` and `007-profile-edit-view-api/` for `profile_settings` and `accounts.ProfileSettingsOf`, so the migration takes the old choices over into the parts, once, for everybody, never wider than they were.
- `specs/015-f10-public-profiles/001-research-public-profiles/research/research.md` sections 4, 8.1, 9, 13 and 14.
- `specs/context/decisions/shared-decisions.md` sections 1 to 3.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).

**Deliverables**:
- New fork migration `<next>_f10_profiles.sql` with `public_profiles`, `public_profile_parts`, `public_list_audiences` and `public_profile_hidden_titles`.
- New backend package `app/backend/internal/profiles/` with the eleven visibility routes, store, service, types and tests.
- New `app/backend/internal/requests/lists_of_person.go` with exported `ListsOfPerson`, `PersonList` and `ListKey`, and its test.
- New `accounts/scopes_profiles.go`, and a new `init()` in `core/parts/table_fork.go`.
- Module registration, wiring, person-delete cleanup, regenerated snapshots, generated API docs and code skill reference updates.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has local accounts, names and pictures but no way for a person to keep a profile private by default, choose a made-up handle, say whether their profile is private, for this server or public, or open one part or one list to a chosen audience. There are no tables for those choices, no routes to read or save them, no owner switch to turn the feature off and no Kid rule to refuse a profile. Later screens and same-server reads cannot be built safely without this storage and API first.

### Purpose
Add the private-by-default visibility backend, its eleven routes, owner switch, Kid rules and delete cleanup as one safe source of truth for every later phase.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
(ls app/backend/internal/profiles app/backend/internal/accounts/scopes_profiles.go app/backend/internal/core/parts/table_fork.go 2>&1 || true) && (rg -n 'profile-visibility|public_profiles' app/backend/internal app/backend/cmd app/backend/tools || echo 'no profile visibility code')
ls: app/backend/internal/accounts/scopes_profiles.go: No such file or directory
ls: app/backend/internal/core/parts/table_fork.go: No such file or directory
ls: app/backend/internal/profiles: No such file or directory
no profile visibility code
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the fork migration `<next>_f10_profiles.sql` with the four profile tables, their checks and the `public_profile_parts_audience` index. The file takes the next free fork number at build time and never lives in `migrations/main`.
- Add the new `profiles` module at layer 12 with `routes.go`, `routes_visibility.go`, `store_visibility.go`, `service.go`, `types.go` and `visibility_test.go`.
- Add eleven routes: `GET /api/v1/my/profile-visibility`, `GET /api/v1/my/profile-visibility/handle/suggestion`, `GET /api/v1/my/profile-visibility/handle/check`, `PUT /api/v1/my/profile-visibility/handle`, `PUT /api/v1/my/profile-visibility/level`, `PUT /api/v1/my/profile-visibility/options`, `PUT /api/v1/my/profile-visibility/parts/{part}`, `PUT /api/v1/my/profile-visibility/lists/{list_id}`, `DELETE /api/v1/my/profile-visibility`, `GET /api/v1/settings/profile-visibility` and `PUT /api/v1/settings/profile-visibility`.
- Add every new route to the closed list in `accounts/plugin_scopes.json` and run `TestEveryRouteMappedOrClosedForPlugins`.
- Add private defaults, the three levels, the approve-followers switch, the switch that shows other people, a short bio, made-up handle suggestion, availability and validation, the seven parts (`totals` is Totals and level), the four-audience matrix, reserved handle segments, the owner setting `this_app/public_profiles`, Kid rules and person-delete cleanup.
- Take over the five feature 8 `profile_settings` switches into `public_profile_parts` once, for every active adult, inside this phase's own migration, never wider than the old values (Viewing activity opens no part, shared decision 95), and make the parts decide for every key of `GET /api/v1/users/{id}/profile`. A per-list audience can never be wider than the `lists` part audience.
- Add the one exported list reader `requests.ListsOfPerson(ctx, q, userID)` with its `PersonList` and `ListKey` types in a new file in the `requests` package that owns the list tables, as shared decisions section 6 item 39 requires. `Deps.Lists` is filled from it in `wiring.go`.
- Remove a deleted list's audience row in the same transaction as the list delete, through a hook that this phase adds to every list delete in `requests`, the import Undo included.
- Register the module and routes in `allow.go`, `structure_test.go`, `docs/dev/modules.md`, `wiring.go`, `openapi_test.go`, `scopes_profiles.go`, `table_fork.go` and `accounts/plugin_scopes.json`, then regenerate route and API snapshots.
- Update the code skill reference and recipe files that this backend rule teaches.

### Out of Scope
- The `/settings/profile-visibility` screen, its components, messages and design system page - owned by `../003-visibility-settings-screen/`.
- Same-server profile reads and Calendar follower privacy - owned by `../004-same-server-profiles/`.
- Hidden-title read and write routes - owned by `../006-hide-title/`. This phase creates the `public_profile_hidden_titles` table only.
- Preview, publish, hosted copy and outbox routes and tables - owned by `../010-hosted-copy-and-outbox/` and `../012-profile-preview/`. They are blocked until the owner decides on an online service.
- Follow, block, report and recommendation tables and routes - owned by `../007-follow-requests-and-privacy/` and `../009-recommend-title/`.
- Any call off the home server, any hosted delete queue and any public inbound route - this phase is local only and makes no network call.
- Frontend files, message files, design system pages and browser tests - no screen ships in this phase.
- A "Made for HolyArrs" part. HolyArrs has no GitHub sign-in and cannot check that a person owns a plugin or theme, so an unchecked claim would let anyone take another maker's work.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f10_profiles.sql` | Create | Four profile tables, checks and index |
| `app/backend/internal/profiles/routes.go` | Create | `Handlers`, `Deps` and route registration for the eleven routes |
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Call the list-deleted hook in the delete transaction |
| `app/backend/internal/requests/store_lists_import.go` | Modify | Call the same hook for each list that `DeleteListsByImport` removes |
| `app/backend/internal/requests/import_job.go` | Modify | The Undo handler runs the list delete and its hook in one transaction |
| `app/backend/internal/profiles/routes_visibility.go` | Create | Visibility handlers, request fields, errors and Kid checks |
| `app/backend/internal/profiles/store_visibility.go` | Create | SQL over the four owned tables and upsert helpers |
| `app/backend/internal/profiles/service.go` | Create | Owner switch, feature gate, handle rules, audience matrix and list lookup |
| `app/backend/internal/profiles/types.go` | Create | Part, audience and API answer structs |
| `app/backend/internal/profiles/visibility_test.go` | Create | Tests for defaults, levels, audiences, takeover, handle step, Kid rules and owner switch |
| `app/backend/internal/requests/lists_of_person.go` | Create | Exported `ListsOfPerson`, `PersonList` and `ListKey` reader over the list tables |
| `app/backend/internal/requests/lists_of_person_test.go` | Create | Tests for order, fields, empty slices and no import ids |
| `app/backend/tools/structurecheck/allow.go` | Modify | Add `profiles` at layer 12 and own the four tables |
| `app/backend/tools/structurecheck/structure_test.go` | Modify | Add `profiles` to the `Modules` slice |
| `docs/dev/modules.md` | Modify | Add the module row and the layer 12 row |
| `app/backend/cmd/holyarrs/wiring.go` | Modify | Build and register the profiles handlers once |
| `app/backend/cmd/holyarrs/openapi_test.go` | Modify | Add `../../internal/profiles` to `routePackages` |
| `app/backend/internal/accounts/scopes_profiles.go` | Create | Route permissions, scopes and read-scope entries |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Route owners as `Core` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the eleven new routes to the closed list |
| `app/backend/internal/mediafiles/routes_profile_view.go` | Modify | Add a part-visibility callback so `getProfileView` reads feature 10 parts instead of `profile_settings` |
| `app/backend/internal/mediafiles/routes_profile_view_test.go` | Modify | Test that every key of the profile view follows the parts |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Set the part and handle callbacks on `mediafiles.Handlers` from `profiles` |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete the person's four profile tables |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Add `TestDeletePersonClearsProfiles` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated API contract with summaries and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route table snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerated JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerated route documentation |
| `sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Modify | Record the new scope and part file pattern |
| `sk-code--holyarrs/references/backend-accounts-and-kids.md` | Modify | Record the Kid 200 and 403 rules |
| `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` | Modify | Record fork-series table steps without main numbering |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Modify | Record `scopes_*.go` and `core/parts/table_fork.go` registration |
| `sk-code--holyarrs/references/recipes/add-a-kid-check.md` | Modify | Record the profile visibility Kid matrix |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The fork migration creates `public_profiles`, `public_profile_parts`, `public_list_audiences` and `public_profile_hidden_titles` with the exact columns, checks, foreign keys, `public_profile_parts_audience` index and takeover statements in `plan.md`. | `(ls app/backend/internal/core/database/migrations/fork/*_f10_profiles.sql | wc -l | tr -d ' ')` prints `1`, `rg -c 'CREATE TABLE public_' <file>` prints `4`, and `go test ./app/backend/internal/core/database/...` passes. |
| REQ-002 | Add `profiles` as module layer 12, register it in `allow.go`, `structure_test.go` and `docs/dev/modules.md`, and assign the four tables to `profiles` in `tableOwner`. | `(go test -tags structure ./app/backend/tools/structurecheck -run 'TestModuleSet|TestModulesDocListsEveryModule|TestModuleEdges|TestPackageMap|TestTableOwnership')` passes. |
| REQ-003 | Register the eleven literal routes with the exact permissions, scopes and `Core` part owners in `plan.md`. Every GET route has exactly one explicit scope entry. Every route is in the closed list in `accounts/plugin_scopes.json`. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` passes and `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes'` passes. |
| REQ-004 | Every person starts private. `GET /api/v1/my/profile-visibility` returns `level:"private"`, `enabled:false`, an empty `handle`, `approve_followers:true`, `show_people:true`, an empty `bio`, seven parts at `only_me` and own lists at `only_me`, with no `public_profiles` row until the person saves a choice. | `(go test ./app/backend/internal/profiles -run 'TestProfileDefaultsToPrivate|TestEveryPartStartsOnlyMe')` passes. |
| REQ-005 | The suggestion route returns a made-up handle that contains neither the sign-in name nor the display name and excludes the reserved literal segments `following`, `find`, `people`, `recommend` and `reports`. `PUT /api/v1/my/profile-visibility/handle` validates the handle, rejects reserved segments and taken handles, saves the handle without changing the level or any part, and makes no outbound call. | `(go test ./app/backend/internal/profiles -run 'TestSuggestedHandleDoesNotContainRealName|TestReservedHandleRejected|TestHandleStepPublishesNothing')` passes. |
| REQ-006 | Part and list audience writes accept only `only_me`, `this_server`, `followers` and `everyone`, require level `server` or `public` for any audience other than `only_me`, require level `public` for `everyone`, and validate list ownership through `Deps.Lists` without SQL over list tables. A list audience can never be wider than the `lists` part audience, and a wider write returns 400 code `audience_wider_than_part`. The `profile` part follows the level and cannot be set by the part route. Changing a part or list audience clears `preview_hash`. Every delete of a list, the import Undo included, removes its audience row in the same transaction, so a reused list id starts at `only_me`. | `(go test ./app/backend/internal/profiles -run 'TestAudienceMatrix|TestListAudienceNeverWiderThanListsPart|TestReusedListIDStartsOnlyMe')` passes. |
| REQ-007 | The owner switch lives in settings group `this_app`, key `public_profiles`, with values `on` and `off`. When off, every profile visibility route answers 404 with JSON code `feature_off` and stored rows stay. | `(go test ./app/backend/internal/profiles -run TestOwnerFeatureSwitchOff)` passes. |
| REQ-008 | Kid rules hold. A Kid may call `GET /api/v1/my/profile-visibility` and receives 200 with `can_publish:false`, `level:"private"` and seven parts at `only_me` with no `handle`. Every other visibility route returns 403 code `kid_account` to a Kid. | `(go test ./app/backend/internal/profiles -run TestKidCannotEnablePublicProfile)` passes. |
| REQ-009 | Person delete clears `public_profiles`, `public_profile_parts`, `public_list_audiences` and `public_profile_hidden_titles` for the deleted person while the users row stays marked deleted. | `(go test ./app/backend/internal/accounts -run TestDeletePerson)` passes with `TestDeletePersonClearsProfiles`. |
| REQ-010 | Regenerate the route table, JSON key snapshot, OpenAPI file and API routes document. Every new route has a summary and response descriptions. | `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes|TestOpenAPIGenerated')` passes and `go test -tags structure ./app/backend/tools/structurecheck` passes. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The visibility package imports no outbound client and starts no network call. No file in the package calls `core/outbound` or builds an `http.Client`. | `(rg -n 'core/outbound|http\.Client' app/backend/internal/profiles | wc -l | tr -d ' ')` prints `0`. |
| REQ-012 | Update the named code skill references and recipes with the route, scope, Kid and fork-table rules this phase teaches. | `rg -n 'profile-visibility|public_profiles' sk-code--holyarrs/references/backend-routes-permissions-scopes.md sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` prints at least two lines. |
| REQ-013 | The migration takes the five feature 8 switches over once, for every active adult in `users`, also one without a `profile_settings` row (shared decisions section 7.82), before anyone opens a page: level `server`, `profile` at `this_server`, and `favourites`, `lists`, `totals` and `ratings` at `this_server` only where the switch is on. `show_activity` gives no part and `watched` stays `only_me` (shared decision 95), so the days on the old route close until the person opens "What you watched". No row means Favourites and lists on, the rest off. A Kid and a removed person get no row. | `(go test ./app/backend/internal/profiles -run 'TestProfileSettingsTakenOverNarrower|TestTakeoverForPersonWhoNeverOpenedThePage|TestTakeoverKeepsWatchedClosed')` passes. |
| REQ-014 | Add one exported list reader in the `requests` package that owns the list tables: `requests.ListsOfPerson(ctx context.Context, q database.Lister, userID int64) ([]PersonList, error)` in a new file `requests/lists_of_person.go`. `PersonList` has exported `ID int64`, `Kind` (`watchlist` or `personal`), `CreatedAt time.Time`, `Imported bool` (true when the list came from an import), `Name`, `CoverKind`, `CoverTMDBID`, `CoverRef` and `Items []ListKey`. `ListKey` has exported `Kind`, `TMDBID`, `Ref`, `Name`, `PosterPath` and `Position`. It returns the person's own lists and items in position order, never includes item import ids, leaves watched titles out of the `watchlist` list (shared decisions section 7.49, the rule of `009/watchlist-read-and-state`), gives `ListKey.AddedAt` for the delay of a day, and fills `Deps.Lists` in `wiring.go`. | `(go test ./app/backend/internal/requests -run TestListsOfPerson)` prints `ok` and `(rg -n 'func ListsOfPerson' app/backend/internal/requests/lists_of_person.go)` prints one line. |
| REQ-015 | `DELETE /api/v1/my/profile-visibility` closes every part for good. It removes the parts and list audiences, sets level `private`, replaces the handle with a new made-up one, clears the bio, keeps hidden titles and `show_people`, and nothing ever takes the old switches over again. | `(go test ./app/backend/internal/profiles -run TestGoingPrivateIsNotUndone)` passes: a person is taken over, calls DELETE, calls GET and sees seven parts at `only_me`. |
| REQ-016 | Levels work as the picture shows. `server` allows `only_me`, `this_server` and `followers`. `public` also allows `everyone`. A level write gives a person without a handle a made-up one. Moving from `public` to `server` lowers every `everyone` to `this_server`. `GET .../handle/check` answers whether a handle is free. | `(go test ./app/backend/internal/profiles -run 'TestLevels|TestHandleCheck')` passes. |
| REQ-017 | `PartVisible` refuses every other viewer when the target is a Kid, removed or at level `private`, whatever the stored parts say. | `(go test ./app/backend/internal/profiles -run TestPrivateLevelHidesEveryPart)` passes. |
| REQ-018 | `GET /api/v1/users/{id}/profile` asks `PartVisible` for every key (shared decisions section 7.81): name and picture and who may read it with `profile`, totals with `totals`, days with `watched`, scores with `ratings`, `shared_lists` with `lists`, favourites with `favourites`, and the cover only with both `profile` and `favourites`. A closed `profile` part gives the same not found as an unknown person. A caller who asks for the own id gets the answer of an adult on this server who does not follow. The name is the display name, else the handle, never the sign-in name. | `(go test ./app/backend/internal/mediafiles -run 'TestProfileViewUsesFeature10Parts|TestProfileViewOnlyMeAndPrivate|TestProfileViewOwnIDSeesAsOthers|TestProfileViewNeverShowsSignInName')` passes. |
| REQ-019 | Every list answer of this phase carries `kind`, so a screen names a `watchlist` list with the message key `requests.personalLists.watchlist` and not with the stored text. | `(go test ./app/backend/internal/profiles -run TestAudienceMatrix)` passes with the `kind` check on the `lists` array. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/profiles -run 'TestProfileDefaultsToPrivate|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestHandleStepPublishesNothing|TestSuggestedHandleDoesNotContainRealName')` exits 0 and prints `ok` for the profiles package.
- **SC-002**: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestDeletePerson')` exits 0 with the new scope and delete tests.
- **SC-003**: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes|TestOpenAPIGenerated')` and `go test -tags structure ./app/backend/tools/structurecheck` exit 0.
- **SC-004**: A fresh account answers `enabled:false` with level `private` and seven `only_me` parts, and the owner setting `off` turns every visibility route into 404 code `feature_off`.
- **SC-005**: `(go test ./app/backend/internal/requests -run TestListsOfPerson)` prints `ok` and `requests.ListsOfPerson` is exported with `PersonList` and `ListKey` in `requests/lists_of_person.go`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series/` | Blocked if the fork migration runner is missing | Take the next free fork number at build time and test through `go test ./app/backend/internal/core/database/...`. Do not edit `baseline-migrations.txt`. |
| Dependency | `specs/009-f04-watchlist-and-lists/003-list-crud-api/` | List audience writes need list ownership and names | Add `requests.ListsOfPerson` in this phase in `requests/lists_of_person.go`, fill `Deps.Lists` from it in `wiring.go`, and stub `Deps.Lists` in profiles tests. `profiles` never writes SQL over a list table. |
| Dependency | `specs/013-f08-personal-profile/002-profile-tables-cleanup/` and `007-profile-edit-view-api/` | The takeover needs `profile_settings` with the columns of shared decisions section 7.70 | The migration runs after theirs and reads `show_favourites`, `show_lists`, `show_totals`, `show_activity` and `show_scores`. The old switches in the profile edit sheet become a link to the new page. |
| Risk | The route map, module maps and generated snapshots conflict on a move to a newer release | Medium | Keep new code in new files. Reapply the small registration edits in `allow.go`, `structure_test.go`, `modules.md`, `wiring.go`, `openapi_test.go` and `store_delete_person.go` by hand after `fork/repin.sh` stops. Regenerate snapshots with the documented commands. |
| Risk | A Kid or a feature-off caller can still read or change profile rows | High | Apply the feature-off gate before all handler work and the Kid gate in every handler. Cover every route in `TestKidCannotEnablePublicProfile` and `TestOwnerFeatureSwitchOff`. |
| Risk | A handle can reveal the real name or sign-in name | High | Generate suggestions from word lists, refuse real names and sign-in names, and test with a display name equal to a candidate word. |
| Risk | Person delete does not fire cascades because the users row is only soft-disabled | High | Add the four explicit deletes to `removePersonRow` and cover them in `TestDeletePersonClearsProfiles`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What is the default of the owner switch `this_app/public_profiles` when the row is missing? Decision: missing means `on`, each person still starts private, and the owner can turn the whole feature off.
- What are the five switch columns of `profile_settings`? Decision: `show_favourites`, `show_lists`, `show_totals`, `show_activity` and `show_scores`, as shared decisions section 7.70 fixes. There is no `visibility` column.
- What does the old profile route answer to others while the owner switch is off? Decision: `PartVisible` refuses every other viewer while the switch is off, so the route gives its not found.
- Which level does a person have who never chose one? Decision: `private`.
- What happens to stored profile choices when the owner switch goes off? Decision: routes return 404 code `feature_off`, rows stay, and the hosted copy delete queue is added by `../010-hosted-copy-and-outbox/` when that phase is unblocked.
- Should `PUT /api/v1/my/profile-visibility/handle` create a public copy? Decision: no. It saves the handle only, and the level write chooses who may see. No outbound call is made.
- Which names may the owner switch use in the app? Decision: the setting key stays `public_profiles`, and visible labels in `../003-visibility-settings-screen/` avoid banned words such as Activity, Discover, Collections and Series.
<!-- /ANCHOR:questions -->

---

---
title: "Tasks: Phase 2: visibility-settings-api"
description: "Task Format: T### with optional marker, Description, file path. Verify: command prints expected output"
trigger_phrases:
  - "visibility settings api tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: visibility-settings-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. Put the letter P on a parallel task and B on a blocked task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the fork migration series is present (`app/backend/internal/core/database`). Verify: `(test -d app/backend/internal/core/database/migrations/fork && echo present)` prints `present`.
- [ ] T002 Confirm the profiles package, scope file and part file are absent (`app/backend/internal`). Verify: `(test ! -d app/backend/internal/profiles && test ! -f app/backend/internal/accounts/scopes_profiles.go && test ! -f app/backend/internal/core/parts/table_fork.go && echo absent)` prints `absent`.
- [ ] T032 Read the names of the five switch columns feature 8 created in `profile_settings` (`app/backend/internal/core/database/migrations/fork`). Verify: `(rg -o "show_[a-z_]+" app/backend/internal/core/database/migrations/fork | sort -u)` prints `show_activity`, `show_favourites`, `show_lists`, `show_scores` and `show_totals` among its lines; use these names in T004.
- [ ] T003 Confirm the list CRUD API and list tables are present before adding the reader (`app/backend/internal/requests/routes_my_lists.go`). Verify: `(test -f app/backend/internal/requests/routes_my_lists.go && echo present)` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Create the four-table fork migration with exact columns, checks, the part-audience index and the takeover statements, where `show_activity` opens no part (`app/backend/internal/core/database/migrations/fork/<next>_f10_profiles.sql`). Verify: `(rg -c '^CREATE TABLE public_' app/backend/internal/core/database/migrations/fork/*_f10_profiles.sql)` prints `4`.
- [ ] T005 Add part, audience, error-code and answer types (`app/backend/internal/profiles/types.go`). Verify: `(rg -o '"(profile|watched|ratings|favourites|lists|title_follows|totals)"' app/backend/internal/profiles/types.go | sort -u | wc -l | tr -d ' ')` prints `7`.
- [ ] T006 Add the store over the four owned tables with defaults for missing rows and upserts (`app/backend/internal/profiles/store_visibility.go`). Verify: `(rg -o 'public_(profiles|profile_parts|list_audiences|profile_hidden_titles)' app/backend/internal/profiles/store_visibility.go | sort -u | wc -l | tr -d ' ')` prints `4`.
- [ ] T007 Add the owner switch, feature gate, handle rules, audience matrix and list catalog interface (`app/backend/internal/profiles/service.go`). Verify: `(rg -n 'public_profiles|feature_off|kid_account|public_required|handle_taken' app/backend/internal/profiles/service.go | wc -l | tr -d ' ')` prints a number of 5 or more.
- [ ] T008 Add the handlers and eleven literal routes in `routes.go` and `routes_visibility.go` (`app/backend/internal/profiles/`). Verify: `(rg -c 'm\.HandleFunc\("(GET|PUT|DELETE) /api/v1/(my/profile-visibility|settings/profile-visibility)' app/backend/internal/profiles/routes_visibility.go)` prints `11`.
- [ ] T009 Add route permissions, scopes and read-scope entries in a new init file and add the eleven routes to the plugin closed list (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `(rg -c 'profile-visibility' app/backend/internal/accounts/scopes_profiles.go)` prints `11` or more and `(rg -c 'profile-visibility' app/backend/internal/accounts/plugin_scopes.json)` prints a number of `11` or more.
- [ ] T010 Add the eleven route owners as `Core` (`app/backend/internal/core/parts/table_fork.go`). Verify: `(rg -o '"(GET|PUT|DELETE) /api/v1/[^"]*profile-visibility[^"]*"' app/backend/internal/core/parts/table_fork.go | wc -l | tr -d ' ')` prints `11`.
- [ ] T011 Register `profiles` at layer 12, add the module to `Modules`, add the docs rows and own the four tables (`app/backend/tools/structurecheck/allow.go`, `app/backend/tools/structurecheck/structure_test.go`, `docs/dev/modules.md`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run 'TestModuleSet|TestModulesDocListsEveryModule|TestModuleEdges|TestPackageMap|TestTableOwnership')` prints `ok`.
- [ ] T012 Wire the profiles handlers with a `ListCatalog` over `requests.ListsOfPerson` and add the package to route discovery (`app/backend/cmd/holyarrs/wiring.go`, `app/backend/cmd/holyarrs/openapi_test.go`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes')` prints `ok`.
- [ ] T013 Add the four deletes to `removePersonRow` and the delete cleanup test (`app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`). Verify: `(go test ./app/backend/internal/accounts -run TestDeletePersonClearsProfiles)` prints `ok`.
- [ ] T014 Write the profile visibility tests for defaults, seven parts, levels, takeover, going private, audiences, bounded list audiences, reserved handles, old settings takeover, handle suggestion and step, Kid rules and owner switch (`app/backend/internal/profiles/visibility_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestProfileDefaultsToPrivate|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestListAudienceNeverWiderThanListsPart|TestReusedListIDStartsOnlyMe|TestLevels|TestHandleCheck|TestPrivateLevelHidesEveryPart|TestGoingPrivateIsNotUndone|TestTakeoverForPersonWhoNeverOpenedThePage|TestProfileSettingsTakenOverNarrower|TestTakeoverKeepsWatchedClosed|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestHandleStepPublishesNothing|TestSuggestedHandleDoesNotContainRealName|TestReservedHandleRejected')` prints `ok`.
- [ ] T028 Add the exported list reader with its types in a new file in the `requests` package: `ListsOfPerson(ctx, q, userID)` returning `[]PersonList` with `ListKey` items (`app/backend/internal/requests/lists_of_person.go`). Verify: `(rg -c '^func ListsOfPerson\(' app/backend/internal/requests/lists_of_person.go)` prints `1`.
- [ ] T029 Write the reader tests for list order, item order, fields, empty slices, no import ids and no watched title on the Watchlist (`app/backend/internal/requests/lists_of_person_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestListsOfPerson)` prints `ok`.
- [ ] T031 Add `SetListDeletedHook`, call it from the list delete route and from `DeleteListsByImport` inside the Undo transaction, set it to `profiles.RemoveListState`, and test a list id reused after an import Undo (`app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/requests/store_lists_import.go`, `app/backend/internal/requests/import_job.go`, `app/backend/cmd/holyarrs/wiring.go`). Verify: `(go test ./app/backend/internal/profiles -run TestReusedListIDStartsOnlyMe)` prints `ok`.
- [ ] T015 Regenerate the route table and JSON key snapshots (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`). Verify: `(rg -c 'GET /api/v1/my/profile-visibility' app/backend/tools/structurecheck/testdata/route-table.txt)` prints a number of 2 or more.
- [ ] T016 Regenerate `openapi.json` and fill the summary, request and answer text for every new route (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(rg -c '"/api/v1/my/profile-visibility"' app/backend/cmd/holyarrs/openapi.json)` prints `1`.
- [ ] T017 Regenerate the API routes document (`docs/dev/api-routes.md`). Verify: `(rg -c 'profile-visibility' docs/dev/api-routes.md)` prints a number of 6 or more.
- [ ] T018 Add the route, scope, Kid and fork-table rules to the named code skill references and recipes (`fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md`, `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md`, `fork/sk-code--holyarrs/recipes/add-a-table-and-migration.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`, `fork/sk-code--holyarrs/recipes/add-a-kid-check.md`). Verify: `(rg -l 'profile-visibility|public_profiles' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md | wc -l | tr -d ' ')` prints `2`.
- [ ] T033 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T034 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T035 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/profile-visibility' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Run the profiles visibility tests. Verify: `(go test ./app/backend/internal/profiles -run 'TestProfileDefaultsToPrivate|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestListAudienceNeverWiderThanListsPart|TestReusedListIDStartsOnlyMe|TestLevels|TestHandleCheck|TestPrivateLevelHidesEveryPart|TestGoingPrivateIsNotUndone|TestTakeoverForPersonWhoNeverOpenedThePage|TestProfileSettingsTakenOverNarrower|TestTakeoverKeepsWatchedClosed|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestHandleStepPublishesNothing|TestSuggestedHandleDoesNotContainRealName|TestReservedHandleRejected')` prints `ok` for the profiles package.
- [ ] T020 Run the account scope, plugin closed and delete tests. Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestDeletePerson')` prints `ok` for the accounts package.
- [ ] T030 Run the list reader tests. Verify: `(go test ./app/backend/internal/requests -run TestListsOfPerson)` prints `ok` for the requests package.
- [ ] T021 Run all database tests. Verify: `(go test ./app/backend/internal/core/database/...)` prints `ok` for the database package.
- [ ] T022 Run the route, part and OpenAPI tests. Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes|TestOpenAPIGenerated')` prints `ok` for the cmd package.
- [ ] T023 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` for the structurecheck package.
- [ ] T024 Run go vet. Verify: `(go vet ./...)` exits 0 with no output.
- [ ] T025 Verify the profiles package makes no outbound call. Verify: `(rg -n 'core/outbound|http\.Client' app/backend/internal/profiles | wc -l | tr -d ' ')` prints `0`.
- [ ] T027 Add the `PartVisible` and `HandleOf` callbacks on `mediafiles.Handlers`, use them in `getProfileView` for every key and for the own id as others see it, and test Only me, private, own id and an empty display name, wired from `cmd/holyarrs/routes.go` (`app/backend/internal/mediafiles/routes_profile_view.go`, `app/backend/internal/mediafiles/routes_profile_view_test.go`, `app/backend/cmd/holyarrs/routes.go`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestProfileViewUsesFeature10Parts|TestProfileViewOnlyMeAndPrivate|TestProfileViewOwnIDSeesAsOthers|TestProfileViewNeverShowsSignInName')` prints `ok`.
- [ ] T026 Verify no main migration or migration baseline changed. Verify: `(git diff --name-only -- app/backend/internal/core/database/migrations/main app/backend/tools/structurecheck/testdata/baseline-migrations.txt | wc -l | tr -d ' ')` prints `0`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] All eleven visibility routes answer with the permissions, scopes, part owners and Kid rules in `plan.md`, and the four profile tables are cleared on person delete
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-public-profiles/research/research.md`
- **Next phase**: See `../003-visibility-settings-screen/spec.md`
<!-- /ANCHOR:cross-refs -->

---

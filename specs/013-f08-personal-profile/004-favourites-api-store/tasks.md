---
title: "Tasks: Phase 4: favourites-api-store"
description: "Ordered tasks to add the three my favourites routes, their validation, Kid rules, scope and part entries, generated API files and the shared frontend store with tests."
trigger_phrases:
  - "favourites api store tasks"
  - "holyarrs my favourites routes tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: favourites-api-store

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker, written before the task id when a task can run beside others |
| `B` | Blocked marker, written before the task id when a task waits on another |

**Variables**: `F` is `app/frontend`. Run Verify commands from the root of the repository.

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared for this phase.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the favourites table helpers from phase 002 exist (`app/backend/internal/mediafiles/store_favourites.go`). Verify: `rg -n 'func (FavouritesOf|FavouriteOf|AddFavourite|RemoveFavourite)' app/backend/internal/mediafiles/store_favourites.go | wc -l | tr -d ' '` prints `4`.
- [ ] T002 Confirm the three routes and the frontend favourites files are absent (`app/backend/internal/mediafiles`, `app/frontend/src/lib/mediafiles`). Verify: `(! rg -q 'my/favourites' app/backend/internal/mediafiles app/frontend/src/lib/mediafiles && test ! -e app/frontend/src/lib/mediafiles/favourites.svelte.ts && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the key validation and answer helpers using the phase 002 types and `artworkLinks` (`app/backend/internal/mediafiles/favourites.go`). Verify: `(go build ./app/backend/internal/mediafiles && echo ok)` prints `ok`.
- [ ] T004 Write the three route handlers with signed-in id, Kid and hidden part checks, idempotent writes and exact answers from `plan.md` (`app/backend/internal/mediafiles/routes_favourites.go`). Verify: `(go build ./app/backend/internal/mediafiles && echo ok)` prints `ok`.
- [ ] T005 Mount the three routes with one call in `Handlers.Routes` (`app/backend/internal/mediafiles/routes.go`). Verify: `rg -n 'favouriteRoutes' app/backend/internal/mediafiles/routes.go | wc -l | tr -d ' '` prints `1`.
- [ ] T006 Add `NeedSignedIn` for the three routes and `ReadRoutes` for the `GET` route in a new `init()` (`app/backend/internal/accounts/scopes_favourites.go`). Verify: `rg -n 'my/favourites' app/backend/internal/accounts/scopes_favourites.go | wc -l | tr -d ' '` prints a count of `4` or more.
- [ ] T007 Add the three route owners as `Media` in a new `init()` (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n 'my/favourites' app/backend/internal/core/parts/table_fork.go | wc -l | tr -d ' '` prints `3`.
- [ ] T008 Add the three routes to the closed list in `plugin_scopes.json` (`app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n 'my/favourites' app/backend/internal/accounts/plugin_scopes.json | wc -l | tr -d ' '` prints `3`.
- [ ] T009 Write the route tests for list, add, remove, validation, permission, Kid filtering, hidden parts, removed title, idempotency and person isolation (`app/backend/internal/mediafiles/routes_favourites_test.go`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestFavourites|TestFavouriteKey')` prints `ok`.
- [ ] T010 Generate the OpenAPI file, then add summaries, descriptions, request bodies and answers for the three routes in `openapi.json` (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestOpenAPIServed|TestNoHiddenRoutes')` prints `ok`.
- [ ] T011 Regenerate the route table snapshot with the structure tool (`app/backend/tools/structurecheck/testdata/route-table.txt`). Verify: `(rg -c 'my/favourites.*part=media' app/backend/tools/structurecheck/testdata/route-table.txt)` prints `3`.
- [ ] T012 Regenerate the API routes doc from the route table snapshot (`docs/dev/api-routes.md`). Verify: `(go test ./app/backend/tools/apidoc)` prints `ok`.
- [ ] T013 Write the frontend favourite types, key builder and request body helper (`app/frontend/src/lib/mediafiles/favourites.ts`). Verify: `rg -n 'export (type|function) (Favourite|FavouriteKey|favouriteKey|favouritePayload)' app/frontend/src/lib/mediafiles/favourites.ts | wc -l | tr -d ' '` prints `4`.
- [ ] T014 Write the shared reactive store with refresh, check, toggle, per-key guard and sign-out reset (`app/frontend/src/lib/mediafiles/favourites.svelte.ts`). Verify: `rg -n 'export (const|function|async function) (favouritesNow|refreshFavourites|isFavourite|toggleFavourite|resetFavourites)' app/frontend/src/lib/mediafiles/favourites.svelte.ts | wc -l | tr -d ' '` prints `5`.
- [ ] T015 Write the frontend unit tests with a mocked `api.request` (`app/frontend/src/lib/mediafiles/favourites.test.ts`). Verify: `rg -n 'toggleFavourite|refreshFavourites|resetFavourites' app/frontend/src/lib/mediafiles/favourites.test.ts | wc -l | tr -d ' '` prints a count of `3` or more.
- [ ] T016 Export the favourites store and helpers from the mediafiles index (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -n 'favouritesNow|toggleFavourite|favouriteKey' app/frontend/src/lib/mediafiles/index.ts | wc -l | tr -d ' '` prints a count of `3` or more.
- [ ] T030 Add the `TitleFacts` field, wire it and pass the Library rating into the Kid check, with tests (`app/backend/internal/mediafiles/favourites.go`, `routes_favourites_test.go`, `app/backend/cmd/holyarrs/routes.go`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestFavouritesKidRefOnlyLibraryShow|TestFavouritesOutsideLibraryFacts')` prints `ok`.
- [ ] T031 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T032 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T034 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/favourites' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T017 Run the Go package tests from the phase command. Verify: `(go test ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/... ./app/backend/cmd/holyarrs)` prints `ok` for each package.
- [ ] T018 Run the OpenAPI, hidden route, part and snapshot checks. Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged && go test ./app/backend/tools/apidoc)` prints `ok`.
- [ ] T019 Run the full structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- [ ] T020 Run the frontend type check. Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T021 Run the frontend lint. Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T022 Run the frontend unit tests including `favourites.test.ts`. Verify: `(npm --prefix app/frontend run test)` exits 0 with no failed test.
- [ ] T033 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] All three routes answer with the exact fields and Kid rules, the generated files are current and the store is exported through `#lib/mediafiles/index.ts`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-personal-profile/research/research.md`
- **Previous phase**: See `../003-own-profile-first-cut/spec.md`
- **Next phase**: See `../005-open-favourites-screen/spec.md`
<!-- /ANCHOR:cross-refs -->

---

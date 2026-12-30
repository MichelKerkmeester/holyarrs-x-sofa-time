---
title: "Tasks: Phase 9: Recommendations and final checks"
description: "Ordered tasks to add the recommendations table, send and list routes, Kid and block guards, the recommend sheet, docs and the final check sweep."
trigger_phrases:
  - "recommend title tasks"
  - "recommendations checklist"
  - "recommend sheet tasks"
  - "phase 9 recommend title tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: Recommendations and final checks

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T029 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the fork migration series is present (`app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql`). Verify: `test -f app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql && echo ok` prints `ok`.
- [ ] T002 Confirm the profiles module, following reads and profile page exist (`app/backend/internal/profiles/store_follows.go`, `app/frontend/src/lib/profiles/index.ts`, `app/frontend/src/routes/profiles/[handle]/+page.svelte`). Verify: `test -f app/backend/internal/profiles/store_follows.go && test -f app/frontend/src/lib/profiles/index.ts && test -f 'app/frontend/src/routes/profiles/[handle]/+page.svelte' && echo ok` prints `ok`.
- [ ] T003 Confirm the person delete store and test exist (`app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`). Verify: `test -f app/backend/internal/accounts/store_delete_person.go && test -f app/backend/internal/accounts/delete_person_test.go && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the fork migration with the `profile_recommendations` table, the `ref` column, `CHECK (tmdb_id <> '' OR ref <> '')`, checks and index at the next free fork number (`app/backend/internal/core/database/migrations/fork/<next>_f10_recommendations.sql`). Verify: `rg -n 'CREATE TABLE profile_recommendations' app/backend/internal/core/database/migrations/fork/*_f10_recommendations.sql | wc -l | tr -d ' '` prints `1`.
- [ ] T005 Add `profile_recommendations` to the table owner map as `profiles` (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"profile_recommendations": "profiles"' app/backend/tools/structurecheck/allow.go | wc -l | tr -d ' '` prints `1`.
- [ ] T006 Write the store with strict send, `tmdb_id` or `ref` title key storage and return, duplicate skip, recipient checks, list cursor and no message field (`app/backend/internal/profiles/store_recommend.go`). Verify: `rg -n 'func .*SendRecommendations|func .*ListRecommendations' app/backend/internal/profiles/store_recommend.go | wc -l | tr -d ' '` prints `2`.
- [ ] T007 Write the send, people and list handlers with Kid checks, feature switch, a local 64 KiB body cap, strict JSON with `DisallowUnknownFields`, same 404 for unknown and private targets, and status codes (`app/backend/internal/profiles/routes_recommend.go`). Verify: `rg -n 'POST /api/v1/profiles/recommend|GET /api/v1/my/recommend-people|GET /api/v1/my/recommendations|DisallowUnknownFields' app/backend/internal/profiles/routes_recommend.go | wc -l | tr -d ' '` prints a number of `4` or more.
- [ ] T008 Add route permissions, read scope entries, plugin closed entries and part owners (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `rg -l 'my/recommend-people' app/backend/internal/accounts/scopes_profiles.go app/backend/internal/accounts/plugin_scopes.json app/backend/internal/core/parts/table_fork.go | wc -l | tr -d ' '` prints `3`, and the same command for `profiles/recommend\b` and for `my/recommendations` prints `3`.
- [ ] T009 Add both person-direction deletes and the delete person test seeds (`app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`). Verify: `go test ./app/backend/internal/accounts -run TestDeletePerson` exits 0.
- [ ] T010 Write the recommendation tests for send, `ref` keys, duplicates, Kids, blocks, self, unknown handles, message refusal, list paging, hidden blocked sender, schema columns including `ref` and wrapper safety (`app/backend/internal/profiles/recommend_test.go`). Verify: `go test ./app/backend/internal/profiles -run 'TestRecommend|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused'` exits 0.
- [ ] T011 Regenerate the API contract, route snapshot, JSON key snapshot and route docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run 'TestRouteTableUnchanged|TestMigrationsUnchanged' && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` exits 0.
- [ ] T012 Add the recommendation types and API calls (`app/frontend/src/lib/profiles/types.ts`, `app/frontend/src/lib/profiles/api.ts`, `app/frontend/src/lib/profiles/index.ts`). Verify: `rg -n 'export interface (Recommendation|RecommendInput)' app/frontend/src/lib/profiles/types.ts | wc -l | tr -d ' '` prints `2`.
- [ ] T013 Build `RecommendSheet.svelte` with the rows, status lines, footer text and buttons of `s-reco`, and no message field (`app/frontend/src/lib/profiles/RecommendSheet.svelte`). Verify: `test -f app/frontend/src/lib/profiles/RecommendSheet.svelte && echo ok` prints `ok`.
- [ ] T014 Pass the send button and sheet into the named `titleActions` place from the title route without editing `TitlePage.svelte` (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`). Verify: `rg -c 'RecommendSheet' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte'` prints a number of 1 or more.
- [ ] T015 Add the message keys and update the phone audit entry (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`, `app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n 'profiles.recommend' app/frontend/src/lib/core/i18n/messages/en/profiles.json | wc -l | tr -d ' '` prints a number above zero.
- [ ] T016 Write the browser test for send, received list, Kid refusal and no message field (`app/tests/profiles/recommend.spec.ts`). Verify: `test -f app/tests/profiles/recommend.spec.ts && echo ok` prints `ok`.
- [ ] T017 Update the design system folder and the code skill for the changed screens and rules (`design-system/pages/profiles/following/README.md`, `design-system/pages/profiles/following/screenshots/`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md`, `fork/sk-code--holyarrs/recipes/add-a-kid-check.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T021 Pass the added title page snippets from the Library route component `LibraryTitlePage.svelte` too and test both addresses (`app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`). Verify: `(rg -c 'titleActions|titleExtras' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte')` prints a number of 1 or more.
- [ ] T022 Add the candidates route, the mutual follow rule and the "Recommended to you" block, with tests (`app/backend/internal/profiles/routes_recommend.go`, `store_recommend.go`, `recommend_test.go`, `app/frontend/src/lib/profiles/Recommended.svelte`, `app/frontend/src/routes/profiles/following/+page.svelte`). Verify: `(go test ./app/backend/internal/profiles -run 'TestRecommendPeopleAreMutual|TestRecommendNeedsMutualFollow')` prints `ok`.
- [ ] T023 Count only plays and Watchlist items at least a day old in the status line and test it (`app/backend/internal/profiles/store_recommend.go`, `app/backend/internal/profiles/recommend_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestRecommendStatusDelayedADay)` prints `ok`.
- [ ] T024 Add the words, states and grouped received rows of `plan.md` with the browser cases `recommend sheet states` and `two senders one row` (`app/frontend/src/lib/profiles/RecommendSheet.svelte`, `Recommended.svelte`, `app/tests/profiles/following.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T025 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T026 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T028 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'profiles/recommend' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T018 Run the required Go tests, structure check, vet and full `make test` sweep. Verify: `go test ./app/backend/internal/profiles -run 'TestRecommend|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused' && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestDeletePerson' && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck && go vet ./... && make test` exits 0.
- [ ] T019 Run the frontend checks, unit tests, build, browser tests and phone audit. Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T027 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T020 Run the design system check and citation check. Verify: `node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T030 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Sending and listing recommendations pass every Kid, block and no-message test, person delete clears both directions, and the full Go and frontend sweep passes.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../008-following-feed/spec.md`
- **Successor phase**: See `../010-hosted-copy-and-outbox/spec.md`
- **Research**: See `../001-research-public-profiles/research/research.md`
<!-- /ANCHOR:cross-refs -->

---

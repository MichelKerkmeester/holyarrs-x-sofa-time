---
title: "Tasks: Phase 14: follow-details"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "follow details tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 14: follow-details

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. When `spec.md` declares a Watch Set, a `[x]` task appends `[VERIFIED_AT:<sha>]` naming the commit its Verify ran at, plus `:<digest12>` copied from the `expected_digest` detail EVIDENCE_STATE_FINGERPRINT prints with `--digests`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T028 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the feed and title people parts exist (`app/frontend/src/lib/profiles/FollowingFeed.svelte`, `PeopleOnTitle.svelte`). Verify: `ls app/frontend/src/lib/profiles/FollowingFeed.svelte app/frontend/src/lib/profiles/PeopleOnTitle.svelte` lists both.
- [ ] T002 Confirm the list reader has the three fields this phase needs (`app/backend/internal/requests/lists_of_person.go`). Verify: `rg -n 'CreatedAt|Imported|Kind ' app/backend/internal/requests/lists_of_person.go` prints lines for all three.
- [ ] T003 Find the episode reader phase 008 uses for reach and write its name in `plan.md` (`app/backend/internal/profiles`). Verify: `rg -n 'func .*[Rr]each' app/backend/internal/profiles` prints at least one line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the four card types, state, score, finished season and the 30 day window (`app/backend/internal/profiles/feed_events.go`, `types.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestAheadCardNamesNoLaterEpisode|TestImportsMakeNoCard|TestFinishedUsesAiredEpisodes')` prints `ok`.
- [ ] T005 Add the average and positions to the title people read (`app/backend/internal/profiles/feed_events.go`). Verify: `(go test ./app/backend/internal/profiles -run TestFollowDetailsShowOnlyOpenedParts)` prints `ok`.
- [ ] T006 Add the feed filter and the two list routes (`app/backend/internal/profiles/routes_follow.go`). Verify: `rg -c 'title-lists|popular-lists' app/backend/internal/profiles/routes_follow.go` prints `2`.
- [ ] T007 Add permission, read scope, closed plugin entry and part owner for both routes (`app/backend/internal/accounts/scopes_profiles.go`, `plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok`.
- [ ] T008 Write the privacy and list tests (`app/backend/internal/profiles/feed_events_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestTitleLists|TestPopularLists')` prints `ok`.
- [ ] T025 Test that cards, positions, scores, the average and both list reads show nothing younger than a day and that list rows carry `kind` (`app/backend/internal/profiles/feed_events_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestFollowDetailsDelayedADay)` prints `ok`.
- [ ] T009 Regenerate the snapshots, OpenAPI file and route document (`app/backend/cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T010 Add the types and calls (`app/frontend/src/lib/profiles/types.ts`, `api.ts`, `index.ts`). Verify: `rg -c 'title-lists|popular-lists' app/frontend/src/lib/profiles/api.ts` prints `2`.
- [ ] T011 Build the cards, chips and notes (`app/frontend/src/lib/profiles/FeedCard.svelte`, `FeedFilters.svelte`, `FollowingFeed.svelte`). Verify: `rg -c 'FeedCard|FeedFilters' app/frontend/src/lib/profiles/FollowingFeed.svelte` prints a number of 2 or more.
- [ ] T012 Draw average, position and score, and add the public lists block (`app/frontend/src/lib/profiles/PeopleOnTitle.svelte`, `TitlePublicLists.svelte`). Name a Watchlist with the message key and fill missing names and posters with `resolveListDisplay`. Verify: `ls app/frontend/src/lib/profiles/TitlePublicLists.svelte` lists it.
- [ ] T013 Pass the public lists block from both title routes (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`). Verify: `rg -l 'TitlePublicLists' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte'` prints two lines.
- [ ] T014 Add the Popular tab, its cards and page with its screen owner row (`app/frontend/src/lib/profiles/PopularLists.svelte`, `ListsTabs.svelte`, `app/frontend/src/routes/profiles/following/popular/+page.svelte`, `app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T015 Add the English words (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -c 'profiles.filter.everything' app/frontend/src/lib/core/i18n/messages/en/profiles.json` prints `1`.
- [ ] T016 Write the browser cases and add the popular page to the phone audit (`app/tests/profiles/follow-details.spec.ts`, `app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -c 'matches the picture|match the picture|people switched off' app/tests/profiles/follow-details.spec.ts` prints a number of 4 or more.
- [ ] T024 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T017 Update the design system pages and pictures and the testing reference (`design-system/pages/profiles/following/README.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Add the behaviour of What Each Press Does in `plan.md` with the browser cases `filter stays after back` and `member without download rights` (`app/frontend/src/lib/profiles/FeedFilters.svelte`, `FeedCard.svelte`, `app/tests/profiles/follow-details.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T022 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T023 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T026 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'popular-lists' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T027 Leave plays with a zero `WatchedAt` out of every day and feed row and test it (`app/backend/internal/profiles`). Verify: `(go test ./app/backend/internal/profiles -run TestCardsUndated)` prints `ok`.
- [ ] T030 CLI for the changed answer (shared decision 136): the feed and title people answers gains the state, score, position and list event fields. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/features_test.go`). Verify: `rg -n 'finished_season' fork/holyarrs-cli/features_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T018 Run the Go tests (`app/backend`). Verify: `(go test ./app/backend/internal/profiles ./app/backend/internal/accounts ./app/backend/cmd/holyarrs && go vet ./...)` exits 0.
- [ ] T019 Run the frontend checks, build and browser project (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T020 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T029 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The three picture cases pass in `follow-details.spec.ts`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

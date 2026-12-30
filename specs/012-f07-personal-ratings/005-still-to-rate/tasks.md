---
title: "Tasks: Phase 5: still-to-rate"
description: "Ordered tasks to add the still-to-rate route and the /profile/ratings page with tests, docs and skill updates."
trigger_phrases:
  - "still to rate tasks"
  - "phase 5 still to rate checklist"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: still-to-rate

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Run every command from the root of the repository. Build and test the web app from a path without spaces.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T039 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-07` exits 0.
- [ ] T001 Confirm the four rating routes from `003-ratings-api` exist (`app/backend/internal/requests/routes_ratings.go`). Verify: `(rg -n 'api/v1/my/ratings' app/backend/internal/requests/routes_ratings.go | wc -l)` prints `4`.
- [ ] T002 Confirm the watched readers exist (`app/backend/internal/mediaservers`). Verify: `(rg -n 'func WatchedBy|func ProfilePlays' app/backend/internal/mediaservers | wc -l)` prints `2`.
- [ ] T003 Confirm the rating sheet and client from `004-score-tile-and-sheet` exist (`app/frontend/src/lib/requests/RatingSheet.svelte`, `app/frontend/src/lib/requests/ratings.ts`). Verify: `(test -f app/frontend/src/lib/requests/RatingSheet.svelte && test -f app/frontend/src/lib/requests/ratings.ts && echo ok)` prints `ok`.
- [ ] T004 Confirm the design system checker and skill root exist (`design-system/scripts/check.mjs`, `fork/sk-code--holyarrs/SKILL.md`). Verify: `(test -f design-system/scripts/check.mjs && test -f fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T005 Add `StillItem`, still query parsing, `stillCandidates`, the finished rules, the whole-show row, the lookup budget over the Explore cache, `complete:false` after a failed lookup, sort, bounds, `tz`, `on_server` on history rows and the Kid filter (`app/backend/internal/requests/ratings.go`). Verify: `(rg -n 'type StillItem struct' app/backend/internal/requests/ratings.go | wc -l)` prints `1`.
- [ ] T006 Register `GET /api/v1/my/ratings/still` and add `limit`, `offset`, `total`, `name`, `poster` and `on_server` to the history handler (`app/backend/internal/requests/routes_ratings.go`). Verify: `(rg -n 'GET /api/v1/my/ratings/still' app/backend/internal/requests/routes_ratings.go | wc -l)` prints `1`.
- [ ] T007 Wire `Watched`, `Plays`, `Details`, `SeasonEpisodes`, `KidAllowed` and `InLibrary` callbacks (`app/backend/cmd/holyarrs/ratings_wiring.go`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil. Verify: `(rg -q 'ProfilePlays' app/backend/cmd/holyarrs/ratings_wiring.go && rg -q 'discover.TitleDetails' app/backend/cmd/holyarrs/ratings_wiring.go && rg -q 'SeasonEpisodes' app/backend/cmd/holyarrs/ratings_wiring.go && echo ok)` prints `ok`.
- [ ] T008 Add the permission row, read scope row and plugin closed row (`app/backend/internal/accounts/scopes_ratings.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `(rg -n 'GET /api/v1/my/ratings/still' app/backend/internal/accounts/scopes_ratings.go app/backend/internal/accounts/plugin_scopes.json | wc -l)` prints `3`.
- [ ] T009 Add the route owner and the `/profile/ratings` screen owner (`app/backend/internal/core/parts/table_fork.go`). Verify: `(rg -n 'my/ratings/still|/profile/ratings' app/backend/internal/core/parts/table_fork.go | wc -l)` prints `2`.
- [ ] T010 Write the Go tests for a movie with its name, a title outside the Library, a removed title, finished and half-aired seasons, an undated episode, an ended show as one row, the viewer's day, specials, no TMDB id, hidden plays, rated and imported rows, Kid filter, a one-title query with no other lookups, a cached lookup that costs no budget, a failing lookup that gives `complete:false`, a not-found title that does not, the budget, order, bounds, empty flags and signed-out 401 (`app/backend/internal/requests/still_to_rate_test.go`). Verify: `(go test ./app/backend/internal/requests -run 'Still' -count=1 >/dev/null && echo ok)` prints `ok`.
- [ ] T011 Regenerate OpenAPI, the route snapshot and API docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`). Verify: `(rg -l 'my/ratings/still' app/backend/cmd/holyarrs/openapi.json app/backend/tools/structurecheck/testdata/route-table.txt docs/dev/api-routes.md | wc -l)` prints `3`.
- [ ] T012 Extend the ratings client and rune store with still types, `tz`, API calls, keys, refresh and signed-out guard (`app/frontend/src/lib/requests/ratings.ts`, `app/frontend/src/lib/requests/ratings.svelte.ts`). Verify: `(rg -q 'StillItem' app/frontend/src/lib/requests/ratings.ts && rg -q 'refreshStill' app/frontend/src/lib/requests/ratings.svelte.ts && echo ok)` prints `ok`.
- [ ] T013 Create the list part and the history sheet: count line, poster rows with date lines, ten buttons on a wide list and `Rate` below 820px, local row removal, the already-rated guard, `Show {n} more`, the not-on-server mark and the three empty states (`app/frontend/src/lib/requests/StillToRateList.svelte`, `app/frontend/src/lib/requests/RatingHistory.svelte`). Verify: `(test -f app/frontend/src/lib/requests/StillToRateList.svelte && test -f app/frontend/src/lib/requests/RatingHistory.svelte && echo ok)` prints `ok`.
- [ ] T014 Add the `/profile/ratings` link to the rating sheet (`app/frontend/src/lib/requests/RatingSheet.svelte`). Verify: `(rg -n '/profile/ratings' app/frontend/src/lib/requests/RatingSheet.svelte | wc -l)` prints `1`.
- [ ] T015 Export the list, the history sheet and the helpers (`app/frontend/src/lib/requests/index.ts`). Verify: `(rg -q 'StillToRateList' app/frontend/src/lib/requests/index.ts && rg -q 'RatingHistory' app/frontend/src/lib/requests/index.ts && echo ok)` prints `ok`.
- [ ] T016 Create the thin page with the breadcrumb, the phone top bar with the list button and the list (`app/frontend/src/routes/profile/ratings/+page.svelte`). Verify: `(test -f 'app/frontend/src/routes/profile/ratings/+page.svelte' && echo ok)` prints `ok`.
- [ ] T017 Add the `routes/profile/ratings` rule before any `routes/profile` rule (`app/frontend/src/structure-graph.ts`). Verify: `(rg -n -F 'profile\/ratings' app/frontend/src/structure-graph.ts | wc -l)` prints `1`.
- [ ] T018 Add the English still page strings under `requests.ratings.*` (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -q 'requests\.ratings\.stillTitle' app/frontend/src/lib/core/i18n/messages/en/requests.json && echo ok)` prints `ok`.
- [ ] T019 Write the Vitest tests for keys, date lines, `Show {n} more`, count and empty states (`app/frontend/src/lib/requests/still-to-rate.test.ts`). Verify: `(npm --prefix app/frontend run test -- still-to-rate.test.ts >/dev/null && echo ok)` prints `ok`.
- [ ] T020 Write the Playwright spec for order, date lines, one press with Undo, one press on a row rated in a second tab, focus on the next row, a failed read, phone `Rate`, `Show {n} more`, rating history edit and delete, a title outside the Library, empty states and Kid visibility and add it to the `ratings` project (`app/tests/requests/still-to-rate.spec.ts`, `app/frontend/playwright.config.ts`). Verify: `(test -f app/tests/requests/still-to-rate.spec.ts && rg -q 'still-to-rate.spec.ts' app/frontend/playwright.config.ts && echo ok)` prints `ok`.
- [ ] T021 Add `/profile/ratings` to the phone audit page list (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(rg -n "'/profile/ratings'" app/tests/whole-app/phone-audit.spec.ts | wc -l)` prints `1`.
- [ ] T022 Update the design system page docs, four pictures, picture hashes, routes guide and the code skill in the same commit (`design-system/pages/pages.json`, `design-system/pages/profile/ratings/README.md`, `design-system/pages/profile/ratings/screenshots/*.png`, `design-system/pictures.json`, `design-system/guides/routes.md`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs >/dev/null && test -f design-system/pages/profile/ratings/README.md && rg -q 'profile/ratings' fork/sk-code--holyarrs/recipes/frontend/add-a-page.md && echo ok)` prints `ok`.
- [ ] T034 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T036 Add `from_server` to `StillItem` and to the grouping (`app/backend/internal/requests/ratings.go`), with its cases in `still_to_rate_test.go`. Verify: `(rg -q 'from_server' app/backend/internal/requests/ratings.go && go test ./app/backend/internal/requests -run 'Still' -count=1 >/dev/null && echo ok)` prints `ok`. Rollback: revert the phase commit.
- [ ] T037 Answer `name` and `poster` on the title read, write them into `openapi.json` and test a Library title, an outside one, a failed lookup and a Kid (`app/backend/internal/requests/routes_ratings.go`). Verify: `(go test ./app/backend/internal/requests -run 'Still|Rating' -count=1 >/dev/null && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated -count=1 >/dev/null && echo ok)` prints `ok`. Rollback: revert the phase commit.
- [ ] T038 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/ratings/still' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T040 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T023 Run the focused Go rating, account, command and part tests and the plugin closed-list test (`app/backend/internal/requests`, `app/backend/internal/accounts`, `app/backend/cmd/holyarrs`). Verify: `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs -run 'Still|Rating|OpenAPI|Part|Permission' -count=1 >/dev/null && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins -count=1 >/dev/null && echo ok)` prints `ok`.
- [ ] T024 Run the screen owner test (`app/backend/internal/core/parts/table_fork.go`). Verify: `(go test ./app/backend/internal/core/parts -run TestEveryScreenHasAPart -count=1 >/dev/null && echo ok)` prints `ok`.
- [ ] T025 Run the structure checks (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck >/dev/null && echo ok)` prints `ok`.
- [ ] T026 Build the web app and run its word check (`app/frontend`). Verify: `(npm --prefix app/frontend run build >/dev/null && echo ok)` prints `ok`.
- [ ] T027 Run the Svelte type check (`app/frontend`). Verify: `(npm --prefix app/frontend run check >/dev/null && echo ok)` prints `ok`.
- [ ] T028 Run ESLint (`app/frontend`). Verify: `(npm --prefix app/frontend run lint >/dev/null && echo ok)` prints `ok`.
- [ ] T029 Run Vitest (`app/frontend`). Verify: `(npm --prefix app/frontend run test >/dev/null && echo ok)` prints `ok`.
- [ ] T030 Run the ratings Playwright project (`app/tests/requests/still-to-rate.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=ratings >/dev/null && echo ok)` prints `ok`.
- [ ] T031 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit >/dev/null && echo ok)` prints `ok`.
- [ ] T035 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T032 Run the design system driver (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs >/dev/null && echo ok)` prints `ok`.
- [ ] T033 Check the code skill contract (`fork/sk-code--holyarrs/SKILL.md`). Verify: `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/requests -run 'Still')` exits 0 and `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0 with `/profile/ratings` covered.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../004-score-tile-and-sheet/spec.md`
- **Successor phase**: See `../006-rating-prompt/spec.md`
- **Watched source phase**: See `../../../006-f01-watched-history/005-synced-join-and-dedupe/spec.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---

---
title: "Tasks: Phase 7: year-and-past-cards"
description: "Ordered tasks for the past months and year routes, the Wrapped row and the tiles."
trigger_phrases:
  - "year and past cards tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: year-and-past-cards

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the view, the export and the stored months exist (`app/frontend/src/lib/mediaservers/WrappedCard.svelte`). Verify: `rg -l 'WrappedActions|StoredMonths' app/frontend/src/lib/mediaservers app/backend/internal/mediaservers | wc -l | tr -d ' '` prints 2 or more.
- [ ] T002 Confirm the pages the tiles open exist (`app/frontend/src/routes`). Verify: `ls app/frontend/src/routes/settings/watched-history app/frontend/src/routes/lists app/frontend/src/routes/profile/ratings` lists three folders. Also `test -f app/frontend/src/lib/requests/RatingHistory.svelte` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the month and year read with tests, also a year whose top show wins no single month (`app/backend/internal/mediaservers/store_wrapped.go`, `routes_wrapped_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestWrapped)` prints `ok`.
- [ ] T004 Add the two routes and register them (`routes_wrapped.go`, `routes.go`, `app/backend/internal/accounts/scopes_wrapped.go`, `core/parts/table_fork.go`, `plugin_scopes.json`). Verify: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/internal/accounts/... ./app/backend/internal/core/parts)` prints `ok` lines.
- [ ] T005 Regenerate the route files and describe both routes (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -update && go generate ./app/backend/cmd/holyarrs && go run ./app/backend/tools/apidoc && rg -c 'my/wrapped' docs/dev/api-routes.md)` prints `2`.
- [ ] T006 Write the state, order and tests (`wrapped.svelte.ts`, `app/frontend/src/lib/mediaservers/wrapped.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped.test.ts)` exits 0.
- [ ] T007 Write the row and the earlier lines and place them, dropping the Open button (`app/frontend/src/lib/mediaservers/ViewingActivity.svelte`). Verify: `rg -n 'WrappedRow|EarlierMonths' app/frontend/src/lib/mediaservers/ViewingActivity.svelte` prints at least two lines.
- [ ] T008 Write the six tiles, with the score count from `total` of `GET /api/v1/my/ratings?limit=1` (`app/frontend/src/lib/mediaservers/ProfileTiles.svelte`). Verify: `rg -c 'watched-history|/lists|/profile/ratings|onratinghistory|panel=filters|sort=score' app/frontend/src/lib/mediaservers/ProfileTiles.svelte` prints 6 or more.
- [ ] T009 Open the Sort and filter panel from the address (`app/frontend/src/routes/library/+page.svelte`). Verify: `rg -n "get\('panel'\)" app/frontend/src/routes/library/+page.svelte` prints one line.
- [ ] T010 Open the Rating history sheet of `012/005` from the tile (`app/frontend/src/lib/requests/index.ts`, `routes/profile/viewing/+page.svelte`, `lib/profile/ProfileView.svelte`). Verify: `rg -l 'RatingHistory' app/frontend/src/lib/requests/index.ts app/frontend/src/routes/profile/viewing/+page.svelte app/frontend/src/lib/profile/ProfileView.svelte | wc -l | tr -d ' '` prints `3`.
- [ ] T011 Add the English keys (`app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`). Verify: `(npm --prefix app/frontend run build)` prints `word check: clean`.
- [ ] T012 Add the browser cases, also the row on 2 January, the empty row, a failed card open, hidden movie tiles, 142 scores with one row in the answer (`app/tests/mediaservers/month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=month)` exits 0.
- [ ] T019 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 Update the design system page and pictures, and add what the routes teach to the route recipe (`design-system/pages/viewing-activity/README.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T017 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T018 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T020 Give both routes their place in the CLI, with the reference and a test that calls them through `api` (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/wrapped_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -l 'my/wrapped' fork/sk-cli--holyarrs` prints at least one file, and the route place check of topic 005 exits 0. Rollback: remove the two places.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T014 Run the full Go suite (`Makefile`). Verify: `(make test)` exits 0.
- [ ] T015 Run the frontend checks (`app/frontend`). Verify: `(npm --prefix app/frontend run test && npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0.
- [ ] T016 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T022 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

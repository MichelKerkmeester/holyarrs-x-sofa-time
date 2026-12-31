---
title: "Tasks: Phase 8: Sharing, order and covers"
description: "Ordered tasks to add the saved lists view, the people chooser, list sharing, drag order, cover choice, tests and design docs."
trigger_phrases:
  - "sharing order covers tasks"
  - "personal lists tasks"
  - "phase 8 sharing order covers tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: sharing-order-covers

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

- [ ] T025 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0.
- [ ] T001 Confirm the phase 7 Lists page and parts exist (`app/frontend/src/routes/lists/+page.svelte`, `app/frontend/src/lib/requests/ListItemsView.svelte`, `app/frontend/src/lib/requests/NewListSheet.svelte`). Verify: `(ls app/frontend/src/routes/lists/+page.svelte app/frontend/src/lib/requests/ListItemsView.svelte app/frontend/src/lib/requests/NewListSheet.svelte)` prints three paths and exits 0.
- [ ] T002 Confirm `lists.view` is not saved yet and `viewNames` is in place (`app/backend/internal/accounts/saved_views.go`). Verify: `(rg -n "lists\.view" app/backend/internal/accounts/saved_views.go || echo "no lists.view")` prints `no lists.view`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add `"lists.view": true` to `viewNames` (`app/backend/internal/accounts/saved_views.go`). Verify: `(rg -n '"lists\.view": true' app/backend/internal/accounts/saved_views.go)` prints one line.
- [ ] T004 Add `TestMyViewsKeepsListsView` for save, read and clear (`app/backend/internal/accounts/saved_views_test.go`). Verify: `(go test ./app/backend/internal/accounts -run TestMyViewsKeepsListsView)` exits 0.
- [ ] T005 Add the exported active-adult people helper in accounts, register `GET /api/v1/my/lists/people`, refuse Kids with 403, and test active adults, Kid accounts only in `kids` without an id, disabled and removed exclusion, self exclusion, shown name only and no sign-in name (`app/backend/internal/accounts/scopes_lists.go`, `app/backend/internal/accounts/scopes_lists_test.go`, `app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/requests/routes_my_lists_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestListPeople)` exits 0 and `(go test ./app/backend/internal/accounts)` exits 0.
- [ ] T006 Add permission `NeedSignedIn`, read scope, part owner `Media` and closed list entry for the people route (`app/backend/internal/accounts/scopes_lists.go`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` exits 0.
- [ ] T007 Regenerate the API contract, route table and route docs for the people route (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `docs/dev/api-routes.md`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0 and `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` exits 0.
- [ ] T008 Add `lists.view` to `ViewName` (`app/frontend/src/lib/core/views.svelte.ts`). Verify: `(rg -n "'lists.view'" app/frontend/src/lib/core/views.svelte.ts)` prints one line.
- [ ] T009 Create the backdrop cover part, the folding section heading and the `/lists` list card (`app/frontend/src/lib/requests/ListCover.svelte`, `ListSection.svelte`, `ListCard.svelte`). `ListRow.svelte` stays the title row. Verify: `(rg -n 'backdrop' app/frontend/src/lib/requests/ListCover.svelte)` prints at least one line and `rg -n 'ListCover|watchedCount' app/frontend/src/lib/requests/ListCard.svelte` prints at least two lines.
- [ ] T010 Create the owner list menu with Add titles, Edit order, Rename, Change cover, Sharing and Delete list, with the prop contract from the plan including `onmissing?: () => void` for phase 010 (`app/frontend/src/lib/requests/ListMenu.svelte`). Verify: `(rg -n 'menuShare|menuDelete|onmissing' app/frontend/src/lib/requests/ListMenu.svelte)` prints at least two lines.
- [ ] T011 Create the Sharing sheet with the texts of the picture and the disabled Kid rows (`app/frontend/src/lib/requests/ShareSheet.svelte`). Verify: `(rg -n 'user_ids|shareHint|shareKid|shareCan' app/frontend/src/lib/requests/ShareSheet.svelte)` prints at least four lines.
- [ ] T012 Create the Edit order page with drag, arrow keys, red minus, hint and Done (`app/frontend/src/lib/requests/EditOrder.svelte`, `app/frontend/src/routes/lists/[id]/order/+page.svelte`, `+page.ts`). Verify: `(rg -n 'item_ids|removeListItem|orderHint' app/frontend/src/lib/requests/EditOrder.svelte)` prints at least three lines.
- [ ] T013 Add the list client, reorder and cover helpers and Vitest cases (`app/frontend/src/lib/requests/personal-lists.ts`, `app/frontend/src/lib/requests/personal-lists.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0.
- [ ] T014 Wire cover, shared badge, menu trigger and saved order into the list parts, use `ListCard` for `/lists` rows, return `first_item` in the list answers from `routes_my_lists.go`, remove the row menu of phase 006, and add the sharing picker to `NewListSheet` (`app/frontend/src/lib/requests/ListCard.svelte`, `app/frontend/src/lib/requests/ListItemsView.svelte`, `app/frontend/src/lib/requests/NewListSheet.svelte`). Verify: `(rg -n 'ListCover|user_ids' app/frontend/src/lib/requests/ListCard.svelte app/frontend/src/lib/requests/ListItemsView.svelte app/frontend/src/lib/requests/NewListSheet.svelte)` prints at least two lines.
- [ ] T015 Add the Rows and Covers control, use `ListCard` on `/lists` with the `watchlist` cards above "Personal lists", add the list page sheets and export the new parts including `ListCard` and `ListCover` (`app/frontend/src/routes/lists/+page.svelte`, `app/frontend/src/routes/lists/[id]/+page.svelte`, `app/frontend/src/lib/requests/index.ts`). Verify: `(rg -n "lists\.view" app/frontend/src/routes/lists/+page.svelte)` prints one line and `rg -n 'ListCard' app/frontend/src/routes/lists/+page.svelte app/frontend/src/lib/requests/index.ts` prints at least two lines.
- [ ] T016 Add all `requests.personalLists.*` message keys including `peopleUnnamed` (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -n '"requests\.personalLists\.(rows|peopleUnnamed)"' app/frontend/src/lib/core/i18n/messages/en/requests.json)` prints two lines.
- [ ] T017 Add Playwright cases for Covers reload, sharing, a failed sharing save, order reload, a stale order save, remove with Undo and cover reload (`app/tests/requests/personal-lists.spec.ts`). Verify: `(rg -n 'Covers|Sharing|Edit order' app/tests/requests/personal-lists.spec.ts)` prints at least three lines.
- [ ] T018 Add the order page screen owner row and phone audit entry, update the list page docs, write the order page doc, refresh screenshots and add the lesson on a saved view name to the general page recipe (`app/backend/internal/core/parts/table_screens.go`, `app/tests/whole-app/phone-audit.spec.ts`, `design-system/pages/pages.json`, `pages/lists/README.md`, `pages/lists/[id]/README.md`, `pages/lists/[id]/order/`, the `screenshots/` folders, `sk-code--holyarrs/references/recipes/frontend/add-a-page.md`). Verify: `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs && rg -n 'viewNames' sk-code--holyarrs/references/recipes/frontend/add-a-page.md)` prints a matching line and exits 0.
- [ ] T022 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T024 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/lists/people' sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Run the Go list and account tests, the plugin closed-list test, the API contract tests and the structure check (`app/backend/internal/requests`, `app/backend/internal/accounts`, `app/backend/cmd/holyarrs`, `app/backend/tools/structurecheck`). Verify: `(go test ./app/backend/internal/requests/... ./app/backend/internal/accounts/... && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T020 Run the frontend checks and unit tests (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T023 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Run the web build, the personal lists browser spec, the phone audit and the design system check (`app/frontend`, `app/tests`, `design-system`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists && npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0.
- [ ] T026 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Rows and Covers save per person, sharing, order and cover work for the owner, and a picked person reads the list and can only add titles.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../007-add-titles-and-ticks/spec.md`
- **Successor phase**: See `../009-watchlist-read-and-state/spec.md`
- **Research**: See `../001-research-watchlist-and-lists/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---

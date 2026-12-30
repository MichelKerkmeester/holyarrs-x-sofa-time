---
title: "Tasks: Phase 11: dropped-and-rewatched-shows"
description: "Task Format: T### [P?] Description (file path). Verify: <command> prints <expected output>"
trigger_phrases:
  - "dropped and rewatched shows tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: dropped-and-rewatched-shows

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository. Rollback is in `plan.md` section 7: revert the commits, keep the migration file.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the files of the earlier phases exist (`app/backend/internal/mediaservers/store_upnext.go`, `app/backend/internal/mediaservers/plays_merge.go`). Verify: `ls app/backend/internal/mediaservers/store_upnext.go app/backend/internal/mediaservers/plays_merge.go app/frontend/src/lib/mediafiles/watch-tick.ts` prints three paths.
- [ ] T002 Run the Go tests before the change (`app/backend`). Verify: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/library/...)` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add the table, index and trigger, and the owner of the table (`app/backend/internal/core/database/migrations/fork/<next>_dropped_titles.sql`, `app/backend/tools/structurecheck/allow.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestDroppedSchema)` prints `ok`.
- [ ] T004 Add the store with `DroppedKeys`, `DroppedTitles`, `AddDroppedTx` and `DeleteDroppedRunTx`, and delete drops with the person (`app/backend/internal/mediaservers/store_dropped.go`, `app/backend/internal/accounts/store_delete_person.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestDropped(BackOnMark|Import|PersonRemoved)')` prints `ok`.
- [ ] T005 Add the rule for watching again with one test case per row of the table in `plan.md` (`app/backend/internal/library/upnext_again.go`, `app/backend/internal/library/upnext_again_test.go`). Verify: `(go test ./app/backend/internal/library -run TestUpNextAgain)` prints `ok`.
- [ ] T006 Confirm `ProfilePlay.Replayed` of `006/synced-join-and-dedupe` exists (`app/backend/internal/mediaservers/plays_merge.go`). Verify: `rg -n 'Replayed' app/backend/internal/mediaservers/plays_merge.go` prints at least one line.
- [ ] T007 Use the rule in Up next, leave dropped shows out, add `again`, `dropped` and `UpNextCards` (`app/backend/internal/library/upnext.go`, `app/backend/internal/mediaservers/store_upnext.go`, `app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestUpNext)` prints `ok`.
- [ ] T008 Add the three handlers with their tests and register them (`app/backend/internal/mediaservers/routes_dropped.go`, `app/backend/internal/mediaservers/routes_dropped_test.go`, `app/backend/internal/mediaservers/routes.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestDropped(Routes|Kid)')` prints `ok`.
- [ ] T009 Add permission, scope, part owner and closed plugin rows (`app/backend/internal/accounts/scopes_dropped.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok`.
- [ ] T010 Give the routes their AI key groups (`app/backend/internal/ai/mcpkeys/groups.go`, `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match `plan.md`.
- [ ] T011 Write summaries and answers, then regenerate the snapshots and server lines (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`, `app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test -tags structure ./app/backend/tools/structurecheck && go test ./app/backend/tools/apidoc/...)` exits 0 and `rg -c 'my/dropped' app/backend/tools/structurecheck/testdata/route-table.txt` prints `3`.
- [ ] T012 Add the client calls, types and message keys, and export `loadDropped`, `dropTitle` and `bringBack` from `lib/mediafiles/index.ts` (`app/frontend/src/lib/mediafiles/dropped.ts`, `app/frontend/src/lib/mediafiles/dropped.test.ts`, `app/frontend/src/lib/mediafiles/watch-view.ts`, `app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `(npm --prefix app/frontend run test)` exits 0.
- [ ] T013 Add the menu and the "Watching again" label to row, card and header (`app/frontend/src/lib/mediafiles/DropMenu.svelte`, `app/frontend/src/lib/mediafiles/UpNextRow.svelte`, `app/frontend/src/lib/mediafiles/PosterCell.svelte`, `app/frontend/src/lib/mediafiles/UpNextHero.svelte`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T014 Add the Dropped section and wire drop, Undo and the link on both pages (`app/frontend/src/lib/mediafiles/DroppedShows.svelte`, `app/frontend/src/lib/mediafiles/index.ts`, `app/frontend/src/routes/watch/+page.svelte`, `app/frontend/src/routes/watch/up-next/+page.svelte`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build)` exits 0.
- [ ] T015 Add the browser tests "drop show", "dropped view" and "watching again" (`app/tests/upnext/watch-dropped.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] T019 Give the three routes their place, take over the group override, add them to the reference and test them through `api` (`fork/holyarrs-cli/route-places.txt`, `fork/holyarrs-cli/group.go`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/dropped_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestDropped' -count=1)` prints `ok` and `rg -l 'my/dropped' fork/sk-cli--holyarrs` prints at least one file.
- [ ] T020 Keep the drop when a play is reported through the watched route, with its test case (`app/backend/internal/mediaservers/routes_watched_local.go`, `app/backend/internal/mediaservers/routes_dropped_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestDroppedBackOnMark -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Update the design system page and pictures, with the refresh step of `002/maintenance-release-gate` (shared decision 96) (`design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `design-system/pictures.json`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T017 Record the trigger and the routes in the code skill (`fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -l 'dropped' fork/sk-code--holyarrs | wc -l` prints at least `2`.
- [ ] T018 Run the full Go suite and the phone audit (`app/backend`, `app/frontend/src`). Verify: `(make test && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T022 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed: drop a show, bring it back, and watch a finished show again
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

---
title: "Tasks: Phase 9: Watchlist read and server state"
description: "Ordered tasks to filter Watchlist reads, add next episode and server state fields, add server counts, update the API contract and verify the guards."
trigger_phrases:
  - "watchlist read and state tasks"
  - "watchlist next episode tasks"
  - "phase 9 watchlist read and state tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 9: watchlist-read-and-state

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

- [ ] T001 Confirm the phase 5 progress file exists and carries no server state fields (`app/backend/internal/requests/lists_progress.go`). Verify: `(rg -n "server_state|next_episode" app/backend/internal/requests/lists_progress.go || echo "no fields")` prints `no fields`.
- [ ] T002 Confirm the feature 1 exported read for many titles at once and the list tables are available (`app/backend/internal/mediaservers/plays_merge.go`, `app/backend/internal/core/database/migrations/fork/*_user_lists.sql`). Verify: `(ls app/backend/internal/mediaservers/plays_merge.go app/backend/internal/core/database/migrations/fork/*_user_lists.sql)` prints two paths and `rg -n '^func [A-Z]' app/backend/internal/mediaservers/plays_merge.go` prints an exported line.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add exported `ListPresentItems` to the owning mediafiles reader file, use `metadata.LookupCache.GetMany` for cached metadata and keep `store_lists.go` on the three list table names only (`app/backend/internal/mediafiles/store_list_reads.go`, `app/backend/internal/requests/store_lists.go`, `app/backend/internal/requests/lists_progress.go`). Verify: `(rg -n 'func ListPresentItems' app/backend/internal/mediafiles/store_list_reads.go)` prints one line and `(go test ./app/backend/internal/requests -run TestListBatch)` exits 0.
- [ ] T004 Add `next_episode`, `server_state`, `runtime_minutes`, `release_date`, `in_cinemas`, `aired_seasons`, `server_count`, `not_out_count` and `missing_count` assembly with episode order, specials exclusion, history-off own plays and the exported readers (`app/backend/internal/requests/lists_progress.go`, `app/backend/internal/requests/lists_progress_test.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestListNextEpisode|TestListServerState|TestListServerCounts|TestListProgress')` exits 0.
- [ ] T005 Add the Watchlist hide rule (no delete), summary fields, `items_count`, `missing_count`, Undo return and no watched count (`app/backend/internal/requests/lists_watchlist.go`, `app/backend/internal/requests/lists_watchlist_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestWatchlistHidesWatched)` exits 0.
- [ ] T006 Wire the viewer context and Watchlist branch into both list GET handlers (`app/backend/internal/requests/routes_my_lists.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestListRead|TestWatchlistHidesWatched')` exits 0.
- [ ] T007 Regenerate the API contract for the new answer fields and descriptions (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(go generate ./app/backend/cmd/holyarrs && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged)` exits 0.
- [ ] T008 Add the Kid filter and large-list query bound tests with more than 24 unknown off-Library items (`app/backend/internal/requests/lists_progress_test.go`). Verify: `(go test ./app/backend/internal/requests -run TestListKid)` exits 0.
- [ ] T012 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T009 Update the list page docs and add the lesson on a read that hides rows to the general route recipe (`design-system/pages/lists/README.md`, `design-system/pages/lists/[id]/README.md`, `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md`). Verify: `(node design-system/scripts/check.mjs && rg -n 'hides rows' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md)` prints a matching line and exits 0.
- [ ] T013 Let the CLI show the next episode and the server state where `lists` prints them and let its test know it (shared decision 136) (`fork/holyarrs-cli/cmd_lists.go`, `fork/holyarrs-cli/features_test.go`, `sk-cli--holyarrs/references/commands.md`). Verify: `(cd fork/holyarrs-cli && go test ./...)` exits 0 and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run all requests tests and the API contract and structure checks (`app/backend/internal/requests`, `app/backend/cmd/holyarrs`, `app/backend/tools/structurecheck`). Verify: `(go test ./app/backend/internal/requests/... && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T011 Run the request tests with the race detector for the batch and Watchlist paths (`app/backend/internal/requests`). Verify: `(go test -race ./app/backend/internal/requests -run 'TestWatchlistHidesWatched|TestListBatch|TestListKid')` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Watchlist reads hide watched titles and return next episode or title count, and list answers carry stable server state and server counts.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../008-sharing-order-covers/spec.md`
- **Successor phase**: See `../010-watchlist-ui-and-download/spec.md`
- **Research**: See `../001-research-watchlist-and-lists/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---

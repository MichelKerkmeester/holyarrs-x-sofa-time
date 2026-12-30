---
title: "Tasks: Synced join and dedupe"
description: "Ordered tasks to merge own plays with synced plays, keep personal marks readable when watch history is off, add person-scoped hidden checks, add three fork indexes and verify the phase."
trigger_phrases:
  - "synced join and dedupe tasks"
  - "personal plays merge tasks"
  - "phase 5 watched history tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Synced join and dedupe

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.

Shell variables: `R` is `.`, the root of the repository. `S` is `fork/sk-code--holyarrs`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 3 and 4 backend files exist (`app/backend/internal/mediaservers/store_plays.go`, `routes_plays.go`). Verify: `test -f app/backend/internal/mediaservers/store_plays.go && test -f app/backend/internal/mediaservers/routes_plays.go && echo ok` prints `ok`.
- [ ] T002 Confirm the fork migration series holds the user plays migration (`app/backend/internal/core/database/migrations/fork/*_user_plays.sql`). Verify: `ls app/backend/internal/core/database/migrations/fork/*_user_plays.sql >/dev/null && echo present` prints `present`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the fork index migration at the first free fork number with three `IF NOT EXISTS` indexes (`app/backend/internal/core/database/migrations/fork/<next>_watch_indexes.sql`). Verify: `rg -c 'CREATE INDEX IF NOT EXISTS fork_' app/backend/internal/core/database/migrations/fork/*_watch_indexes.sql` prints `3`.
- [ ] T004 Create the merge helper with the join rules, shared types, local display mapping and exported batch and month reads (`app/backend/internal/mediaservers/plays_merge.go`). Verify: `rg -n 'func MergeListPlays|func ProfilePlays|func mergeTitlePlays|func mergeMonthPlays|type monthEntry|24 \* time.Hour' app/backend/internal/mediaservers/plays_merge.go` prints six lines.
- [ ] T005 Add person-scoped own play and hidden row lookups to the plays store (`app/backend/internal/mediaservers/store_plays.go`). Verify: `rg -n 'func titleOwnPlays|func monthOwnPlays|func hiddenBeforeFor' app/backend/internal/mediaservers/store_plays.go` prints three lines.
- [ ] T006 Add person-scoped `playedSinceBy` and keep `playedSince` for owner marks (`app/backend/internal/mediaservers/store_watched_local.go`). Verify: `rg -n 'func playedSinceBy|func playedSince\(' app/backend/internal/mediaservers/store_watched_local.go` prints two lines.
- [ ] T007 Read own plays before the off switch and merge counts in `WatchedBy` (`app/backend/internal/mediaservers/watched_mine.go`). Verify: `rg -n 'mergeCounts|titleOwnPlays' app/backend/internal/mediaservers/watched_mine.go` prints at least two lines.
- [ ] T008 Include own plays before the off switch in `WatchedWhen` (`app/backend/internal/mediaservers/store_watched_when.go`). Verify: `rg -n 'mergeLatest|monthOwnPlays|titleOwnPlays' app/backend/internal/mediaservers/store_watched_when.go` prints at least one line.
- [ ] T009 Document that the two early returns guard synced reads only (`app/backend/internal/mediaservers/watch_history.go`). Verify: `rg -n 'user_plays' app/backend/internal/mediaservers/watch_history.go` prints one line.
- [ ] T010 Wire the title state route to `mergeTitlePlays` and the merged answer fields (`app/backend/internal/mediaservers/routes_plays.go`). Verify: `rg -n 'mergeTitlePlays|in_library|play_id' app/backend/internal/mediaservers/routes_plays.go` prints at least three lines.
- [ ] T011 Create `plays_merge_test.go` with tests for dedupe, hidden rows, person scope, `ProfilePlays` bounds and zone, `import_run_id` of own plays, sources, episode order and a two-title `MergeListPlays` batch (`app/backend/internal/mediaservers/plays_merge_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestPlayMerge -count=1)` prints `ok` and exits 0.
- [ ] T012 Extend `watched_mine_test.go` with own plays when history is off, hidden counts, the route answer, removed titles and a Kid refusal (`app/backend/internal/mediaservers/watched_mine_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestWatchedBy|TestMyWatchedTitle' -count=1)` prints `ok` and exits 0.
- [ ] T013 Record the person-scoped join rule in the code skill when it changes a shared rule (`fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md`). Verify: `rg -n 'user_plays' fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` prints one line.
- [ ] T014 Confirm no screen or shared UI rule changed, so the design system folder is not edited (`design-system`). Verify: `test -d design-system && echo unchanged` prints `unchanged`.
- [ ] T021 Test the `episode` to `show` mapping in the title, month and full reads, and a repeated owner mark (`app/backend/internal/mediaservers/plays_merge_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestPlayMerge|TestOwnerMarkFollowsPersonalRows' -count=1)` prints `ok`.
- [ ] T019 Update the phase 4 title answer tests for the new shape (`app/backend/internal/mediaservers/routes_plays_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestMyPlays|TestMyWatchedKey' -count=1)` prints `ok`.
- [ ] T020 Write an owner mark to the personal tables too (`app/backend/internal/mediaservers/routes_watched_local.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestOwnerMarkFollowsPersonalRows|TestPlayMergeKodiOwner' -count=1)` prints `ok`.
- [ ] T022 Apply the rules for plays without a date in the merge, with `TestPlayMergeUndated` (`app/backend/internal/mediaservers/plays_merge.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestPlayMergeUndated -count=1)` exits 0. Rollback: revert the phase commit.
- [ ] T023 Set `Replayed` on `ProfilePlay`, with a case per source (`app/backend/internal/mediaservers/plays_merge.go`, `app/backend/internal/mediaservers/plays_merge_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestPlayMerge -count=1)` prints `ok`.
- [ ] T024 Show the new fields of the watched answers in `watched show` where they help, say in the reference what the merged answer and the owner mark now do, and make the test know the fields (`fork/holyarrs-cli/cmd_marks.go`, `fork/holyarrs-cli/marks_test.go`, `fork/sk-cli--holyarrs/references/commands.md`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `(cd fork/holyarrs-cli && go test ./... -run 'TestMarks' -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T015 Run the package and database tests from `phases.json` (`app/backend/internal/mediaservers`, `app/backend/internal/core/database`). Verify: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/...)` prints `ok` for both packages and exits 0.
- [ ] T016 Run the structure check with its build tag (`app/backend/tools/structurecheck`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and exits 0.
- [ ] T017 Run vet on the changed package (`app/backend/internal/mediaservers`). Verify: `(go vet ./app/backend/internal/mediaservers/...)` prints no output and exits 0.
- [ ] T018 Check the new merge and index files exist and are not empty (`app/backend/internal/mediaservers/plays_merge.go`, `*_watch_indexes.sql`). Verify: `test -s app/backend/internal/mediaservers/plays_merge.go && test -s app/backend/internal/core/database/migrations/fork/*_watch_indexes.sql && echo written` prints `written`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/...)` exits 0 and all Verify lines pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent spec**: See `../spec.md`
- **Previous phase**: See `../004-personal-plays-api/spec.md`
- **Next phase**: See `../006-episode-tick/spec.md`
<!-- /ANCHOR:cross-refs -->

---

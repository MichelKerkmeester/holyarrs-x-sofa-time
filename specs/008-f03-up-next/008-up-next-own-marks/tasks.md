---
title: "Tasks: Phase 8: up-next-own-marks"
description: "Ordered tasks to make Up next read everything the person watched through the feature 1 reader, with Go tests and code skill updates."
trigger_phrases:
  - "up next own marks tasks"
  - "up next own plays tasks"
  - "phase 8 up next own marks tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: up-next-own-marks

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. When `spec.md` declares a Watch Set, a completed task records its commit and digest.

Shell variables: `R` is `.`, the root of the repository. `S` is `fork/sk-code--holyarrs`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the feature 1 tables, store, reader file and mark routes exist (`app/backend/internal/core/database/migrations/fork/*_user_plays.sql`, `app/backend/internal/mediaservers/store_plays.go`, `app/backend/internal/mediaservers/plays_merge.go`, `app/backend/internal/mediaservers/routes_plays.go`). Verify: `test -n "$(ls app/backend/internal/core/database/migrations/fork/*_user_plays.sql 2>/dev/null)" && test -f app/backend/internal/mediaservers/store_plays.go && test -f app/backend/internal/mediaservers/plays_merge.go && test -f app/backend/internal/mediaservers/routes_plays.go && echo ok` prints `ok`.
- [ ] T002 Confirm the Up next store, route and registration from phase 002 exist (`app/backend/internal/mediaservers/store_upnext.go`, `routes_upnext.go`, `routes.go`). Verify: `test -f app/backend/internal/mediaservers/store_upnext.go && test -f app/backend/internal/mediaservers/routes_upnext.go && test "$(rg -n 'GET /api/v1/my/up-next' app/backend/internal/mediaservers/routes.go | wc -l | tr -d ' ')" = "1" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Call feature 1 `ProfilePlays` for the signed-in person before the `WatchHistoryOn` check, remove the watch table and `watched_local` reads of phase 002 and add no query on the plays tables (`app/backend/internal/mediaservers/store_upnext.go`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds), and `loc` and `title` nil. Verify: `rg -q 'ProfilePlays' app/backend/internal/mediaservers/store_upnext.go && ! rg -q 'FROM user_plays|FROM watch_state|FROM trakt_watch_state|FROM simkl_watch_state|localWatches|MergeListPlays' app/backend/internal/mediaservers/store_upnext.go && go build ./app/backend/internal/mediaservers && echo ok` prints `ok`.
- [ ] T004 Keep show rows with `Hidden` false, `TitleID` above 0 and `Season` above 0 and the latest `WatchedAt` per episode, and set `last_watched_at` from them (`app/backend/internal/mediaservers/store_upnext.go`). Verify: `rg -q 'Hidden' app/backend/internal/mediaservers/store_upnext.go && go build ./app/backend/internal/mediaservers && echo ok` prints `ok`.
- [ ] T005 Keep next episode selection on raw TMDB season and episode, let own marks advance next and counts, and set `linked` true for rows from the reader with history off (`app/backend/internal/mediaservers/store_upnext.go`). Verify: `go build ./app/backend/internal/mediaservers && echo ok` prints `ok`.
- [ ] T006 Keep the session person from `webserver.From`, skip any empty early return while own marks exist, and filter every show with `KidMax` and `AllowedTitleIDs` (`app/backend/internal/mediaservers/routes_upnext.go`). Verify: `go build ./... && echo ok` prints `ok`.
- [ ] T007 Add store tests for own marks with history on and off, hidden rows, 24 hour dedupe, dates, next episode, episode order, removed titles, per-person isolation and the linked flag (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run 'TestUpNextOwn|TestUpNextHidden|TestUpNextDedupe' -count=1 && echo ok` prints `ok`.
- [ ] T008 Add route tests for session person, history off with own marks and Kid filtering through the handler (`app/backend/internal/mediaservers/routes_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextRouteOwnMarks -count=1 && echo ok` prints `ok`.
- [ ] T009 Update the store and module border references in the code skill with the read-before-switch rule and the `mediaservers` to `library` border for Up next (`fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md`, `fork/sk-code--holyarrs/references/backend-modules-and-borders.md`). Verify: `rg -q 'WatchHistoryOn|before the switch' fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md && rg -q 'upnext|Up next' fork/sk-code--holyarrs/references/backend-modules-and-borders.md && echo ok` prints `ok`.
- [ ] T023 Count plays without a date as watched and keep them out of `last_watched_at`, with `TestUpNextUndated` (`app/backend/internal/mediaservers/store_upnext.go`, `app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestUpNextUndated -count=1)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Verify REQ-001 own play with history on advances next and counts (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextOwnPlayWithHistoryOn -count=1 && echo ok` prints `ok`.
- [ ] T011 Verify REQ-002 own plays show when Read watch history is off (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextOwnPlayWhenHistoryOff -count=1 && echo ok` prints `ok`.
- [ ] T012 Verify REQ-003 hidden rows hide synced plays and never own plays (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextHiddenRules -count=1 && echo ok` prints `ok`.
- [ ] T013 Verify REQ-004 own and synced plays within 24 hours count once with the own date (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextDedupeOwnAndSynced -count=1 && echo ok` prints `ok`.
- [ ] T014 Verify REQ-005 Kid filter and removed title filter cover own-mark shows (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextOwnMarksKidAndRemoved -count=1 && echo ok` prints `ok`.
- [ ] T015 Verify REQ-006 episode-group shows match raw numbers and display alt numbers (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextOwnPlayEpisodeOrder -count=1 && echo ok` prints `ok`.
- [ ] T016 Verify REQ-007 own and hidden rows stay per person (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextOwnMarksPerPerson -count=1 && echo ok` prints `ok`.
- [ ] T017 Verify REQ-008 linked flag and empty answer shape (`app/backend/internal/mediaservers/store_upnext_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestUpNextOwnMarksLinkedFlag -count=1 && echo ok` prints `ok`.
- [ ] T018 Verify REQ-009 no table or route is added by this phase (`app/backend/internal/core/database/migrations/fork/*_user_plays.sql`, `app/backend/internal/mediaservers/routes.go`). Verify: `test "$(rg -n 'CREATE TABLE (user_plays|user_unwatched)' app/backend/internal/core/database/migrations/fork/*_user_plays.sql | wc -l | tr -d ' ')" = "2" && test "$(rg -n 'GET /api/v1/my/up-next' app/backend/internal/mediaservers/routes.go | wc -l | tr -d ' ')" = "1" && echo ok` prints `ok`.
- [ ] T019 Verify REQ-010 both skill references carry the rule (`fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md`, `fork/sk-code--holyarrs/references/backend-modules-and-borders.md`). Verify: `rg -q 'WatchHistoryOn|before the switch' fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md && rg -q 'upnext|Up next' fork/sk-code--holyarrs/references/backend-modules-and-borders.md && echo ok` prints `ok`.
- [ ] T020 Run the package and structure suites (`app/backend/internal/mediaservers/`). Verify: `go test ./app/backend/internal/mediaservers/... && go test -tags structure ./app/backend/tools/structurecheck && echo ok` prints `ok`.
- [ ] T021 Run the full test suite with its limit (`Makefile`). Verify: `make test && echo ok` prints `ok`.
- [ ] T022 Check the code skill contract and citations (`fork/sk-code--holyarrs/`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Own-mark tests for REQ-001 to REQ-008 pass and `go test ./app/backend/internal/mediaservers/...` exits 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: See `../007-download-ask-and-panel/spec.md`
- **Next phase**: See `../009-tick-moves-row/spec.md`
- **Feature 1 tables**: See `../../006-f01-watched-history/003-plays-and-hidden-tables/spec.md`
- **Feature 1 mark routes**: See `../../006-f01-watched-history/004-personal-plays-api/spec.md`
<!-- /ANCHOR:cross-refs -->

---

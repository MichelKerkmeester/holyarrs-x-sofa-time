---
title: "Tasks: Phase 6: Stored month summaries"
description: "Ordered tasks to add the user_month_summaries fork migration and store, extend the month read with stored fallback, clear rows on person delete, update the frontend model and tests, and update the design-system doc and the table recipe."
trigger_phrases:
  - "stored month summaries tasks"
  - "user_month_summaries migration checklist"
  - "phase 6 stored month summaries tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: Stored month summaries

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. Build and e2e tasks need a path without spaces because `precompress.mjs` and `server-words.mjs` read an encoded path. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T028 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the fork migration series exists from Feature 1 (`app/backend/internal/core/database/migrations/fork/`). Verify: `test -d app/backend/internal/core/database/migrations/fork && echo present` prints `present`.
- [ ] T002 Confirm the month API, model and Wrapped card exist from phases 002 to 004 (`app/backend/internal/mediaservers/store_month.go`, `app/backend/internal/mediaservers/routes_month.go`, `app/frontend/src/lib/mediaservers/month.svelte.ts`, `app/frontend/src/lib/mediaservers/WrappedCard.svelte`). Verify: `ls app/backend/internal/mediaservers/store_month.go app/backend/internal/mediaservers/routes_month.go app/frontend/src/lib/mediaservers/month.svelte.ts app/frontend/src/lib/mediaservers/WrappedCard.svelte` lists four paths.
- [ ] T003 Choose the next free fork migration number (`app/backend/internal/core/database/migrations/fork/`). Verify: `ls app/backend/internal/core/database/migrations/fork | sort | tail -1` prints one file name.
- [ ] T004 Confirm the repository path has no space for the web build. Verify: `pwd | grep -c ' ' | tr -d ' '` prints `0`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T006 Add the fork migration with the exact `user_month_summaries` columns, checks, and primary key (`app/backend/internal/core/database/migrations/fork/<next>_user_month_summaries.sql`). Verify: `rg -n 'CREATE TABLE user_month_summaries' app/backend/internal/core/database/migrations/fork/*_user_month_summaries.sql` prints one line.
- [ ] T007 Add the store (`app/backend/internal/mediaservers/store_month_summaries.go`). Verify: `rg -c 'func StoredMonth|func saveMonthSummary|func monthEnded' app/backend/internal/mediaservers/store_month_summaries.go` prints 3 or more.
- [ ] T008 Add the table owner entry `user_month_summaries` with owner `mediaservers` (`app/backend/tools/structurecheck/allow.go`). Verify: `rg -n '"user_month_summaries": "mediaservers"' app/backend/tools/structurecheck/allow.go` prints one line.
- [ ] T009 Add the `user_month_summaries` delete line to `removePersonRow` (`app/backend/internal/accounts/store_delete_person.go`). Verify: `rg -n 'DELETE FROM user_month_summaries' app/backend/internal/accounts/store_delete_person.go` prints one line.
- [ ] T010 Seed a `user_month_summaries` row in the delete person test and assert it is gone (`app/backend/internal/accounts/delete_person_test.go`). Verify: `rg -q 'user_month_summaries' app/backend/internal/accounts/delete_person_test.go && echo ok` prints `ok`.
- [ ] T011 Add the read rule (`app/backend/internal/mediaservers/store_month.go`, `routes_month.go`). Verify: `go test ./app/backend/internal/mediaservers -run 'TestMonthSource|TestMonthSummaryKid'` prints `ok`.
- [ ] T023 Add `StoreFinishedMonths`, `KeepMonths` and the loop (`app/backend/internal/mediaservers/month_jobs.go`, `app/backend/cmd/holyarrs/main.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestStoreFinishedMonths && rg -n 'month_summaries' app/backend/cmd/holyarrs/main.go` prints `ok` and one line.
- [ ] T024 Call `KeepMonths` before the five erasing actions (`app/backend/internal/mediaservers/routes_playback.go`, `routes_watch.go`, `routes.go`). Verify: `go test ./app/backend/internal/mediaservers -run TestKeepBeforeErase` prints `ok`.
- [ ] T025 Add the test that stored numbers equal the month route with playback rows, and that an emptied month stays gone (`store_month_summaries_test.go`). Verify: `go test ./app/backend/internal/mediaservers -run 'TestStoredMatchesLive|TestKeepBeforeErase'` prints `ok`.
- [ ] T012 Update the month model to accept a `source` of `plays` or `stored`, keep the summary when days are empty, and keep the Open button on `wrappedHasData` (`app/frontend/src/lib/mediaservers/month.svelte.ts`, `app/frontend/src/lib/mediaservers/ViewingActivity.svelte`). Verify: `rg -q 'stored' app/frontend/src/lib/mediaservers/month.svelte.ts && rg -q 'wrappedHasData' app/frontend/src/lib/mediaservers/month.svelte.ts && rg -q 'wrappedHasData' app/frontend/src/lib/mediaservers/ViewingActivity.svelte && echo ok` prints `ok`.
- [ ] T027 Show the erased words in the day view of a stored month and add the key and the browser case (`app/frontend/src/lib/mediaservers/DayPlays.svelte`, `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`, `app/tests/mediaservers/month.spec.ts`). Verify: `rg -n 'day\.erased' app/frontend/src/lib/mediaservers/DayPlays.svelte` prints one line, and `(npm --prefix app/frontend run e2e -- --project=month)` exits 0. Rollback: revert the three files.
- [ ] T013 Add Go tests for the migration checks, replace and keep rules, current and future months, empty finished month, stored fallback after sources are erased, lowered `max_rating` after a stored row, Kid filter, person isolation and person delete (`app/backend/internal/mediaservers/store_month_summaries_test.go`, `app/backend/internal/mediaservers/routes_month_test.go`). Verify: `go test ./app/backend/internal/core/database/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...` exits 0.
- [ ] T014 Add the Playwright test `a finished month keeps its Wrapped card after plays are deleted and watch history is off`, including a stored answer with empty `days` that still opens the card (`app/tests/mediaservers/month.spec.ts`). Verify: `rg -n 'keeps its Wrapped card' app/tests/mediaservers/month.spec.ts` prints one line.
- [ ] T015 Update the design-system month page doc and the table recipe of the code skill with the stored summary rule (`design-system/pages/viewing-activity/README.md`, `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md`). Verify: `rg -l "stored summary" design-system/pages/viewing-activity/README.md sk-code--holyarrs/references/recipes/add-a-table-and-migration.md | wc -l | tr -d ' '` prints `2`.
- [ ] T016 Update the fork migration snapshot test if it lists fork migration files (`app/backend/internal/core/database/migrate_rules_test.go`, `app/backend/internal/core/database/forkmigrate_test.go`). Verify: `go test ./app/backend/internal/core/database/...` exits 0.
- [ ] T030 CLI for the changed answer (shared decision 136): GET /api/v1/my/month gains the `source` value `stored`. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/month_test.go`). Verify: `rg -n 'stored' fork/holyarrs-cli/month_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T017 Run the Go tests for the database, month API and accounts (`app/backend/internal/core/database`, `app/backend/internal/mediaservers`, `app/backend/internal/accounts`). Verify: `go test ./app/backend/internal/core/database/... ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...` exits 0.
- [ ] T018 Run the structure check with the `structure` tag and Go vet (`app/backend/tools/structurecheck`, `app/backend`). Verify: `go test -tags structure ./app/backend/tools/structurecheck && go vet ./...` exits 0.
- [ ] T019 Run the full Go test suite (`Makefile`). Verify: `make test` exits 0 within 25 minutes.
- [ ] T020 Run the frontend test, build and month Playwright project (`app/frontend`, `app/tests/mediaservers/month.spec.ts`). Verify: `npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month` exits 0.
- [ ] T026 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T021 Run the design-system check (`design-system/scripts/check.mjs`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T022 Run the skill citation and wording check (`sk-code--holyarrs` linked at `.skilled/skills/local-sk-code--holyarrs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
- [ ] T029 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Finished months are kept without a visit and before each erase, the card stays for an unlimited view, a limited view never reads a row, person delete clears rows, and all checks pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../005-save-and-share-image/spec.md`
- **Month API**: See `../002-month-read-api/spec.md`
- **Month screen**: See `../003-your-month-screen/spec.md`
- **Wrapped card**: See `../004-wrapped-card/spec.md`
- **Research**: See `../001-research-activity-and-wrapped/research/research.md`
- **Feature 1 fork migration series**: See `../../006-f01-watched-history/002-fork-migration-series/spec.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Successor phase**: See `../007-year-and-past-cards/spec.md`
- **Concept**: See `../../context/holyarrs/concept/feature-09.md`
- **Design system**: See `../../002-holyarrs-design-system/spec.md`
- **Code skill**: See `../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

---

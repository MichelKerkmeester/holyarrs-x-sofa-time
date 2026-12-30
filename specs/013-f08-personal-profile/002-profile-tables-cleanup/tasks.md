---
title: "Tasks: Phase 2: profile-tables-cleanup"
description: "Ordered tasks to add the two profile fork tables, their owners, person delete cleanup and the accounts and mediafiles stores with tests."
trigger_phrases:
  - "profile tables cleanup tasks"
  - "profile tables cleanup plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: profile-tables-cleanup

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker, written before the task id when a task can run beside others |
| `B` | Blocked marker, written before the task id when a task waits on another |

Run Verify commands from the root of the repository.

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared for this phase.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T015 Confirm the groundwork of topics 001 and 002 is built (`fork/sk-code--holyarrs/scripts/check-citations.cjs`, `design-system/scripts/check-version.mjs`). Verify: `test -f fork/sk-code--holyarrs/scripts/check-citations.cjs && test -f design-system/scripts/check-version.mjs && echo ready` prints `ready`.
- [ ] T001 Confirm the fork migration folder exists and note the next free number (`app/backend/internal/core/database/migrations/fork`). Verify: `(test -d app/backend/internal/core/database/migrations/fork && ls app/backend/internal/core/database/migrations/fork | sort | tail -1)` prints the highest fork SQL file name.
- [ ] T002 Confirm the two profile tables, owners and delete lines are absent (`app/backend/internal/core/database/migrations`, `allow.go`, `store_delete_person.go`). Verify: `((rg -n 'CREATE TABLE (favourites|profile_settings)' app/backend/internal/core/database/migrations || echo 'no tables') && (rg -n '"(favourites|profile_settings)"' app/backend/tools/structurecheck/allow.go || echo 'no owners') && (rg -n 'DELETE FROM (favourites|profile_settings)' app/backend/internal/accounts/store_delete_person.go || echo 'no deletes'))` prints the three `no` lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the fork migration with the next free number and the exact two tables, checks and indexes from `plan.md` (`app/backend/internal/core/database/migrations/fork/<next>_f08_profile.sql`). Verify: `(rg -n 'CREATE TABLE (favourites|profile_settings)' app/backend/internal/core/database/migrations/fork/*_f08_profile.sql | wc -l | tr -d ' ')` prints `2`.
- [ ] T004 Add the two table owners to `tableOwner` (`app/backend/tools/structurecheck/allow.go`). Verify: `(rg -n '"(favourites|profile_settings)"' app/backend/tools/structurecheck/allow.go | wc -l | tr -d ' ')` prints `2`.
- [ ] T005 Add the two table deletes to `removePersonRow` (`app/backend/internal/accounts/store_delete_person.go`). Verify: `(rg -n 'DELETE FROM (favourites|profile_settings)' app/backend/internal/accounts/store_delete_person.go | wc -l | tr -d ' ')` prints `2`.
- [ ] T006 Write the settings and facts store with the exact types and signatures in `plan.md` (`app/backend/internal/accounts/store_profile_settings.go`). Verify: `(go build ./app/backend/internal/accounts && echo ok)` prints `ok`.
- [ ] T007 Write the settings store test for the cover pair (`app/backend/internal/accounts/store_profile_settings_test.go`). Verify: `(go test ./app/backend/internal/accounts -run TestProfileSettingsCover)` prints `ok`.
- [ ] T008 Write the favourite store with the exact types, key match rule and functions in `plan.md` (`app/backend/internal/mediafiles/store_favourites.go`). Verify: `(go build ./app/backend/internal/mediafiles && echo ok)` prints `ok`.
- [ ] T009 Write the accounts store tests for settings defaults and upsert, facts with and without an avatar and person delete cleanup (`app/backend/internal/accounts/store_profile_settings_test.go`, `delete_person_profile_test.go`). Verify: `(go test ./app/backend/internal/accounts -run 'TestProfileSettingsDefaultsAndUpsert|TestProfileFactsOf|TestDeletePersonClearsProfileTables')` prints `ok`.
- [ ] T010 Write the mediafiles store tests for schema checks, key matching, soft-removed titles, one-person isolation and idempotent writes (`app/backend/internal/mediafiles/store_favourites_test.go`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestFavouriteSchemaAndChecks|TestFavouritesOfMatchesKeysAndKeepsRemovedTitle|TestFavouriteWritesArePerPersonAndIdempotent')` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T011 Run the accounts and mediafiles package tests. Verify: `(go test ./app/backend/internal/accounts/... ./app/backend/internal/mediafiles/...)` prints `ok` for both packages.
- [ ] T012 Run the database package tests so the fork step applies on a fresh database. Verify: `(go test ./app/backend/internal/core/database/...)` prints `ok`.
- [ ] T013 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- [ ] T014 Confirm the route table and API routes doc did not change because this phase adds no route. Verify: `(git diff --name-only -- app/backend/tools/structurecheck/testdata/route-table.txt docs/dev/api-routes.md | wc -l | tr -d ' ')` prints `0`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] A fresh database has `favourites` and `profile_settings`, and `TestDeletePersonClearsProfileTables` passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-personal-profile/research/research.md`
- **Next phase**: See `../003-own-profile-first-cut/spec.md`
<!-- /ANCHOR:cross-refs -->

---

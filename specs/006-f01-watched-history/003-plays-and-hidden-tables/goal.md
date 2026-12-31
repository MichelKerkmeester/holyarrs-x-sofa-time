---
title: "Goal: Plays and hidden play tables"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "006-f01-watched-history/003-plays-and-hidden-tables"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: Plays and hidden play tables

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has tables and stores for own plays and hidden plays that survive title changes and are cleared with their person.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `mediaservers` owns `user_plays` and `user_unwatched`. `user_plays` has a nullable `import_run_id` without foreign key and no `watch_ms` (shared decisions 5 and 6.7). |
| D2 | A match change or a removed title clears `title_id` and never deletes a row. A row links again by its key (shared decision 43). |
| D3 | The migration copies the owner's `watched_local` marks once. A bad mark is left out and never stops the start. `watched_local` stays. |
| D4 | A play without a date is stored as `''` and sorts after every dated play (shared decision 123). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestUserPlaysSchemaAndChecks|TestUserUnwatchedSchemaAndChecks|TestUserPlaysImportRunColumnNoForeignKey|TestUndatedOwnPlay' -count=1 -v) && rg -q '^--- PASS: TestUserPlaysSchemaAndChecks ' <<<"$out" && rg -q '^--- PASS: TestUserUnwatchedSchemaAndChecks ' <<<"$out" && rg -q '^--- PASS: TestUserPlaysImportRunColumnNoForeignKey ' <<<"$out" && rg -q '^--- PASS: TestUndatedOwnPlay ' <<<"$out"` exits 0: both tables refuse bad rows and take `import_run_id` and plays without a date.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestOwnerWatchedLocalCopyRunsOnce|TestOwnerWatchedLocalCopyKeys|TestOwnerCopyOddRows' -count=1 -v) && rg -q '^--- PASS: TestOwnerWatchedLocalCopyRunsOnce ' <<<"$out" && rg -q '^--- PASS: TestOwnerWatchedLocalCopyKeys ' <<<"$out" && rg -q '^--- PASS: TestOwnerCopyOddRows ' <<<"$out"` exits 0: owner marks are copied once, with correct keys.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestMatchChangeKeepsPlaysAndClearsTitleID|TestRemovedTitleClearsLinks|TestTitleAddedLinksPlays|TestSaveSetsTitleID' -count=1 -v) && rg -q '^--- PASS: TestMatchChangeKeepsPlaysAndClearsTitleID ' <<<"$out" && rg -q '^--- PASS: TestRemovedTitleClearsLinks ' <<<"$out" && rg -q '^--- PASS: TestTitleAddedLinksPlays ' <<<"$out" && rg -q '^--- PASS: TestSaveSetsTitleID ' <<<"$out"` exits 0: title changes lose no history.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/accounts -run 'TestDeletedPersonPlaysAreRemoved' -count=1 -v) && rg -q '^--- PASS: TestDeletedPersonPlaysAreRemoved ' <<<"$out"` exits 0: a removed person leaves no plays behind.
- [ ] `(go test ./app/backend/internal/core/database/... -count=1)` exits 0: migrations run and foreign keys to big tables have indexes.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: both new tables have an owner module.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Plays and hidden play tables | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

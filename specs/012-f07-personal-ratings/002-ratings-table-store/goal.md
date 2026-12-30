---
title: "Goal: Ratings table and store"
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
    packet_pointer: "012-f07-personal-ratings/002-ratings-table-store"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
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
# Goal: Ratings table and store

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has the `user_ratings` table and its store, which keep one private score per person, title and season, clear them when the person is deleted and offer helpers for imports and public profiles.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The migration stands in `migrations/fork/` under the first free number. `migrations/main` stays unchanged. |
| D2 | `import_run_id` is nullable, with no default and no foreign key (shared decisions 3 and 77). A save without it clears it. A save with it keeps it. |
| D3 | `ImportRatings` never overwrites an existing score, and one bad row means nothing of the batch is inserted. Names and signatures of the exported helpers are fixed for features 5 and 10 (shared decision 4). |
| D4 | `RatingsForProfile` never selects `note`. It and `ImportRatings` refuse an unknown, disabled or removed person with `ErrRatingPersonUnavailable`. |
| D5 | All `user_ratings` SQL stays in `requests/store_ratings.go`, and every own read and write is scoped by `user_id`. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(set -o pipefail; test "$(go test ./app/backend/internal/requests -run '^(TestUserRatingsSchemaAndChecks|TestRatingInputValidation|TestUpsertRatingUpdatesRowAndClearsImportRunID|TestRatingListAndTitle|TestImportRatingsAndDeleteByImport|TestRatingsForProfileHidesNotesAndRejectsInactivePeople)$' -count=1 -v | rg -c '^--- PASS: ')" = 6)` exits 0: schema checks, upsert, own reads, import undo and the note-free profile read pass.
- [ ] `(set -o pipefail; go test ./app/backend/internal/accounts -run '^TestDeletedPersonRatingsAreRemoved$' -count=1 -v | rg '^--- PASS: TestDeletedPersonRatingsAreRemoved ' >/dev/null)` exits 0: deleting a person removes their scores.
- [ ] `(ls app/backend/internal/core/database/migrations/fork/*_user_ratings.sql && test "$(ls app/backend/internal/core/database/migrations/main | tail -1)" = 0338_email_cleared.sql && ! rg -q user_ratings app/backend/internal/core/database/migrations/main)` exits 0: the table comes from the fork series and the main series is untouched.
- [ ] `(rg -q '"user_ratings":\s+"requests"' app/backend/tools/structurecheck/allow.go && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: `requests` owns the table and the structure check passes.
- [ ] `(go test ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/internal/core/database)` exits 0: the three touched packages still pass.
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
| Build the table and store | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->

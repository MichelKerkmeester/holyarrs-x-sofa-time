---
title: "Goal: List tables and store"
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
    packet_pointer: "009-f04-watchlist-and-lists/002-list-tables-store"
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
# Goal: List tables and store

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has three list tables and their store, a deleted person leaves no list behind and a list item follows its Library title.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The three tables come from one new fork file named `<next>_user_lists.sql`, numbered as shared decision 6.2 says. No main migration is added. |
| D2 | `import_run_id` stands on `user_lists` and `user_list_items` only, in the form of shared decision 6.3. |
| D3 | Deleting a person uses explicit deletes, not cascades. Items that person added to lists of others stay, and `shared` becomes 0 where no viewer is left. |
| D4 | Triggers on `titles` keep `title_id` right (shared decision 7.43). |
| D5 | A person has at most one Watchlist, and a list holds one title key once. The database enforces both. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(f=$(ls app/backend/internal/core/database/migrations/fork/*_user_lists.sql) && test "$(rg -c 'CREATE TABLE' $f)" = 3 && test "$(rg -c 'import_run_id INTEGER' $f)" = 2 && test "$(rg -c 'CREATE TRIGGER' $f)" = 3)` exits 0: the migration has three tables, two import columns and three link triggers.
- [ ] `(n=$(rg -o 'func (Test\w+)' -r '$1' app/backend/internal/requests/store_lists_test.go | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/requests -run "^($n)$" -count=1)` exits 0: the store tests for keys, the one Watchlist and title links pass.
- [ ] `(n=$(rg -o 'func (Test\w+)' -r '$1' app/backend/internal/accounts/delete_person_lists_test.go | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/accounts -run "^($n)$" -count=1)` exits 0: a deleted person leaves no list, item or sharing row behind.
- [ ] `(go test ./app/backend/internal/core/database -count=1)` exits 0: the migration rules still hold.
- [ ] `(rg -q '"user_list_people"' app/backend/tools/structurecheck/allow.go && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the tables have an owner and the structure check passes.
- [ ] `rg -q 'soft-removed' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` exits 0: the lesson on cleanup is in the table recipe.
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
| List tables and store | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->

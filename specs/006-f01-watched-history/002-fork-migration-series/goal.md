---
title: "Goal: Fork migration series"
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
    packet_pointer: "006-f01-watched-history/002-fork-migration-series"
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
# Goal: Fork migration series

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can add fork SQL files that run on `holyarrs.db` after the main migrations, with their own bookkeeping, checks and backup.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | No file in `migrations/main` or `migrations/events` changes. Fork steps are booked in `fork_schema_migrations` only. |
| D2 | The order is main, events, fork. The existing `migrate()` runs the fork list. It is not copied. |
| D3 | Whether the database already held data decides the backup, not the fork version. One start takes at most one copy, named like a main copy (shared decision 47). |
| D4 | `0001_fork_schema.sql` holds a comment only. Only this first file has a fixed number. |
| D5 | `core/parts/table_fork.go` is created empty. No route and no screen is added (shared decision 85). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/core/database -run 'TestForkMigrationsRunAfterMain|TestForkStartsAfterMainAndRunsOnce' -count=1 -v) && rg -q '^--- PASS: TestForkMigrationsRunAfterMain ' <<<"$out" && rg -q '^--- PASS: TestForkStartsAfterMainAndRunsOnce ' <<<"$out"` exits 0: fork steps run after main, and only once.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/core/database -run 'TestForkPreUpdateBackup' -count=1 -v) && rg -q '^--- PASS: TestForkPreUpdateBackup ' <<<"$out"` exits 0: a database with data is backed up before fork steps.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/core/database -run 'TestForkBadStepIsUndone|TestForkLoaderRefusals|TestForkNewerDataIsRefused|TestForkChecksAndPragmas' -count=1 -v) && rg -q '^--- PASS: TestForkBadStepIsUndone ' <<<"$out" && rg -q '^--- PASS: TestForkLoaderRefusals ' <<<"$out" && rg -q '^--- PASS: TestForkNewerDataIsRefused ' <<<"$out" && rg -q '^--- PASS: TestForkChecksAndPragmas ' <<<"$out"` exits 0: bad files, bad steps and newer data are refused safely.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/backups -run 'TestForkCopyIsAdopted' -count=1 -v) && rg -q '^--- PASS: TestForkCopyIsAdopted ' <<<"$out"` exits 0: restore adopts a fork backup copy.
- [ ] `(go test ./app/backend/internal/core/database/... -count=1)` exits 0: main migrations still behave as before.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: HolyArrs structure rules still hold.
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
| Fork migration series | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

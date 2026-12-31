---
title: "Goal: Stored month summaries"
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
    packet_pointer: "014-f09-activity-and-wrapped/006-stored-month-summaries"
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
# Goal: Stored month summaries

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Wrapped card of a finished month stays after the plays behind it are erased.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The month is worked out live. A stored row is used only when its sources are gone and the live month has fewer plays (shared decision 62). |
| D2 | Every finished month with plays is stored before playback is cleared, monitoring or watch history goes off, or a server is removed. When storing fails, nothing is erased. |
| D3 | A view with an age limit never writes or reads a row, and the job skips such a person. |
| D4 | A month the person emptied by hand does not come back. |
| D5 | The only new table is `user_month_summaries`, in a fork migration with the next free number. Person delete clears it (shared decisions 3 and 6.2). |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestMonthStore|TestStoreFinishedMonths|TestMonthSource|TestMonthSummaryKid)$' -count=1 -v) && rg -q '^--- PASS: TestMonthStore ' <<<"$out" && rg -q '^--- PASS: TestStoreFinishedMonths ' <<<"$out" && rg -q '^--- PASS: TestMonthSource ' <<<"$out" && rg -q '^--- PASS: TestMonthSummaryKid ' <<<"$out")` exits 0: months are stored unasked, live wins while sources exist and a limited view reads none.
- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestKeepBeforeErase|TestStoredMatchesLive)$' -count=1 -v) && rg -q '^--- PASS: TestKeepBeforeErase ' <<<"$out" && rg -q '^--- PASS: TestStoredMatchesLive ' <<<"$out")` exits 0: all five erasing actions keep the same numbers first.
- [ ] `(rg -q 'user_month_summaries' app/backend/internal/accounts/delete_person_test.go && go test ./app/backend/internal/accounts -count=1)` exits 0: a deleted person leaves no summary.
- [ ] `(test "$(ls app/backend/internal/core/database/migrations/fork/*_user_month_summaries.sql | wc -l)" -eq 1 && go test ./app/backend/internal/core/database/... -count=1 && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: one fork migration applies and the table has its owner.
- [ ] `(rg -q 'keeps its Wrapped card' app/tests/mediaservers/month.spec.ts && rg -q 'erased' app/tests/mediaservers/month.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts)` exits 0: the card stays in a browser and an erased day says so.
- [ ] `(go vet ./...) && rg -q 'stored summary' design-system/pages/viewing-activity/README.md && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: vet is clean and the rule is written down.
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
| Stored month summaries | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

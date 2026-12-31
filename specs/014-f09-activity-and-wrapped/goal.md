---
title: "Goal: Activity and Wrapped"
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
    packet_pointer: "014-f09-activity-and-wrapped"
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
# Goal: Activity and Wrapped

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can look back on their viewing per month and per year, on screen and as an image, and keeps that look back when the plays are erased.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A person reads only their own numbers. What others may see is the profile of topic 013, and it is off until the person turns it on (shared decisions 32 and 81). |
| D2 | An age limit decides what a Kid sees, stored and yearly numbers included (shared decision 87). |
| D3 | One reader, `ProfilePlays`, supplies the plays. A play without a date is in no day, month or year (shared decisions 45 and 123). |
| D4 | Nothing is uploaded or published. A shared image carries no server name or address. |
| D5 | The only new table is `user_month_summaries`. There are no badges or levels here (shared decisions 2 and 115). |
| D6 | A phase that adds or changes a route registers it fully and brings the CLI and its skill up to date (shared decisions 3, 117 and 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-activity-and-wrapped | `001-research-activity-and-wrapped/goal.md` |
| 002-month-read-api | `002-month-read-api/goal.md` |
| 003-your-month-screen | `003-your-month-screen/goal.md` |
| 004-wrapped-card | `004-wrapped-card/goal.md` |
| 005-save-and-share-image | `005-save-and-share-image/goal.md` |
| 006-stored-month-summaries | `006-stored-month-summaries/goal.md` |
| 007-year-and-past-cards | `007-year-and-past-cards/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'my/wrapped' app/tests/mediaservers/month.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts)` exits 0: month, day, Wrapped, image and year work in a browser.
- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestMonthKid|TestMonthDayKid|TestMonthSummaryKid|TestWrappedList)$' -count=1 -v) && rg -q '^--- PASS: TestMonthKid ' <<<"$out" && rg -q '^--- PASS: TestMonthDayKid ' <<<"$out" && rg -q '^--- PASS: TestMonthSummaryKid ' <<<"$out" && rg -q '^--- PASS: TestWrappedList ' <<<"$out")` exits 0: Kid limits hold on every read.
- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestKeepBeforeErase|TestMonthSource)$' -count=1 -v) && rg -q '^--- PASS: TestKeepBeforeErase ' <<<"$out" && rg -q '^--- PASS: TestMonthSource ' <<<"$out")` exits 0: finished months survive an erase without showing older numbers.
- [ ] `(rg -qF 'GET /api/v1/my/wrapped/{year}' app/backend/tools/structurecheck/testdata/route-table.txt && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: module borders and the route table hold.
- [ ] `rg -q 'my/month' sk-cli--holyarrs/references/commands.md && rg -q 'my/wrapped' sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI covers the routes.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 014/007` exits 0: the last phase is verified, after all phases it depends on.
- [ ] `bash fork/check-skills.sh` exits 0: skills meet the standards (decision 143).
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
| Activity and Wrapped | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->

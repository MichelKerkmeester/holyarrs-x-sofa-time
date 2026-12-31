---
title: "Goal: Calendar download status"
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
    packet_pointer: "011-f06-calendar-download-status"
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
# Goal: Calendar download status

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every date in the Calendar says in words what will happen to it, in List, Cards and Month, with only actions that work for the person who looks.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | No new table, column, migration, route, permission, scope or part owner. Only the existing Calendar answer gains fields (phase 005). |
| D2 | Download, Keep up to date and Add show only with Manage library and never to a Kid. Ask shows only with the ask permission. No shown control fails. |
| D3 | Every view reads the entries the page has already filtered for Kid, parts and personal view. No view keeps a second or raw list. |
| D4 | Status words and actions come from `calendar-status.ts` and `CalStatus.svelte`. No second status part is built. |
| D5 | The server `gate_reason` is never sent or shown by the Calendar (shared decision 12). |
| D6 | A phase that changes the screen updates its design system page in the same change and runs the refresh step once (shared decision 96). |
| D7 | No phase of this topic touches the phone tab bar (shared decision 102). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-calendar-download-status | `001-research-calendar-download-status/goal.md` |
| 002-calendar-status-actions | `002-calendar-status-actions/goal.md` |
| 003-waiting-shows-add-ask | `003-waiting-shows-add-ask/goal.md` |
| 004-month-view-count | `004-month-view-count/goal.md` |
| 005-movie-release-gate | `005-movie-release-gate/goal.md` |
| 006-calendar-docs-acceptance | `006-calendar-docs-acceptance/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=calendarstatus --project=calendarmonth --project=calendartoday discover/calendar-status.spec.ts discover/calendar-month.spec.ts discover/calendar-today.spec.ts)` exits 0: status, Month and Today pass in the browser, with roles and phone
- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/calendar-status.test.ts src/lib/discover/calendar-month.test.ts src/lib/discover/CalMonth.test.ts src/lib/discover/calendar.test.ts)` exits 0: status words, rights, counts and view helpers are right
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0: routes, keys and layers still fit the structure rules
- [ ] `test -f app/frontend/src/lib/discover/CalStatus.svelte && test -f app/frontend/src/lib/discover/CalMonth.svelte && ! rg -q 'gate_reason|GateReason' app/frontend/src/lib/discover app/backend/internal/library/calendar.go --glob '!*.test.ts'` exits 0: no server gate sentence reaches the Calendar
- [ ] `(node design-system/scripts/check.mjs)` exits 0: the design system matches the built screen
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 011/006` exits 0: the last phase is verified, with docs and the full check set
- [ ] `bash fork/check-skills.sh` exits 0: every skill still meets the standards (shared decision 143).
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
| Goal authored | Pending | Criteria not yet run by a builder |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->

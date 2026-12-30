---
title: "Goal: Care and writes"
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
    packet_pointer: "005-holyarrs-cli/003-care-and-writes"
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
# Goal: Care and writes

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The general command sends every method, and groups decide what runs at once and what needs a plan and a yes, with dry run, job waiting and long lists.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Writes of `see`, `add` and `control` run at once. Writes of `delete`, `settings`, `approve`, `plugins`, `admin` and of an unknown module change nothing without `--yes <id>`, and end with exit 10. |
| D2 | A plan id works once, for 10 minutes, for the same request and preview only. |
| D3 | A `GET` or `HEAD` needs no yes (shared decision 129), except with `--reveal-to` in one of the five risky groups. |
| D4 | A body with a password, key, token or secret value is refused in `--body` and read only from `--body-file`. |
| D5 | The groups are ported from `mcpkeys/groups.go`. The server does not enforce them for a key, so the program must. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestGroupsMatchRouteGroups' -count=1 -v)" && rg -q '^--- PASS: TestGroupsMatchRouteGroups' <<<"$out"` exits 0: every route has the same group as in HolyArrs
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestPlanSendsNoChange|TestPlanID' -count=1 -v)" && rg -q '^--- PASS: TestPlanSendsNoChange' <<<"$out" && rg -q '^--- PASS: TestPlanID' <<<"$out"` exits 0: a risky write sends no change before its own yes
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestDryRun|TestSecretBody' -count=1 -v)" && rg -q '^--- PASS: TestDryRun' <<<"$out" && rg -q '^--- PASS: TestSecretBody' <<<"$out"` exits 0: a dry run changes nothing and secrets stay out of the command line
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestReadsRunAtOnce' -count=1 -v)" && rg -q '^--- PASS: TestReadsRunAtOnce' <<<"$out"` exits 0: reads run at once and a reveal still needs a yes
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestConfirm|TestWait' -count=1 -v)" && rg -q '^--- PASS: TestConfirm' <<<"$out" && rg -q '^--- PASS: TestWait' <<<"$out"` exits 0: the second confirm call and job waiting work
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestPaging|TestUploadAndReveal' -count=1 -v)" && rg -q '^--- PASS: TestPaging' <<<"$out" && rg -q '^--- PASS: TestUploadAndReveal' <<<"$out"` exits 0: long lists, uploads and private answer files work
- [ ] `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` exits 0: the earlier phase still passes and the code vets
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
| Phase | Pending | Not built yet |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

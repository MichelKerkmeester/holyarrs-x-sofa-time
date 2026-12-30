---
title: "Goal: Everyday library commands"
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
    packet_pointer: "005-holyarrs-cli/005-everyday-library"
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
# Goal: Everyday library commands

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Short commands find titles, show them, add and ask for them, decide requests, search now and delete, on a released HolyArrs.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `add` never picks a title from a name. It lists up to 10 choices with their ids, sends nothing and ends with exit 2. |
| D2 | `delete` first reads the server plan with `apply` false and ends with exit 10. It sends `apply` true only after the yes. |
| D3 | `asks approve` and `asks turn-down` wait for the yes. |
| D4 | A body holds only the fields the person set, so the server default holds for search on add. |
| D5 | This phase has no command for watched marks or lists. The features bring them (shared decision 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestDelete' -count=1 -v)" && rg -q '^--- PASS: TestDelete' <<<"$out"` exits 0: no title is deleted before the yes
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestAsks' -count=1 -v)" && rg -q '^--- PASS: TestAsks' <<<"$out"` exits 0: a request is decided only after the yes
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestAdd|TestAsk$' -count=1 -v)" && rg -q '^--- PASS: TestAdd' <<<"$out" && rg -q '^--- PASS: TestAsk \(' <<<"$out"` exits 0: add and ask send the chosen id and never guess from a name
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestFind|TestLibrary|TestSearchNow' -count=1 -v)" && rg -q '^--- PASS: TestFind' <<<"$out" && rg -q '^--- PASS: TestLibrary' <<<"$out" && rg -q '^--- PASS: TestSearchNow' <<<"$out"` exits 0: find, library, title and search now work
- [ ] `bash fork/holyarrs-cli/check-release.sh` exits 0: the new commands name real and open routes
- [ ] `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` exits 0: the program still vets and passes its tests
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

---
title: "Goal: Everyday activity commands"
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
    packet_pointer: "005-holyarrs-cli/006-everyday-activity"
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
# Goal: Everyday activity commands

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Short commands show and handle downloads, calendar, history, watched, messages, jobs and health, on a released HolyArrs.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `downloads remove` and `health run` wait for the yes. `downloads pause`, `downloads resume` and `messages read` run at once. |
| D2 | `calendar` shows timed episodes in the time zone of this computer, and other items on their air day. |
| D3 | `watched` only reads. Marks come with the feature (shared decision 122). |
| D4 | Release names and messages are printed as data. The program never acts on their text. |
| D5 | Every command uses only routes of the released HolyArrs, through the gate of phase 003. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestDownloads' -count=1 -v)" && rg -q '^--- PASS: TestDownloads' <<<"$out"` exits 0: a download is removed only after the yes
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestCalendar|TestHistory|TestWatched' -count=1 -v)" && rg -q '^--- PASS: TestCalendar' <<<"$out" && rg -q '^--- PASS: TestHistory' <<<"$out" && rg -q '^--- PASS: TestWatched' <<<"$out"` exits 0: calendar, history and watched read and show correctly
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestMessages' -count=1 -v)" && rg -q '^--- PASS: TestMessages' <<<"$out"` exits 0: messages show unread first and can be marked read
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestJobsAndHealth' -count=1 -v)" && rg -q '^--- PASS: TestJobsAndHealth' <<<"$out"` exits 0: jobs and health show plain states and health run waits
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

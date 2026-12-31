---
title: "Goal: Own marks in Up next"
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
    packet_pointer: "008-f03-up-next/008-up-next-own-marks"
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
# Goal: Own marks in Up next

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Up next counts everything a person watched, so their own marks move a show on even when watch history is off.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Plays come only from `ProfilePlays`, read before the watch history switch. The direct reads of watch tables go. |
| D2 | Only visible show plays of Library titles outside season 0 count. With history off, `enabled` stays false and an own play sets `linked` true. |
| D3 | A play without a date counts as watched and never sets `last_watched_at` (shared decision 123). |
| D4 | No table, route or answer field is added, and no user id is taken from the request. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out=$(go test ./app/backend/internal/mediaservers -run 'TestUpNext' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextOwnPlayWithHistoryOn" <<<"$out" && rg -q -e "^--- PASS: TestUpNextOwnPlayWhenHistoryOff" <<<"$out" && rg -q -e "^--- PASS: TestUpNextHiddenRules" <<<"$out" && rg -q -e "^--- PASS: TestUpNextDedupeOwnAndSynced" <<<"$out"` exits 0: own, hidden and synced plays count right.
- [ ] `out=$(go test ./app/backend/internal/mediaservers -run 'TestUpNext' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextOwnMarksKidAndRemoved" <<<"$out" && rg -q -e "^--- PASS: TestUpNextOwnMarksPerPerson" <<<"$out"` exits 0: Kid limits hold and nobody reads the marks of another.
- [ ] `out=$(go test ./app/backend/internal/mediaservers -run 'TestUpNext' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextOwnPlayEpisodeOrder" <<<"$out" && rg -q -e "^--- PASS: TestUpNextOwnMarksLinkedFlag" <<<"$out" && rg -q -e "^--- PASS: TestUpNextUndated" <<<"$out"` exits 0: episode order, the linked flag and undated plays hold.
- [ ] `rg -q 'ProfilePlays\(' app/backend/internal/mediaservers/store_upnext.go && ! rg -q 'watched_local|watch_state|user_plays|user_unwatched' app/backend/internal/mediaservers/store_upnext.go` exits 0: there is one reader and no direct SQL on plays.
- [ ] `rg -q 'ProfilePlays\(' app/backend/internal/mediaservers/store_upnext.go && (go test ./app/backend/internal/mediaservers/...)` exits 0: the media server tests still pass.
- [ ] `rg -q 'ProfilePlays\(' app/backend/internal/mediaservers/store_upnext.go && (go test -tags structure ./app/backend/tools/structurecheck)` exits 0: no code border is broken.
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
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->

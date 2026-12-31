---
title: "Goal: Pictures of all parts"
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
    packet_pointer: "002-holyarrs-design-system/014-part-gallery-pictures"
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
# Goal: Pictures of all parts

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A reader sees each of the 91 shared parts drawn with sample content, in light and dark on desktop and phone.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The preview lives under `design-system/preview/`. No app route or app part is added or changed. |
| D2 | It needs no HolyArrs server. A server call without sample data fails, and a request outside `127.0.0.1` is blocked and fails. |
| D3 | Each part has one gallery PNG under 2 MB that holds the four views. A part that draws nothing fails unless its fixture says why. |
| D4 | This phase is built after phase 005 and before phase 006. |
| D5 | Every part of the manifest has a picture. The picture shows each variant and each state the part has, such as rest, hover, pressed, focused, disabled, busy, chosen, error and empty, with a label. One row stands for a variant and one column for a state. A part may have more than one picture. |
| D6 | Parts that show a title, a person or an album use the real, well-known ones of phase 005. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs)` exits 0: fixture coverage, blocked requests, failed draws and stale parts are tested
- [ ] `(test "$(node design-system/scripts/part-preview.mjs --list)" = "parts 91 fixtures 91")` exits 0: every part has a fixture
- [ ] `(node -e "const p=require('./design-system/pictures.json').pictures;if(p.filter(x=>x.kind==='part').length!==91)process.exit(1)" && node design-system/scripts/capture-screenshots.mjs --check)` exits 0: 91 part pictures are recorded and current
- [ ] `test "$(find design-system/components -name '*.png' -size -2048k | wc -l | tr -d ' ')" = "91"` exits 0: each gallery is a file under 2 MB
- [ ] `rg -q 'looked at' specs/002-holyarrs-design-system/014-part-gallery-pictures/implementation-summary.md` exits 0: a look at the galleries is recorded
- [ ] `rg -q 'part-preview' sk-code--holyarrs/references/browser-tests.md` exits 0: the code skill names the preview
- [ ] `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0: the folder exists and no file of HolyArrs 1.4.26 under app/backend, app/frontend, docs, deploy changed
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
| Part pictures | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| D5 and D6 added, 2026-12-30 | The owner asked for a picture of every part with all its states, in the form of the Transcriber galleries, and for real content. |
<!-- /ANCHOR:log -->

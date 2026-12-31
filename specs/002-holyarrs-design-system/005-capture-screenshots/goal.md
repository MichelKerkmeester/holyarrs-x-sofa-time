---
title: "Goal: Capture screenshot pipeline"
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
    packet_pointer: "002-holyarrs-design-system/005-capture-screenshots"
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
# Goal: Capture screenshot pipeline

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A reader sees every route in light and dark on desktop and phone, and a check proves whether each picture is still current.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Pictures come from the throwaway install in `app/tests/.tmp-design-system` with fake outside services. A capture against a `HA_URL` that is not loopback exits 2. |
| D2 | `--check` reads files and hashes only. It starts no server and writes nothing. |
| D3 | Each route has four pictures at 1440x900 and 390x844, none over 2 MB. A page that does not settle in 20 seconds fails by name. |
| D4 | A source hash covers the route files, their local imports and `tokens.css`, not the layouts. A layout change needs a manual recapture. |
| D5 | The titles, posters, people and music in the pictures are real and well known. The accounts, requests, plays, folders, addresses and settings are made up. Nothing comes from the library or the history of the owner. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_capture_screenshots.mjs)` exits 0: hashes, stale pictures, redirects, loading stand-ins and the local-only guard are tested
- [ ] `(node design-system/scripts/capture-screenshots.mjs --check)` exits 0: no picture is missing or stale
- [ ] `(node -e "const p=require('./design-system/pictures.json').pictures.filter(x=>x.kind==='page');const v=[...new Set(p.map(x=>x.viewport))].sort().join();if(p.length!==356||v!=='1440x900,390x844')process.exit(1)")` exits 0: 356 page pictures stand at the two sizes
- [ ] `test "$(find design-system/pages -path '*/screenshots/desktop-light.png' | wc -l | tr -d ' ')" = "89"` exits 0: all 89 routes are pictured
- [ ] `rg -q 'looked at' specs/002-holyarrs-design-system/005-capture-screenshots/implementation-summary.md` exits 0: a look at the pictures is recorded
- [ ] `rg -q 'capture-screenshots' sk-code--holyarrs/references/browser-tests.md` exits 0: the code skill names the capture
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
| Capture pipeline | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| D5 added, 2026-12-30 | The owner asked for real movies in place of coloured fields, with personal data and settings hidden. |
<!-- /ANCHOR:log -->

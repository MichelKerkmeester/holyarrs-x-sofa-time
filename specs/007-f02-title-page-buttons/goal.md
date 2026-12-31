---
title: "Goal: Title page buttons"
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
    packet_pointer: "007-f02-title-page-buttons"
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
# Goal: Title page buttons

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every action for a title stands in one labelled row on its page and changes as soon as it is pressed, and counts of episodes mean aired episodes.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Only this topic changes `TitlePage.svelte`. Later features get `firstScore`, `titleActions` and `titleExtras` only (shared 24, 40). |
| D2 | Watched marks go through feature 1's plays client, store and tick. No second one exists (shared 65). |
| D3 | A show is finished on a Library card only when all aired episodes are watched and on the server (shared 103, 126). |
| D4 | No table, migration, route or permission is added. Old-app answers keep their values and shape. |
| D5 | Marking watched, lists and favourite never start a download. |
| D6 | A person, Kid or adult, sees no control or file link they may not use. |
| D7 | Design system and code skill change in the same piece of work as the screen (shared 73). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-title-page-buttons | `001-research-title-page-buttons/goal.md` |
| 002-download-labels-check-releases | `002-download-labels-check-releases/goal.md` |
| 003-movie-download-add-sheet | `003-movie-download-add-sheet/goal.md` |
| 004-season-cards-episode-rows | `004-season-cards-episode-rows/goal.md` |
| 005-watched-progress-episode-ticks | `005-watched-progress-episode-ticks/goal.md` |
| 006-mark-watched-sheet | `006-mark-watched-sheet/goal.md` |
| 007-change-watched-date | `007-change-watched-date/goal.md` |
| 008-lists-and-favourite-buttons | `008-lists-and-favourite-buttons/goal.md` |
| 009-phone-bar-and-polish | `009-phone-bar-and-polish/goal.md` |
| 010-aired-count-everywhere | `010-aired-count-everywhere/goal.md` |
| 011-aired-count-home-calendar | `011-aired-count-home-calendar/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: title page buttons work in the browser.
- [ ] `(npm --prefix app/frontend run e2e -- --project=airedcount shows/aired-count.spec.ts)` exits 0: Library counts use aired episodes.
- [ ] `(npm --prefix app/frontend run e2e -- --project=kid whole-app/kid.spec.ts)` exits 0: Kid limits still hold.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged' -count=1 -v)" && rg -q '^--- PASS: TestPinArrAnswerShapes' <<<"$out" && rg -q '^--- PASS: TestOldAppCountsUnchanged' <<<"$out"` exits 0: old-app counts are unchanged.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: structure and line caps hold.
- [ ] `(node design-system/scripts/check.mjs)` exits 0: design system matches the screens.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 007/011 && bash fork/check-skills.sh` exits 0: the last phase is verified, and every skill still meets the standards.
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
| Topic | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
| None | |
<!-- /ANCHOR:log -->

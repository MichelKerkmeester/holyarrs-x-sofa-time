---
title: "Goal: Sofa Time file picker screen"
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
    packet_pointer: "010-f05-import-history/008-sofa-time-file-picker"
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
# Goal: Sofa Time file picker screen

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A person can choose a Sofa Time export on the import page and sees what was found, what is left out and a clear error for a bad file.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The Sofa Time card stands first and works while watch history is off. |
| D2 | The browser never reads the file. It sends it as form field `file`, and a file over 16 MiB is refused before the upload. |
| D3 | An error shows a localized message, never raw server text, and keeps the earlier preview. |
| D4 | A reload of the check step or a 410 leads back to a file choice, never to an empty check step. |
| D5 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `test -f app/frontend/src/lib/historyimport/FilePick.svelte && test -f app/frontend/src/lib/historyimport/FileNotes.svelte && (npm --prefix app/frontend run test -- src/lib/historyimport/historyimport.test.ts)` exits 0: file sheet and notes exist, and form field, size limit, double choice and error words are right.
- [ ] `rg -q 'Sofa Time' app/tests/import-history/import-history.spec.ts && (npm --prefix app/frontend run e2e -- --project=import-history)` exits 0: file choice, file notes, bad file, reload and 410 work in a browser.
- [ ] `rg -q 'settings/import-history' app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: file sheet passes phone audit.
- [ ] `(node design-system/scripts/check.mjs)` exits 0: design system matches interface.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build)` exits 0: types, lint, build and banned words pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG
<!-- FILL: Record each step with its command output. Keep this table current. GOOD: T001 Done. `ls logs/archive | wc -l` printed 3. WEAK: Progress is good. -->

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Sofa Time file picker screen | Pending | |
<!-- /ANCHOR:log -->

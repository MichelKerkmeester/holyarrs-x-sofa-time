---
title: "Goal: Full guided import page"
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
    packet_pointer: "010-f05-import-history/006-full-guided-page"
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
# Goal: Full guided import page

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A person can choose parts on the check step, follow the run, see what came across and undo it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The page writes only through run start and Undo. It calls no search, add, download or Request route. |
| D2 | A `failed` run never shows `Your history is in`. It shows the errors and `Try again`, with Undo only when rows came across. |
| D3 | The step `preview` becomes `check` and `PreviewSummary.svelte` is deleted, with no alias. |
| D4 | This phase builds no `Stop` button and no `Your watchlist` choice. Phase 011 does. |
| D5 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `test -f app/frontend/src/lib/historyimport/PreviewStep.svelte && test -f app/frontend/src/lib/historyimport/RunProgress.svelte && test -f app/frontend/src/lib/historyimport/DoneUndo.svelte && test ! -e app/frontend/src/lib/historyimport/PreviewSummary.svelte` exits 0: three new step components replace PreviewSummary.svelte.
- [ ] `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0: start, progress, reload, done, Undo, failed run and no-download assertion work.
- [ ] `(npm --prefix app/frontend run test -- src/lib/historyimport/historyimport.test.ts)` exits 0: parts, percent, step addresses and undo rules are right.
- [ ] `rg -q 'historyImport' 'app/frontend/src/routes/(frame)/bell-words.ts' && (npm --prefix app/frontend run test -- bell-words)` exits 0: history_import bell message has a title of its own.
- [ ] `rg -q 'settings/import-history' app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: import-history passes phone audit.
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
| Full guided import page | Pending | |
<!-- /ANCHOR:log -->

---
title: "Goal: Guided import page and preview counts"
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
    packet_pointer: "010-f05-import-history/003-guided-preview-shell"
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
# Goal: Guided import page and preview counts

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A signed-in adult can open Bring in your history, sign in to Simkl or Trakt with a short code and see what was found.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | After sign-in the person's Bring in what I watch elsewhere switch goes on and the page says so. If it was on, nothing is sent (shared decision 35). |
| D2 | While the owner switch is off, both source cards and Continue are disabled. Only a person who may change settings gets a link. |
| D3 | The code link opens only a `simkl.com` or `trakt.tv` address. Closing the sheet stops the polling. |
| D4 | This phase shows no Sofa Time card and starts no import. |
| D5 | Message keys use the prefix `historyimport.` (shared decision 28). |
| D6 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0: sign-in, preview counts, history off and blocked states work in a browser.
- [ ] `(npm --prefix app/frontend run test -- src/lib/historyimport/historyimport.test.ts)` exits 0: helper functions, state words and address fallback are right.
- [ ] `rg -q 'settings/import-history' app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: phone audit covers and passes import-history.
- [ ] `(go test ./app/backend/internal/core/parts/... -count=1) && rg -q 'settings/import-history' app/backend/internal/core/parts/table_fork.go` exits 0: import-history has a screen owner.
- [ ] `(node design-system/scripts/check.mjs)` exits 0: design system matches interface.
- [ ] `(npm --prefix app/frontend run build)` exits 0: build and banned word check pass.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: structure check passes.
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
| Guided import page and preview counts | Pending | |
<!-- /ANCHOR:log -->

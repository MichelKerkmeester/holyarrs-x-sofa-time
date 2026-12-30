---
title: "Goal: Frontend references"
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
    packet_pointer: "001-holyarrs-code-skill/004-frontend-references"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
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
# Goal: Frontend references

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can read cited frontend rules for modules, state, routes, messages, tokens, right to left, accessibility and tests.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Seven files under `references/frontend/`, each at version `1.0.0.0`. |
| D2 | Upstream source is what gets cited. `design-system/` is only named as the companion folder. |
| D3 | A change to a screen or shared rule updates that folder and the skill in the same piece of work (shared decision 73). |
| D4 | A count stands beside the command that counted it, taken from 1.4.26: 62 English message files and 15,591 keys. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for f in fork/sk-code--holyarrs/references/frontend/{architecture-and-modules,state-and-runes,routes-and-guards,i18n-and-messages,ui-tokens-rtl-a11y,testing-and-checks,traps-and-release-moves}.md; do rg -qx 'version: 1.0.0.0' "$f" || exit 1; done` exits 0: all seven references exist.
- [ ] `set -o pipefail; for f in fork/sk-code--holyarrs/references/frontend/{architecture-and-modules,state-and-runes,routes-and-guards,i18n-and-messages,ui-tokens-rtl-a11y,testing-and-checks,traps-and-release-moves}.md; do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/frontend/{architecture-and-modules,state-and-runes,routes-and-guards,i18n-and-messages,ui-tokens-rtl-a11y,testing-and-checks,traps-and-release-moves}.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: every reference cites lines that exist.
- [ ] `rg -qF -- 'MAX_CORE_FILES' fork/sk-code--holyarrs/references/frontend/architecture-and-modules.md && rg -qF -- '15,591' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && rg -qF -- 'page-words' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && rg -qF -- 'pack-lang' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && rg -qF -- 'tokens.css' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && rg -qF -- 'WCAG 2.2' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && rg -qF -- 'testMatch' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md && rg -qF -- 'phone-audit' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` exits 0: the main rules and counts are named.
- [ ] `rg -qF -- 'design-system/' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md && rg -qF -- 'same piece of work' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md` exits 0: the sync rule is written.
- [ ] `for n in frontend/{architecture-and-modules,state-and-runes,routes-and-guards,i18n-and-messages,ui-tokens-rtl-a11y,testing-and-checks,traps-and-release-moves}.md; do rg -qF "$n" fork/sk-code--holyarrs/ROUTER.md || exit 1; done` exits 0: the router leads to all seven.
- [ ] `for f in fork/sk-code--holyarrs/references/frontend/{architecture-and-modules,state-and-runes,routes-and-guards,i18n-and-messages,ui-tokens-rtl-a11y,testing-and-checks,traps-and-release-moves}.md; do test -s "$f" && ! rg -q '\x{2014}' "$f" || exit 1; done` exits 0: no reference holds an em dash.
- [ ] `set -o pipefail; rg -qx 'name: sk-code-holyarrs' fork/sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: contract, detection and clean HolyArrs still hold.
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
| Frontend references | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

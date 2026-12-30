---
title: "Goal: Export tokens and write the token guide"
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
    packet_pointer: "002-holyarrs-design-system/003-token-export-and-guide"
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
# Goal: Export tokens and write the token guide

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can read every theme token of HolyArrs from a generated `tokens.json` and learn from a guide how tokens, aliases and theme overrides work.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The export holds 186 tokens and 362 declarations. Comments are stripped before counting, so the name in the comment is not counted. |
| D2 | `--check` and `--diff` write nothing and exit 1 on any changed token. `--apply` writes only `tokens.json`. |
| D3 | An unknown selector block or broken CSS exits 1 and is named. No token is left out silently. |
| D4 | The export gives no description per token. The guide states that `--on-accent` is `#fff` in system dark and `#000000` in explicit dark. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_tokens_export.mjs)` exits 0: parser, modes, aliases, looks, unknown selectors and diffs are tested
- [ ] `(test "$(node design-system/scripts/tokens-export.mjs --check)" = "tokens check: ok (186 tokens, 362 declarations)")` exits 0: the export matches the token source in full
- [ ] `(node design-system/scripts/tokens-export.mjs --diff)` exits 0: no value differs between source and export
- [ ] `for w in data-theme data-look data-press data-reveal theme-file schema.json on-accent; do rg -qF -- "$w" design-system/guides/tokens.md || exit 1; done` exits 0: the guide explains themes, looks and state hooks
- [ ] `test -f design-system/guides/tokens.md && test -f design-system/tokens/README.md && ! rg -q '—|;|Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections' design-system/guides/tokens.md design-system/tokens/README.md` exits 0: the token documents keep the word and punctuation rules
- [ ] `rg -q 'design-system/guides/tokens.md' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` exits 0: the code skill points at the guide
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
| Token export and guide | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

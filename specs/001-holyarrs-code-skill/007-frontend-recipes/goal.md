---
title: "Goal: Frontend recipes"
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
    packet_pointer: "001-holyarrs-code-skill/007-frontend-recipes"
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
# Goal: Frontend recipes

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has copy-ready recipes for pages, modules, messages, state, tokens, shared parts and tests.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Seven recipes under `references/recipes/frontend/`, for recurring tasks only. |
| D2 | The page, token and shared part recipes run `node design-system/scripts/check.mjs` (shared decision 14). |
| D3 | A new page has loading, empty and error states, a retry, and focus that returns after a sheet closes. |
| D4 | A new page is in the phone audit list or in `notAudited` with a reason, and in the screen owners (shared decision 63). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; for f in sk-code--holyarrs/references/recipes/frontend/{add-a-page,add-a-module,add-messages,add-state,change-token-or-rtl,add-ui-part,add-test}.md; do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/frontend/{add-a-page,add-a-module,add-messages,add-state,change-token-or-rtl,add-ui-part,add-test}.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: all seven recipes exist and cite lines that exist.
- [ ] `rg -qF -- 'structure-graph' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'phone-audit' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'notAudited' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'messages/en' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'core/parts' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'loading' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'focus' sk-code--holyarrs/references/recipes/frontend/add-a-page.md && rg -qF -- 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/add-a-page.md` exits 0: a new page passes its owners and states.
- [ ] `rg -qF -- 'index.ts' sk-code--holyarrs/references/recipes/frontend/add-a-module.md && rg -qF -- 'LAYER' sk-code--holyarrs/references/recipes/frontend/add-a-module.md && rg -qF -- 'routeModule' sk-code--holyarrs/references/recipes/frontend/add-a-module.md && rg -qF -- 'page-words.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md && rg -qF -- 'pack-lang.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md && rg -qF -- 'server-words.mjs' sk-code--holyarrs/references/recipes/frontend/add-messages.md && rg -qF -- 'onSignedOut' sk-code--holyarrs/references/recipes/frontend/add-state.md && rg -qF -- 'SvelteSet' sk-code--holyarrs/references/recipes/frontend/add-state.md && rg -qF -- 'vi.fn' sk-code--holyarrs/references/recipes/frontend/add-state.md` exits 0: module, message and state rules are named.
- [ ] `rg -qF -- 'tokens.css' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md && rg -qF -- 'noSidewaysScroll' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md && rg -qF -- 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/change-token-or-rtl.md && rg -qF -- 'ui-usage' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -qF -- 'Button' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -qF -- 'Sheet' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -qF -- 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -qF -- 'testMatch' sk-code--holyarrs/references/recipes/frontend/add-test.md && rg -qF -- 'axe' sk-code--holyarrs/references/recipes/frontend/add-test.md && rg -qF -- 'test:e2e:phone-audit' sk-code--holyarrs/references/recipes/frontend/add-test.md` exits 0: style, shared part and test rules are named.
- [ ] `for n in {add-a-page,add-a-module,add-messages,add-state,change-token-or-rtl,add-ui-part,add-test}.md; do rg -qF "$n" sk-code--holyarrs/ROUTER.md || exit 1; done` exits 0: the router leads to all seven.
- [ ] `test -s sk-code--holyarrs/references/recipes/frontend/add-test.md && x=$(find sk-code--holyarrs -name 'feature-*') && test -z "$x"` exits 0: no recipe for a single feature exists.
- [ ] `set -o pipefail; rg -qx 'name: sk-code-holyarrs' sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: contract, detection and clean HolyArrs still hold.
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
| Frontend recipes | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->

---
title: "Goal: Phone Download bar and final polish"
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
    packet_pointer: "007-f02-title-page-buttons/009-phone-bar-and-polish"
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
# Goal: Phone Download bar and final polish

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Phone title pages keep the main action in a bottom bar, the rest of the page stands as in the concept pictures, and the finished page passes the display and accessibility checks.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The bar shows up to 767px only and hides the tab bar through `data-title-phone-bar` and a plain CSS rule, with no `:has`. |
| D2 | The main slot holds the hero row's first action. A person with no such action gets no bar and keeps the tab bar. |
| D3 | The bar uses the same stores and actions as the hero, so one press opens one sheet. |
| D4 | Where to watch shows the names in `info.streaming` with `Subscription`, with no logo and no extra request. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/discover/TitlePhoneBar.test.ts) && (npm --prefix app/frontend run test -- src/lib/discover/TitleSidePanel.test.ts) && (npm --prefix app/frontend run test -- src/lib/discover/TitleDownloadButton.test.ts)` exits 0: bar, side panel and download fill are right.
- [ ] `rg -q title-phone-bar app/tests/discover/title-page-buttons.spec.ts && rg -q axe app/tests/discover/title-page-buttons.spec.ts && (npm --prefix app/frontend run e2e -- --project=titlebuttons discover/title-page-buttons.spec.ts)` exits 0: bar, RTL, themes and axe pass on the title page.
- [ ] `(npm --prefix app/frontend run e2e -- --project=a11y whole-app/a11y.spec.ts) && (npm --prefix app/frontend run e2e -- --project=phone whole-app/phone.spec.ts)` exits 0: the app still passes accessibility and phone checks.
- [ ] `rg -q title-phone-bar app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the phone audit covers a title page.
- [ ] `rg -q data-title-phone-bar 'app/frontend/src/routes/(frame)/AppShell.svelte' && ! rg -q ':has\(' 'app/frontend/src/routes/(frame)/AppShell.svelte' && (npm --prefix app/frontend run test -- 'src/routes/(frame)/topbar-state.test.ts')` exits 0: the tab bar is hidden the agreed way.
- [ ] `test "$(wc -l < app/frontend/src/lib/discover/TitlePage.svelte)" -lt 800 && (npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the page fits the cap and types, lint and structure pass.
- [ ] `(node design-system/scripts/check.mjs) && rg -q TitlePhoneBar sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` exits 0: design system and recipe record the bar.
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
| Phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
| None | |
<!-- /ANCHOR:log -->

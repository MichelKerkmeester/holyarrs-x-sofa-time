---
title: "Goal: Download actions and panel"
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
    packet_pointer: "008-f03-up-next/007-download-ask-and-panel"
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
# Goal: Download actions and panel

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can download or ask for a missing next episode from the Watch pages and can follow the running downloads beside the list.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Download shows only with `manage_library`. A member without it and a Kid see none. |
| D2 | Ask shows only with `ask` and without `manage_library`, for a missing episode that is not kept up to date. It asks for that one episode with raw numbers and `follow` true, and sends nothing without a usable id. |
| D3 | `nextKind` alone decides what is missing, so a fetching episode is never offered again. |
| D4 | No new route or table. The panel is on `/watch` only, hides when empty and shows the show `title`, never the release `name`. |
| D5 | A download event rereads downloads at most once every 3 seconds, and Up next only on a state change. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-download.spec.ts)` exits 0: rights, the calls, the bulk banner and the panel work.
- [ ] `rg -q 'missingEpisodes' app/frontend/src/lib/mediafiles/watch-view.test.ts && (npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts)` exits 0: a fetching episode never counts as missing.
- [ ] `rg -q 'DownloadingPanel' app/frontend/src/routes/watch/+page.svelte && test -f app/frontend/src/routes/watch/up-next/+page.svelte && ! rg -q 'DownloadingPanel' app/frontend/src/routes/watch/up-next/+page.svelte` exits 0: the panel stands on `/watch` only.
- [ ] `test -f app/frontend/src/lib/mediafiles/DownloadingPanel.svelte && (npm --prefix app/frontend run check) && (npm --prefix app/frontend run test)` exits 0: types, structure rules and page words stay green.
- [ ] `test -f app/tests/upnext/watch-download.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the actions and the panel hold on a phone.
- [ ] `rg -q 'Downloading' design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the panel.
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
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->

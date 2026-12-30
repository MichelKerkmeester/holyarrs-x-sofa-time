---
title: "Goal: Movies to watch and header buttons"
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
    packet_pointer: "008-f03-up-next/010-watch-tab-and-movies"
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
# Goal: Movies to watch and header buttons

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Watch page also shows the movies on the Watchlist, gives the header show its buttons and lets a search match list names.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Movies come from the Watchlist only, in its order, the first six on desktop. A dropped movie is neither shown nor counted (shared decision 127). |
| D2 | Download is one tap (shared decision 30). People who may only ask see Request. A movie that is not out has no Download. |
| D3 | The header download and Check releases show only with `manage_library`. |
| D4 | No backend work, and no second list, favourite or add client. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=watch watch-tab-movies.spec.ts)` exits 0: panel, header buttons, phone sections, list search and the menu sheet work.
- [ ] `(npm --prefix app/frontend run test -- src/lib/requests/watch-movies.test.ts)` exits 0: movies that are not out or dropped are handled.
- [ ] `test -f app/frontend/src/lib/requests/watch-movies.test.ts && (npm --prefix app/frontend run check) && (npm --prefix app/frontend run test) && (npm --prefix app/frontend run build)` exits 0: types, structure rules and the build stay green.
- [ ] `test -f app/tests/upnext/watch-tab-movies.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the new blocks hold on a phone.
- [ ] `rg -q 'Movies to watch' design-system/pages/watch/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the panel.
- [ ] `test -f app/frontend/src/lib/requests/MoviesToWatch.svelte && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: the code skill cites real lines.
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

---
title: "Goal: Watched history page"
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
    packet_pointer: "006-f01-watched-history/009-watched-history-page"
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
# Goal: Watched history page

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person opens Watched history, sees plays by local day with their sources, and can change a date, watch again or remove an entry.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The page stands at `/settings/watched-history` with one row in the profile settings. It adds no menu entry and no backend route. |
| D2 | Days follow the viewer's time zone. A play without a date stands only behind `Date unknown`. |
| D3 | Every read and write goes through the plays helpers. The page and the entry menu call no play route themselves. |
| D4 | Changing the date of a synced play adds an own play and hides the synced one. Watched again hides nothing. |
| D5 | The download label of the show panel only links to the title page. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/mediafiles/history.test.ts)` exits 0: days, counts, next episode numbers and undated plays are right.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=plays mediafiles/watched-history.spec.ts)` exits 0: day list, menu, Undo and empty states work in a real browser.
- [ ] `rg -q '"/settings/watched-history"' app/backend/internal/core/parts/table_screens.go && (go test ./app/backend/internal/core/parts -count=1)` exits 0: `/settings/watched-history` has a screen owner.
- [ ] `test -f 'app/frontend/src/routes/settings/watched-history/+page.svelte' && test -f app/frontend/src/lib/mediafiles/EntryMenu.svelte && ! rg -q '/my/plays|/my/unwatched' 'app/frontend/src/routes/settings/watched-history/+page.svelte' app/frontend/src/lib/mediafiles/EntryMenu.svelte` exits 0: there is no second play client.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit -- whole-app/phone-audit.spec.ts) && rg -q '/settings/watched-history' app/tests/whole-app/phone-audit.spec.ts` exits 0: Watched history fits a phone screen.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && node app/frontend/scripts/page-words.mjs)` exits 0: types, lint and visible-word checks pass.
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: page docs, pictures and code skill match HolyArrs.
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
| Watched history page | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

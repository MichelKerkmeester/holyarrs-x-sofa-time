---
title: "Goal: Episode tick on show cards"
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
    packet_pointer: "006-f01-watched-history/006-episode-tick"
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
# Goal: Episode tick on show cards

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can tick an aired episode of a Library show as watched today and undo it, and the mark is still there after a reload.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A tick shows only on an aired episode of a title in the Library. It sends TMDB or source numbers, never display numbers. |
| D2 | A tick sends no `watched_at`. It runs one write at a time and changes only after the server answered. |
| D3 | Every untick has an Undo with the old date and `import_run_id`, or `date_unknown` when there was no date (shared decisions 42 and 123). |
| D4 | The finished signal comes only for a movie or the last aired episode of a finished season (shared decision 125). |
| D5 | No backend file changes. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The concept pictures and examples are the start. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0: keys, numbers, Undo, failures and finished signals hold.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=plays mediafiles/plays.spec.ts)` exits 0: tick, reload, Undo, a second person and watch history off work in a real browser.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass.
- [ ] `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: design system and code skill match HolyArrs.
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
| Episode tick on show cards | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

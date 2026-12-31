---
title: "Goal: Personal ratings"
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
    packet_pointer: "012-f07-personal-ratings"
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
# Goal: Personal ratings

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every person keeps their own scores for shows, seasons and movies, and is helped to give them.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A score and its note are private. No route takes a user id, and public readers never get the note. |
| D2 | A Kid sees and scores only titles the Kid may see (shared decision 87). |
| D3 | An Undo puts a score back as it was, with its `import_run_id` (shared decisions 74 and 77). |
| D4 | `TitlePage.svelte` gets nothing from this topic. It uses the places of shared decision 40. |
| D5 | A change of screens, routes or rules updates the design system, code skill and CLI in the same piece of work (shared decision 122). No push without the owner's word (shared decision 120). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-personal-ratings | `001-research-personal-ratings/goal.md` |
| 002-ratings-table-store | `002-ratings-table-store/goal.md` |
| 003-ratings-api | `003-ratings-api/goal.md` |
| 004-score-tile-and-sheet | `004-score-tile-and-sheet/goal.md` |
| 005-still-to-rate | `005-still-to-rate/goal.md` |
| 006-rating-prompt | `006-rating-prompt/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(ls app/tests/requests/ratings.spec.ts app/tests/requests/still-to-rate.spec.ts app/tests/requests/rating-prompt.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=ratings)` exits 0: every browser test of the feature passes.
- [ ] `(set -o pipefail; test "$(go test ./app/backend/internal/requests -run '^(TestRatingKidFiltering|TestRatingsForProfileHidesNotesAndRejectsInactivePeople|TestRatingHistoryAndOwnRows)$' -count=1 -v | rg -c '^--- PASS: ')" = 3 && test "$(go test ./app/backend/internal/accounts -run '^(TestDeletedPersonRatingsAreRemoved)$' -count=1 -v | rg -c '^--- PASS: ')" = 1)` exits 0: Kid filter, note privacy, own rows and person delete hold.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure check passes.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0: the web app checks pass.
- [ ] `(node design-system/scripts/check.mjs)` exits 0: the design system matches the app.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 012/006` exits 0: the last phase is verified.
- [ ] `bash fork/check-skills.sh` exits 0: every skill still meets the standards (shared decision 143).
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
| Build phases 002 to 006 | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->

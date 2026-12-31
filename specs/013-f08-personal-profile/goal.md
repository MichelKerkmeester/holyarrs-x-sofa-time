---
title: "Goal: Personal profile"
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
    packet_pointer: "013-f08-personal-profile"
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
# Goal: Personal profile

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every person has a page of their own with favourites, lists, history, level and badges, and decides what others see.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Others see only parts the person opened, with the defaults of shared decision 54. Every refusal is the same 404. |
| D2 | The age limit of a Kid applies before anything is listed or counted. A Kid profile is never shown (shared decision 87). |
| D3 | New tables stand in migrations/fork and are cleared when a person is removed (shared decisions 1 and 3). |
| D4 | Every new route has a permission, scope, part owner and Kid rule, and its place in the CLI (shared decisions 3 and 122). |
| D5 | Watched titles are read through ProfilePlays only (shared decision 69). |
| D6 | Tracking never starts a download. The phone tab bar changes only in phase 011 (shared decisions 3 and 68). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-personal-profile | `001-research-personal-profile/goal.md` |
| 002-profile-tables-cleanup | `002-profile-tables-cleanup/goal.md` |
| 003-own-profile-first-cut | `003-own-profile-first-cut/goal.md` |
| 004-favourites-api-store | `004-favourites-api-store/goal.md` |
| 005-open-favourites-screen | `005-open-favourites-screen/goal.md` |
| 006-my-tv-shows | `006-my-tv-shows/goal.md` |
| 007-profile-edit-view-api | `007-profile-edit-view-api/goal.md` |
| 008-edit-profile-screen | `008-edit-profile-screen/goal.md` |
| 009-see-it-as-others | `009-see-it-as-others/goal.md` |
| 010-level-and-badges | `010-level-and-badges/goal.md` |
| 011-manage-into-profile | `011-manage-into-profile/goal.md` |
| 012-my-tv-shows-page | `012-my-tv-shows-page/goal.md` |
| 013-badge-moments | `013-badge-moments/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run build && for f in profile edit other shows manage level; do test -f app/tests/profile/$f.spec.ts || exit 1; done && npm --prefix app/frontend run e2e -- --project=profile)` exits 0: the whole feature works in the browser.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediafiles ./app/backend/internal/mediaservers ./app/backend/internal/accounts -run '^(TestProfileViewParts|TestProfileViewNotFound|TestProfileViewDelay|TestFavouritesKidFiltering|TestProfileTotalsKid|TestDeletePersonClearsProfileTables|TestDeletePersonBadges)$' -count=1 -v)" && for t in TestProfileViewParts TestProfileViewNotFound TestProfileViewDelay TestFavouritesKidFiltering TestProfileTotalsKid TestDeletePersonClearsProfileTables TestDeletePersonBadges; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: privacy, Kid limits and person removal hold.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules hold.
- [ ] `(node design-system/scripts/check.mjs) && bash fork/holyarrs-cli/check-release.sh` exits 0: design system and CLI are current.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 013/013` exits 0: the last phase is verified.
- [ ] `bash fork/check-skills.sh` exits 0: skills meet the standards (decision 143).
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
| Personal profile | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->

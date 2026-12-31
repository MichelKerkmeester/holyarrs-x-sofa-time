---
title: "Goal: Public profiles"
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
    packet_pointer: "015-f10-public-profiles"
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
# Goal: Public profiles

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can choose to share a profile and follow others, with private as the default.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Private is the normal state and every part starts at Only me. Nothing new is published without a preview and a press. |
| D2 | Every value another person can see goes through `PartVisible`, hidden titles and the delay of a day (shared decision 81). Days show, times never. |
| D3 | A Kid has no profile. Unknown, private, blocked, removed and Kid lookups answer the same 404. The owner can switch the feature off. |
| D4 | Overlap is computed on the own server. No comments, reactions or likes, and library, downloads, requests, server address, email and sign-in name are never sent. |
| D5 | 010 to 013 are blocked (decision 105); 014 waits for them. The topic is judged on the rest. |
| D6 | Every new route has permission, scope, part owner, key group, closed plugin entry and CLI place (shared decisions 85, 86 and 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-public-profiles | `001-research-public-profiles/goal.md` |
| 002-visibility-settings-api | `002-visibility-settings-api/goal.md` |
| 003-visibility-settings-screen | `003-visibility-settings-screen/goal.md` |
| 004-same-server-profiles | `004-same-server-profiles/goal.md` |
| 005-maker-pages | `005-maker-pages/goal.md` |
| 006-hide-title | `006-hide-title/goal.md` |
| 007-follow-requests-and-privacy | `007-follow-requests-and-privacy/goal.md` |
| 008-following-feed | `008-following-feed/goal.md` |
| 009-recommend-title | `009-recommend-title/goal.md` |
| 010-hosted-copy-and-outbox | `010-hosted-copy-and-outbox/goal.md` |
| 011-public-lists-screen | `011-public-lists-screen/goal.md` |
| 012-profile-preview | `012-profile-preview/goal.md` |
| 013-public-profile-and-find | `013-public-profile-and-find/goal.md` |
| 014-follow-details | `014-follow-details/goal.md` |
| 015-profile-messages | `015-profile-messages/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0: profile features work in the browser.
- [ ] `(go test ./app/backend/internal/profiles ./app/backend/internal/accounts -count=1)` exits 0: privacy, Kid, delete rules pass.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the code base structure holds.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in my/profile-visibility api/v1/profiles my/profile-messages; do rg -qF -- "$s" sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI is up to date.
- [ ] `for s in /settings/profile-visibility; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: phone and design checks pass.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 015/015` exits 0: the last phase is verified.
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
| Public profiles | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
| Blocked phases | 010 to 013 are blocked and 014 depends on 010 and 011. `loop.md` leaves these five out and the topic check judges the other phases. |
<!-- /ANCHOR:log -->

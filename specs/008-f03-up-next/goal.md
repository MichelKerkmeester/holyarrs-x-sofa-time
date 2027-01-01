---
title: "Goal: Up next"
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
    packet_pointer: "008-f03-up-next"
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
# Goal: Up next

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees the next episode of every show in progress and whether it is on the server, and can get it, tick it or drop the show from the Watch pages.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Every read and write is for the signed-in person. Kid limits hold for every title shown. |
| D2 | In the finished topic own marks show while watch history is off (shared decision 37). |
| D3 | One reader and one play client, both of feature 1 (shared decision 45). |
| D4 | The phone tab bar does not change here (shared decision 102). |
| D5 | A new route gets its CLI place, test and skill text in the same phase (shared decisions 117, 122). |
| D6 | Words come from message files. Pictures and test data hold no real person or history (shared decision 120). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001 | `001-research-up-next/goal.md` |
| 002 | `002-up-next-backend/goal.md` |
| 003 | `003-watch-page-list-view/goal.md` |
| 004 | `004-poster-grid-view/goal.md` |
| 005 | `005-split-days-setting/goal.md` |
| 006 | `006-watch-page-groups/goal.md` |
| 007 | `007-download-ask-and-panel/goal.md` |
| 008 | `008-up-next-own-marks/goal.md` |
| 009 | `009-tick-moves-row/goal.md` |
| 010 | `010-watch-tab-and-movies/goal.md` |
| 011 | `011-dropped-and-rewatched-shows/goal.md` |
| 012 | `012-more-watch-views/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for f in list grid groups download tick tab-movies dropped; do test -f app/tests/upnext/watch-$f.spec.ts || exit 1; done; (npm --prefix app/frontend run e2e -- --project=watch)` exits 0: the whole feature works in the browser.
- [ ] `out=$(go test ./app/backend/internal/mediaservers ./app/backend/internal/library -run 'TestUpNextKidFilter|TestUpNextOwnPlayWhenHistoryOff|TestDroppedKid|TestUpNextAgain' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextKidFilter" <<<"$out" && rg -q -e "^--- PASS: TestUpNextOwnPlayWhenHistoryOff" <<<"$out" && rg -q -e "^--- PASS: TestDroppedKid" <<<"$out" && rg -q -e "^--- PASS: TestUpNextAgain" <<<"$out"` exits 0: Kid limits, own marks, drops and rewatching hold.
- [ ] `test "$(rg -c '/api/v1/(my/up-next|my/dropped|settings/up-next)' app/backend/tools/structurecheck/testdata/route-table.txt)" = 6 && (go test -tags structure ./app/backend/tools/structurecheck)` exits 0: the six routes and the code layout are right.
- [ ] `rg -q '/watch/up-next' app/tests/whole-app/phone-audit.spec.ts && (npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: both pages hold on a phone.
- [ ] `bash fork/holyarrs-cli/check-release.sh && rg -q "my/up-next" fork/holyarrs-cli/route-places.txt` exits 0: the CLI knows the new routes.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 008/010 && python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 008/011 && python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 008/012` exits 0: the last three phases verify.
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
| Build of this topic | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
| Amendment, 2027-01-01 | The owner wants more views and a choice that stays after logging out (shared decisions 172 and 173). Phase 012 is new. |
<!-- /ANCHOR:log -->

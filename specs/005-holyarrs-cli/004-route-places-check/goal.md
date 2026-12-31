---
title: "Goal: Route places check"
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
    packet_pointer: "005-holyarrs-cli/004-route-places-check"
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
# Goal: Route places check

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every route of the source has a place, a closed route says why, and one command after a move to a newer release finds what changed.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Each line of `route-groups.txt` has exactly one place: `api`, `closed:arr`, `closed:browser`, `closed:plugin`, `closed:signin`, `closed:ai` or `closed:page`. |
| D2 | A closed route is not sent. The program prints the reason and ends with exit 4. |
| D3 | A module that `route-places.txt` does not name fails the test. There is no default place. |
| D4 | Each closed line names, in a comment, the file and line of the check that closes it. |
| D5 | The place list is built into the program. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestEveryRouteHasAPlace|TestUnknownModuleFails' -count=1 -v)" && rg -q '^--- PASS: TestEveryRouteHasAPlace' <<<"$out" && rg -q '^--- PASS: TestUnknownModuleFails' <<<"$out"` exits 0: no route is forgotten and a new module is caught
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestClosedRoute|TestCommandRoutes' -count=1 -v)" && rg -q '^--- PASS: TestClosedRoute' <<<"$out" && rg -q '^--- PASS: TestCommandRoutes' <<<"$out"` exits 0: closed routes are not sent and commands use open routes only
- [ ] `out="$(bash fork/holyarrs-cli/check-release.sh)" && for n in '646 api' '136 closed:arr' '59 closed:browser' '37 closed:plugin' '25 closed:signin' '10 closed:ai' '7 closed:page'; do rg -qF "$n" <<<"$out" || exit 1; done` exits 0: the release check prints the expected count of each place
- [ ] `rg -q '^closed:browser ' fork/holyarrs-cli/route-places.txt` exits 0: closed routes are listed in the place file
- [ ] `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` exits 0: the program still vets and passes its tests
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
| Phase | Pending | Not built yet |

### Deviations and findings

| Item | Note |
|------|------|
| Counts corrected, 2026-12-30 | The owner agreed to change 666 `api` to 646 and 39 `closed:browser` to 59. A real server refuses a key on 21 routes of plugins that counted as open, and answers one read of the calendar link that counted as closed. |
<!-- /ANCHOR:log -->

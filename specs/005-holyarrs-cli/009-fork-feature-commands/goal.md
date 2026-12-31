---
title: "Goal: How a feature brings its commands"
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
    packet_pointer: "005-holyarrs-cli/009-fork-feature-commands"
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
# Goal: How a feature brings its commands

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A recipe, a check and one worked example show how a feature adds its routes and short commands to the CLI and its skill.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | No command for a real feature and no server change. The features bring their own (shared decision 122). |
| D2 | A marked command whose route the server lacks sends nothing, says so and ends with exit 5. |
| D3 | The worked example uses invented routes and only the tests build it. |
| D4 | `features_test.go` holds one table of feature cases that later phases extend. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing|TestExampleFeature' -count=1 -v)" && rg -q '^--- PASS: TestFeatureMissing' <<<"$out" && rg -q '^--- PASS: TestExampleFeature' <<<"$out"` exits 0: a command works with its route and sends nothing without it
- [ ] `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureCases|TestCommandRoutes|TestGroupsMatchRouteGroups' -count=1 -v)" && rg -q '^--- PASS: TestFeatureCases' <<<"$out" && rg -q '^--- PASS: TestCommandRoutes' <<<"$out" && rg -q '^--- PASS: TestGroupsMatchRouteGroups' <<<"$out"` exits 0: the case table, command routes and groups hold
- [ ] `for t in route-places.txt commandroutes.go group.go check-release.sh references/commands.md _test.go; do rg -qF "$t" sk-cli--holyarrs/references/add-feature-commands.md || exit 1; done` exits 0: the recipe names every step and its check
- [ ] `rg -q 'add-feature-commands' sk-cli--holyarrs/ROUTER.md && rg -q 'add-feature-commands' sk-cli--holyarrs/references/release-and-features.md` exits 0: the skill leads to the recipe
- [ ] `test -f fork/holyarrs-cli/commandroutes.go && ! rg -q 'api/v1/my/(plays|up-next|lists|ratings)' fork/holyarrs-cli --glob '*.go' --glob '!*_test.go'` exits 0: no real feature command slipped into the program
- [ ] `bash fork/holyarrs-cli/check-release.sh && bash sk-cli--holyarrs/scripts/check-names.sh` exits 0: every route has a place and every name in the skill resolves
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
| Amendment, 2026-12-30 | The name check is called `check-names.sh`. The standard for a skill allows no underscore in a file name, and the agreed name existed only as a link on one machine. |
<!-- /ANCHOR:log -->

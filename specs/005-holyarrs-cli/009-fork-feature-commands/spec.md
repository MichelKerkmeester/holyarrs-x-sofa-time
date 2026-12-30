---
title: "Feature Specification: Phase 9: fork-feature-commands"
description: "Nothing says how a fork feature brings its routes to the CLI. This phase writes the recipe, the shared answer for a server without the route, the check and one worked example."
trigger_phrases:
  - "fork feature commands"
  - "phase 9 fork feature commands"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: fork-feature-commands

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P2 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `lab` |
| **Parent Spec** | ../spec.md |
| **Phase** | 9 of 9 |
| **Predecessor** | 008-catalog-and-playbook |
| **Successor** | None |
| **Handoff Criteria** | The recipe, the check and the worked example pass, and no feature is needed to build them |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: The recipe for a feature, the mark of a fork route with its missing route answer, the check and one worked example on invented routes. No command for a real feature and no server change (shared decision 122).

**Dependencies**:
- Phases `005` to `008` of this topic. No phase of this topic waits for a feature.

**Deliverables**:
- `references/add-feature-commands.md`, the mark in `commandroutes.go`, `example_feature_test.go` and `features_test.go`.

**Who brings which command**: each feature phase adds its own command, slash command, catalog entry and test, after the recipe of this phase.

| Phase | Commands |
|---|---|
| `006/personal-plays-api` | `watched show\|mark\|unmark\|remove` |
| `008/up-next-backend` | `upnext` |
| `009/list-items-api` | `lists` |
| `012/ratings-api` | `rate` |
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A feature of the fork adds routes. Without one written way, each feature would bring its commands in its own form, and a command could break on a released server.

### Purpose
Give every feature one way to add its routes and short commands, which also works on a released server.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -c 'api/v1/my/(plays|up-next|lists|ratings)' app/backend/cmd/holyarrs/openapi.json
(no output, exit 1)
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write the recipe: the line in `route-places.txt` for a new module or a closed route, the group override in `group.go` when the feature added one to `groups.go`, the row in `commandroutes.go`, a short command when people will use it often, the reference, the test, the slash command and the catalog entry.
- Mark a row of a fork route in `commandroutes.go` and answer a missing route in one place.
- Run the checks through `check-release.sh`: every route has a place, every command names existing routes and the groups match.
- Give one worked example on invented routes, which only the tests build.
- Say in the recipe that a phase which only adds fields to an answer has one small task: the CLI shows the field where it helps, and its test knows it (shared decision 136).

### Out of Scope
- The commands `watched`, `upnext`, `lists` and `rate`. Their feature phases bring them (shared decision 122).
- Any change in HolyArrs.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/holyarrs-cli/commandroutes.go` | Modify | A row can be marked as a fork route with the name of its feature |
| `fork/holyarrs-cli/main.go` | Modify | Answers a marked command whose route the server lacks |
| `fork/holyarrs-cli/standin_test.go` | Modify | A server with and without the invented routes |
| `fork/holyarrs-cli/example_feature_test.go` | Create | The worked example, one command on invented routes |
| `fork/holyarrs-cli/features_test.go` | Create | Table of feature cases that later phases extend |
| `fork/holyarrs-cli/features_test.go` | Create | The missing route answer and the groups |
| `fork/sk-cli--holyarrs/references/add-feature-commands.md` | Create | The recipe |
| `fork/sk-cli--holyarrs/references/release-and-features.md` | Modify | Point to the recipe |
| `fork/sk-cli--holyarrs/ROUTER.md` | Modify | Route the words of the recipe to it |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | When a route of a marked command is not in the route list of the server, the command sends nothing and says so with exit 5. | `(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing' -count=1)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-006 | The groups of the routes a feature adds match `route-groups.txt`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestGroupsMatchRouteGroups' -count=1)` prints `ok`. |
| REQ-007 | The recipe names every step of shared decision 122 and the command that checks it. | `rg -n 'route-places.txt|commandroutes.go|group.go|check-release.sh|references/commands.md|_test.go' fork/sk-cli--holyarrs/references/add-feature-commands.md` prints every term. |
| REQ-008 | The worked example runs against a server with its routes and gives the missing route answer against one without. | `(cd fork/holyarrs-cli && go test ./... -run 'TestExampleFeature' -count=1)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `bash fork/holyarrs-cli/check-release.sh` exits 0.
- **SC-002**: `(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing|TestExampleFeature' -count=1)` prints `ok` and no fork feature is in the source.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | A feature skips its CLI task | Med | Each phase with routes has that task, and a new module or a new group override fails the check. |
| Risk | A new route in a module that already has a place needs no new line | Low | It works through `api` and its group rules apply. The task of the feature still adds the command, the reference and the test. |
| Dependency | Phases `005` to `008` of this topic | The recipe would name files that do not exist | Build them first. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the program take a title name for marks? Decision: no. `find` gives the TMDB id first, so a wrong title is never marked. `006/personal-plays-api` follows it.
<!-- /ANCHOR:questions -->

---

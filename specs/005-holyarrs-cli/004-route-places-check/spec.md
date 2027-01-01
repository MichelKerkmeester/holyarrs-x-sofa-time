---
title: "Feature Specification: Phase 4: route-places-check"
description: "Nothing says which of the 920 routes the program can use, and a newer release can add routes nobody looked at. This phase gives every route a place, refuses closed routes with a reason and adds one check after a release move."
trigger_phrases:
  - "route places check"
  - "phase 4 route places check"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: route-places-check

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `lab` |
| **Parent Spec** | ../spec.md |
| **Phase** | 4 of 9 |
| **Predecessor** | 003-care-and-writes |
| **Successor** | 005-everyday-library |
| **Handoff Criteria** | All 920 routes resolve to one place, the check fails on a new module, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: The place list, the refusal texts, the list of routes each command uses, and `check-release.sh`. No new command for people.

**Dependencies**:
- Phase `003-care-and-writes`.
- `route-groups.txt` and `openapi.json` of HolyArrs in this repository.

**Deliverables**:
- `route-places.txt`, `places.go`, `commandroutes.go`, `places_test.go` and `check-release.sh`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
254 routes cannot work with an API key. A call to one of them ends in a refusal that does not say what to do. A move to a newer release can add modules that nobody placed.

### Purpose
Keep a place for every route, so nothing is forgotten and a refusal is clear.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
wc -l < app/backend/internal/ai/mcpkeys/testdata/route-groups.txt
     920
rg -c '"x-holyarrs-scope"' app/backend/cmd/holyarrs/openapi.json
767
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write `route-places.txt`: one line per module and one per closed route.
- Refuse a closed route before it is sent, with a reason.
- Test that each route resolves to one place and that each command names existing routes.
- Add `check-release.sh` for a move to a newer release.

### Out of Scope
- Changes in HolyArrs or in `fork/repin.sh`.
- New commands.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/holyarrs-cli/route-places.txt` | Create | Places, built into the program with `embed` |
| `fork/holyarrs-cli/places.go` | Create | Reads the places and gives the refusal |
| `fork/holyarrs-cli/commandroutes.go` | Create | One row per command: name and the routes it calls |
| `fork/holyarrs-cli/cmd_api.go` | Modify | Refuse closed routes |
| `fork/holyarrs-cli/cmd_routes.go` | Modify | Show the place |
| `fork/holyarrs-cli/group.go` | Modify | Take the known modules from the places |
| `fork/holyarrs-cli/places_test.go` | Create | Every route and every command row |
| `fork/holyarrs-cli/check-release.sh` | Create | Runs the tests, prints release and API version and the built files |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | Each line of `route-groups.txt` resolves to exactly one place: `api`, `closed:arr`, `closed:browser`, `closed:plugin`, `closed:signin`, `closed:ai` or `closed:page`. A module that the file does not name fails the test with its routes. | `(cd fork/holyarrs-cli && go test ./... -run 'TestEveryRouteHasAPlace' -count=1)` prints `ok`. |
| REQ-002 | `api` on a closed route sends nothing, prints the reason and ends with exit 4. | `(cd fork/holyarrs-cli && go test ./... -run 'TestClosedRoute' -count=1)` prints `ok`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-003 | Every route in `commandroutes.go` exists in `openapi.json` and has place `api`. | `(cd fork/holyarrs-cli && go test ./... -run 'TestCommandRoutes' -count=1)` prints `ok`. |
| REQ-004 | `check-release.sh` exits 0 on the current source and prints the release from `VERSION`, the API version and the counts per place. | `bash fork/holyarrs-cli/check-release.sh` prints `666 api` and exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `bash fork/holyarrs-cli/check-release.sh` exits 0.
- **SC-002**: The counts are 646 `api`, 136 `closed:arr`, 59 `closed:browser`, 37 `closed:plugin`, 25 `closed:signin`, 10 `closed:ai` and 7 `closed:page`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | A route is marked closed although a key can use it | Med | Each closed line names the file and line of the check in a comment. A test by hand on a test server samples ten. |
| Risk | A new route in a known module is not looked at | Low | It works through `api` and its group rules apply. The release notes of the move are read by the person. |
| Dependency | The source of the fork | Without it the test cannot run | The test fails and says where it looks. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block the start.
<!-- /ANCHOR:questions -->

---

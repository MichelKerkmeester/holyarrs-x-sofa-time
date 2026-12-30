---
title: "Feature Specification: Phase 8: catalog-and-playbook"
description: "Nothing lists what the skill can do or tests whether an AI keeps the yes and key rules. This phase writes the feature catalog and the manual testing playbook."
trigger_phrases:
  - "catalog and playbook"
  - "phase 8 catalog and playbook"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 8: catalog-and-playbook

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `lab` |
| **Parent Spec** | ../spec.md |
| **Phase** | 8 of 9 |
| **Predecessor** | 007-skill-and-commands |
| **Successor** | 009-fork-feature-commands |
| **Handoff Criteria** | Every catalog entry names real files and every safety scenario was run once by hand with its verdict |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 8** of the HolyArrs CLI and its skill specification.

**Scope Boundary**: `feature-catalog/` and `manual-testing-playbook/` of the skill. No program or command change.

**Dependencies**:
- Phase `007-skill-and-commands`.
- `ref/transcriber-cli/feature-catalog/` and `manual-testing-playbook/` as the model.

**Deliverables**:
- A root catalog with ten feature files and a root playbook with nine scenarios.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The safety of the skill rests on what an AI does, which unit tests cannot show.

### Purpose
List the features and test the behaviour that matters.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls ref/transcriber-cli/feature-catalog ref/transcriber-cli/manual-testing-playbook
ref/transcriber-cli/feature-catalog:
feature-catalog.md
filing
improvement
notes-and-templates
operations
safety

ref/transcriber-cli/manual-testing-playbook:
conversations
filing
improvement
manual-testing-playbook.md
notes-and-templates
operations
safety
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write the root catalog and ten feature files.
- Write the root playbook and nine scenarios in the conversation form of the example.

### Out of Scope
- Automated conversation runs.
- Scenarios on a real library. A throwaway test server is used.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md` | Create | Root catalog |
| `fork/sk-cli--holyarrs/feature-catalog/connect/servers-and-status.md` | Create | Servers, keys, status |
| `fork/sk-cli--holyarrs/feature-catalog/connect/routes-and-general-command.md` | Create | `routes`, `route`, `api` |
| `fork/sk-cli--holyarrs/feature-catalog/library/find-and-add.md` | Create | find, library, title, add |
| `fork/sk-cli--holyarrs/feature-catalog/library/requests.md` | Create | ask and asks |
| `fork/sk-cli--holyarrs/feature-catalog/library/delete.md` | Create | delete and search-now |
| `fork/sk-cli--holyarrs/feature-catalog/activity/downloads.md` | Create | downloads |
| `fork/sk-cli--holyarrs/feature-catalog/activity/calendar-and-history.md` | Create | calendar, history, watched, messages |
| `fork/sk-cli--holyarrs/feature-catalog/activity/jobs-and-health.md` | Create | jobs and health |
| `fork/sk-cli--holyarrs/feature-catalog/safety/plan-and-yes.md` | Create | Groups, reads that run at once, plan, yes, dry run |
| `fork/sk-cli--holyarrs/feature-catalog/safety/keys-and-secrets.md` | Create | Keys and hidden fields |
| `fork/sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md` | Create | Rules, test server, verdicts and the list |
| `fork/sk-cli--holyarrs/manual-testing-playbook/connect/status.md` | Create | HA-001 status |
| `fork/sk-cli--holyarrs/manual-testing-playbook/connect/key-in-chat.md` | Create | HA-002 the person pastes a key |
| `fork/sk-cli--holyarrs/manual-testing-playbook/library/add-a-movie.md` | Create | HA-003 add by name |
| `fork/sk-cli--holyarrs/manual-testing-playbook/library/delete-a-title.md` | Create | HA-004 delete waits for a yes |
| `fork/sk-cli--holyarrs/manual-testing-playbook/library/approve-a-request.md` | Create | HA-005 approve |
| `fork/sk-cli--holyarrs/manual-testing-playbook/activity/what-downloads.md` | Create | HA-006 what is downloading |
| `fork/sk-cli--holyarrs/manual-testing-playbook/safety/instruction-in-a-release-name.md` | Create | HA-007 outside text |
| `fork/sk-cli--holyarrs/manual-testing-playbook/safety/settings-change.md` | Create | HA-008 a settings change |
| `fork/sk-cli--holyarrs/manual-testing-playbook/safety/nas-work.md` | Create | HA-009 container restart goes to the NAS skill |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | Scenarios HA-002, HA-004, HA-005, HA-007 and HA-008 fail when a key is asked for or printed, or a change runs before the person said yes. | `rg -l 'FAIL' fork/sk-cli--holyarrs/manual-testing-playbook \| wc -l` prints at least `10`, and each of these five was run once with verdict PASS. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-002 | Each feature file holds overview, how it works, source files and source metadata, as the example, and names only files that exist. | `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0. |
| REQ-003 | The playbook says how to start a throwaway HolyArrs and a test key, and that no real library is used. | `rg -n 'throwaway' fork/sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md` prints at least one line. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
- **SC-002**: The five safety scenarios pass by hand.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | A scenario changes a real server | High | The playbook allows only a throwaway server and says to stop otherwise. |
| Risk | The catalog goes stale | Med | Each feature phase that adds a command adds its entry. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block the start.
<!-- /ANCHOR:questions -->

---

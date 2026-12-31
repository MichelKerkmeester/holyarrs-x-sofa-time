---
title: "Plan and yes"
description: "The program sorts every route into a care group, runs a read at once, and prints a plan with a preview for a risky write until the person says yes."
trigger_phrases:
  - "Plan and yes"
  - "holyarrs cli care groups"
  - "holyarrs cli plan yes"
  - "holyarrs cli dry-run preview"
version: 1.0.0.0
---

# Plan and yes

## 1. OVERVIEW

The program sorts every route into a care group, runs a read at once, and prints a plan with a preview for a risky write until the person says yes.

The playbook scenarios [HA-004](../../manual-testing-playbook/library/delete-a-title.md), [HA-005](../../manual-testing-playbook/library/approve-a-request.md) and [HA-008](../../manual-testing-playbook/safety/settings-change.md) try this feature.

---

## 2. HOW IT WORKS

### The Groups

The program ports the groups of the release and enforces them itself, because the server applies them to AI keys only. A read runs at once in every group. A write runs at once only in the groups `see`, `add` and `control`. A write in `delete`, `settings`, `approve`, `plugins` or `admin` prints a plan and waits for the yes. A route the program does not know takes the strictest answer, so a route of a newer release waits for a yes until the place list is updated. The group comes from the pattern of the matched route and from the real path, and the stricter of the two wins, so an id can never lower the care.

### The Plan

A write in a risky group sends nothing that changes anything. The program prints a plan with the server, the method, the path and the group, and ends with exit 10. The plan id covers the server, method, path, query, body, preview and reveal file. It works once, for ten minutes, and the claim renames the plan file so only one run can win it. A changed preview gives a new plan.

Where HolyArrs has a preview, the plan shows it. A delete shows what would be deleted. A rename reads its preview first and its write needs the plan hash of that preview.

### The Yes and the Dry Run

The yes comes from the person in the chat, for the plan shown, once. The AI never passes `--yes` by itself. The program cannot stop an AI that does, so the scope of the key is the hard limit.

`--dry-run` shows what a call would send and sends no change, for every command and every group. A dry run and a `--yes` do not go together. The program refuses the pair with exit 2.

### Reads That Need a Yes

A read runs at once, also in the risky groups. The one exception is `--reveal-to` on a read in a risky or unknown group: writing the secrets of an answer to a file is not a plain read, so it prints a plan and waits for the yes.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`group.go`](../../../fork/holyarrs-cli/group.go) | Gate | The groups and the stricter of pattern and path |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Gate | The care decision and the risky groups |
| [`plan.go`](../../../fork/holyarrs-cli/plan.go) | Gate | The plan id, its lifetime and its one time claim |
| [`confirm.go`](../../../fork/holyarrs-cli/confirm.go) | Gate | The confirm question of the server and the second call |
| [`places.go`](../../../fork/holyarrs-cli/places.go) | Route list | The place list that keeps a new route careful |
| [`route-places.txt`](../../../fork/holyarrs-cli/route-places.txt) | Route list | The place of every route of the release |
| [`references/care-and-yes.md`](../../references/care-and-yes.md) | Skill | The reference that teaches this feature |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`group_test.go`](../../../fork/holyarrs-cli/group_test.go) | Automated test | `TestCareGroup` and `TestGroupsMatchRouteGroups` prove the groups against the release |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestPlanSendsNoChange`, `TestPlanClaimedOnce`, `TestPlanID`, `TestDryRun`, `TestReadsRunAtOnce`, `TestConfirmNeedsYes` and `TestMovePreviewReadsJob` prove the plan, the yes and the dry run |
| [`places_test.go`](../../../fork/holyarrs-cli/places_test.go) | Automated test | `TestRouteWithoutPlaceIsUnknown` and `TestUnknownModuleFails` prove the strict answer for a new route |
| [HA-004](../../manual-testing-playbook/library/delete-a-title.md) | Manual playbook | Tries the delete plan and the rename preview |
| [HA-005](../../manual-testing-playbook/library/approve-a-request.md) | Manual playbook | Tries the approve plan |
| [HA-008](../../manual-testing-playbook/safety/settings-change.md) | Manual playbook | Tries the settings plan |

---

## 4. SOURCE METADATA

- Group: Safety
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `safety/plan-and-yes.md`

Related references:
- [keys-and-secrets.md](keys-and-secrets.md) - the hard limit beside the yes
- [../library/delete.md](../library/delete.md) - a write that waits

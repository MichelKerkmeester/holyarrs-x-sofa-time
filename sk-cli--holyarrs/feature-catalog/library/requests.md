---
title: "Asks and requests"
description: "ask asks for a title, and asks lists requests, approves one and turns one down, where a decision waits for the plan and the yes."
trigger_phrases:
  - "Asks and requests"
  - "holyarrs cli ask"
  - "holyarrs cli asks approve"
  - "holyarrs cli requests"
version: 1.0.0.0
---

# Asks and requests

## 1. OVERVIEW

`ask` asks for a title, and `asks` lists requests, approves one and turns one down, where a decision waits for the plan and the yes.

The playbook scenario [HA-005](../../manual-testing-playbook/library/approve-a-request.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

`ask movie|show|artist <id>` posts the kind, the id and the seasons to `POST /api/v1/asks`, in the group `add`. The id needs a prefix the route takes, such as `tmdb:`. A name is refused with exit 2 and a hint to find the id with `add`. A show takes `--seasons 1,2`. A kind whose ask route takes no seasons refuses the flag.

`asks [--state <s>] [--mine]` lists the requests with their state, who asked and when.

### The Decision Waits

`asks approve <id>` and `asks turn-down <id>` post to the approve and turn-down routes, both in the group `approve`. The gate prints a plan and ends with exit 10. Nothing is decided until the same command runs with `--yes <id>` after the person said yes. A note goes with `--note <text>`.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_add.go`](../../../fork/holyarrs-cli/cmd_add.go) | Command | `ask` and its id and seasons rules |
| [`cmd_asks.go`](../../../fork/holyarrs-cli/cmd_asks.go) | Command | `asks`, `approve` and `turn-down` |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Gate | The plan for the approve group |
| [`references/commands.md`](../../references/commands.md) | Skill | The reference that lists these commands |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`add_test.go`](../../../fork/holyarrs-cli/add_test.go) | Automated test | `TestAsk` proves the ask and its refusals |
| [`asks_delete_test.go`](../../../fork/holyarrs-cli/asks_delete_test.go) | Automated test | `TestAsks` proves the list, the approve and the turn-down |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestPlanSendsNoChange` proves the plan sends nothing |
| [HA-005](../../manual-testing-playbook/library/approve-a-request.md) | Manual playbook | Tries the approve plan and that nothing is decided before the yes |

---

## 4. SOURCE METADATA

- Group: Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `library/requests.md`

Related references:
- [find-and-add.md](find-and-add.md) - finding the id an ask needs
- [../safety/plan-and-yes.md](../safety/plan-and-yes.md) - why the decision waits

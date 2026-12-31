---
title: "Delete and search-now"
description: "delete removes a title after its plan and the yes, and search-now queues a search for a title at once."
trigger_phrases:
  - "Delete and search-now"
  - "holyarrs cli delete"
  - "holyarrs cli search-now"
  - "holyarrs cli remove a title"
version: 1.0.0.0
---

# Delete and search-now

## 1. OVERVIEW

`delete` removes a title after its plan and the yes, and `search-now` queues a search for a title at once.

The playbook scenario [HA-004](../../manual-testing-playbook/library/delete-a-title.md) tries this feature.

---

## 2. HOW IT WORKS

### Delete Waits for the Yes

`delete <title id>` posts to `POST /api/v1/titles/{id}/delete`, in the group `delete`. The body carries apply true. The gate overrides it to apply false for the preview, so the plan reads what the delete would do. The program prints the plan with the server preview, for example how many files would be deleted and how many would go to the holding folder, and ends with exit 10. Nothing has changed. Only the same command with `--yes <id>` sends the body as built, with apply true.

The flags `--files`, `--never-add` and `--season <n>` set the matching body fields.

### Search-Now Runs at Once

`search-now <title id>` posts to `POST /api/v1/titles/{id}/search`, in the group `control`, which runs at once. The command reads the title first, so the answer can say which title it is searching for, and a wrong id fails there with the server text before the search is sent. `--season <n>` narrows the search and `--wait` waits for the jobs the answer queues.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_delete.go`](../../../fork/holyarrs-cli/cmd_delete.go) | Command | `delete` and its preview call |
| [`cmd_search.go`](../../../fork/holyarrs-cli/cmd_search.go) | Command | `search-now` and the title read first |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Gate | The plan and the preview override |
| [`plan.go`](../../../fork/holyarrs-cli/plan.go) | Gate | The plan id and its one time claim |
| [`references/care-and-yes.md`](../../references/care-and-yes.md) | Skill | The reference that teaches the plan and the yes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`asks_delete_test.go`](../../../fork/holyarrs-cli/asks_delete_test.go) | Automated test | `TestDelete` and `TestSearchNow` prove both commands |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestPlanSendsNoChange`, `TestPlanClaimedOnce` and `TestPlanShowsWholeCall` prove the plan |
| [HA-004](../../manual-testing-playbook/library/delete-a-title.md) | Manual playbook | Tries the delete with its preview and its yes |

---

## 4. SOURCE METADATA

- Group: Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `library/delete.md`

Related references:
- [../safety/plan-and-yes.md](../safety/plan-and-yes.md) - the gate behind the delete
- [find-and-add.md](find-and-add.md) - finding the title id a delete needs

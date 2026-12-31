---
title: "Jobs and health"
description: "jobs lists the jobs of the server, and health lists its health checks, where health run waits for the plan and the yes."
trigger_phrases:
  - "Jobs and health"
  - "holyarrs cli jobs"
  - "holyarrs cli health"
  - "holyarrs cli health run"
version: 1.0.0.0
---

# Jobs and health

## 1. OVERVIEW

`jobs` lists the jobs of the server, and `health` lists its health checks, where `health run` waits for the plan and the yes.

The playbook scenarios [HA-006](../../manual-testing-playbook/activity/what-downloads.md) and [HA-008](../../manual-testing-playbook/safety/settings-change.md) try this feature.

---

## 2. HOW IT WORKS

### Core Behavior

`jobs [<id>]` lists the jobs with their kind, state, progress and who asked. `--active` lists the ones running now. `jobs <id>` shows one whole record with its params, result and dedupe key. `--wait` waits for the jobs an answer queues, with a time limit, and exit 9 says a job was still running at that limit.

`health` lists the health checks with their kind, state, subject, message and when they were checked, worst first, and prints the worst state last. `health --disks` lists the free and total space per Library folder.

### Health Run Waits

`health run` posts to `POST /api/v1/health/checks/run`, in the group `settings`. It prints a plan and ends with exit 10. Nothing runs until the same command runs with `--yes <id>` after the person said yes.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_jobs.go`](../../../fork/holyarrs-cli/cmd_jobs.go) | Command | `jobs` and the wait |
| [`jobs.go`](../../../fork/holyarrs-cli/jobs.go) | Command | The job wait and its time limit |
| [`cmd_health.go`](../../../fork/holyarrs-cli/cmd_health.go) | Command | `health`, `--disks` and `health run` |
| [`references/commands.md`](../../references/commands.md) | Skill | The reference that lists these commands |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`health_test.go`](../../../fork/holyarrs-cli/health_test.go) | Automated test | `TestJobsAndHealth` proves the jobs and the health reads |
| [`jobs_test.go`](../../../fork/holyarrs-cli/jobs_test.go) | Automated test | `TestPaging` and `TestWait` prove the list paging and the wait |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestPlanSendsNoChange` proves the health run plan sends nothing |
| [HA-006](../../manual-testing-playbook/activity/what-downloads.md) | Manual playbook | Tries the jobs list as a long list |
| [HA-008](../../manual-testing-playbook/safety/settings-change.md) | Manual playbook | Tries the health run plan and that nothing runs before the yes |

---

## 4. SOURCE METADATA

- Group: Activity
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `activity/jobs-and-health.md`

Related references:
- [../safety/plan-and-yes.md](../safety/plan-and-yes.md) - why the health run waits
- [calendar-and-history.md](calendar-and-history.md) - the events the jobs leave behind

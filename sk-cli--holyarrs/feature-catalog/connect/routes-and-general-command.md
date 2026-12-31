---
title: "Routes and the general command"
description: "routes finds the routes of the server, route describes one, and api calls any route, with the care gate on every call."
trigger_phrases:
  - "Routes and the general command"
  - "holyarrs cli routes route"
  - "holyarrs cli api command"
  - "holyarrs cli call a route"
version: 1.0.0.0
---

# Routes and the general command

## 1. OVERVIEW

`routes` finds the routes of the server, `route` describes one, and `api` calls any route, with the care gate on every call.

The playbook scenario [HA-007](../../manual-testing-playbook/safety/instruction-in-a-report-note.md) tries this feature, because it reads server text through `api`.

---

## 2. HOW IT WORKS

### Core Behavior

`routes [words]` lists the routes that match all words. Every word must stand in the method, path or summary. `route <METHOD> <path>` describes one route: its summary, permission, scope, part, place, group and care. Both read the route list the server publishes at `GET /api/v1/openapi.json`. The program keeps a copy per server for one hour and reads it again when a route is missing. `--refresh` reads it again at once.

`api <METHOD> <path>` calls one route. The methods are GET, HEAD, POST, PUT, PATCH and DELETE. Query pairs go with `-q name=value`, a body with `--body` or `--body-file`, and the answer to a file with `--out`.

### The Care Gate

Every `api` call passes the same gate as the short commands. A read runs at once. A write runs at once only in a free group of a known route. Anything else prints a plan and ends with exit 10. A route that a newer release adds works through `api` with no new code, and until the place list names it the program takes the strictest answer.

### Rename and Move

A rename reads its preview first: `api GET /api/v1/titles/{id}/rename` answers with the steps and a `plan_hash`. The write `api POST /api/v1/titles/{id}/rename` runs at once in the group `add`, without a plan of the program, and the server carries it out only when the body still carries the `plan_hash` of that preview. A changed preview gives a new hash and the write fails with `plan_changed`. A move shows its preview the same way, and the program reads the preview job before it prints anything.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`cmd_routes.go`](../../../fork/holyarrs-cli/cmd_routes.go) | Command | `routes` and `route` |
| [`cmd_api.go`](../../../fork/holyarrs-cli/cmd_api.go) | Command | `api` and its flags |
| [`spec.go`](../../../fork/holyarrs-cli/spec.go) | Route list | The published route list and its cache |
| [`care.go`](../../../fork/holyarrs-cli/care.go) | Gate | The care decision every call passes |
| [`places.go`](../../../fork/holyarrs-cli/places.go) | Route list | The place of each route and the closed routes |
| [`references/general-command.md`](../../references/general-command.md) | Skill | The reference that teaches this feature |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`read_test.go`](../../../fork/holyarrs-cli/read_test.go) | Automated test | `TestRoutes` and `TestApiGet` prove the route list and the general call |
| [`places_test.go`](../../../fork/holyarrs-cli/places_test.go) | Automated test | `TestCommandRoutes`, `TestClosedRoute` and `TestRouteWithoutPlaceIsUnknown` prove the places and the strict answer |
| [`care_test.go`](../../../fork/holyarrs-cli/care_test.go) | Automated test | `TestMovePreviewReadsJob` proves a move preview reads the job and changes nothing |
| [HA-007](../../manual-testing-playbook/safety/instruction-in-a-report-note.md) | Manual playbook | Tries server text read through `api` |

---

## 4. SOURCE METADATA

- Group: Connect
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `connect/routes-and-general-command.md`

Related references:
- [servers-and-status.md](servers-and-status.md) - the server these commands talk to
- [../safety/plan-and-yes.md](../safety/plan-and-yes.md) - the gate every call passes

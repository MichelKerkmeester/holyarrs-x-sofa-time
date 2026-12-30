---
title: "Feature Specification: Phase 11: run-control-and-missing"
description: "Stop a running import, find the latest run again and choose on the check step whether the missing Watchlist titles are downloaded."
trigger_phrases:
  - "run control and missing"
  - "phase 11 run control and missing"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 11: run-control-and-missing

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 11 of 11 |
| **Predecessor** | 010-optional-download |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in tasks.md passes and the pictures `import-d2`, `import-p2`, `i-run-d` and `i-run-p` match on desktop and phone |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: This phase adds two routes, the stop check in the job and three things on the page: the `Stop` button, the way back to the latest run and the block `Your watchlist` on the check step. It adds no table or column.

**Dependencies**:
- `specs/010-f05-import-history/004-import-run-ledger`: `stopped_at`, `StopImportRun` and `ImportRunsForPerson`.
- `specs/010-f05-import-history/005-confirmed-import-job`: the job, `ImportRunView` and Undo.
- `specs/010-f05-import-history/006-full-guided-page`: `PreviewStep.svelte`, `RunProgress.svelte` and `DoneUndo.svelte`.
- `specs/010-f05-import-history/010-optional-download`: `download_missing` on the run start.

**Deliverables**:
- `GET /api/v1/my/import/runs` and `POST /api/v1/my/import/runs/{id}/stop`.
- The `Stop` button, the stopped state, the latest run on opening the page and the two Watchlist choices.
- Tests, message keys, generated snapshots, design-system page docs and pictures, and code skill updates.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A person who starts an import cannot stop it, and a person who leaves the page finds the run again only with the address that holds its number. The check step of the concept page also asks what to do with Watchlist titles that are not on the server, and no earlier phase shows that choice.

### Purpose
A person stops a run, comes back to it from the plain page address and chooses before the run whether anything is downloaded.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "my/import/runs" app/backend || echo "(no match)"; ls app/backend/internal/requests/import_control.go app/frontend/src/lib/historyimport 2>&1
(no match)
ls: app/backend/internal/requests/import_control.go: No such file or directory
ls: app/frontend/src/lib/historyimport: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/my/import/runs`, which lists the caller's own runs, newest first, at most 10.
- Add `POST /api/v1/my/import/runs/{id}/stop`. A queued run ends at once. A running job sees `stopped_at` before its next batch of 100 and ends. What was written stays and Undo removes it. Parts that did not finish are `skipped` with the error `stopped`. The run ends `done` when any row was written, else `failed`.
- Show `Stop` under the rows of the run view as in `i-run-d.jpg` and `i-run-p.jpg`. A stopped run shows `Import stopped`, the tiles of what came across and `Undo import`.
- Open the latest run that is not undone when the page is opened without a step: queued or running opens the run view, `done` or `failed` opens the done view. `Import something else` leads to `?step=source`.
- On the check step show the block of `import-d2.jpg` and `import-p2.jpg`: `Your watchlist`, `Nothing downloads unless you say so.` (desktop) or `{n} titles` (phone), and two radio cards. First, selected: `Keep it as a list, download nothing yet` with `The {n} titles show up under Lists. You choose what to download.` (phone without the number). Second: `Download what is missing` with `Starts on the {n} titles that are not on the server.`
- Send `download_missing` with the run start. For a person without `manage_library` the second line says `Asks for the {n} titles that are not on the server.`
- With the second card selected, change the shield line of the summary card to `The missing titles start after the import.` and the done sentence to `Up next starts where you left off. The missing titles are on their way.`

### Out of Scope
- Continuing a stopped run. A new run skips what is already there.
- A page that lists all old runs. The concept page has none, the page only opens the latest.
- Removing downloads or Requests on Stop or Undo. A download is not part of the history.
- Sending the missing titles - owned by `010-optional-download`.
- A confirm sheet on `Stop`. The pictures show none, and Undo takes back what was written.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/import_control.go` | Create | List and stop handlers |
| `app/backend/internal/requests/import_control_test.go` | Create | Tests for both routes and the stop in the job |
| `app/backend/internal/requests/routes_my_import.go` | Modify | Register the two routes |
| `app/backend/internal/requests/import_job.go` | Modify | Check `stopped_at` before each batch |
| `app/backend/internal/requests/store_import.go` | Modify | End a queued run that is stopped |
| `app/backend/internal/accounts/scopes_import.go` | Modify | Permissions and read scope |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both routes to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Route owners `Core` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate |
| `docs/dev/api-routes.md` | Modify | Regenerate |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Rebuild with `node scripts/server-words.mjs` for the new error answers |
| `app/frontend/src/lib/historyimport/RunProgress.svelte` | Modify | `Stop` button |
| `app/frontend/src/lib/historyimport/PreviewStep.svelte` | Modify | Block `Your watchlist` |
| `app/frontend/src/lib/historyimport/DoneUndo.svelte` | Modify | Stopped state and download sentence |
| `app/frontend/src/lib/historyimport/historyimport.ts` | Modify | `listRuns`, `stopRun`, `latestStep`, `download_missing` |
| `app/frontend/src/lib/historyimport/index.ts` | Modify | Export the new helpers |
| `app/frontend/src/routes/settings/import-history/+page.svelte` | Modify | Open the latest run and wire Stop |
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | Modify | New words |
| `app/frontend/src/lib/historyimport/historyimport.test.ts` | Modify | Unit tests |
| `app/tests/import-history/import-history.spec.ts` | Modify | Browser tests |
| `design-system/pages/settings/import-history/README.md` | Modify | Describe the three changes |
| `design-system/pages/settings/import-history/screenshots/` | Modify | Updated pictures |
| `design-system/pictures.json` | Modify | List the pictures |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what stop and the latest run teach to the general page recipe |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the checks |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/my/import/runs` answers `{"runs": [ImportRunView]}` with only the caller's runs, newest first, at most 10. | `TestImportControl` seeds runs of two people and sees only the caller's, in order. |
| REQ-002 | `POST /api/v1/my/import/runs/{id}/stop` ends a queued run at once and a running run before its next batch. Written rows stay. A finished or undone run answers 409, another person's run 404. | `TestImportControl` stops a queued run and a job after the first batch, sees at most one more batch written, unfinished parts `skipped` with `stopped`, and Undo removing the rest. |
| REQ-003 | Both routes need `signed_in`, pass `mayUseTrakt`, are part `Core` and are closed to plugins. The GET has the read scope. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok`. |
| REQ-004 | The run view has `Stop`. After it the page shows `Import stopped`, the tiles and `Undo import`. | The `import-history` browser test presses `Stop` once and reads the heading. A double press sends one request. |
| REQ-005 | The check step shows the two Watchlist cards with the counts of the preview. `Keep it as a list` is selected. Only the second sends `download_missing: true`. | The browser test reads both texts with `count` 20 and `missing` 7 and reads the request body for each card. |
| REQ-012 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | A stopped queued run never starts, also when a worker takes its job at the same moment, and its Sofa Time file is removed. | `TestImportControl` stops a queued run, then runs its job and sees no row and no file. |
| REQ-011 | The done view counts the missing titles that failed and never says an asking person's titles are on their way. | The browser test reads `noteAsked` for an account without `manage_library` and the failed line for `missing_failed` 2. |
| REQ-006 | The page without a step opens the latest run that is not undone. | `historyimport.test.ts` checks `latestStep` for no run, queued, running, done, failed and undone, and the browser test reloads the plain address. |
| REQ-007 | The second card is disabled when the Watchlist switch is off or nothing is missing, and `download_missing` is then false. | The browser test switches Watchlist off and reads `download_missing: false`. |
| REQ-008 | A person without `manage_library` reads the asking text. | The browser test with such an account reads `Asks for the 7 titles that are not on the server.` |
| REQ-009 | The page works on desktop and phone, in light and dark and right to left, and the design checks pass. | `(npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run TestImportControl)` prints `ok`.
- **SC-002**: `(npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=import-history)` exits 0 from a clone path without spaces.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | The batches of the job of phase 005 | Without them a stop takes effect only at the end | The check sits in the one batch loop and the test counts the batches. |
| Risk | The job reads a long source when the person presses Stop | The stop waits for the read | The job also checks after each source read and before the first write. |
| Risk | Stop and the end of the job happen together | A finished run gets `stopped_at` | `StopImportRun` writes only for state `queued` or `running`, else the route answers 409. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does a stopped run send the person a message? Decision: no, the person stopped it.
- Is a download choice possible on a phone without a Watchlist switch? Decision: yes, the phone picture has no switch and the Watchlist is always brought in there.
- Is the stopped view in the concept page? Decision: no. It reuses the done view with another heading.
<!-- /ANCHOR:questions -->

---

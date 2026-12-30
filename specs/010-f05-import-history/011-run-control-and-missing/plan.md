---
title: "Implementation Plan: Phase 11: run-control-and-missing"
description: "Add the run list and stop routes, a stop check in the import job and the Stop button, latest run and Watchlist choice on the page."
trigger_phrases:
  - "run control and missing plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: run-control-and-missing

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go in package `requests`, Svelte 5 and TypeScript |
| **Framework** | `net/http` mux and the page `/settings/import-history` |
| **Storage** | `import_runs` of phase 004. No new table or column |
| **Testing** | Go tests, Vitest, Playwright `import-history`, phone audit, design-system check |

### Overview
Two small routes over store functions that exist, one check in the batch loop of the job and three changes on the page.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phases 005, 006 and 010 pass their Verify lines

### Definition of Done
- [ ] `(go test ./app/backend/internal/requests -run 'TestImportControl|TestImportJob')` prints `ok`
- [ ] `(go test ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Handler over store.

### Key Components
- **`requests/import_control.go`**: `listImportRuns` and `stopImportRun`, methods of `OutsideListHandlers`, both behind `mayUseTrakt`. No SQL.
- **`requests/store_import.go`**: gains `EndQueuedImportRun(ctx, s, id, now)`, which sets a queued run to `failed` and its queued parts to `skipped` with `stopped` in one transaction. `EndQueuedImportRun` writes only `WHERE state = 'queued'`, sends no message and removes a Sofa Time temp file. `SetImportRunState` moves to `running` only from `queued` or `running`. When that changes no row the job ends at once and writes nothing, so a stopped queued run never starts again. `StopImportRun` writes only for a queued or running run.
- **`requests/import_job.go`**: before each batch of 100 and after each source read, `stopped(ctx, runID)` reads `stopped_at`. When set, the job marks unfinished parts `skipped` with `stopped`, sends no message and no missing title, and ends the run `done` when a row was written, else `failed`. A Sofa Time temp file is removed as for any final state.
- **`RunProgress.svelte`**: new props `stopping: boolean` and `onstop: () => void`. The button is disabled while stopping.
- **`PreviewStep.svelte`**: new prop `canManage: boolean`. Two radio cards, native `input type="radio"` rows in one `radiogroup`, built like the source cards of phase 003 (`#lib/ui` has no radio part), with `preview.parts.watchlist.count` and `.missing`. The choice goes into `RunChoice.download_missing`. The block is hidden when the Watchlist part is not available. `canManage` is `session.can('manage_library')`.
- **`DoneUndo.svelte`**: reads `run.stopped_at` for the heading `Import stopped`, which wins over the failed view of phase 006 also when nothing came across, and `run.download_missing` for the sentence: `noteDownload` for a person who adds, `noteAsked` for a person who asks. When `run.missing_failed` is above 0 it shows `historyimport.done.missingFailed`.

### Routes

| Method and path | Permission | Scope | Part owner | Answer |
|---|---|---|---|---|
| `GET /api/v1/my/import/runs` | `signed_in` | read (`ReadRoutes`) | `Core` | 200 `{"runs": [ImportRunView]}`, 403 |
| `POST /api/v1/my/import/runs/{id}/stop` | `signed_in` | write | `Core` | 200 `ImportRunView`, 403, 404 not the caller's run, 409 run finished or undone. A second stop of a running run answers 200 |

### Message Keys

| Key | English line |
|-----|--------------|
| `historyimport.run.stop` | `Stop` |
| `historyimport.done.stopped` | `Import stopped` |
| `historyimport.done.stoppedNote` | `What came across stays. Undo takes it back.` |
| `historyimport.done.noteDownload` | `Up next starts where you left off. The missing titles are on their way.` |
| `historyimport.watchlist.title` | `Your watchlist` |
| `historyimport.watchlist.note` | `Nothing downloads unless you say so.` |
| `historyimport.watchlist.count.one`, `.other` | `{n} title`, `{n} titles` |
| `historyimport.done.noteAsked` | `Up next starts where you left off. You asked for the missing titles.` |
| `historyimport.done.missingFailed.one`, `.other` | `{n} missing title could not be added or asked for.`, `{n} missing titles could not be added or asked for.` |
| `historyimport.watchlist.keep` | `Keep it as a list, download nothing yet` |
| `historyimport.watchlist.keepSub.one`, `.other` | `The {n} title shows up under Lists. You choose what to download.`, `The {n} titles show up under Lists. You choose what to download.` |
| `historyimport.watchlist.keepSubShort` | `The titles show up under Lists. You choose what to download.` |
| `historyimport.watchlist.download` | `Download what is missing` |
| `historyimport.watchlist.downloadSub.one`, `.other` | `Starts on the {n} title that is not on the server.`, `Starts on the {n} titles that are not on the server.` |
| `historyimport.watchlist.askSub.one`, `.other` | `Asks for the {n} title that is not on the server.`, `Asks for the {n} titles that are not on the server.` |
| `historyimport.check.downloadsAfter` | `The missing titles start after the import.` |

### Data Flow
The page asks for the run list when its address has no step and `latestStep` picks the view. It shows a skeleton until the list arrives, so step 1 never flashes first. A failed list read opens step 1. A Stop that answers 409 reads the run again, because it just ended. `Stop` calls the route, and the follower of phase 006 sees the run end. The check step sends `download_missing`, which phase 010 reads.

### Upstream Files and Release Moves
The upstream files are `plugin_scopes.json` and the three generated files. Keep upstream rows, add the two routes and regenerate:

```text
go generate ./app/backend/cmd/holyarrs
go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update
go run ./app/backend/tools/apidoc
```

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/import/runs`. Why: it only reads.
- `control`: `POST /api/v1/my/import/runs/{id}/stop`. Why: it runs an import, which the Control group names.

The path rules of `ai/mcpkeys/groups.go` would give another group for `POST /api/v1/my/import/runs/{id}/stop`. Add one line for each of these to the `overrides` map in that file.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Run view with Stop: running, stopping, Import stopped with tiles and Undo.
- Check step, block Your watchlist: both cards, the second disabled, the asking text for a person who may only ask.
- Done view with missing titles that failed, and the latest run opened from the plain address.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Prime Video - Downloading a TV series - 03.webp`: a clear button that cancels the running work.
- `context/inspiration/phone/Disney+ - Pausing a download - 02.webp`: a sheet that says where the work stands.
- `context/inspiration/phone/Netflix - Canceling download - 02.webp`: one row that stops it.
- `context/inspiration/phone/Netflix - Downloads - 03.webp`: a run found back later, with its state.
- `context/inspiration/phone/Hypelist - Importing a website - 07.webp`: a long run that can be left.
- `context/inspiration/desktop/Netflix - Submitting an access request - 07.webp`: a running request with a cancel button.
- `context/inspiration/desktop/Netflix - Transfer a profile - 06.webp`: two explained choices, one picked.
- `context/inspiration/desktop/Spotify - Requesting data - 06.webp`: the chosen card shows its new state.
- `context/inspiration/desktop/YouTube Music - Uploading a music - 02.webp`: a corner card with Stop.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the earlier phases. Implementation adds the routes, the job check and the page changes. Verification runs Go, web and design checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

`import_control_test.go` uses a real test store, a fake source with 250 items and a hook between batches that calls stop. Vitest covers `latestStep`, `stopRun` and the request body. The browser test covers Stop, the reload of the plain address and both Watchlist cards, desktop and phone.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phases 004, 005, 006 and 010. Go, Node, Vitest and Playwright. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a stop loses written rows, a person sees another person's run or a download starts without the second card. Revert the commit of this phase and regenerate the three generated files. The code skill files revert with the same commit. No table or column belongs to this phase. A run with `stopped_at` set stays readable and Undo still works. Then run `(go test ./app/backend/internal/requests/... && npm --prefix app/frontend run test)`.
<!-- /ANCHOR:rollback -->
---

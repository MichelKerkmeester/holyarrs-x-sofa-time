---
title: "Feature Specification: Optional download for missing titles"
description: "Send the titles a run could not find on the server to the add or Request path when the person chose that on the check step."
trigger_phrases:
  - "optional download"
  - "download missing imported titles"
  - "request missing imported titles"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Optional download for missing titles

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
| **Phase** | 10 of 11 |
| **Predecessor** | 009-match-chooser |
| **Successor** | 011-run-control-and-missing |
| **Handoff Criteria** | Every Verify line in tasks.md passes and a run with `download_missing` sends its missing Watchlist titles through the add or Request path, while a run without it sends nothing |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: Backend only. The concept page offers the choice on the check step, under `Your watchlist`, before the run starts. This phase makes a run with `download_missing` send its missing titles. The two choices on screen are built by `011-run-control-and-missing`.

**Dependencies**:
- `specs/010-f05-import-history/004-import-run-ledger`: the column `download_missing` and the table `import_missing` with `ListImportMissing` and `SetImportMissingAction`.
- `specs/010-f05-import-history/005-confirmed-import-job`: the job saves the missing Watchlist titles of each run.
- `specs/010-f05-import-history/009-match-chooser`: a title matched later can be missing too.
- HolyArrs add and Request services: `library.Service.Add` (`app/backend/internal/library/service.go:182`), `shows.Service.AddShow` (`app/backend/internal/shows/add.go:141`), `requests.Service.Ask` (`app/backend/internal/requests/ask.go:430`) and `AskShow` (`app/backend/internal/requests/ask_shows.go:33`). The job calls them directly and sends no HTTP request.

**Deliverables**:
- `requests/import_download.go` with `SendMissing`.
- `download_missing` accepted by the run start, the call from the job and from the match chooser, and the wiring in `wire_history_import.go` and `router.go`.
- Tests and the regenerated API contract.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Many Watchlist titles of a person are not on the server. The concept page lets the person choose `Download what is missing` before the run, but nothing sends those titles to the add or Request path. No other import action may start a download.

### Purpose
A person who chose it gets the missing Watchlist titles added and searched, or requested when they may not add, and a person who did not choose it gets nothing downloaded.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "func \(s \*Service\) (Add|AddShow|Ask|AskShow)\(" app/backend/internal
app/backend/internal/shows/add.go:141:func (s *Service) AddShow(ctx context.Context, id string, opt ShowAddOptions, by domain.Actor) (int64, int64, error) {
app/backend/internal/library/service.go:182:func (s *Service) Add(ctx context.Context, m metadata.Movie, opt AddOptions, by domain.Actor) (int64, int64, error) {
app/backend/internal/requests/ask_shows.go:33:func (s *Service) AskShow(ctx context.Context, p Person, id string, seasons []int) (Result, error) {
app/backend/internal/requests/ask.go:430:func (s *Service) Ask(ctx context.Context, p Person, tmdbID string) (Result, error) {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `SendMissing(ctx, userID, runID)` in `requests/import_download.go`. It reads the rows of `import_missing`, which hold no watched title, with an empty action and writes an action for each.
- A person with `manage_library` adds the title with search on add. A person with `ask` only sends a Request through the normal Request service, with its limits and approval.
- Accept the field `download_missing` on `POST /api/v1/my/import/runs` for every source.
- Call `SendMissing` from the job after the Watchlist part, only when the run has `download_missing` and was not stopped, and from the match chooser for a matched Watchlist title of such a run.
- Check the person from the stored row before sending. A Kid, a restricted account or an inactive person sends nothing.

### Out of Scope
- A download button or checkboxes on the done view. The concept page has the choice on the check step only.
- A route of its own. The choice travels with the run start.
- The two choices on the check step - built by `011-run-control-and-missing`.
- Downloading for watched movies and episodes. The page offers it for the Watchlist only.
- Removing added titles or Requests on Undo. A download is not part of the history, and removing a title could delete files.
- A new downloader or a second add or Request rule.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/import_download.go` | Create | `MissingSender` and `SendMissing` |
| `app/backend/internal/requests/import_download_test.go` | Create | Tests for both paths, refusals, retry and no send without the choice |
| `app/backend/internal/requests/import_job.go` | Modify | Call `SendMissing` after the Watchlist part |
| `app/backend/internal/requests/import_matches.go` | Modify | Save and send a matched Watchlist title |
| `app/backend/internal/requests/routes_my_import.go` | Modify | Accept `download_missing` on the run start |
| `app/backend/cmd/holyarrs/wire_history_import.go` | Modify | Build `MissingSender`, set it on the job and on `OutsideLists` |
| `app/backend/internal/requests/outside_lists.go` | Modify | Field `ImportSender` on `OutsideLists` |
| `app/backend/internal/requests/routes_outside_lists.go` | Modify | Field `Sender` on `OutsideListHandlers` for the chooser |
| `app/backend/cmd/holyarrs/router.go` | Modify | Pass the sender to the handlers |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate the run start body |
| `fork/holyarrs-cli/features_test.go` | Modify | The CLI shows the new fields (shared decision 136) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | The CLI shows the new fields (shared decision 136) |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A run without `download_missing` sends nothing, even with missing titles. | `TestImportDownload` runs such a job with fake add and ask services and counts zero calls. |
| REQ-002 | With `download_missing`, a person with `manage_library` gets each missing title added with search on add, with the defaults of the normal add route. | `TestImportDownload` sees one add per movie and per show and the actions `added` or `searched`. |
| REQ-003 | A person with `ask` and without `manage_library` gets a Request for each title. Limits and approval apply. | `TestImportDownload` sees one ask per title and the action `requested`. A title over the weekly limit ends `failed` and the run goes on. |
| REQ-004 | A Kid, a restricted account without `ask` and an inactive person send nothing. | `TestImportDownload` covers the three and counts zero calls. |
| REQ-005 | A stopped run sends nothing. | `TestImportDownload` sets `stopped_at` and counts zero calls. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | An added movie and show are searched at once, with the saved defaults of their kind. | `TestImportDownload` reads `SearchOnAdd` true and the default folder on both fake add calls. |
| REQ-011 | `ImportRunView.missing_failed` counts the titles that could not be added or asked for, and a Stop between two titles sends no further one. | `TestImportDownload` sees `missing_failed` 1 after one failing title, and one call when the run is stopped after the first. |
| REQ-006 | A title that is in the Library or was already requested ends `skipped` and makes no duplicate. A second run of the job sends a title only once. | `TestImportDownload` calls `SendMissing` twice and counts one call per title. |
| REQ-007 | A Watchlist title matched in the chooser of a run with `download_missing` is sent the same way. | `TestImportDownload` resolves a match and sees one call. |
| REQ-008 | One failed title does not fail the run. | `TestImportDownload` makes one add fail, sees `failed` on that row and the run `done`. |
| REQ-009 | A watched Watchlist title is never added or requested, also when it is not on the server. | `TestImportDownload` imports a watched movie and an unwatched one, both not in the Library, and counts one call. It matches a watched title in the chooser and counts no call. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run TestImportDownload)` prints `ok`.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | The add and Request services of HolyArrs | Their arguments can change on a newer release | All calls sit in `import_download.go` behind two small interfaces that the tests fake. |
| Risk | A long Watchlist starts many searches at once | The indexers are busy | Search on add goes through the normal job queue and its pools. Titles are sent one after the other. |
| Risk | A download starts that the person did not choose | Unwanted files | One guard at the top of `SendMissing` reads `download_missing` from the stored run, and a test counts zero calls without it. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which quality and folder does an added title get? Decision: the same defaults as the add route when the body names none. The builder reads `app/backend/internal/discover/title_routes.go` and the show add route first and copies no other value.
- Which seasons does a show get? Decision: what a plain add or a plain Request of a show gets.
- Does Undo take the downloads back? Decision: no. The person removes a title on its own page.
<!-- /ANCHOR:questions -->

---

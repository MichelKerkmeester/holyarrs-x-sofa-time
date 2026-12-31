---
title: "Implementation Plan: Optional download for missing titles"
description: "Send the missing Watchlist titles of a run with download_missing through the add or Request services from the import job."
trigger_phrases:
  - "optional download plan"
  - "download missing imported titles plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Optional download for missing titles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, package `requests` |
| **Framework** | The `history_import` job of phase 005 |
| **Storage** | `import_runs.download_missing` and `import_missing` from phase 004. No new table or column |
| **Testing** | Go `testing` with fake add and ask services |

### Overview
`SendMissing` reads the missing titles of one run and sends each to the add or Request path of HolyArrs, by the permissions of the stored person. The job calls it after the Watchlist part, the match chooser calls it for a matched title, and the run start accepts the choice.
No mockup needed: this phase changes no screen.
The CLI gets one small task: it shows the number of missing titles that failed (`missing_failed`) and take `download_missing` through the general command (shared decision 136). No route is added.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phases 005 and 009 pass their Verify lines
- [ ] The defaults of the add routes are read and written down beside `SendMissing`

### Definition of Done
- [ ] `(go test ./app/backend/internal/requests -run 'TestImportDownload|TestImportJob|TestImportMatches')` prints `ok`
- [ ] `(go test ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One service called by the job.

### Key Components
- **`requests/import_download.go`**: `MissingSender` with fields `Store *database.Store`, `Metadata metadata.Provider`, `Movies` (an interface over `library.Service.Add`), `Shows` (an interface over `shows.Service.AddShow`) and `Asks func() *Service`. `SendMissing(ctx context.Context, userID, runID int64) error`.
- **`requests/import_job.go`**: `ImportJob` gains `Sender *MissingSender`. A nil sender sends nothing. It calls `SendMissing` once, after the Watchlist part is written.
- **`requests/import_matches.go`**: a matched Watchlist title that is not in the Library and not watched (`missingWatchlist`, with the stored plays) is saved with `SaveImportMissing` and, for a run with `download_missing`, sent.
- **`requests/routes_my_import.go`**: the run start body accepts `download_missing` and passes it to `CreateImportRun` as `DownloadMissing`. It has no effect without `with_watchlist`.
- **`cmd/holyarrs/wire_history_import.go`**: builds one `MissingSender` from the `OutsideLists` it gets: its library, `shows.New` over that library and its `Asks` function, which is read at send time because the request service is built later. It sets the sender on the job and in the new field `ImportSender` of `OutsideLists`. `router.go` passes it to the new field `Sender` of `OutsideListHandlers`. `main.go` does not change.

### Send Rules
1. Read the run. Stop when `download_missing` is off, `stopped_at` is set or the run is undone.
2. Read the person with `accounts.ReadAsker`. Stop unless `state` is `active`. Stop for a member with a `max_rating`.
3. Role owner or `manage_library` in `perms`: a movie is looked up with `Metadata.Movie(ctx, tmdbID)` and added with `library.Service.Add` with `SearchOnAdd` true. A show is added with `shows.Service.AddShow` and the id `tmdb:<id>`. Both option structs first take the saved defaults from `KindDefaultsFor` (`requests/title_defaults.go:32`) with nothing sent, and then `SearchOnAdd` is set to true. A zero `ShowAddOptions` would add the show and never search. The actor is the person.
4. Else build the person with `personOf` (`requests/plex_watchlist.go`). Nil means stop. A movie goes to `Ask`, a show to `AskShow` with no season list.
5. Write the action with `SetImportMissingAction`: `added` or `searched` for an add, `requested` for a Request, `skipped` when the title is already there or `Result.Already` is true, `failed` on any other error.
6. Only rows with an empty action are read, so a restarted job sends nothing twice. A crash between an add and its action is safe, because the second add finds the title and ends `skipped`.
7. Before each title, check again that the run is not stopped or undone and that the person still passes rule 2, because a long Watchlist takes a while.

The run view gains `missing_failed`, the count of rows with action `failed`, so the done view never promises a title that was refused, for example by the weekly Request limit.

### Data Flow
The check step sends `download_missing` with the run start. The job writes the Watchlist, saves the titles that are not on the server in `import_missing`, then calls `SendMissing`. The add and Request services do the rest as for any other title.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup reads the add routes. Implementation adds the sender and its three callers. Verification runs the Go tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

`import_download_test.go` uses a real test store and fakes for the add services. `TestImportDownload` covers: no choice, manager, asker, weekly limit, Kid, inactive person, stopped run, repeat call, watched title, matched title and one failing title. No test reaches the network.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phases 004, 005 and 009. The `library`, `shows`, `requests` and `accounts` packages. No new Go package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a title is sent without the choice, or twice. Revert the commit of this phase. `download_missing` then has no effect again. No table or column belongs to this phase. Titles already added or requested stay, and an owner or the person removes them on their pages. Then run `(go test ./app/backend/internal/requests/...)`.
<!-- /ANCHOR:rollback -->
---

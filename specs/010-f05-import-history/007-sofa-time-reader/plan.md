---
title: "Implementation Plan: Phase 7: sofa-time-reader"
description: "Read a Sofa Time export ZIP within strict limits into shared preview data, extend the import job with a sofa_time source, favourites and dropped titles, and remove temporary files after use."
trigger_phrases:
  - "sofa time reader plan"
  - "sofa time export upload plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: sofa-time-reader

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, standard library `archive/zip`, `encoding/json`, `encoding/binary`, `unicode/utf16`, `mime/multipart`, `crypto/rand` |
| **Framework** | `net/http` ServeMux and the existing `history_import` job |
| **Storage** | One temporary ZIP in `os.TempDir()` or `OutsideListHandlers.TempDir`. Run data in the ledger of Phase 4 |
| **Testing** | Go `testing` with `httptest` and made-up exports built in code, structurecheck with `-tags structure` |

### Overview
The upload handler streams the multipart `file` part to a private temp file, reads the ZIP from it within the limits, and returns the shared preview with `upload_token`, `upload_bytes` and `notes`. Confirming a run with `source: "sofa_time"` creates the run and enqueues the existing job, which reads the file again, writes seven parts and removes the file.

### Upstream Files Edited and Conflict Handling

| Upstream file | Change | Conflict handling on a move to a newer release |
|---------------|--------|-----------------------------------------------|
| `app/backend/cmd/holyarrs/httpguard.go` | Add `path == requests.SofaTimeUploadPath` to `ownLimit` and the import | Keep every upstream path and add ours. Run `TestSofaTimeBodyLimit`. |
| `app/backend/internal/accounts/plugin_scopes.json` | Add the upload route to the closed list | Keep upstream rows. Run `TestEveryRouteMappedOrClosedForPlugins`. |
| `app/backend/cmd/holyarrs/openapi.json` | Generated | Never hand-merge. `go generate ./app/backend/cmd/holyarrs`. |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Generated | `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update`. |
| `docs/dev/api-routes.md` | Generated | `go run ./app/backend/tools/apidoc` from the repository root. |
No mockup needed: this phase changes no screen.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `002-preview-api`, `004-import-run-ledger` and `005-confirmed-import-job` of this topic pass.
- [ ] Feature 1 reads `watched_at = ''` as "date unknown", as the request below says.
- [ ] `mediafiles.FavouriteOf`, `AddFavourite` and `RemoveFavourite` exist.
- [ ] `008/dropped-and-rewatched-shows` is built, with the two functions below.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/requests/...)` prints `ok`.
- [ ] `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestSofaTimeBodyLimit')` prints `ok`.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] Docs updated (`spec/plan/tasks`).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered monolith with a bounded upload adapter.

### Key Components
- **`requests/sofa_time.go`**: `SofaTimeUploadPath = "/api/v1/my/import/sofa-time"`, `SofaTimeMaxBytes = 16 << 20`, `SofaTimeBodyMax = SofaTimeMaxBytes + 64 << 10`, `SofaTimePrefix = "holyarrs-sofa-time-"`. `newSofaTimeToken`, `validSofaTimeToken`, `sofaTimePath(dir, userID, token)`, `writeSofaTimeUpload`, `parseSofaTime(path string, now time.Time) (ImportData, SofaNotes, error)`, `removeSofaTimeFile`, `sweepSofaTimeUploads` and `readSofaTime`, the job source.
- **`requests/sofa_time_zip.go`**: `openSofaZip(path string) ([]sofaEntry, error)`. Checks the entry count, names, flags, methods and sizes, then reads each entry through `io.LimitReader`. Limits: `sofaMaxEntries = 500`, `sofaMaxEntry = 32 << 20`, `sofaMaxTotal = 64 << 20`, `sofaMaxItems = 200000`, `sofaMaxPlays = 100` per item.
- **`requests/sofa_time_plist.go`**: `parseListTitles(data []byte) (map[string]string, error)`. Reads `bplist00` with one dictionary from list id to name: trailer, offset table, dictionary, ASCII and UTF-16 strings, integers. At most 1 MiB and 10,000 objects. Every offset and length is checked. The dictionary is not nested, so there is no recursion. An id may be a string or an integer.
- **`requests/import_extras.go`**: `importFavourites`, `undoFavourites` and `importDropped`.
- **`cmd/holyarrs/httpguard.go`**: add `requests.SofaTimeUploadPath` to `ownLimit`. The `HandleFunc` call keeps the literal path text, because `perms_test.go` reads it.
- **`requests/routes_my_import.go`**: `m.HandleFunc("POST /api/v1/my/import/sofa-time", h.uploadSofaTime)` in `MyImportRoutes`. `OutsideListHandlers` gains `TempDir string`, empty means `os.TempDir()`.
- **`requests/import_preview.go`**: `previewFromImportData(ctx, db, userID, data ImportData) (ImportPreview, error)`. Matches with `mediafiles.TitlesBySourceID` once per preview and counts the missing Watchlist titles with `missingWatchlist`. All parts are matched. The 2000 item cap of the live sources does not apply to a file.
- **`requests/store_import.go`**: `CreateSofaTimeRun`, `ClearImportUpload`, `ActiveUploadPaths`.

### Reading the Export

| File, after the optional folder | Read as |
|---|---|
| `watchedMovie_*.json` | movie play, score |
| `watchedShow_*.json` | episode plays from `seasons[].episodes[]`, show score |
| `watchlistMovie_*.json`, `watchlistShow_*.json` | Watchlist title ordered by `listedAt`, plus plays and score when the entry has `watchedAt`, `plays`, `seasons` or `rating` |
| `stopWatchingMovie_*.json`, `stopWatchingShow_*.json` | dropped title when `archive_type` is `dropped`, plus plays and score |
| `*__listid_<number>_*.json` | own list, `type` per item, order `listedAt`, score when present |
| `sofa_time_list_titles.plist` | list names by id |
| `sofatime_favorites_v1.stlist` | favourites ordered by `rank`, `tv` or `movie` |
| anything else | skipped and named |

The time in a file name is local time and is not used. A file holding only `[]` with spaces and line ends is an empty list.

Fields:
- `tmdb` is the key. An entry without a positive `tmdb` falls back to the key rules of Phase 5 through `imdb`.
- `title` is a string or a number. A number is kept as its digits.
- `type` `tv` becomes kind `show`.
- `release_date` gives the year from its first four digits, when present.
- Known entry fields: `tmdb`, `imdb`, `title`, `type`, `runtime`, `genres`, `plays`, `watchedAt`, `addedDate`, `listedAt`, `release_date`, `rating`, `seasons`, `archive_type`, `rank`. Known season fields: `number`, `episodes`. Known episode fields: `number`, `addedDate`, `plays`. Every other field is named as `<file kind>.<field>`.

Merge rules:
- One play item per kind, TMDB id, season and episode. `Plays` is the highest `plays` seen, at least 1 and at most 100. `PlayedAt` is the latest known date, zero when no file knows one.
- A movie is watched when it stands in `watchedMovie_`, or elsewhere with `plays` above 0 or a `watchedAt`.
- The date of a movie is `watchedAt`. In `watchedMovie_` only, `addedDate` stands in when `watchedAt` is absent. The date of an episode is its `addedDate`.
- Unknown date: year 1970 or earlier, unreadable, more than 24 hours ahead, or absent. It is the zero time.
- A score is taken from the first of watched, stopped, Watchlist, list and favourite files that has one. Whole numbers 1 to 10. A show score is season 0, a movie score is season 0.
- A show with no episodes adds no play.

### Preview Answer and Notes
The answer is the shared preview of `010/preview-api` with `source: "sofa_time"`, `allowed`, `signed_in: true`, `account: ""`, `watch_history_on`, `partial: false`, `counts` and all seven `parts` with `available: true`. `dropped` also has `shows` and `movies`. It adds:

| Field | Type | Meaning |
|---|---|---|
| `upload_token` | string | 32 lowercase hex characters |
| `upload_bytes` | integer | Size of the saved file |
| `notes.skipped_files` | strings | Files that were not read |
| `notes.unknown_fields` | strings | Fields that were skipped |
| `notes.unreadable_entries` | integer | Entries left out |
| `notes.bad_scores` | integer | Scores left out |
| `notes.undated_movies` | integer | Movies watched with no date at all |
| `notes.undated_episodes` | integer | Episodes watched with no date at all |
| `notes.extra_plays` | integer | Earlier plays that have no date |

Statuses: 200. 400 no file part, empty file, not a ZIP, no known data file, a bad name, an encrypted entry, a broken data file (`<file> in the export could not be read.`). 403 when `mayUseTrakt(r)` is false, before the body is read. 413 over any limit. 415 not `multipart/form-data`. There is no 409.

Server lines: `This is not a Sofa Time export that can be read.`, `The export has a file name that cannot be used.`, `The export is protected by a password.`, `The export holds more than HolyArrs can read.`, `This file is larger than 16 MB.`, `The Sofa Time file is gone. Choose it again.`

### Run Start, Job and Undo
`POST /api/v1/my/import/runs` takes `source: "sofa_time"`, `upload_token`, `with_movies`, `with_episodes`, `with_ratings`, `with_watchlist`, `with_lists`, `with_favourites`, `with_dropped` and `download_missing`. At least one part switch is on. 201 answers `ImportRunView`. 410 missing or swept file, 404 token of another person, 409 another run active (the file is kept).

The job reads the file again and writes in the order movies, episodes, ratings, watchlist, lists, favourites, dropped, in batches of 100 keys. It resolves the Library title once per title. It re-checks the person and reads `stopped_at` before each batch, as Phases 5 and 11 say. It sends no score question and no message but the one of Phase 5.

- **Favourites**: one `store.Write` per batch. For each title: `mediafiles.FavouriteOf`. When absent, `mediafiles.AddFavourite` with `createdAt`, then `SaveImportFavourite` in the same transaction. `createdAt` is the creation time of the run minus the rank position in seconds, so `FavouritesOf` shows rank 1 first. When present, the title counts as `skipped`.
- **Dropped**: one `store.Write` per batch. For each title `mediaservers.AddDroppedTx(ctx, tx, userID, mediaservers.DroppedTitle{Kind, TMDBID, Ref, DroppedAt, ImportRunID: &runID})`. `added` false counts as `skipped`. A key with a `tmdb_id` has an empty `ref`. `DroppedAt` comes from `listedAt`, else `addedDate`, else the creation time of the run when both are unknown.
- **Undo**: inside the one transaction of Phase 5, for each row of `ListImportFavourites`: `FavouriteOf`, and `RemoveFavourite` only when `CreatedAt` still equals the stored value. Then `mediaservers.DeleteDroppedRunTx`. Then the Phase 5 steps.

### What this phase needs from other topics

**From `008/dropped-and-rewatched-shows`**, which owns `dropped_titles` (shared decision 106), used as it defines them:

```go
type DroppedTitle struct {
	Kind, TMDBID, Ref string
	DroppedAt         time.Time
	ImportRunID       *int64
}
func AddDroppedTx(ctx context.Context, tx *sql.Tx, userID int64, t DroppedTitle) (added bool, err error)
func DeleteDroppedRunTx(ctx context.Context, tx *sql.Tx, userID, runID int64) (int64, error)
```

They stand in `mediaservers`. Its trigger removes a drop only for a play without `import_run_id`, so the plays of an import leave the drop in place.

**From feature 1** (`006/plays-and-hidden-tables` and its readers): `watched_at = ''` means date unknown. `ProfilePlays` gives such a play with a zero `WatchedAt`. Month and day reads leave it out. It counts as watched everywhere. It is never the newest play. The history page says the date is unknown. An Undo of an untick writes it back as unknown, and not as now. An undated own play and a synced play of one item count once.

### Tables and Columns Used
This phase creates no table and adds no column. It uses `import_runs`, `import_run_parts` and `import_run_favourites` of Phase 4. Every write to another feature's table goes through that feature's functions.

### Route Contract

| Method and path | Permission | Scope | Part owner | Kid rule |
|-----------------|------------|-------|------------|----------|
| `POST /api/v1/my/import/sofa-time` | `signed_in` | `write` | `Core` | Handler calls `mayUseTrakt(r)`. A Kid, restricted account, plugin or plugin page viewer gets 403. |
| `POST /api/v1/my/import/runs` with `source: "sofa_time"` | `signed_in` | `write` | `Core` | Same check, from Phase 5. |

`accounts/scopes_import.go` adds `RoutePerms["POST /api/v1/my/import/sofa-time"] = webserver.NeedSignedIn`. No GET route is added.

### Parsing and Cleanup Rules
The temp file is opened with `O_CREATE | O_EXCL`, mode `0600`. The token is 16 bytes of `crypto/rand` in hex. Cleanup happens on four paths: a refused upload, the end of a run (never when `r.Stopping()` is true), a stopped queued run of Phase 11, and the sweep of files older than 24 hours that `ActiveUploadPaths` does not name. Undo does not need the file.

### AI Key Groups

- `control`: `POST /api/v1/my/import/sofa-time`. Why: it runs an import, which the Control group names.

The path rules of `ai/mcpkeys/groups.go` would give another group. Add one line to the `overrides` map.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the earlier phases and the two requests. Implementation builds the ZIP and property list readers first, then the merge, the upload route, the run source and the two extra parts. Verification runs the tests, route checks and structure check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

All test data is made up. `sofa_time_fixture_test.go` builds a ZIP from literal entries with invented titles and ids above 900000, and writes its own small `bplist00`. No real export is committed. `buildSofaExport(t, options)` returns the bytes, `largeSofaExport(t, shows, episodes)` makes the large one.

- `sofa_time_zip_test.go`: entry count, declared and real size, total size, names with paths, one top folder, `__MACOSX`, symbolic link, encrypted flag, repeated name, damaged and hostile property lists (offset outside the file, huge length, wrong magic).
- `sofa_time_test.go`: all seven counts, each trap of the format, preview writes nothing, confirm and job, restart, stale sweep, watch history off, Kid and plugin, no download, `TestSofaTimeLarge`.
- `import_extras_test.go`: favourites order, skip and Undo, dropped add, skip, kept after the imported plays and Undo.
- `httpguard_import_test.go`: 2 MiB passes on the upload path only.

Commands:
- `(go test ./app/backend/internal/requests -run 'TestSofaTime|TestSofaTimeZip|TestSofaTimeLarge|TestImportExtras')` prints `ok`.
- `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestSofaTimeBodyLimit')` prints `ok`.
- `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` prints `ok`.
- `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Go 1.27.5 standard library only. No new Go package. Existing packages `core/database`, `core/webserver`, `metadata`, `mediafiles`, `mediaservers`, `accounts`, `requests`. Phases 002, 004 and 005 of this topic, `006/plays-and-hidden-tables`, `013/profile-tables-cleanup` and `008/dropped-and-rewatched-shows`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: an upload writes outside the temp folder, a refusal or finished run leaves a temp file, a preview writes rows, or a limit can be passed.

Rollback: Undo any Sofa Time run that added favourites or dropped titles first, because the revert takes their Undo steps away. Then revert the Phase 7 commit with `git revert <sha>`, regenerate `openapi.json`, the route snapshot and `docs/dev/api-routes.md`, and delete leftover `holyarrs-sofa-time-*` files in the temp folder. No table is dropped. Plays, lists and scores of a run can still be undone by run id. Rerun the commands of Section 5.
<!-- /ANCHOR:rollback -->
---

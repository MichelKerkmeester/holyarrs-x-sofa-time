---
title: "Feature Specification: Phase 7: sofa-time-reader"
description: "Read a real Sofa Time export ZIP with strict limits, show what is in it before anything is saved, and import plays, scores, Watchlist, own lists, favourites and dropped shows with Undo."
trigger_phrases:
  - "sofa time reader"
  - "phase 7 sofa time reader"
  - "sofa time export upload"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: sofa-time-reader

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
| **Phase** | 7 of 11 |
| **Predecessor** | 006-full-guided-page |
| **Successor** | 008-sofa-time-file-picker |
| **Handoff Criteria** | Every Verify line in `specs/010-f05-import-history/007-sofa-time-reader/tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: This phase adds the Sofa Time upload route, the reader of the export ZIP, the notes about the file, the `sofa_time` source of the run, the favourites and dropped parts of the job and of Undo, and temporary file cleanup. It adds no screen. The file picker and the notes on screen are Phase 8. The format is the one in `specs/010-f05-import-history/context/sofa-time-format.md`, read from a real export on 2026-12-30.

**Dependencies**:
- `specs/010-f05-import-history/context/sofa-time-format.md` for the container, the files, the fields and the traps.
- `specs/010-f05-import-history/002-preview-api` for the shared `ImportPreview` answer with seven parts.
- `specs/010-f05-import-history/004-import-run-ledger` for `import_runs`, the columns `with_favourites` and `with_dropped`, the part counter `undated` and the table `import_run_favourites`.
- `specs/010-f05-import-history/005-confirmed-import-job` for `ImportData`, the job, the play, list and rating writes and Undo.
- `specs/006-f01-watched-history`: `user_plays.watched_at = ''` must mean "date unknown" in every reader. This is a request to that topic, recorded in `plan.md`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` for `mediafiles.FavouriteOf`, `AddFavourite` and `RemoveFavourite`.
- `specs/008-f03-up-next/011-dropped-and-rewatched-shows` for `dropped_titles` and its functions `mediaservers.DroppedTitle`, `AddDroppedTx` and `DeleteDroppedRunTx`. Its trigger leaves a drop in place when a play carries an `import_run_id`.

**Deliverables**:
- `POST /api/v1/my/import/sofa-time` with a 16 MiB cap, multipart `file` field, ZIP limits and temp cleanup.
- The upload path in `ownLimit` of `cmd/holyarrs/httpguard.go`, so the app-wide 1 MiB body limit does not refuse the file first.
- The reader in `sofa_time.go`, `sofa_time_zip.go` and `sofa_time_plist.go`, without a new Go package.
- The `favourites` and `dropped` parts of the job and of Undo in `import_extras.go`.
- Made-up test files built in code, among them one with 50,000 episodes.
- Regenerated OpenAPI, route table and API route docs.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
People who used Sofa Time have no account to sign in to inside HolyArrs. Their history is a ZIP with up to a dozen files, and HolyArrs 1.4.26 has no route, no reader and no import source for it. The file comes from outside the app and can be large, broken or hostile.

### Purpose
An adult with ask rights uploads the export, sees what was found and what will be left out, imports the chosen parts through the shared job, also while the owner watch history switch is off, and has the temporary file removed when the run ends or after 24 hours.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (ls app/backend/internal/requests/sofa_time.go app/backend/internal/requests/import_extras.go 2>&1; rg -c 'plist' go.mod || echo 'no plist package in go.mod'; rg -n 'maxBody = |ownLimit := ' app/backend/cmd/holyarrs/httpguard.go)
ls: app/backend/internal/requests/import_extras.go: No such file or directory
ls: app/backend/internal/requests/sofa_time.go: No such file or directory
no plist package in go.mod
19:const maxBody = 1 << 20
24:	ownLimit := func(path string) bool {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `POST /api/v1/my/import/sofa-time` with multipart field `file`, a 16 MiB cap and a plain error per refusal.
- Save the upload to a private temporary file named from the caller id and a random 32 hex token. Remove it on any refusal.
- Export `requests.SofaTimeUploadPath` and add it to `ownLimit` in `cmd/holyarrs/httpguard.go`.
- Read the ZIP in memory, never onto disk, within the limits on the number of entries, the unpacked size and the entry names.
- Read `watchedMovie_`, `watchedShow_`, `watchlistMovie_`, `watchlistShow_`, `stopWatchingMovie_`, `stopWatchingShow_`, each `<name>__listid_<number>_` file, `sofa_time_list_titles.plist` and `sofatime_favorites_v1.stlist`. Merge the files into one item per title and episode.
- Handle every trap of the format: a date in 1970 means no date, a bulk mark date is kept, `plays` above 1 gives earlier plays without a date, a title may be a JSON number, fields may be absent, a date before release is kept, scores are whole numbers from 1 to 10, season 0 is read, 50,000 episodes work, and an unknown file or field is skipped and named.
- Return the shared preview answer plus `upload_token`, `upload_bytes` and `notes`. Write no row during preview.
- Extend `POST /api/v1/my/import/runs` with `source: "sofa_time"`, `upload_token`, `with_favourites` and `with_dropped`. Enqueue the existing `history_import` job.
- Write the `favourites` part and the `dropped` part, and take them away again on Undo.
- Remove the temp file when the run reaches a final state and clear `upload_path`. Sweep stale files older than 24 hours on later uploads.
- The owner watch history switch does not concern a file. Neither the upload, the run start nor the job checks it for `sofa_time`.
- Keep the same `mayUseTrakt` gate, `signed_in` permission, `write` scope, `Core` part owner, owner-function writes, idempotent Undo and no-download rule as Phase 5.

### Out of Scope
- The file picker sheet, the notes on screen and the error wording in the page - owned by `specs/010-f05-import-history/008-sofa-time-file-picker`.
- Simkl and Trakt preview and job work. Neither source gives favourites or dropped titles here.
- The match chooser. Every Sofa Time entry carries a TMDB id, so nothing from this source goes to it.
- Optional download - owned by `specs/010-f05-import-history/010-optional-download`.
- Table DDL and owner tables - in `specs/010-f05-import-history/004-import-run-ledger` and the owner features.
- Levels, badges and their one summary after an import - owned by `specs/013-f08-personal-profile`.
- `genres`, `runtime` and `release_date` of the export, apart from the year. HolyArrs reads its own metadata.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/sofa_time.go` | Create | Limits, token path helpers, field reading, merge into `ImportData`, notes, job source and cleanup |
| `app/backend/internal/requests/sofa_time_zip.go` | Create | ZIP limits and entry name checks, in memory |
| `app/backend/internal/requests/sofa_time_plist.go` | Create | Small reader of the binary property list with the list names |
| `app/backend/internal/requests/sofa_time_test.go` | Create | Trap, preview, job, Undo, cleanup and large import tests |
| `app/backend/internal/requests/sofa_time_zip_test.go` | Create | Hostile ZIP and property list tests |
| `app/backend/internal/requests/sofa_time_fixture_test.go` | Create | Builds made-up exports, with its own property list writer |
| `app/backend/internal/requests/import_extras.go` | Create | Favourites and dropped writes and Undo |
| `app/backend/internal/requests/import_extras_test.go` | Create | Favourites and dropped tests |
| `app/backend/internal/requests/import_job.go` | Modify | `sofa_time` source, `upload_token`, the two extra parts and their Undo |
| `app/backend/internal/requests/import_preview.go` | Modify | Build the shared preview from `ImportData` with Library matches and `notes` |
| `app/backend/internal/requests/routes_my_import.go` | Modify | Add the upload route and its handler |
| `app/backend/internal/requests/store_import.go` | Modify | Upload run fields, clear upload path, list active upload paths |
| `app/backend/cmd/holyarrs/httpguard.go` | Modify | Add `requests.SofaTimeUploadPath` to `ownLimit` |
| `app/backend/cmd/holyarrs/httpguard_import_test.go` | Create | A file over 1 MiB passes the app-wide limit on the upload path only |
| `app/backend/internal/accounts/scopes_import.go` | Modify | Add `NeedSignedIn` for the upload route |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the upload route to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | `Core` route owner for the upload route |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate with `go generate ./app/backend/cmd/holyarrs` |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate with `go run ./app/backend/tools/apidoc` |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Rebuild with `node scripts/server-words.mjs` |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of the new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` line for the route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `POST /api/v1/my/import/sofa-time` accepts only `multipart/form-data` with one part named `file` that holds a ZIP. It caps the file at 16 MiB and the body at 16 MiB plus 64 KiB. It refuses an empty file, a wrong content type, an oversized body or file, a file that is no ZIP and an export with no known data file, with a plain message, and removes any temporary file before answering. | A made-up export returns 200. 16 MiB plus 1 byte returns 413. A non-multipart request returns 415. A text file and a ZIP with only a photo return 400. No `holyarrs-sofa-time-*` file remains after any refusal. |
| REQ-002 | The reader turns the export into the shared `ImportData`: movie and episode plays, scores, Watchlist titles, own lists, favourites and dropped titles. One title or episode appears once, also when several files name it. A known data file that is not a JSON array, has trailing bytes or is not UTF-8 refuses the whole upload and names the file. An entry that cannot be read is left out and counted. | `TestSofaTime/counts` gets the expected count of all seven parts from the made-up export. `TestSofaTime/broken` returns 400 with the file name, and one bad entry gives `unreadable_entries: 1`. |
| REQ-003 | A successful upload writes one temp file with mode 0600 named `holyarrs-sofa-time-<user_id>-<32 hex token>.zip`. It returns the shared preview fields plus `upload_token`, `upload_bytes` and `notes`, with no `run_id` and no nested `preview` object. It writes no play, list item, score, favourite or dropped row. | The file has mode 0600 and the parsed byte count. The row counts of `user_plays`, `user_lists`, `user_list_items`, `user_ratings`, `favourites` and `dropped_titles` do not change. |
| REQ-004 | `POST /api/v1/my/import/runs` accepts `source: "sofa_time"` with `upload_token` and the seven part switches. It creates a run with `upload_path` and `upload_bytes` and enqueues the existing job. A missing or expired file returns 410. A token of another person returns 404. The job writes through owner functions with the run id and removes the file and clears `upload_path` when the run ends, also after a failure. | A confirmed upload runs seven parts, the file is gone and `upload_path` is empty. A second start with the same token returns 410. |
| REQ-005 | Stale temp files older than 24 hours that no queued or running run references are removed when a new upload starts. A token with a path or a wrong form is refused without touching a file. | A 25 hour old file without a run is removed. One referenced by a queued run stays. `../` returns 400. |
| REQ-006 | The upload route uses route permission `signed_in`, scope `write`, part owner `Core` and calls `mayUseTrakt(r)`. It is in the closed list of `accounts/plugin_scopes.json`. Kids, restricted accounts without `PermAsk`, plugins and plugin page viewers get 403. The job checks the person again before it reads the file. It does not check the owner watch history switch. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` passes. A Kid and a plugin get 403. With watch history off the upload returns 200 and the run finishes. |
| REQ-012 | ZIP limits: at most 500 entries, at most 32 MiB unpacked per entry and 64 MiB in total, counted from the bytes read and not only from the declared size, and at most 200,000 titles, episodes and list items. Over a limit answers 413. | `TestSofaTimeZip/limits` sends 501 entries, an entry that declares 10 bytes and holds 40 MiB, three entries of 30 MiB and 200,001 episodes. Each is refused. |
| REQ-013 | Entry names are checked. All entries stand at the root or all in one same folder. A name with `..`, a backslash, a leading `/`, a drive letter, a NUL byte, a second folder level, a repeated file name, a symbolic link, an encrypted entry or a method other than stored and deflate refuses the upload. Folder entries, `__MACOSX/` and `.DS_Store` are passed over. No entry is written to disk. | `TestSofaTimeZip/names` covers each case. A ZIP with one top folder and a `__MACOSX` copy returns 200. |
| REQ-014 | A date whose year is 1970 or earlier, a date that cannot be read, a date more than one day ahead and a missing date mean "date unknown". The play is stored with `watched_at = ''`, never with a 1970 date and never with a made-up date. A date before the release date is kept. A date shared by many episodes is kept. | `TestSofaTime/dates` imports each case and reads `watched_at = ''` for every unknown case and the export date for the others. |
| REQ-015 | `plays` of N gives one play with the last date and N minus 1 plays without a date. A title or episode the person already has is skipped whole. | `TestSofaTime/plays` imports `plays: 4` and reads 4 rows, 1 with a date. A second import of the same file adds no row. |
| REQ-016 | An export with 50,000 episodes is previewed and imported. Titles are matched once per title, not per episode. Writes go in batches of 100, progress goes up after each batch, and another write of the app succeeds while the job runs. Undo removes all of them. | `(go test ./app/backend/internal/requests -run TestSofaTimeLarge)` passes with 500 shows of 100 episodes. |
| REQ-017 | Own lists take their name from `sofa_time_list_titles.plist` by list id, else from the file name with underscores as spaces. A name is cut to 80 code points. Two lists of one export with the same name get ` (2)`. A list may hold movies and shows. Its order is `listedAt`. An empty list is made too. A name the person has already follows shared decisions 128 and 133 in `ImportLists`, so a second import fills the list of the first one with only what is missing, and `listedAt` goes in as `AddedAt`. | `TestSofaTime/lists` covers each case and a damaged property list, which falls back to the file names and is named in `notes`. |
| REQ-018 | Favourites are added in the order of `rank`. A favourite the person already has stays as it is. Undo removes only favourites this run added and that were not removed and added again since. | `TestImportExtras/favourites` checks the order of `FavouritesOf`, the existing one and the re-added one. |
| REQ-019 | Titles of `stopWatchingMovie_` and `stopWatchingShow_` with `archive_type` `dropped` go to the dropped part through `mediaservers.AddDroppedTx`, after the plays. Their plays are imported too. Another `archive_type` is left out and named. Undo takes away only the dropped rows of this run. | `TestImportExtras/dropped` adds a show and a movie, keeps an older drop, sees the imported plays leave the drop in place and undoes only the drops of the run. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The upload route and the job start no download, search, add to the Library or Request. Undo of a Sofa Time run removes only what the run added. | A test fake fails on such a call. Undo twice leaves older rows and returns 200 both times. |
| REQ-008 | OpenAPI, the route table and API route docs include the upload route and the new fields. | `(go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` and `(go test -tags structure ./app/backend/tools/structurecheck)` print `ok`. |
| REQ-009 | A file larger than 1 MiB reaches the upload handler through the app-wide body limit. | `(go test ./app/backend/cmd/holyarrs -run TestSofaTimeBodyLimit)` sends 2 MiB to the upload path and it is read whole, while another path gets 413. |
| REQ-010 | An app restart during a run keeps the file, and the run reads it again without doubling rows. A missing file ends the run `failed` with `The Sofa Time file is gone. Choose it again.` | `TestSofaTime/restart` covers both. |
| REQ-011 | The new error lines are in `server-lines.json`. | `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0. |
| REQ-020 | An unknown file or field is skipped and named in `notes`, at most 50 of each, each name cut to 120 characters. A title written as a JSON number is read. A score that is not a whole number from 1 to 10 is left out and counted. A season 0 episode is imported. | `TestSofaTime/traps` covers each case. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/requests -run 'TestSofaTime|TestSofaTimeZip|TestSofaTimeLarge|TestImportExtras')` prints `ok`.
- **SC-002**: `(go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart')` prints `ok` and `docs/dev/api-routes.md` lists `POST /api/v1/my/import/sofa-time` with `signed_in` auth.
- **SC-003**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- **SC-004**: After a refused upload and a finished run, no file of that upload remains in the temp folder.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Feature 1 reads `watched_at = ''` as "date unknown" | An undated play breaks a date reader or shows as a wrong day | Request in `plan.md`. Build this phase after that support is in feature 1. |
| Dependency | `008/dropped-and-rewatched-shows` | The dropped part has no store to call | Build after that phase and call its two functions as it defines them. |
| Dependency | Favourite functions of `013/profile-tables-cleanup` | The favourites part cannot write | Build after that phase. It has no import column, so the ledger remembers what a run added. |
| Risk | A hostile ZIP eats memory or disk | App slows or stops | Caps on packed size, entries, unpacked bytes and items. Nothing is unpacked to disk. |
| Risk | A file left behind after a crash or an abandoned preview | Personal history remains on disk | Owner id and random token in the name, sweep after 24 hours, removal after every final run state. |
| Risk | Sofa Time changes its format | New exports lose data | Unknown files and fields are named in the preview, so the loss is seen before the import. |
| Risk | One sample proves one shape | A field type or a scale differs for another person | Bad entries are counted and shown, never guessed. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Recorded choice: a score scale of 1 to 10. The sample holds 7 to 10, so the scale is likely and not proven.
- Recorded choice: the sample holds no season 0. It is imported like any season, because the plays table allows it.
- Recorded choice: a movie takes `watchedAt`, and in `watchedMovie_` only, `addedDate` when `watchedAt` is absent. In other files `addedDate` is the day of saving and never a watched date.
- Recorded choice: the date of an episode is its `addedDate`. The `watchedAt` of a show is not used for episodes.
- Recorded choice: one folder around all files is accepted, because the format note says "one flat folder" and a re-packed ZIP often has one.
- Recorded choice: a list the person already has by name is added beside it, and a list of an earlier Sofa Time import only gets what is missing (shared decisions 128 and 133), as for Simkl and Trakt.
- Recorded choice: dropped movies are imported like dropped shows. `dropped_titles` takes both.
- Recorded choice: watch history off does not block a file.
- The server gives a request 30 seconds to arrive (`newServer` in `cmd/holyarrs/httpguard.go`). An export is small, so this stays.
- No question blocks this phase.
<!-- /ANCHOR:questions -->
---

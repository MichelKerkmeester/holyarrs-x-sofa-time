---
title: "Implementation Plan: Sofa Time file picker screen"
description: "Add a Sofa Time file step to the import page, upload the chosen export to the existing preview route and show clear localized errors."
trigger_phrases:
  - "sofa time file picker plan"
  - "sofa time upload plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Sofa Time file picker screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 and TypeScript in the HolyArrs web app, Go route owned by `007-sofa-time-reader` |
| **Framework** | SvelteKit page at `/settings/import-history` with shared HolyArrs UI parts |
| **Storage** | None in this phase. The browser holds one `File` until upload and keeps no copy after it |
| **Testing** | Vitest, Playwright `import-history` project, phone audit, `node design-system/scripts/check.mjs`, code skill citation check |

### Overview
Add `FilePick.svelte` and one upload helper in `lib/historyimport/historyimport.ts`. Wire the choice into `SourcePick.svelte` and the import page so a successful upload stores the preview answer and opens the existing Check what was found step. Prove it with Vitest status mapping, Playwright upload and error flows, design-system checks and the code skill citation check.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build` exits 0
- [ ] `npm --prefix app/frontend run e2e -- --project=import-history && npm --prefix app/frontend run test:e2e:phone-audit` exits 0
- [ ] `node design-system/scripts/check.mjs` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component and helper module.

### Key Components
- **`lib/historyimport/FilePick.svelte`**: The sheet of `i-file-d.jpg` and `i-file-p.jpg`, built on the sheet part of `#lib/ui`: title, close button, the two lines, a drop zone that accepts one dropped file, `Cancel` and `Choose file`, which opens a hidden file input. Choosing or dropping starts the upload. Busy state and errors show inside the sheet. Closing during an upload aborts it. The sheet cancels `dragover` and `drop` on its whole surface, so a file dropped beside the zone does not make the browser open it. Several dropped files count as the first. The zone lights up while a file is over it. It is not the only way in: `Choose file` is a normal button that the keyboard reaches. The same file can be chosen again after an error, so the input value is cleared after each choice. The busy line and the error are announced (`role="status"` and `role="alert"`). The file input has `accept=".zip,application/zip"`, and the drop zone follows `lib/accounts/ThemeAddSheet.svelte:247-252`. Props are `{ limitBytes: number, onuploaded: (answer: SofaUpload) => void, onclose: () => void }`.
- **`lib/historyimport/historyimport.ts`**: Owns `SOFA_TIME_MAX_BYTES` (16 MiB), `uploadSofaTime(file: File, signal?: AbortSignal): Promise<SofaUpload>` and `sofaUploadError(status: number): string`. `SofaUpload` is the phase 007 upload answer with `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts`, `parts`, `upload_token`, `upload_bytes` and `notes` (type `SofaNotes`: `skipped_files`, `unknown_fields`, `unreadable_entries`, `bad_scores`, `undated_movies`, `undated_episodes`, `extra_plays`). It sends one `FormData` with field `file` to `POST /api/v1/my/import/sofa-time`. It extends `ImportSource` from phase 003 to `'simkl' | 'trakt' | 'sofa_time'` and sets `SourceName = ImportSource` in one place for the shared type from phase 006. It quotes the phase 006 client `startRun(source, choices, signal, uploadToken?: string)`, which adds `upload_token` to the `POST /api/v1/my/import/runs` body only for a `sofa_time` run with a token.
- **`lib/historyimport/FileNotes.svelte`**: Props `{ notes: SofaNotes }`. A block headed `About your file` with one line per note that is above zero or not empty. Undated movies and episodes are added into one line. Names show 5 at most, then `and {n} more`. Names are plain text. It renders nothing for empty notes. Test id `import-file-notes`.
- **`lib/historyimport/PreviewStep.svelte`**: gains the optional prop `notes?: SofaNotes` and draws `FileNotes` under the switches, on desktop and phone.
- **`lib/historyimport/SourcePick.svelte`**: Phase 003 gives it `{ posters, sources, watch_history_on, onpick }`. This phase adds `onpickfile: () => void` and `ImportSource = 'simkl' | 'trakt' | 'sofa_time'`. It shows the Sofa Time card first and the full hint. `watch_history_on` disables only the Simkl and Trakt cards. With the Sofa Time card selected the button reads `Continue` and calls `onpickfile`, not `onpick`. Simkl stays selected at first.
- **`routes/settings/import-history/+page.svelte`**: Passes `onpickfile` to `SourcePick.svelte`, renders `FilePick.svelte` over step 1 on the `file` step and stores the preview fields and `upload_token` from the upload answer. On success it moves to the existing `check` step. When the person confirms a Sofa Time run, the page calls `startRun('sofa_time', choices, signal, uploadToken)` so the phase 006 client sends `upload_token` in the `POST /api/v1/my/import/runs` request from phase 007.
- **`lib/core/i18n/messages/en/historyimport.json`**: Message file for every new visible word, using the existing `historyimport.*` prefix.

### Route Contract Used
This phase adds no backend route. It calls the route owned by `specs/010-f05-import-history/007-sofa-time-reader`.

| Method and path | Permission | Scope | Part owner | Kid rule | Request | Answer |
|---|---|---|---|---|---|---|
| `POST /api/v1/my/import/sofa-time` | `webserver.NeedSignedIn` | write | `Core` | Handler calls `mayUseTrakt`: needs `PermAsk`, refuses Kids, restricted accounts and plugins | `multipart/form-data` with one field `file` and the export bytes. Body capped by `http.MaxBytesReader` at the limit from `007-sofa-time-reader` | 200 JSON with the phase 007 upload answer fields: `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts` (the five integer counts), `parts` (the entries of the seven parts, each with `available`, `count`, `library_matches`), `upload_token` (32 lowercase hex characters) and `upload_bytes` (integer). There is no `run_id` and no nested `preview` object. Errors: 400 no Sofa Time export or a broken file, 403 blocked account, 413 file or content too large, 415 not a form. The answer also has `notes`, and `parts` has all seven entries `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites` and `dropped`. |

The page route `/settings/import-history` keeps the screen owner `Core` and settings entry `need: 'self'` from `003-guided-preview-shell`.

### Data and Tables
No new table, no new column and no migration. This phase stores the shared preview fields (`source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts`, `parts`) directly from the upload answer and keeps `upload_token` for confirming a run and `notes` for the check step. It reads no `run_id` and no nested `preview` object. The `import_runs` table is owned by `specs/010-f05-import-history/004-import-run-ledger` and written only by the `007-sofa-time-reader` route through its store functions.

### Data Flow
The person selects the Sofa Time card and presses Continue. The page sets `step=file&source=sofa_time` with the phase 006 step helpers and opens `FilePick.svelte`. The person chooses or drops a file. The component checks its size is at or below `SOFA_TIME_MAX_BYTES`, then calls `uploadSofaTime(file)`. The helper posts the `FormData` field `file` with the session cookie. A 200 answer returns `SofaUpload` with the phase 007 preview fields and `upload_token`. The page stores those preview fields directly, keeps `upload_token` for the run confirm request and switches the URL step to the existing `check` step. On confirm the page calls `startRun('sofa_time', choices, signal, uploadToken)`, so `upload_token` goes in the request body only for a Sofa Time run. Any other status becomes one message key from `historyimport.json`, and the previous preview stays unchanged.

The preview and `upload_token` live in page memory only. A reload or a shared link on `step=check&source=sofa_time` has neither, so the page goes to step 1 and shows `historyimport.file.chooseAgain`. A start answered 410 does the same, with the sheet open. The check step is headed `Found in your file`, and no personal history switch is turned on for a file.

| Key `historyimport.` | English |
|---|---|
| `file.cardTitle` | `Sofa Time` |
| `file.cardDesc` | `Export your data in Sofa Time, then choose the file here.` |
| `file.cardDescShort` | `Choose the file you exported there.` |
| `file.continue` | `Continue` |
| `file.hint` | `Choose your Sofa Time export file, or sign in to Simkl or Trakt.` |
| `file.title` | `Import from Sofa Time` |
| `file.lead` | `Export your data in Sofa Time first.` |
| `file.leadShort` | `Export your data in Sofa Time first, then choose the file here.` |
| `file.drop` | `Drop your export file here` |
| `file.dropShort` | `Your export file` |
| `file.seen` | `You see what was found before anything is saved.` |
| `file.seenShort` | `You see what was found before it is saved.` |
| `file.cancel` | `Cancel` |
| `file.choose` | `Choose file` |
| `file.reading` | `Reading your file.` |
| `file.badFile` | `This is not a Sofa Time export that can be read. Choose the ZIP file from Sofa Time, as it was saved.` |
| `file.tooMuch` | `This export holds more than HolyArrs can read.` |
| `file.tooLarge` | `This file is larger than 16 MB.` |
| `file.notAllowed` | `This account cannot bring in history.` |
| `file.offline` | `The file did not reach the server. Try again.` |
| `file.chooseAgain` | `Choose your Sofa Time file again.` |
| `file.found` | `Found in your file` |
| `file.about` | `About your file` |
| `file.undated.one`, `.other` | `{n} title has no date. It counts as watched and stands in no month.`, `{n} movies and episodes have no date. They count as watched and stand in no month.` |
| `file.extraPlays.one`, `.other` | `{n} earlier play has no date.`, `{n} earlier plays have no date.` |
| `file.badScores.one`, `.other` | `{n} score is not a whole number from 1 to 10 and is left out.`, `{n} scores are not whole numbers from 1 to 10 and are left out.` |
| `file.unreadable.one`, `.other` | `{n} entry could not be read.`, `{n} entries could not be read.` |
| `file.skippedFiles` | `Files that are not read: {names}` |
| `file.unknownFields` | `Details that are not read: {names}` |
| `file.more` | `and {n} more` |

400 and 415 both show `file.badFile`, because the browser always sends a form and a wrong file arrives as 400. A 413 from the server shows `file.tooMuch`. A file over the size limit is stopped in the browser with `file.tooLarge`. Any status not named here shows `file.offline`. Closing the sheet returns to step 1.

### Upstream Files and Release Moves
The progress and drop pattern follows how YouTube Music (Uploading a music) keeps the upload's state where it was started. No upstream HolyArrs 1.4.26 file is edited. `FilePick.svelte`, the history import page, helpers, messages and tests are fork files. Design-system files and code skill files are fork files too. A move to a newer release through `fork/repin.sh` therefore has no expected conflict in this phase. If upstream changes shared UI parts or the move-step pattern used as a reference, run `npm --prefix app/frontend run check && npm --prefix app/frontend run test && npm --prefix app/frontend run build` and fix the fork file in its own commit.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Source cards with the Sofa Time card first, also while watch history is off.
- File sheet: empty drop zone, file over the zone, uploading, wrong type, too large, malformed, network failure.
- Check step of a file: About your file, favourites and dropped shows, undated titles, a long list of names, choose the file again.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Apple Music - Transfer music & playlists - 02.webp`: source rows where the file card stands first.
- `context/inspiration/phone/Deezer - Transfer favorites - 02.webp`: large source tiles.
- `context/inspiration/phone/SoundCloud - Uploading audio to SoundCloud - 14.webp`: upload progress on top of the sheet.
- `context/inspiration/phone/Hypelist - Importing a website - 09.webp`: a waiting state that says what it does.
- `context/inspiration/phone/Netflix - Download information - 03.webp`: an error in plain words with a retry.
- `context/inspiration/desktop/Spotify - Requesting data - 04.webp`: cards that say what each package holds.
- `context/inspiration/desktop/YouTube - Uploading a video - 04.webp`: an upload dialog with its progress line.
- `context/inspiration/desktop/SoundCloud - Uploading a track - 08.webp`: the step after the upload.
- `context/inspiration/desktop/TIDAL - Transferring musics - 02.webp`: a note to read before Continue.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES
Setup checks the route and page from earlier phases. Implementation adds the file helper, `FilePick.svelte`, source choice, page wiring, messages, tests and screen docs. Verification runs frontend checks, build, Playwright, phone audit, design-system check and the code skill citation check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY
Run from a clone path without spaces. `npm --prefix app/frontend run test` must pass tests that cover the notes and assert one `file` field, the 16 MiB boundary, one request during a pending upload, every status mapping, the `file` step value in `stepFromUrl` and `stepUrl`, and that `startRun` sends `upload_token` only when called with the fourth argument for `sofa_time`. `npm --prefix app/frontend run e2e -- --project=import-history` must show the file choice, upload made-up bytes with a mocked upload answer, reach the preview counts of all seven parts and the file notes, show wrong and oversized errors, recover with a second file, and include `upload_token` on the Sofa Time confirm request. `npm --prefix app/frontend run test:e2e:phone-audit` must pass for `/settings/import-history`. Run `node design-system/scripts/check.mjs` and the code skill citation check.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES
- `specs/010-f05-import-history/007-sofa-time-reader`: `POST /api/v1/my/import/sofa-time`, the 16 MiB limit and the `notes` fields.
- `specs/010-f05-import-history/006-full-guided-page`: the preview step component, step URL state and done view.
- `specs/010-f05-import-history/003-guided-preview-shell`: the source picker baseline, `historyimport.json` message file, and the shared preview answer fields from `010/preview-api` with `allowed`, `watch_history_on`, `counts` and `parts`.
- Tools: Node, npm, Vitest, Playwright and the code skill citation checker. No new package.
- Review note: run the web build and tests from a clone path without a space because `app/frontend/scripts/precompress.mjs` and the `server-words` check fail on encoded spaces until repaired.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN
Trigger: the file step hides a valid choice, sends the wrong form field or shows raw server errors. Revert the one commit from this phase on branch `sofa-time`. It removes `FilePick.svelte` and restores `SourcePick.svelte`, `historyimport.ts`, `index.ts`, the import page, messages, tests and page docs. The code skill files revert with the same commit. No table or migration belongs to this phase. Any temporary file or previewed run from a failed upload is removed by the `007-sofa-time-reader` cleanup rules and can be checked with `go test ./app/backend/internal/requests -run TestSofaTime`.
<!-- /ANCHOR:rollback -->

---

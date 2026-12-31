---
title: "Implementation Plan: Phase 6: full-guided-page"
description: "Complete the import page with part switches, polling progress, result summary with Undo, and a match placeholder, using the Phase 5 routes and typed Svelte components."
trigger_phrases:
  - "full guided page plan"
  - "import history page plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: full-guided-page

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5, SvelteKit 3 |
| **Framework** | SvelteKit static app with shared parts in `lib/ui` and `settings-content.css` |
| **Storage** | URL query only on the client. Backend state in `import_runs` and `import_run_parts` from Phase 4 |
| **Testing** | Vitest for unit tests, Playwright for browser flows, `node design-system/scripts/check.mjs`, code skill citation check |

### Overview
Add four Svelte parts under `lib/historyimport/` and wire them into `routes/settings/import-history/+page.svelte`. `historyimport.ts` holds every typed call to preview, start, status and undo, plus URL step helpers and count helpers. The page polls with `createFollower` from `lib/migrate` and resumes from the query string, so a reload or a return to the page shows the same step.

### Upstream Files Edited and Conflict Handling
This phase edits three upstream HolyArrs files: `routes/(frame)/bell-words.ts`, `routes/(frame)/bell-feeds.svelte.ts` and the `frame.json` message file, each with one small addition that a conflict keeps beside the upstream lines. It edits files created by Phase 3, the new design-system folder and the new code-skill folder. The upstream files it relies on were edited by Phase 3: `app/frontend/src/lib/core/settings.ts`, `app/frontend/src/structure-graph.ts`, `app/frontend/playwright.config.ts` and `app/tests/whole-app/phone-audit.spec.ts`.

Conflict handling on a move to a newer release: resolve conflicts in those four upstream files in the Phase 3 commit, not by adding a second settings entry or a second Playwright project here. Keep `/settings/import-history` with `need: 'self'` and keep the `historyimport` layer entry and route regex. After a repin, rerun `npm --prefix app/frontend run check`, `npm --prefix app/frontend run test`, the `import-history` browser project and the phone audit. If the shared tokens or `SettingsCard` shape change, update the new parts in `lib/historyimport/` and the design-system screenshots in the same commit.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `specs/010-f05-import-history/003-guided-preview-shell/tasks.md` passes and `/settings/import-history` opens.
- [ ] `specs/010-f05-import-history/005-confirmed-import-job/tasks.md` passes and `routes_my_import.go` serves the three run routes.
- [ ] `test -f app/frontend/src/routes/settings/import-history/+page.svelte` exits 0.
- [ ] `rg -n "my/import/runs" app/backend/internal/requests/routes_my_import.go` prints three lines.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check)` exits 0.
- [ ] `(npm --prefix app/frontend run lint)` exits 0.
- [ ] `(npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run build)` prints `word check: clean`.
- [ ] `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] Docs updated (`spec/plan/tasks`).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component-based guided flow with URL state.

### Key Components
- **`historyimport.ts`**: owns types and network calls. Types are `SourceName = 'simkl' | 'trakt'`, `ImportPart = 'movies' | 'episodes' | 'ratings' | 'watchlist' | 'lists' | 'favourites' | 'dropped'`, `PartRun`, `ImportRun`, `PartPreview`, `PreviewAnswer`, `RunChoice` and `StepName = 'source' | 'check' | 'file' | 'run' | 'done' | 'matches'`. Phase 008 extends `SourceName` to include `'sofa_time'` in one place beside `ImportSource`. Functions are `previewFor(source, signal)`, `startRun(source, choices, signal, uploadToken?: string)`, `readRun(id, signal)`, `undoRun(id)`, `stepFromUrl(url)`, `stepUrl(step, runId?, source?)`, `availableParts(preview)`, `defaultChoices(preview)`, `runPercent(run)`, `runRows(run)`, `doneTiles(run)` and `canUndo(run)`. `startRun` adds `upload_token` to the POST body only when `uploadToken` is given for a `sofa_time` run.
- **`PreviewStep.svelte`**: props `preview: PreviewAnswer`, `source: SourceName`, `starting: boolean`, `error: string`, `onstart: (choice: RunChoice) => void`. Shows the heading lines, the note, one switch row per part (`<label class="switch">` with a checkbox, as `lib/accounts/TraktCard.svelte` does), and on desktop the card `Ready to bring in` with the chosen parts, the shield line, the start button and the keeps-checking line. On a phone the rows are episodes, movies, ratings, lists, favourites, dropped and the button is fixed to the bottom. The favourites and dropped rows exist only when their part is available, on desktop and phone. An unavailable part shows `historyimport.part.unavailable`. A part with count 0 starts off and cannot be switched on. With every part off the start button is disabled. While `starting` the button is busy and cannot be pressed twice. A preview with `signed_in:false` goes back to step `source`. A start error shows the server's words through `serverWords` above the button. A `partial` preview shows `historyimport.partial`. Test ids are `import-preview`, `import-part-<part>`, `import-ready`, `import-start`, `import-watch-off`.
- **`RunProgress.svelte`**: props `run: ImportRun`, `lost: boolean`. Shows the percent from `runPercent` with `ProgressBar`, the leave sentence and the rows from `runRows`: Movies, Episodes, Ratings, Lists and Watchlist, Favourites, Dropped shows. A part that was not chosen has no row. A failed part shows its error. A polite live region tells a new row or state, never each percent. The poll stops when the person leaves the page, and the job goes on. Test ids are `import-run`, `import-run-percent`, `import-part-row-<row>`. Phase 011 adds the Stop button.
- **`DoneUndo.svelte`**: props `run: ImportRun`, `undoing: boolean`, `undoError: string`, `onundo: () => void`, `onagain: () => void`, `openMatches?: number`, `onchoose?: () => void`. Shows the tick and heading, the sentence, the tiles from `doneTiles`, the help card when `openMatches` is above zero, `Go to Up next` to `/watch`, `Undo import`, which asks with `ask(historyimport.done.undoNote, { yes: 'Undo import', danger: true })` of `lib/ui/ask.svelte.ts` (`Confirm.svelte` is the password prompt, not this), the undone state and the link `Import something else`. Tiles show only for chosen parts, two in a row on a phone and five on desktop. Under them `historyimport.done.notAdded` counts `unmatched + failed` when above 0. A `failed` run shows `historyimport.done.failedTitle`, `run.error` and the part errors through `serverWords`, and `historyimport.retry`, which calls `onagain`. It shows tiles and Undo only when a part imported something. An undo error shows under the buttons and Undo stays usable. After Undo, in this tab or another, the step reads the run again and shows `Import undone`. Test ids are `import-done`, `import-done-totals`, `import-undo`, `import-undone`, `import-again`, `import-upnext`, `import-choose-matches`.
- **`MatchPlaceholder.svelte`**: props `run: ImportRun`. Renders only when `run.parts.some((p) => p.unmatched > 0)`. Text explains that choosing matches comes later and has no button that writes. Test id is `import-matches-placeholder`.
- **`+page.svelte`**: reads `?step=`, `?source=` and `?run=` on mount, renders the 003 source and sign-in steps or the new `check`, `run` and `done` steps, starts a follower for the run id, and calls `goto` with `replaceState: true` when the step changes. Phase 008 renders the `file` step and phase 009 renders the `matches` step. Hides the page body for a blocked preview answer and shows the 003 blocked note. A start answered 409 with `ApiError.body.run_id` goes to `step=run` for that run, so a second tab or device joins the running import. A step change moves focus to the new heading.
- **`index.ts`**: exports the four new components, their prop types, the client functions and the pure helpers for the page and tests.

### No Table Changes
This phase creates no table and adds no column. It reads and writes runs only through the three Phase 5 routes. Counts and state shown on screen come from `ImportRun` JSON.

### Route Calls, Permission, Scope, Part Owner and Kid Rule
All called routes are owned by Phase 5. This phase does not change their permission or scope.

| Call | Method and path | Permission | Scope | Part owner | Kid and blocked rule |
|------|-----------------|------------|-------|------------|----------------------|
| Preview | `GET /api/v1/my/simkl/preview` or `GET /api/v1/my/trakt/preview` | `signed_in` | `read` | `Core` | Handler calls `mayUseTrakt`. Page shows the 003 blocked state on 403. |
| Start | `POST /api/v1/my/import/runs` | `signed_in` | `write` | `Core` | Handler calls `mayUseTrakt` and returns 403 for Kids, restricted accounts and plugins. |
| Status | `GET /api/v1/my/import/runs/{id}` | `signed_in` | `read` | `Core` | Own run only. Another person gets 404 and the page shows a clear gone state. |
| Undo | `POST /api/v1/my/import/runs/{id}/undo` | `signed_in` | `write` | `Core` | Own run only. 409 means the run is still working. |

Request and answer fields for the three run routes:
- Start request JSON is `{"source":"simkl","with_movies":true,"with_episodes":true,"with_ratings":false,"with_watchlist":true,"with_lists":false,"with_favourites":false,"with_dropped":false}`. Phase 007 adds optional `"upload_token"` only for `source: "sofa_time"`. Answer 201 is `ImportRun`.
- Status request has path `id` only. Answer 200 is `ImportRun`.
- Undo request has path `id` and body `{}`. Answer 200 is `ImportRun`.

`ImportRun` fields are `id` number, `source` string, `state` string, `with_movies`, `with_episodes`, `with_ratings`, `with_watchlist`, `with_lists`, `with_favourites`, `with_dropped` and `download_missing` booleans, `stopped_at` string or null, `parts` array of `PartRun`, `counts` object, `error` string, `created_at` string, `started_at` string or null, `finished_at` string or null and `undone_at` string or null. `PartRun` fields are `part` string, `state` string, `total` number, `imported` number, `skipped` number, `unmatched` number, `failed` number, `undated` number and `error` string. The `parts` array always has seven rows in the order `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites`, `dropped`.

The preview answer shape is owned by `specs/010-f05-import-history/002-preview-api/plan.md`. `historyimport.ts` types it in one `PreviewAnswer` interface with the exact fields of phase 002: `source`, `allowed`, `signed_in`, `account`, `watch_history_on`, `partial`, `counts` with `watched_movies`, `watched_episodes`, `plantowatch`, `library_movies` and `library_shows`, and `parts` with `movies`, `episodes`, `ratings`, `watchlist`, `lists`, `favourites` and `dropped` entries. Each `parts` entry is `PartPreview` with `available`, `count` and `library_matches`, plus `shows`, `movies` and `missing` for the Watchlist and `names` for lists. `availableParts` and `defaultChoices` read `parts[part].available` and `parts[part].count`. Keep all response mapping in this one adapter.

### Step and URL Contract
`stepFromUrl(url)` reads `step`, `source` and `run`. `stepUrl(step, runId?, source?)` builds the query for any step below. Phase 008 renders the `file` step and phase 009 renders the `matches` step through the same two helpers.

| Step value | Screen | Query keys | Action |
|------------|--------|------------|--------|
| `source` | Choose Sofa Time, Simkl or Trakt | `step=source` | 003 screen picks a source. Sign-in is its sheet |
| `check` | Check what was found | `step=check&source=simkl` or `trakt` or `sofa_time` | `PreviewStep` |
| `file` | Or choose a Sofa Time file | `step=file&source=sofa_time` | `FilePick` from phase 008 |
| `run` | The import runs | `step=run&source=simkl` or `trakt` or `sofa_time` plus `&run=12` | `RunProgress` polling |
| `done` | Your history is in | `step=done&source=simkl` or `trakt` or `sofa_time` plus `&run=12` | `DoneUndo` and placeholder |
| `matches` | Choose matches | `step=matches&run=12` | `MatchChooser` from phase 009 |

On a stored `run` id the page first reads the run once. A run in `queued` or `running` starts the follower. A run in `done`, `failed` or `undone` opens directly at `done`. A 404 run id opens the check step with a plain gone message. A run with `undone` state keeps the done step and shows the undone state. A run in `done` state with one or more failed parts is shown as partly done from the part states. The run state list is `queued`, `running`, `done`, `failed` and `undone`.

### Message Files and Keys
English stays in `app/frontend/src/lib/core/i18n/messages/en/historyimport.json`. No visible string is typed in a component. New keys for this phase are:

| Key | English line |
|-----|--------------|
| `historyimport.check.hint` | `Switch off anything you would rather leave behind.` |
| `historyimport.check.start` | `Bring in history` |
| `historyimport.check.ready` | `Ready to bring in` |
| `historyimport.check.nothingDownloads` | `Nothing downloads. Your watchlist stays a list until you choose.` |
| `historyimport.check.keepsChecking` | `HolyArrs keeps checking {source} for what you watch next.` |
| `historyimport.part.episodes` | `Watched episodes` |
| `historyimport.part.movies` | `Watched movies` |
| `historyimport.part.watchlist` | `Watchlist` |
| `historyimport.part.watchlistSplit` | `{shows}, {movies}`, filled with `count.shows` and `count.movies` |
| `historyimport.part.watchlistAsList` | `Watchlist, as a list` |
| `historyimport.part.ratings` | `Ratings` |
| `historyimport.part.ratingsNote` | `Your own scores` |
| `historyimport.part.lists` | `Lists` |
| `historyimport.part.favourites` | `Favourites` |
| `historyimport.part.dropped` | `Dropped shows` |
| `historyimport.part.droppedNote` | `They leave Up next.` |
| `historyimport.part.unavailable` | `Not available from this source` |
| `historyimport.run.title` | `Bringing in your history` |
| `historyimport.run.titleShort` | `Bringing in history` |
| `historyimport.run.leave` | `You can leave this page. It carries on, and you get a message when it is done.` |
| `historyimport.run.movies` | `Movies` |
| `historyimport.run.episodes` | `Episodes` |
| `historyimport.run.listsAndWatchlist` | `Lists and Watchlist` |
| `historyimport.run.read` | `{n} read` |
| `historyimport.run.readOf` | `{n} of {total} read` |
| `historyimport.run.toGo` | `{n} to go` |
| `historyimport.run.listsToGo` | `{lists} and {titles} to go`, filled with the two count lines below |
| `historyimport.count.lists.one`, `.other` | `{n} list`, `{n} lists` |
| `historyimport.count.titles.one`, `.other` | `{n} title`, `{n} titles` |
| `historyimport.count.shows.one`, `.other` | `{n} show`, `{n} shows` |
| `historyimport.count.movies.one`, `.other` | `{n} movie`, `{n} movies` |
| `historyimport.run.favourites` | `Favourites` |
| `historyimport.run.dropped` | `Dropped shows` |
| `historyimport.run.now` | `Now` |
| `historyimport.run.reconnecting` | `Trying to reach HolyArrs again.` |
| `historyimport.run.gone` | `That import is gone. Start again from Check what was found.` |
| `historyimport.done.title` | `Your history is in` |
| `historyimport.done.titleShort` | `History is in` |
| `historyimport.done.note` | `Up next starts where you left off. Nothing was downloaded.` |
| `historyimport.done.episodes` | `of {total} episodes` |
| `historyimport.done.movies` | `of {total} movies` |
| `historyimport.done.ratings.one`, `.other` | `rating`, `ratings` |
| `historyimport.done.lists.one`, `.other` | `list`, `lists` |
| `historyimport.done.notAdded.one`, `.other` | `{n} item could not be added.`, `{n} items could not be added.` |
| `historyimport.done.favourites.one`, `.other` | `favourite`, `favourites` |
| `historyimport.done.dropped.one`, `.other` | `dropped show`, `dropped shows` |
| `historyimport.done.undated.one`, `.other` | `{n} item came across without a date.`, `{n} items came across without a date.` |
| `historyimport.done.failedTitle` | `Your history could not be brought in` |
| `historyimport.done.undoYes` | `Undo import` |
| `historyimport.done.watchlist` | `on your Watchlist` |
| `historyimport.done.upNext` | `Go to Up next` |
| `historyimport.done.undo` | `Undo import` |
| `historyimport.done.undoQuestion` | `Undo this import?` |
| `historyimport.done.undoNote` | `Removes only what this import added. Your other records stay.` |
| `historyimport.done.undone` | `Import undone` |
| `historyimport.done.again` | `Import something else` |
| `historyimport.matches.help.one`, `.other` | `{n} title needs your help`, `{n} titles need your help` |
| `historyimport.matches.why` | `HolyArrs found more than one match.` |
| `historyimport.matches.title` | `Choose matches` |
| `historyimport.matches.soon` | `Choosing matches for titles with more than one match comes in a later update.` |

These words avoid the banned app words. The page-words test enforces that no English is typed in the Svelte files. The build word check runs after the build and must print `word check: clean`. The bell title is `frame.bell.historyImport` in `frame.json`, with the words `Your history is in`. `bell-words.ts` adds `history_import: t('frame.bell.historyImport')` to its title map. The tone is `fail` when the server's text is the failed one, and the title is then `frame.bell.historyImportFailed` (`Your history did not come across`). `bell-feeds.svelte.ts:63` gets a `history_import` branch that opens `/settings/import-history` with the label `frame.feeds.open`. Without it the click would open Requests. The keys `historyimport.foundOn`, `historyimport.countToo` and `historyimport.step` come from phase 003. The watch-history-off warning reuses `historyimport.watchOff` from phase 003 and does not add it again.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Check step: a switch and count per part, a part that is not available, the list names, the summary card on desktop.
- Run view: percent, bar, rows per part, the leave sentence.
- Done view: tiles, Go to Up next, Undo with its question, the help card for matches, failed with and without rows, undone.
- The bell message. Kid sees no page.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Hypelist - Importing a website - 08.webp`: everything found, ticked, one button.
- `context/inspiration/phone/Hypelist - Importing a website - 09.webp`: a bar, the current step and how long it may take.
- `context/inspiration/phone/Hypelist - Importing a website - 07.webp`: a slow run that offers to tell you later.
- `context/inspiration/phone/Goodreads - Scan books - 03.webp`: what you already have is marked.
- `context/inspiration/phone/Apple TV - Connected apps - 02.webp`: a switch per thing with a short line.
- `context/inspiration/desktop/Netflix - Transfer a profile - 05.webp`: a list of what comes across above the button.
- `context/inspiration/desktop/SoundCloud - Mastering a track - 07.webp`: one percent with the steps named.
- `context/inspiration/desktop/TIDAL - Transferring musics - 05.webp`: what arrived, shown with counts.
- `context/inspiration/desktop/YouTube Music - Uploading a music - 03.webp`: leave the page while it works.
- `context/inspiration/desktop/Netflix - Submitting an access request - 07.webp`: status and date of a run.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the 003 shell and the 005 run routes. Implementation adds the typed client and helpers, the four components, the page wiring, messages and tests. Verification runs type check, lint, unit tests, build, the import-history browser project, the phone audit, the design-system check and the code skill citation check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Unit tests in `historyimport.test.ts` cover `availableParts`, `defaultChoices`, `stepFromUrl` and `stepUrl` for all six step values, `startRun` with and without the optional `uploadToken`, `runPercent`, `runRows`, `doneTiles` and `canUndo`. They use literal `ImportRun` fixtures that match the Phase 5 answer fields exactly.

Browser tests in `app/tests/import-history/import-history.spec.ts` use Playwright route interception for the preview and run routes. They do not call real Simkl or Trakt. Scenarios:
- Full flow from `check` to `run` to `done`: switches show counts, start sends the exact request body, poll answers advance from `queued` to `running` to `done`, the done view shows the tiles, `Go to Up next` and Undo.
- Reload at `?step=run&run=12` resumes polling and reaches done. A 404 run id shows the gone note.
- Undo opens the confirm sheet, calls undo once, shows `Import undone`, and ignores a double click.
- The run view shows the percent and the four rows.
- Unmatched counts show the match placeholder with no write buttons.
- Watch history off shows the warning and disables start. A 403 preview shows the blocked state from 003.
- A request listener asserts no path contains add, search, download or request endpoints.
- Light and dark themes, desktop 1280 and phone 390 and 360 widths, and a right-to-left document direction have no sideways scroll.
- Axe scan finds no serious or critical issue on the check, run and done steps.
- A failed run, a 409 start and counts of 1 render as REQ-010 to REQ-012 say.
- The done step follows how SoundCloud (Mastering a track) sums up a finished job and offers the next action, and the run rows follow SoundCloud (Downloading a playlist), where each row says its state in words.
- The page opens from the Settings menu, the phone audit visits it, and no native dialog is used.

Required commands:
- `(npm --prefix app/frontend run check)` exits 0.
- `(npm --prefix app/frontend run lint)` exits 0.
- `(npm --prefix app/frontend run test)` exits 0.
- `(npm --prefix app/frontend run build)` prints `word check: clean`.
- `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0.
- `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- `(node design-system/scripts/check.mjs)` exits 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Existing frontend packages only. `createFollower` comes from `#lib/migrate/index.ts`, `api` from `#lib/core/api.ts`, `t` from `#lib/core/i18n/i18n.svelte.ts`, and shared parts from `#lib/ui`, including `SettingsCard`, `Button`, `ask()` of `ask.svelte.ts`, `ProgressBar`, `PageHeader`, `LoadError` and `EmptyState`. Code from `lib/historyimport` may import lower layers such as `lib/migrate` and `lib/core`. It must not import a higher layer or route code.

The design-system update uses the capture script from `specs/002-holyarrs-design-system/005-capture-screenshots` and the page pattern from `specs/002-holyarrs-design-system/012-page-docs-settings`. The skill update adds to the general references and recipes from `specs/001-holyarrs-code-skill/007-frontend-recipes` and `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass`. No new npm package is needed.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the page calls a non-import write route, polling leaks after leaving the page, a phone or right-to-left layout scrolls sideways, or the Undo confirm can fire twice.

Rollback: revert the Phase 6 commit. The page falls back to the Phase 3 shell and sign-in and preview view. Remove the new part files and restore `historyimport.ts`, `historyimport.test.ts`, `index.ts`, `+page.svelte`, the message file, the browser spec, the design-system page docs and screenshots, and the skill recipe and references. The skill files revert with the same commit. No database change is involved. Runs already started stay in the ledger and can be undone by calling `POST /api/v1/my/import/runs/{id}/undo` directly. Rerun `npm --prefix app/frontend run check`, `npm --prefix app/frontend run test`, the import-history browser project, the phone audit, the design-system check and the code skill citation check.
<!-- /ANCHOR:rollback -->
---

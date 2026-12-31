---
title: "Implementation Plan: Movie Download button and add sheet"
description: "Add the five-state movie action component, a one-tap AddMovieDialog mode that adds at once and then shows Quality, Start looking and Undo, and Save to device on the On server state."
trigger_phrases:
  - "movie download add sheet plan"
  - "movie download five states plan"
  - "one tap add movie undo plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: movie-download-add-sheet

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 in SvelteKit |
| **Framework** | SvelteKit frontend, existing HolyArrs API |
| **Storage** | None. No table, column or migration |
| **Testing** | Vitest SSR and helper tests, Playwright `titlebuttons` project |

### Overview
Create `TitleMovieDownloadButton.svelte` to map existing owned movie state and `LookupMovie` dates to the five approved labels, with Save to device from `saveHref`. Add `oneTap` mode to `AddMovieDialog.svelte` to post the movie at once with saved choices and then keep the sheet on the created title with Quality, Start looking and Undo. Prove the states, the immediate request body, the sheet saves, the Undo condition and the member Request slot with unit and Playwright tests.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `../002-download-labels-check-releases/` is complete and `TitleHeroActions.svelte` exists.
- [ ] `ls app/frontend/src/lib/discover/TitleHeroActions.svelte app/frontend/src/lib/requests/AddMovieDialog.svelte` prints two paths.
- [ ] `rg -n 'export async function open|async function add\(' app/frontend/src/lib/requests/AddMovieDialog.svelte` prints lines 86 and 185.
- [ ] The `titlebuttons` project exists in `app/frontend/playwright.config.ts`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `npm --prefix app/frontend run build`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` exit 0 from the repository root.
- [ ] `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0.
- [ ] `go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0 and docs updated in `design-system/` and `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component composition with a small state helper and direct API calls.

### Key Components
- **`TitleMovieDownloadButton.svelte`**: New component. Export a pure `movieButtonState(input)` from its module script. Input type: `{ owned: boolean, ownState: { kind: 'have' | 'downloading' | 'failed' | 'missing', label: string, reason?: string, gone?: boolean, guarded?: boolean }, movie: Pick<LookupMovie, 'digital_date' | 'physical_date'> | null, now: number }`. Output type: `{ state: 'download' | 'downloadWhenReleased' | 'looking' | 'downloading' | 'onServer', labelKey: string, hint?: string }`. Manager state rules:
  - Owned movie with `ownState.kind = 'have'`: state `onServer`, label `discover.titlePage.onServer` `On server`, Save to device link from `saveHref(owned.id, own.ownFile?.file?.ID)`.
  - Owned movie with `ownState.kind = 'downloading'`: state `downloading`, label `ownState.label` from `title-owned.svelte.ts:106` (`Downloading {percent}%` or `Downloading`).
  - Owned movie with `ownState.kind = 'missing'` and not `gone`: state `looking`, label `discover.titlePage.lookingForRelease` `Looking for a release`, hint `ownState.reason ?? ownState.label`. The accessible name adds what the press does (`discover.titlePage.searchNowFor` `Search now for {name}`).
  - Every other owned case (`failed`, `gone`, `have` with no present file, which is a hands-off `Downloaded` copy): state `other`, label `ownState.label` passed through as text, and today's icon and `Retry` or `Search now` caption from `TitlePage.svelte:567`. Add `other` to the output type. `onServer` needs `own.ownFile`.
  - Unowned movie with `movieDownloadKey(movie, now) = 'download'`: state `download`, label `discover.titlePage.download` `Download`.
  - Unowned movie with `movieDownloadKey(movie, now) = 'downloadWhenReleased'`: state `downloadWhenReleased`, label `discover.titlePage.downloadWhenReleased` `Download when released`.
  The `downloading` state also draws a fill from the start side by the percentage (`title-download` class from phase 002, fill behind the words so they stay readable). The percentage is in the words, so the fill is decoration (`aria-hidden`). Do not announce every change. The owned states update by the store's live listeners (`title-owned.svelte.ts:186-210`); add no polling here.
  The component uses `ActionButton` with `primary` so the label is visible and supports existing `upgrade` wording from `TitleHeroActions` when needed. Save to device is a secondary link beside the label, not inside the button. It shows whenever `saveHref` returns a URL, for managers and members alike. The button keeps `data-testid="hero-library"` when the movie is owned.
- **`AddMovieDialog.svelte`**: Extend `open(m, opts)` options with `oneTap?: boolean`. When `oneTap` is true:
  - Wait until the folders and Pick rules have answered (the `loaded` prop) before building the body. While waiting and while the POST runs, the pressed button is busy (`open` returns a promise the button awaits) and a second press does nothing. When `failed` is set, open the full form, which offers retry.
  - On open, call the existing `savedDefaults.load()` and `startChoices(titleDefaults, folders, rules, 'movie')` so folder, Pick rules, keep and search match the saved defaults. For `Download when released` the add sends `release_gate: 'released'` and the sheet preselects it, whatever gate the browser saved. For `Download` it sends the saved browser gate when offered, else `gateDefault`. Do not call `saveChoices` or `saveSearchChoice` in this mode. Do not show the full form first. When the add answers 409 because a storage group leaves the folder to the person, or no Library folder can be chosen, the full add form opens with its folder choices, and a save from that form ends in the same sheet with Undo. `placeFromConflict` at `AddMovieDialog.svelte` already reads that answer.
  - The one-tap add never calls the dialog's `onadded`, so the page does not move to `/library/{id}`. `open` takes two optional callbacks, `added(title)` after the add and `undone()` after Undo. `TitlePage.svelte` uses `added` to set `details.titleId` and load the owned title in place, and `undone` to clear both so the movie shows as not added. `open(movie, { oneTap: true })` without callbacks is a complete call for other pages.
  - Immediately build and send the exact `POST /api/v1/titles` body with no timer and no waiting time: `id` string `"tmdb:<picked.ids.tmdb>"`, `follow` boolean, `library_folder_id` number from `folderToSend(folderId)`, `pick_rules_id` number, `release_gate` string, `keep_up_to_date` boolean, `search_on_add` boolean, `upgrade_over_server` boolean, `more_versions` array of `{ label: string, pick_rules_id: number, library_folder_id: number }` or the saved default value, `tags` string array. All are existing `library.AddOptions` fields at `app/backend/internal/library/library.go:62-92` plus `id` and `follow` from `discover/title_routes.go:71-80`. Disable the button while the request runs. On success save the created title id from `r.title.id` and open the sheet in edit mode for that title. On failure push `library.movieAdd.failed` with the server message as body and open no sheet. Only a conflict that `placeFromConflict` reads opens the full form. Any other 409, such as the movie added from another tab, is a failure toast, and `added` is not called; the page reloads its title details through the new optional `refused()` callback so the button shows the true state.
  - The sheet starts with a status line (`role="status"`) `library.movieAdd.added` `{name} is in the Library`. When the add was sent with `search_on_add: false`, a hint says `library.movieAdd.notSearching` `Your defaults do not search at once. Press the button on the page to search now.`. Focus goes to the Quality select when the sheet opens and back to the movie button when it closes. Closing keeps the movie; nothing is pending.
  - In edit mode the sheet shows only the Quality select (movie `rules`, existing option labels), the Start looking select (`gates`, values `announced`, `in_cinemas`, `released`) and Undo. Changing Quality calls `PUT /api/v1/titles/{id}` with `{ pick_rules_id: rulesId }`. Changing Start looking calls `PUT /api/v1/titles/{id}` with `{ release_gate: gate }`. Read the answer title and keep the sheet in step. A save failure shows `library.movieAdd.saveFailed` and restores the old choice.
  - Show Undo only while the created title answer has no file and no active download. Before removing, Undo reads `GET /api/v1/titles/{id}` again and stops when it shows a file or active download. Undo first removes the follow when the add made it (`DELETE /api/v1/titles/{id}/follow`, only when the follow read before the add answered `following: false`; a failure here does not stop Undo), then calls `POST /api/v1/titles/{id}/delete` with `{ delete_files: false, never_add: false, apply: true }`. When the answer has `active_downloads > 0`, also push `library.movieAdd.downloadStays`. A failed delete keeps the sheet open with `library.movieAdd.undoFailed`. Undo is busy while it runs. Then it closes the sheet, pushes `library.movieAdd.undone` and calls the `undone` option so the title page returns to the unowned state. Hide Undo once a file or active download exists. Keep no pending queue and no leave-time flush. Existing non-`oneTap` callers keep the current form and immediate submit path.
- **`title-owned.svelte.ts`**: Add derived `ownFile = $derived(ownFiles.find(fileHere) ?? null)` and return it from the store as a getter. Keep `ownState` words. `TitleHeroActions` passes `own.ownFile` to the movie button.
- **`TitleHeroActions.svelte`**: For an unowned or owned movie with `manage`, render `TitleMovieDownloadButton` instead of the phase 2 action. Pass a callback that calls `addMovie.open(movie, { oneTap: true, upgrade, added, undone })`. Keep the member `mayAsk` branch first with the existing Ask for wording and Request caption.
- **Message files**: `app/frontend/src/lib/core/i18n/messages/en/discover.json` gets `discover.titlePage.searchNowFor` `Search now for {name}`, `discover.titlePage.lookingForRelease` `Looking for a release`, `discover.titlePage.onServer` `On server`, `discover.titlePage.saveToDevice` `Save to device`. `discover.titlePage.download` and `discover.titlePage.downloadWhenReleased` come from phase 002 and are reused. `app/frontend/src/lib/core/i18n/messages/en/library.json` gets `library.movieAdd.title` `Download {name}`, `library.movieAdd.quality` `Quality`, `library.movieAdd.startLooking` `Start looking`, `library.movieAdd.undo` `Undo`, `library.movieAdd.undone` `Removed {name}`, `library.movieAdd.saveFailed` `Could not save your change` and `library.movieAdd.failed` `Could not add {name}`, `library.movieAdd.tooLate` `A download already started`, `library.movieAdd.added` `{name} is in the Library`, `library.movieAdd.notSearching` (text above), `library.movieAdd.downloadStays` `A download had already started. It stays in the Downloader.` and `library.movieAdd.undoFailed` `Could not remove {name}`. `discover.json` also gets `discover.movieFacts.*` for the two cards.
- **`TitleMovieFacts.svelte`**: `TitleMovieFacts.svelte` shows, for a movie that is out in cinemas but not on digital or disc, the card `In cinemas now` with `Not out on digital or disc yet, so there is no release to download.`, and for a movie not out yet a facts card with `In cinemas {date}`, `Digital or disc {date}` or `No date yet`, `Your lists` and `Watched` (`Not yet`). The list names come from phase 008 and the watched date from phase 006. On phone the card stands above the buttons, on desktop beside the page body. It reads the dates from `LookupMovie` that the page already shows. Dates use the app's date format. `Your lists` and `Watched` rows are left out until phases 008 and 006 give them values; do not show empty rows. The `In cinemas now` card is a plain text block, not a live region.
- **What shaped this**: the pictures `t-movie-d` and `t-movie-p`. From inspiration: a title that is not out yet says when it comes and keeps one main button (Netflix, setting a reminder), and a failed download says what went wrong and offers retry (Netflix, download information).
- **`TitlePage.svelte`**: Today `added()` moves to `/library/{id}` (`TitlePage.svelte:316-336`). The one-tap path does not use it. It passes `added` (the `ownAdded(id)` behaviour at `TitlePage.svelte:356-359`) and `undone` down to `TitleHeroActions`, on both title addresses, and stays under 800 lines.

### Data and Route Contract
New tables, columns, routes, permissions, scopes and part owners: None. This phase calls existing routes only.

| Route method and path | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|
| `POST /api/v1/titles` | `id` string `"tmdb:<n>"`, `follow` bool, `library_folder_id` int64, `pick_rules_id` int64, `keep_up_to_date` bool pointer, `release_gate` string `announced` or `in_cinemas` or `released`, `gate_delay_days` int pointer optional, `search_on_add` bool, `upgrade_over_server` bool, `more_versions` array of `{label, pick_rules_id, library_folder_id}`, `tags` string array | HTTP 201 `{ "title": TitleView, "job_id": int64 }` | `PermManageLibrary` at `accounts/scopes.go:381` | `write` by non-GET default | `movies` at `parts/table.go:639` | Kid lacks `manage_library`, so permission gate answers 403. UI hides the action |
| `GET /api/v1/settings/title-defaults` | None | `TitleDefaults` `{ movie: KindDefaults, show: KindDefaults }` where `KindDefaults` has `library_folder_id`, `pick_rules_id`, `keep_up_to_date`, `search_on_add`, optional `four_k`, `four_k_library_folder_id`, `four_k_pick_rules_id` | `PermManageLibrary` at `scopes.go:477` | `read` in `ReadRoutes` at `scope_routes.go:323` | `Media` at `parts/table.go:540` | Kid lacks `manage_library`, so 403 |
| `GET /api/v1/settings/release-gate` | None | `GateDefaults` `{ release_gate, gate_delay_days, bulk_search_respects_gate }` | `PermManageLibrary` at `scopes.go:495` | `read` at `scope_routes.go:322` | `movies` at `parts/table.go:688` | Kid lacks `manage_library`, so 403 |
| `GET /api/v1/pick-rules` | None | `{ "pick_rules": PickRulesView[] }` with `id`, `name`, `kinds`, `preset`, `movie_folder_id`, `show_folder_id` and optional step fields | `PermManageLibrary` at `scopes.go:475` | `read` at `scope_routes.go:319` | `Media` at `parts/table.go:537` | Kid lacks `manage_library`, so 403 |
| `GET /api/v1/library-folders` | None | `{ "library_folders": LibraryFolder[] }` with `id`, `path`, `kind`, `label`, `default_pick_rules_id` and health fields | `PermManageLibrary` at `scopes.go:474` | `read` at `scope_routes.go:316` | `Core` at `parts/table.go:349` | Kid lacks `manage_library`, so 403 |
| `GET /api/v1/titles/{id}/files/{fid}/save` | Path `id` and `fid` only. Range header supported | Binary file response with `Content-Type`, `Content-Disposition`, `ETag` and range support, or 404 | `PermSaveFiles` at `scopes.go:96` | `read` in `ReadRoutes` at `scope_routes.go:285` | `ByTitle` at `parts/table.go:148` | A Kid is refused by `Caller.Has` at `core/webserver/perms.go:83-84` and the handler answers 404 at `library/routes_file_save.go:89-93`. Frontend `saveHref` returns empty at `mediafiles/save-to-device.ts:5-8` |
| `POST /api/v1/asks` | Existing member Request path through `AskMovieDialog`: body has `id` or `kind` and `id`, optional `follow`, `quality`, `four_k` | Existing ask answer `{ ask, joined, already }` | `PermAsk` at `scopes.go:297` | `write` | `wishlist` at `parts/table.go:766` | Signed-in members and Kids who hold `ask` may ask. No change in this phase |
| `PUT /api/v1/titles/{id}` | `pick_rules_id` int64 for Quality or `release_gate` string `announced` or `in_cinemas` or `released` for Start looking. Only the changed field is sent | HTTP 200 `{ "title": TitleView, "changes": array }` from `discover/title_routes.go:139-204` | `PermManageLibrary` at `accounts/scopes.go:382` | `write` by non-GET default | `ByTitle` at `parts/table.go:615` | Kid lacks `manage_library`, so 403. UI hides the action |
| `GET /api/v1/metadata/movie/{tmdb_id}/follow` | None. Read before the add | `{ tmdb_id, following }` | As today | `read` | `requests` follow handlers at `requests/routes_follows.go:35` | As today |
| `DELETE /api/v1/titles/{id}/follow` | None. Undo only | `{ title_id, following }` | As today | `write` | `requests/routes_follows.go:31` | As today |
| `GET /api/v1/titles/{id}` | None. Read again before Undo | The title with its files and download state | Existing title read permission | `read` | `ByTitle` | Existing Kid rule |
| `POST /api/v1/titles/{id}/delete` | `delete_files` false, `never_add` false, `apply` true. Called by Undo only while no file and no active download exists | HTTP 200 `RemovePlan` from `library/delete.go:74` | `PermManageLibrary` at `scopes.go:421` | `write` | `ByTitle` at `parts/table.go:633` | Kid 403. UI hides the action |

### Upstream Files and Newer Release Move
Upstream files edited: `app/frontend/src/lib/discover/TitleHeroActions.svelte` (created by this fork in phase 2, no upstream conflict from 1.4.26), `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/title-owned.svelte.ts`, `app/frontend/src/lib/discover/index.ts`, `app/frontend/src/lib/requests/AddMovieDialog.svelte`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`, `app/frontend/src/lib/core/i18n/messages/en/library.json`, plus `app/frontend/playwright.config.ts` only if the `titlebuttons` project needs a new comment or dependency line. Truly upstream files are `TitlePage.svelte`, `title-owned.svelte.ts`, `index.ts`, `AddMovieDialog.svelte`, `discover.json`, `library.json` and `playwright.config.ts`. New files are ours: `TitleMovieDownloadButton.svelte`, its test, `TitleMovieFacts.svelte`, updated e2e spec and docs.

On a move to a newer release, `fork/repin.sh` rebases `sofa-time` and aborts on conflict. Resolve each edited upstream file by taking the new release version as the base and reapplying only our small change. For `AddMovieDialog.svelte`, keep any new release fields and options, then re-add the `oneTap` option, immediate add, edit-mode sheet, `PUT` saves and Undo condition around the new form code. For `title-owned.svelte.ts`, re-add the `ownFile` derived and getter. For `index.ts`, re-add the exports. For both message JSON files, re-add our keys without dropping release keys. For `TitleHeroActions.svelte`, reapply the new component call while keeping any release changes to hero actions. Re-run the phase checks after the rebase.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The button in its states: Download, Download when released, Looking for a release, Downloading with a percentage, On server with Save to device, and failed. Phone and desktop.
- The sheet after one tap: quality, Start looking and Undo, and the full add form when a folder must be chosen. Phone sheet and desktop.
- The facts cards "In cinemas now" and not out yet. Member (Request) and Kid views.

Examples to learn from, in this folder:

- `context/inspiration/phone/Google TV - Downloading a movie - 02.webp`: the button reads pending at once and a message says what started
- `context/inspiration/phone/Google TV - Downloading a movie - 04.webp`: the finished button keeps its place and changes its word
- `context/inspiration/phone/YouTube - Downloading a video - 02.webp`: quality choices in a sheet with a remember box
- `context/inspiration/phone/Netflix - Setting a reminder - 02.webp`: a title not out yet with its day and one button
- `context/inspiration/phone/Netflix - Downloading a show - 06.webp`: a failed download shown on the button itself
- `context/inspiration/phone/Netflix - Download information - 03.webp`: the reason for a failure with retry and cancel
- `context/inspiration/desktop/YouTube - Downloading a video - 03.webp`: a desktop button reading Downloading with a corner message
- `context/inspiration/desktop/YouTube - Buy a movie - 03.webp`: a small desktop dialog of choices before going on
- `context/inspiration/phone/Google TV - Downloading a movie - 03.webp`: a ring around the icon while it downloads
- `context/inspiration/phone/Apple Books - Downloading a book - 05.webp`: the main button turning into a progress ring
- `context/inspiration/phone/Apple TV - Movie detail (Home) - 02.webp`: release wording above a buy button for a title not out yet
- `context/inspiration/desktop/Disney+ - Movie detail - 04.webp`: a desktop block of release and title facts
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run commands from the root of the repository. Use a checkout path without spaces because the frontend build reads an encoded path in `precompress.mjs` and `server-words`. Commands:

- `npm --prefix app/frontend run build`.
- `npm --prefix app/frontend run check`.
- `npm --prefix app/frontend run lint`.
- `npm --prefix app/frontend run test`.
- `npm --prefix app/frontend run e2e -- --project=titlebuttons`.
- `go test -tags structure ./app/backend/tools/structurecheck`.
- `node design-system/scripts/check.mjs`.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` from the root of the repository.

For the one-tap add, the Playwright spec intercepts `POST /api/v1/titles`, `PUT /api/v1/titles/{id}` and `POST /api/v1/titles/{id}/delete` and asserts: one click sends one POST before the sheet opens with the saved body, a change of Quality sends `pick_rules_id`, a change of Start looking sends `release_gate`, `Download when released` sends `release_gate: 'released'` with `announced` saved in the browser, a 409 opens the full form, the address stays on `/title/...`, a second read with a download stops Undo, Undo sends the delete body when the created title has no file and no active download, and Undo is absent when the title answer has a file or active download. Full Go tests are not needed because no Go file changes. When a later related change does touch Go, use `make test` with its 25 minute limit.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `../002-download-labels-check-releases/` for the hero action component, release word helper and `titlebuttons` project.
- Existing `AddMovieDialog`, `AskMovieDialog`, `ActionButton`, `Sheet` and toast store.
- `saveHref` at `app/frontend/src/lib/mediafiles/save-to-device.ts:5-8`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` and `specs/002-holyarrs-design-system/011-page-docs-main/` for docs.
- No new npm package, Go package, table, route or permission.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the tap does not send the add at once, a sheet change does not save on the created title, Undo acts while a file or active download exists, Save to device appears for a Kid or member without `save_files`, the one-tap sheet breaks Search or Check releases, or a movie state shows the wrong word. Revert the phase commit with `git revert <commit>`. The phase has no migration and no new route. If a one-tap add was sent before revert, remove that title from the Library with the existing delete action. Re-run the frontend tests, e2e and structure check on the reverted tree.
<!-- /ANCHOR:rollback -->

---

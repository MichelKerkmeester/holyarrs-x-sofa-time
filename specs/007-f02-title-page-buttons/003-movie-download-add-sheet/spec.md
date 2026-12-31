---
title: "Feature Specification: Movie Download button and add sheet"
description: "Replace the movie title page action with one labelled button that shows Download, Download when released, Looking for a release, Downloading N% or On server with Save to device. A manager adds a movie in one tap with saved choices, then the sheet opens with Quality, Start looking and Undo, and members keep Request in the same slot."
trigger_phrases:
  - "movie download button"
  - "movie add sheet"
  - "download when released"
  - "looking for a release"
  - "on server save to device"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: movie-download-add-sheet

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
| **Phase** | 3 of 11 |
| **Predecessor** | 002-download-labels-check-releases |
| **Successor** | 004-season-cards-episode-rows |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the frontend build and tests exit 0, the `titlebuttons` e2e project passes and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Replace the movie call to action in the title hero with `TitleMovieDownloadButton.svelte`, add one-tap add to `AddMovieDialog.svelte` that adds the movie at once with saved choices and then opens the sheet with Quality, Start looking and Undo, and keep member Request in the same slot. Add Save to device to the On server state through existing `saveHref`. Show the movie release facts the concept picture shows. A change in the sheet saves on the title that now exists. Undo uses the existing remove route only while no file and no download exists for the title. There is no waiting time before the add. Do not add tables, routes or backend code. Do not add watched, lists or favourite controls.

**Dependencies**:
- `../002-download-labels-check-releases/` for `TitleHeroActions.svelte`, the Download and Download when released words, `title-download-words.ts` and the `titlebuttons` Playwright project.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the frontend recipe and the rule that the code skill changes with the screen, in the same commit.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page README and pictures.
- Existing routes `POST /api/v1/titles`, `PUT /api/v1/titles/{id}`, `POST /api/v1/titles/{id}/delete`, `GET /api/v1/settings/title-defaults`, `GET /api/v1/settings/release-gate`, `GET /api/v1/pick-rules`, `GET /api/v1/library-folders` and `GET /api/v1/titles/{id}/files/{fid}/save`. No route or table is defined here.
- Not dependent on features 1, 4, 5, 7, 8, 9 or 10.

**Deliverables**:
- `TitleMovieDownloadButton.svelte` with five manager states and Save to device on the On server state.
- `AddMovieDialog.svelte` one-tap add at once with saved choices, then the Quality, Start looking and Undo sheet on the title that now exists.
- `title-owned.svelte.ts` file getter used for Save to device.
- `TitleMovieFacts.svelte` with the `In cinemas now` card and the release facts card.
- Updated `discover.json` and `library.json` words, unit tests, extended `title-page-buttons.spec.ts` and updated design-system and code skill docs.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The movie title page still shows the phase 2 two-state words on a round action, has no single component for Downloading progress, Looking for a release or On server with Save to device, and adds a movie through the full dialog with no one-tap add and no Undo after the add. Members need the same slot to read Request, and Save to device must stay hidden for Kids and people without the permission.

### Purpose
Give every movie one clear labelled action for its five states and a one-tap add that opens a sheet with Quality, Start looking and Undo, while keeping every existing permission and Kid rule.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte 2>&1
ls: app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte: No such file or directory
$ rg -n 'const ownFiles =|if \(ownDownload\)|if \(ownFiles\.some|addMovie\?\.open|addToLibrary|downloadingPercent|saveToDevice|export async function open|async function add\(' app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/discover/title-owned.svelte.ts app/frontend/src/lib/core/i18n/messages/en/discover.json app/frontend/src/lib/requests/AddMovieDialog.svelte | head -12
app/frontend/src/lib/discover/TitlePage.svelte:314:		addMovie?.open(details?.movie as LookupMovie, { choose: true, rulesId });
app/frontend/src/lib/discover/TitlePage.svelte:580:						<ActionButton icon="plus" label={upgrade ? t('discover.titlePage.getBetterCopyOf', { name: d.name }) : t('discover.titlePage.addToTheLibrary', { name: d.name })} caption={upgrade ? t('discover.titlePage.betterCopy') : t('discover.titlePage.addToLibrary')} onclick={() => addMovie?.open(d.movie as LookupMovie, { upgrade })} />
app/frontend/src/lib/discover/TitlePage.svelte:582:						<ActionButton icon="plus" label={upgrade ? t('discover.titlePage.getBetterCopyOf', { name: d.name }) : t('discover.titlePage.addToTheLibrary', { name: d.name })} caption={upgrade ? t('discover.titlePage.betterCopy') : t('discover.titlePage.addToLibrary')} onclick={() => addShow?.open(d.show as LookupShow, { upgrade })} />
app/frontend/src/lib/requests/AddMovieDialog.svelte:86:	export async function open(m: LookupMovie, opts: { choose?: boolean; rulesId?: number; upgrade?: boolean } = {}) {
app/frontend/src/lib/requests/AddMovieDialog.svelte:185:	async function add(e: SubmitEvent) {
app/frontend/src/lib/discover/title-owned.svelte.ts:92:		const ownFiles = $derived((owned?.slots ?? []).filter((x) => x.file));
app/frontend/src/lib/discover/title-owned.svelte.ts:106:			if (ownDownload) return { kind: 'downloading', label: ownDownload.download ? t('discover.titleOwned.downloadingPercent', { percent: Math.floor(Math.min(Math.max(ownDownload.download.progress, 0), 1) * 100) }) : t('discover.titleOwned.downloading') };
app/frontend/src/lib/discover/title-owned.svelte.ts:107:			if (ownFiles.some(fileHere)) return { kind: 'have', label: t('discover.titleOwned.inLibrary') };
app/frontend/src/lib/core/i18n/messages/en/discover.json:106:	"discover.titlePage.addToLibrary": "Add to library",
app/frontend/src/lib/core/i18n/messages/en/discover.json:411:	"discover.titleOwned.downloadingPercent": "Downloading {percent}%",
app/frontend/src/lib/core/i18n/messages/en/discover.json:580:	"discover.titleLibrary.saveToDevice": "Save to device",
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `TitleMovieDownloadButton.svelte` with the five manager states Download, Download when released, Looking for a release, Downloading N% and On server. On server shows a Save to device link beside the label when `saveHref` returns a URL.
- `Looking for a release` is only for an owned movie where that is true: `ownState.kind` is `missing`, it is not `gone`, and the movie has no present file and no active download. Show `ownState.reason` when present in the hint and accessible name. A `failed` state (a failed, stalled, rejected or waiting-for-a-decision copy), a missing file (`gone`) and a hands-off `Downloaded` copy keep their own `ownState.label`, because `Looking for a release` or `On server` would be false.
- What a press does on an owned movie is today's rule, unchanged: a manager's press searches (`own.ownRun('search')`) in the looking state, the failed state and for a gone file that is not protected. Every other press opens the Library tab (`own.setTab('library')`).
- When `upgrade` is true the action keeps today's `Better copy` words and full dialog. No one-tap add there.
- Add `oneTap` mode to `AddMovieDialog.open(movie, opts)`. On press it settles from `savedDefaults` and `startChoices` and sends `POST /api/v1/titles` at once with no timer or waiting time. It sends all existing add fields: `id`, `follow`, `library_folder_id`, `pick_rules_id`, `release_gate`, `keep_up_to_date`, `search_on_add`, `upgrade_over_server`, `more_versions` and `tags`, using saved defaults for the folder, Pick rules, keep, search and extra Version. For `Download when released` the add sends `release_gate: 'released'` and the sheet preselects it, whatever gate the browser saved. For `Download` it sends the saved browser gate when offered, else `gateDefault`. It does not save the forced gate as the browser's choice.
- When the add answers 409 because a storage group leaves the folder to the person, or no Library folder can be chosen, the full add form opens with its folder choices, and a save from that form ends in the same sheet with Undo.
- The one-tap add never calls the dialog's `onadded`, so the page does not move to `/library/{id}`. `open` takes two optional callbacks, `added(title)` after the add and `undone()` after Undo. `TitlePage.svelte` uses `added` to set `details.titleId` and load the owned title in place, and `undone` to clear both so the movie shows as not added. `open(movie, { oneTap: true })` without callbacks is a complete call for other pages.
- After a successful add the sheet opens for the title that now exists and shows Quality from the movie Pick rules, Start looking from the three release gates and Undo. A change of Quality or Start looking saves on the title that now exists through `PUT /api/v1/titles/{id}` with `pick_rules_id` or `release_gate`. Undo calls the existing `POST /api/v1/titles/{id}/delete` only while the created title has no file and no active download, and is hidden when a file or active download exists. Before Undo removes anything it reads `GET /api/v1/titles/{id}` again. When that answer has a file or an active download, nothing is removed, Undo goes away and a toast says `A download already started`.
- The Downloading button fills from its start side by the percentage.
- `TitleMovieFacts.svelte` shows, for a movie that is out in cinemas but not on digital or disc, the card `In cinemas now` with `Not out on digital or disc yet, so there is no release to download.`, and for a movie not out yet a facts card with `In cinemas {date}`, `Digital or disc {date}` or `No date yet`, `Your lists` and `Watched` (`Not yet`). The list names come from phase 008 and the watched date from phase 006. On phone the card stands above the buttons, on desktop beside the page body.
- Keep member Request in the same first movie action slot for unowned movies through the existing `AskMovieDialog`. Hide Download and Download when released for members and Kids. An owned movie keeps today's button for a member. `Save to device` follows `saveHref` alone, so a member with `save_files` gets it and a Kid never does.
- Undo also takes back the follow the add made. The add sends `follow: true` by default, and removing a title does not remove a follow. Before the add, read `GET /api/v1/metadata/movie/{tmdb_id}/follow`. On Undo, when the person did not follow it before, call `DELETE /api/v1/titles/{id}/follow` first and then remove the title. When the read failed, leave the follow alone.
- Update `discover.json` and `library.json`, `title-owned.svelte.ts`, `index.ts`, tests, design-system docs and the general UI part recipe of the code skill.

### Out of Scope
- Owned show missing-season labels and Check releases placement - owned by `../002-download-labels-check-releases/`.
- Season cards, dots menu and episode rows - owned by `../004-season-cards-episode-rows/`.
- A hard delete route or changing `POST /api/v1/titles/{id}/delete` - Undo uses the existing remove route only while no file and no download exists for the title.
- Watched progress, Mark watched, lists, favourite heart, phone bar, new tables, routes, permissions, scopes or part owners.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte` | Create | Five-state movie call to action with Save to device. |
| `app/frontend/src/lib/discover/TitleMovieDownloadButton.test.ts` | Create | SSR and helper tests for all states, Save to device and member hiding. |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Modify | Render `TitleMovieDownloadButton` for a manager movie, keep member Request first and place the movie facts. |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Give the one-tap add its `added` and `undone` callbacks so the page stays. |
| `app/frontend/src/lib/discover/TitleMovieFacts.svelte` | Create | `In cinemas now` card and release facts card. |
| `app/frontend/src/lib/discover/title-owned.svelte.ts` | Modify | Add `ownFile` getter for the first present file and keep the existing state words. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `TitleMovieDownloadButton` and its state type. |
| `app/frontend/src/lib/requests/AddMovieDialog.svelte` | Modify | Add `oneTap` mode that posts at once, then opens the sheet with Quality, Start looking, save on change and Undo. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add Download, Download when released, Looking for a release, On server and Save to device keys. |
| `app/frontend/src/lib/core/i18n/messages/en/library.json` | Modify | Add the one-tap add, sheet and Undo words. |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Extend with the five movie states, Save to device, Request, one-tap add, sheet save and Undo. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Document the five movie states, Save to device and the one-tap add sheet. |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Recapture the four title page pictures for light, dark, desktop and phone. |
| `design-system/pictures.json` | Modify | Update source and image hashes for the title page pictures. |
| `design-system/guides/controls.md` | Modify | Record the movie download state control and one-tap add sheet rules. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the movie state table, one-tap add, sheet save and Undo rules. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `TitleMovieDownloadButton.svelte` renders these five manager states with these exact labels: unowned movie with a released digital or physical date `Download`, unowned movie not yet released `Download when released`, owned movie that is being looked for (state `missing`, file not gone) `Looking for a release`, owned movie with an active download `Downloading {percent}%` from the existing own state, owned movie with a present file `On server`. Downloading without a progress value reads `Downloading`. A failed, gone or hands-off `Downloaded` movie reads its `ownState.label`. | `npm --prefix app/frontend run test -- src/lib/discover/TitleMovieDownloadButton.test.ts` exits 0 and renders all five states. |
| REQ-002 | On the On server state, `Save to device` is a link built with `saveHref(owned.id, own.ownFile?.file?.ID)`. The link appears only when that call returns a URL, so it is absent for a Kid, for a person without `save_files`, and when there is no file. The link points to `GET /api/v1/titles/{id}/files/{fid}/save`. | Unit tests set session role and permissions and cover owner or save_files, no permission, Kid with `maxRating`, and missing file id. E2e checks the link href. |
| REQ-003 | A manager click on unowned `Download` or `Download when released` adds the movie at once through `AddMovieDialog` in `oneTap` mode with the saved choices and no waiting time, then opens the sheet on the created title with Quality from the movie Pick rules, Start looking from the three release gates and Undo. The add body sends `id` as `"tmdb:<number>"`, `follow`, `library_folder_id`, `pick_rules_id`, `release_gate`, `keep_up_to_date`, `search_on_add`, `upgrade_over_server`, `more_versions` and `tags`. For `Download when released` the add sends `release_gate: 'released'` and the sheet preselects it, whatever gate the browser saved. For `Download` it sends the saved browser gate when offered, else `gateDefault`. When the add answers 409 because a storage group leaves the folder to the person, or no Library folder can be chosen, the full add form opens with its folder choices, and a save from that form ends in the same sheet with Undo. The page stays on `/title/...`. A change of Quality or Start looking in the sheet saves on the created title through `PUT /api/v1/titles/{id}` with `pick_rules_id` or `release_gate`. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and checks that one click sends one `POST /api/v1/titles` before the sheet opens, the saved body, that the address does not change, `release_gate: 'released'` for `Download when released` with `announced` saved in the browser, the full form after a 409, the sheet fields, and the `PUT /api/v1/titles/{id}` calls on each change. |
| REQ-004 | The sheet offers Undo while the created title has no file and no active download. Undo calls the existing `POST /api/v1/titles/{id}/delete` with `{"delete_files": false, "never_add": false, "apply": true}`, closes the sheet and restores the unowned state. Undo is not offered once a file or active download exists. Before Undo removes anything it reads `GET /api/v1/titles/{id}` again. When that answer has a file or an active download, nothing is removed, Undo goes away and a toast says `A download already started`. On add failure a failure toast shows and no sheet opens. There is no waiting timer, no pending add and no flush on leave. Undo removes a follow that the add made and keeps one the person already had. When the delete answer has `active_downloads` above 0, a toast says the download stays in the Downloader. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` intercepts `POST /api/v1/titles` and `POST /api/v1/titles/{id}/delete`, checks the delete body, checks that Undo appears and works on a fresh title, checks it is absent when the title answer has a file or active download, checks that no delete is sent when the second read shows a download, checks the failure path, and checks the e2e source has no timer around the add. |
| REQ-005 | A member without `manage_library` sees the existing Request action first in the movie slot for an unowned movie and sees no Download, Download when released, Looking for a release, On server or Save to device. Managers still do not see Request when they manage the Library. | `npm --prefix app/frontend run test -- src/lib/discover/TitleMovieDownloadButton.test.ts` and `npm --prefix app/frontend run e2e -- --project=titlebuttons` cover member and manager. |
| REQ-010 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | All new words live in `discover.json` and `library.json`, pass the banned word checks, and the new controls use existing tokens, logical CSS, focus ring, touch size, light and dark modes and work on desktop, phone and RTL. | `npm --prefix app/frontend run build` exits 0, `npm --prefix app/frontend run lint` exits 0 and the e2e project checks phone width. |
| REQ-007 | The title page design-system README, four pictures, `pictures.json`, controls guide and the general UI part recipe of the code skill record the five states, Save to device, the one-tap add, the sheet saves and Undo in the same change. | `node design-system/scripts/check.mjs` exits 0 and `rg -n 'Looking for a release|Save to device' 'design-system/pages/title/[kind]/[tmdb]/README.md' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints matching lines in both files. |
| REQ-008 | No Svelte, TS or Go file exceeds the 800-line cap, the structure check passes and the citation check passes. | `go test -tags structure ./app/backend/tools/structurecheck` exits 0 from the repository root. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-009 | `TitleMovieFacts.svelte` shows, for a movie that is out in cinemas but not on digital or disc, the card `In cinemas now` with `Not out on digital or disc yet, so there is no release to download.`, and for a movie not out yet a facts card with `In cinemas {date}`, `Digital or disc {date}` or `No date yet`, `Your lists` and `Watched` (`Not yet`). The list names come from phase 008 and the watched date from phase 006. On phone the card stands above the buttons, on desktop beside the page body. | The e2e spec sees both cards on a movie in cinemas with no digital date and no card on a released movie. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: An unowned movie with no digital or physical date shows `Download when released`. With a released digital or physical date it shows `Download`.
- **SC-002**: An owned movie shows `Downloading N%` during a download, `Looking for a release` with no file and no download, and `On server` with a Save to device link for an owner with a file.
- **SC-003**: One click on unowned `Download` or `Download when released` sends one `POST /api/v1/titles` at once with the saved choices, then opens the sheet on the created title with Quality, Start looking and Undo. Changes to Quality or Start looking save with `PUT /api/v1/titles/{id}` and Undo removes the title while it has no file and no active download.
- **SC-006**: A failed or stalled owned movie never reads `Looking for a release`. A second press while the add runs sends no second request, and after Undo the person follows the movie only if they did before.
- **SC-004**: A Kid and a person without `save_files` see no Save to device link. A member sees Request in the movie slot and no manager actions.
- **SC-005**: `npm --prefix app/frontend run test`, `npm --prefix app/frontend run e2e -- --project=titlebuttons` and `node design-system/scripts/check.mjs` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../002-download-labels-check-releases/` provides `TitleHeroActions.svelte`, the release word helper and the `titlebuttons` project | High | Start after the predecessor passes its checks. Reuse its words and e2e setup. |
| Risk | Undo on the remove route acts after a file or download appeared and deletes more than the empty add | High | Offer Undo only while the created title answer has no file and no active download. Call `POST /api/v1/titles/{id}/delete` with `{"delete_files": false, "never_add": false, "apply": true}` and never add a route or timer. |
| Risk | Changing `AddMovieDialog` breaks Search and Check releases flows | High | Keep `oneTap` false by default. Keep the existing `open` options and form submit behavior for all other callers. Run full unit and titlebuttons e2e tests. |
| Risk | The sheet edits save on a title id that is not known until the add answers, or a second click adds twice | Med | Open the sheet only after `POST /api/v1/titles` answers with the title id, pass that id into every `PUT`, and disable the movie button while the add request runs. |
| Risk | Save to device leaks a file link to a Kid or member without permission | Med | Build the URL only through `saveHref`, which returns an empty string. The server still answers 404 to a Kid in `routes_file_save.go:89-93` and checks `save_files`. |
| Risk | The frontend build fails on a checkout path with a space | Med | Build and test from a clone on a path without spaces. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does one tap work? Decision: the tap adds the movie at once with the saved choices, then the sheet opens with Quality, Start looking and Undo, as shared decisions section 6.30 says. There is no waiting time before the add.
- How does Undo work? Decision: call the existing `POST /api/v1/titles/{id}/delete` only while no file and no active download exists for the created title. Do not add a route or use a timer.
- How does a change in the sheet save? Decision: the sheet opens after the add succeeds, and changes to Quality or Start looking call `PUT /api/v1/titles/{id}` on the title that now exists.
- Which owned movie states read `Looking for a release`? Decision: owned movie with no present file and no active download, both missing and failed states, with the existing own state reason shown in the hint. Downloading and On server keep their own states.
- Which gate does the one-tap add use? Decision: `released` for `Download when released`, as the feature text says. For `Download`, the saved browser release gate when offered, else `gateDefault`. The person can change it in the sheet.
<!-- /ANCHOR:questions -->

---

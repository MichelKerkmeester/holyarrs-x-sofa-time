---
title: "Feature Specification: Season cards, dots menu and episode rows"
description: "Show seasons in the Library as cards with server facts and a dots menu for Download season, Check releases and Save to device. An opened season shows each episode row with its own Download for managers while members keep Request, and offers Save to device only when the person may save files."
trigger_phrases:
  - "season cards"
  - "season dots menu"
  - "download season"
  - "episode rows download"
  - "save season to device"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: season-cards-episode-rows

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
| **Phase** | 4 of 11 |
| **Predecessor** | 003-movie-download-add-sheet |
| **Successor** | 005-watched-progress-episode-ticks |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the `shows` and `titlebuttons` e2e projects pass, the structure check passes and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Replace the metadata season pills and episode card shelf on the title page with `SeasonCard` cards backed by existing `SeasonSummary` facts for shows in the Library. Add the season dots menu with Download season, Check releases and Save to device. Open a season to show `EpisodeList` rows with a per-episode Download for managers and Request for members, plus a Save link when a file exists. Do not add tables, routes, permissions, scopes or part owners. Keep the watched ticks of feature 1 and add no new marking action, which later phases do.

**Dependencies**:
- `../002-download-labels-check-releases/` for `TitleHeroActions.svelte` and the title download labels.
- `../003-movie-download-add-sheet/` is the predecessor phase in the order and shares the title page hero action file.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the frontend recipe and the rule that the code skill changes with the screen, in the same commit.
- `specs/002-holyarrs-design-system/011-page-docs-main/` and `specs/002-holyarrs-design-system/005-capture-screenshots/` for the title page README and pictures.
- `specs/006-f01-watched-history/006-episode-tick/` for `PlayTick` and `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for `SeasonTick`.
- Existing routes `GET /api/v1/downloads/view`, `GET /api/v1/titles/{id}/episodes`, `PUT /api/v1/titles/{id}/seasons/{number}`, `POST /api/v1/titles/{id}/search`, `GET /api/v1/titles/{id}/releases` and `POST /api/v1/asks`. Feature 2 defines no table.

**Deliverables**:
- `SeasonCard.svelte` and `SeasonCard.test.ts` with season facts, state words and the dots menu.
- Reworked `SeasonFolds.svelte` to render season cards and load one opened season of episode rows.
- `EpisodeList.svelte` with an optional tick slot for the next phase and a row action area for Download, Save and Request.
- Updated `TitlePage.svelte`, `TitleHeroActions.svelte`, `shows/index.ts`, `discover/index.ts`, `shows.json` and `discover.json`, extended e2e tests, design-system docs and recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The title page shows seasons as plain pills with a horizontal shelf of metadata episode cards, and it reads episode data from the metadata server only. Season facts already available in `SeasonSummary` are never shown, there is no per-season menu, and an episode has no Download or Request action of its own on the title page.

### Purpose
Show each season as a card with its server state and a dots menu for the three season actions, and let an opened season show real episode rows with a Download for managers and Request for members.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/shows/SeasonCard.svelte 2>&1
ls: app/frontend/src/lib/shows/SeasonCard.svelte: No such file or directory
$ rg -n 'SeasonFolds tmdb|role="group"|<Shelf|/metadata/show/|action\?: Snippet|status\?: Snippet|type SeasonSummary' app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/shows/SeasonFolds.svelte app/frontend/src/lib/shows/EpisodeList.svelte app/backend/internal/shows/show_info.go
app/frontend/src/lib/shows/EpisodeList.svelte:34:		status?: Snippet<[number]>;
app/frontend/src/lib/shows/EpisodeList.svelte:35:		action?: Snippet<[number]>;
app/frontend/src/lib/shows/SeasonFolds.svelte:63:		api.get<{ episodes?: Ep[] }>(`/metadata/show/${encodeURIComponent(id)}/seasons/${n}`)
app/frontend/src/lib/shows/SeasonFolds.svelte:85:		<div class="pills" role="group" aria-label={t('shows.picker.season')} onfocusin={showFocused}>
app/frontend/src/lib/shows/SeasonFolds.svelte:96:					<Shelf title={t('shows.folds.seasonEpisodes', { season: seasonName(shown) })} item="260px" placeholder="wide" whole>
app/backend/internal/shows/show_info.go:122:type SeasonSummary struct {
app/frontend/src/lib/discover/TitlePage.svelte:612:				<Shelf title={t('discover.titlePage.castAndCrew')} item="112px" anchor="title-cast" whole onseeall={() => (allCast = true)}>
app/frontend/src/lib/discover/TitlePage.svelte:666:		{#if d.kind === 'show'}<SeasonFolds tmdb={d.tmdb} {seasons} fallback={d.backdrop} />{/if}
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Create `SeasonCard.svelte`. A card shows art, `Season {n}` with a chevron, `{first air date} · {n} episodes`, one state line with a bar, a watched tick circle (full, partial ring or empty) and a dots button. An opened card reads the first and last air date of the season.
- The state line reads, in this order: `Downloading {percent}%` with a filled bar, `Download failed`, `On server` with a check, `Not out yet`, `{n} missing` when some episodes are on the server, else `Not on server`. A card with episodes to fetch (`aired > in_library + downloading`, not dropped, not never-add) also shows a `Download` button for a manager. At 767px and narrower a card that has a dots menu hides that button, as `t-dots-p` does. The percentage comes from `GET /api/v1/downloads/view`: the active rows of this title whose `episodes` name the season, averaged by `progress`. Without such a row the line reads `Downloading`.
- The section heading reads `{n} seasons`. On desktop it also reads `Season {n} aired {first} to {last}` for the newest aired season. Phase 006 adds `Next up S2 E4` on phone.
- An opened season shows the buttons `Download season {n}` and, on desktop, `Check releases`. Each row shows the number, the name, the air date, a `Download` button and the watched tick. Phase 006 adds `Mark season watched` (phone `Mark watched`). On a show that is not in the Library the card `Download` opens the existing `AddShowDialog`, where the person picks seasons.
- An owned show builds its cards from `owned.show.seasons`, so the numbers follow the chosen episode order. Metadata adds art and year by season number only while the order is the aired one. It loads all episodes once with `GET /api/v1/titles/{id}/episodes?files=1` for dates, ticks, rows and the save sheet. No other episode request is made for an owned show. An unowned show builds cards and rows from the metadata seasons, one season when its card is first opened, so its card shows the year until then.
- Cards run from season 1 up, with specials last. No season is open at start.
- Feature 1 has mounted `PlayTick` on every episode (`006/episode-tick`) and `SeasonTick` beside the season heading (`006/mark-controls-and-sheets`) in `SeasonFolds.svelte`. The rewrite keeps both: `PlayTick` goes into the `tick` slot of each `EpisodeList` row and `SeasonTick` onto each `SeasonCard`, with the same props. The `plays` e2e project must still pass. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). This phase keeps the props as feature 1 mounted them.
- Add the season dots menu entries `Download season {n}` (accent colour) and `Check releases` for a manager, and Save to device when the person may save files and the season has at least one present file. Phase 006 adds `Mark season watched` for every signed-in person.
- Download season calls `PUT /api/v1/titles/{id}/seasons/{n}` with `{"keep_up_to_date": true}` then `POST /api/v1/titles/{id}/search` with `{"season": n}`. Check releases opens the existing ReleaseSheet for the season scope.
- Save to device takes the season's present files from the loaded episodes and shows one `saveHref` link per file. It is hidden for Kids and people without `save_files`.
- Rework `SeasonFolds.svelte` to show an opened season from the loaded episodes for a show in the Library and from the metadata season endpoint for an unowned show. Render rows with `EpisodeList` in its new compact form: number, name, air date, row action and tick on one line, with no still picture and no description, as in `t-s6-d` and `t-s6-p`. `ShowPage` and `ShowSeasons` keep the full rows.
- An episode row shows one state: a present file reads `On server` (with the Save link when allowed), a copy downloading or importing reads `Downloading`, a failed copy reads `Download failed` with `Download` to try again, an episode not aired yet shows its date (or `No date yet`) and no button, and any other aired episode has `Download`.
- Add an optional `tick?: Snippet<[number]>` slot to `EpisodeList.svelte` for phase 5 and render action, save and request controls in the existing action snippet.
- Keep member Request on an episode row through the existing `AskShowDialog` and `POST /api/v1/asks`. Managers see Download for an owned show episode, which posts `POST /api/v1/titles/{id}/search` with `{"item_id": episodeId}`.
- Update messages, unit tests, both e2e projects, design-system docs and pictures, and the general UI part recipe.

### Out of Scope
- New watched actions, watched progress, the `Mark season watched` entry and the `next up` words - owned by `../005-watched-progress-episode-ticks/` and `../006-mark-watched-sheet/`.
- Lists button, favourite heart, phone bar and final polish - owned by later phases and topics.
- Multi-season batch endpoint, new tables, new routes, new permissions, new scopes or part owners.
- Changing `AskShowDialog.svelte` to preselect a single episode. This phase opens the existing show ask dialog.
- Changing the old ShowPage fallback for shows without a TMDB id.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/shows/SeasonCard.svelte` | Create | Season card with server facts, state words and dots menu. |
| `app/frontend/src/lib/shows/SeasonCard.test.ts` | Create | Helper, SSR and menu tests for all season states and actions. |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Modify | Render season cards and the opened season episode rows with server data. |
| `app/frontend/src/lib/shows/EpisodeList.svelte` | Modify | Add the optional tick snippet slot and row action layout for Download, Save and Request. |
| `app/frontend/src/lib/discover/title-downloads.svelte.ts` | Create | One read of the active downloads of this title, giving the percentage per season. Phases 005 and 009 use it too. |
| `app/frontend/src/lib/ui/Menu.svelte` | Modify | Add `accent?: boolean` to `MenuItem` for the Download season entry. |
| `app/tests/whole-app/live-refresh.spec.ts` | Modify | The season test presses a season card instead of a season pill. |
| `app/frontend/src/lib/shows/index.ts` | Modify | Export `SeasonCard`, its types and the season release scope helper. |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Pass title id, server seasons, episode order, permissions and callbacks and render the season ReleaseSheet. |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Modify | Forward the shared title reload callback to the hero Download action so it stays in step with the season cards. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Re-export the season release scope helper and type used by TitlePage and tests. |
| `app/frontend/src/lib/core/i18n/messages/en/shows.json` | Modify | Add season card, dots menu, save sheet and episode row keys. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add title page season download toast and error keys. |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Extend with season cards, dots menu, Download season, Check releases, Save to device and episode rows. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Document season cards, dots menu and episode rows. |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Recapture the four title page pictures for light, dark, desktop and phone. |
| `design-system/pictures.json` | Modify | Update source and image hashes for the title page pictures. |
| `design-system/guides/controls.md` | Modify | Record the season card, dots menu and episode row control rules. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the season card and episode row patterns and checks. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | An owned show builds its cards from `owned.show.seasons`, so the numbers follow the chosen episode order. Metadata adds art and year by season number only while the order is the aired one. It loads all episodes once with `GET /api/v1/titles/{id}/episodes?files=1` for dates, ticks, rows and the save sheet. An unowned show builds cards and rows from the metadata seasons. A card shows art, `Season {n}` with a chevron, `{first air date} · {n} episodes`, one state line with a bar, a watched tick circle (full, partial ring or empty) and a dots button. An opened card reads the first and last air date of the season. The state line reads, in this order: `Downloading {percent}%` with a filled bar, `Download failed`, `On server` with a check, `Not out yet`, `{n} missing` when some episodes are on the server, else `Not on server`. A card with episodes to fetch (`aired > in_library + downloading`, not dropped, not never-add) also shows a `Download` button for a manager. At 767px and narrower a card that has a dots menu hides that button, as `t-dots-p` does. The percentage comes from `GET /api/v1/downloads/view`: the active rows of this title whose `episodes` name the season, averaged by `progress`. Without such a row the line reads `Downloading`. `On server` counts aired episodes: `aired > 0` and `in_library >= aired`. | `npm --prefix app/frontend run test -- src/lib/shows/SeasonCard.test.ts` exits 0 and covers every state branch, the percentage and a show with a chosen episode order. |
| REQ-002 | A manager with a title id sees a dots menu on each `SeasonCard` with Download season and Check releases, plus Save to device when the person may save files and the season has at least one present file. A member, a Kid or an unowned show sees no dots menu in this phase. | `npm --prefix app/frontend run test -- src/lib/shows/SeasonCard.test.ts` exits 0 for manager, member, Kid and missing title id. |
| REQ-003 | Download season requires `manage_library`. It sends `PUT /api/v1/titles/{id}/seasons/{n}` with `{"keep_up_to_date": true}` then `POST /api/v1/titles/{id}/search` with `{"season": n}`, disables the season action while busy and reloads the title record. Check releases opens the existing `ReleaseSheet` with scope label `seasonName(n)`, query `season={n}` and body `{"season": n}`, which lists `/titles/{id}/releases?season={n}` and searches with `choose: false`. | `npm --prefix app/frontend run test -- src/lib/shows/SeasonCard.test.ts` exits 0. `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and checks both route bodies and the release sheet. |
| REQ-004 | Save to device is offered only to a signed-in person with `save_files` and no Kid rating limit and only when a present file exists. Choosing it opens, from the loaded episodes, a sheet with one link per present file built with `saveHref(titleId, fileId)`, and links to `GET /api/v1/titles/{id}/files/{fid}/save`. A Kid and a person without `save_files` see no item and no link. | Unit tests cover the permission and Kid cases. `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and checks the sheet and href. The backend still refuses a Kid with 404. |
| REQ-005 | An opened season of an owned show shows compact `EpisodeList` rows from the one episode load, with no further request. A manager sees a Download action on each row that posts `POST /api/v1/titles/{id}/search` with `{"item_id": episodeId}` and a Save link when the row has a present file and `saveHref` is not empty. A member with `ask` sees Request on each row, which opens the existing `AskShowDialog`, and sees no Download or Save. A member or unowned show without a title id keeps metadata episode rows and Request, with no Download. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` and `npm --prefix app/frontend run e2e -- --project=shows` exit 0. Episode rows show the expected `item_id` request and Request action. |
| REQ-006 | `EpisodeList.svelte` keeps its existing `status`, `action` and `after` snippets and adds an optional `tick?: Snippet<[number]>` slot rendered at the row end without changing current callers. Season and episode labels for specials and episode order follow the existing `labels.ts` helpers. | `npm --prefix app/frontend run test` exits 0 and `rg -n 'tick\?: Snippet' app/frontend/src/lib/shows/EpisodeList.svelte` prints one line. |
| REQ-010 | Feature 1 has mounted `PlayTick` on every episode (`006/episode-tick`) and `SeasonTick` beside the season heading (`006/mark-controls-and-sheets`) in `SeasonFolds.svelte`. The rewrite keeps both: `PlayTick` goes into the `tick` slot of each `EpisodeList` row and `SeasonTick` onto each `SeasonCard`, with the same props. The `plays` e2e project must still pass. | `npm --prefix app/frontend run e2e -- --project=plays` exits 0. |
| REQ-011 | The section heading reads `{n} seasons`. On desktop it also reads `Season {n} aired {first} to {last}` for the newest aired season. Phase 006 adds `Next up S2 E4` on phone. An opened season shows the buttons `Download season {n}` and, on desktop, `Check releases`. Each row shows the number, the name, the air date, a `Download` button and the watched tick. Phase 006 adds `Mark season watched` (phone `Mark watched`). On a show that is not in the Library the card `Download` opens the existing `AddShowDialog`, where the person picks seasons. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` checks the heading, the card button and the opened season at desktop and phone width. |
| REQ-013 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-012 | Cards run from season 1 up with specials last and none open at start. Each episode row shows one of the states `On server`, `Downloading`, `Download failed`, not aired (date only) or `Download`. An opened season shows skeleton rows while loading, a load error with retry, and `No episodes listed yet` when empty. A live update reloads the episodes and keeps the opened seasons and rows on screen while it does. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` checks the order, the row states, the retry and one episode request for two opened seasons. `npm --prefix app/frontend run e2e -- --project=liverefresh` exits 0. |
| REQ-007 | All new words live in `shows.json` and `discover.json`, avoid banned words, and every new control works in light and dark modes, desktop and phone, RTL with logical CSS properties, and has a focus ring and touch target from existing tokens. | `npm --prefix app/frontend run build` exits 0, `npm --prefix app/frontend run lint` exits 0, `npm --prefix app/frontend run test` exits 0 and the e2e spec covers desktop and phone. |
| REQ-008 | The title page design-system README, four pictures, `pictures.json`, controls guide and the general UI part recipe of the code skill record the season cards, dots menu and episode row actions in the same change. | `node design-system/scripts/check.mjs` exits 0 and `rg -n 'season card|dots menu|Download season' 'design-system/pages/title/[kind]/[tmdb]/README.md' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints matching lines in both files. |
| REQ-009 | The structure check passes and every file stays within the 800-line cap, and the citation check passes. | `go test -tags structure ./app/backend/tools/structurecheck` exits 0 from the repository root. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A show in the Library shows one card per season with its state such as `On server`, `Downloading 62%`, `Not on server` or `Not out yet`.
- **SC-002**: The season dots menu of a manager with files shows Download season, Check releases and Save to device. A Kid or a member sees no dots menu.
- **SC-003**: Download season sends `PUT seasons/{n}` with `keep_up_to_date: true` and `POST search` with `season: n`. Check releases opens the release sheet scoped to that season.
- **SC-004**: An opened season lists each episode with Download for a manager, Request for a member and Save to device only when allowed.
- **SC-005**: `npm --prefix app/frontend run e2e -- --project=shows`, `npm --prefix app/frontend run e2e -- --project=titlebuttons`, the `plays` project, `go test -tags structure ./app/backend/tools/structurecheck` and `node design-system/scripts/check.mjs` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../002-download-labels-check-releases/` for the extracted hero actions and download labels | High | Land it first. Reuse its temporary `titlebuttons` project and e2e file. |
| Dependency | `specs/002-holyarrs-design-system/` for page docs, pictures and controls guide | Med | Update docs using the existing shape and run `node design-system/scripts/check.mjs`. |
| Risk | Season cards need server facts only for shows in the Library | Med | Map metadata seasons to `SeasonSummary` by number. Unowned shows render metadata cards with no dots menu and no server state. |
| Risk | Save to device is a single-file route but a season holds many files | Med | Never send a folder. Open a sheet with one link per present file built by `saveHref`, and hide the action for people who may not save files or for Kids. |
| Risk | A season with many episodes makes many search jobs when Download season is clicked | Med | Send one season search for the season, not one per episode. The backend season job covers all Versions and slots. Disable the action while the requests run. |
| Risk | Members on an unowned show need Request but cannot use a per-episode API | Med | Use the existing `AskShowDialog` through a callback from TitlePage so members can choose the season and episodes. Do not add a route. |
| Risk | The frontend build fails on a checkout path with a space | Med | Build and test from a clone on a path without spaces. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How should a season dots menu offer Save to device when a season has several files? Decision: open a small sheet listing each present file with its own save link. Episode rows also have a Save link.
- What should an unowned show season card show? Decision: metadata season number, first air date and episode count, the tick of feature 1, and `Download` for a manager, which opens `AddShowDialog`. No dots menu and no server state.
- Should an episode Request preselect that single episode in `AskShowDialog`? Decision: not in this phase. It opens the existing show ask dialog where the member chooses the season and episodes. A later phase may add a preselected open.
- Should Download season turn on keep up to date first? Decision: yes, `PUT seasons/{n}` sends `{"keep_up_to_date": true}` before `POST search` with `{"season": n}`.
- Which member sees episode Request when the show is in the Library? Decision: any member with `ask` who is not a manager sees Request on an opened season row. Managers see Download.
- Which count of files is compared with `aired`? Decision: this phase compares `in_library`, the only field that exists when it is built. Phase `007/aired-count-everywhere` changes the comparison to `aired_in_library`, so a file of an unaired episode cannot hide a missing one.
<!-- /ANCHOR:questions -->

---

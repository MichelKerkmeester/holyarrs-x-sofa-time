---
title: "Implementation Plan: Season cards, dots menu and episode rows"
description: "Build one SeasonCard component with server facts and a dots menu, rework SeasonFolds to load one season of episode rows, and add manager Download, member Request and Save to device through existing routes."
trigger_phrases:
  - "season cards episode rows plan"
  - "season dots menu plan"
  - "episode download item_id plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: season-cards-episode-rows

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 in SvelteKit, existing Go API |
| **Framework** | SvelteKit frontend, existing HolyArrs routes |
| **Storage** | None. This phase reads existing season and episode records through the API |
| **Testing** | Vitest SSR and helper tests, Playwright `shows` and `titlebuttons` projects |

### Overview
Add `SeasonCard.svelte` to show one season with its server state from `SeasonSummary` and a manager dots menu. Rework `SeasonFolds.svelte` to render the cards and load an opened season from `/titles/{id}/episodes?season={n}&files=1` with `EpisodeList` rows. Wire Download season, Check releases, Save to device, episode Download and member Request to existing routes, then prove them with unit tests, both e2e projects, docs and checks.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `../002-download-labels-check-releases/` is complete and `TitleHeroActions.svelte` exists.
- [ ] `ls app/frontend/src/lib/shows/SeasonCard.svelte` reports no file before the task starts.
- [ ] `rg -n 'SeasonFolds tmdb|<Shelf|action\?: Snippet|type SeasonSummary' app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/shows/SeasonFolds.svelte app/frontend/src/lib/shows/EpisodeList.svelte app/backend/internal/shows/show_info.go` shows the current metadata pill shelf and `SeasonSummary`.
- [ ] `rg -n 'name: .shows.' app/frontend/playwright.config.ts` prints the existing shows project.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `npm --prefix app/frontend run build`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` exit 0 from the repository root.
- [ ] `npm --prefix app/frontend run e2e -- --project=shows` and `npm --prefix app/frontend run e2e -- --project=titlebuttons` exit 0.
- [ ] `go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0 and docs updated in `design-system/` and `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component composition with one season card and one lazy episode list.

### Key Components
- **`SeasonCard.svelte`**: New component. Props: `season: { number: number, label: string, episodes: number, year?: number, facts?: SeasonSummary }`, `art?: string | null`, `open: boolean`, `manage: boolean`, `canSave: boolean`, `titleId?: number`, `busy?: boolean`, `ontoggle: (n: number) => void`, `ondownload: (n: number) => void`, `oncheck: (n: number) => void`, `onsave: (n: number) => void`, `onrequest?: (n: number) => void`. A card shows art, `Season {n}` with a chevron, `{first air date} · {n} episodes`, one state line with a bar, a watched tick circle (full, partial ring or empty) and a dots button. An opened card reads the first and last air date of the season. It takes a `tick?: Snippet` for `SeasonTick`, and a `percent?: number`. The chevron button has `aria-expanded`. The dots menu uses the existing `Menu` component with `icon="more"`, a label from `shows.seasonCard.actions`, and items:
  - Download season: label `shows.seasonCard.download` with `season.label`, icon `download`, `accent: true` (new `accent?: boolean` on `MenuItem` in `ui/Menu.svelte`, drawn with `--accent-text`), disabled while `busy`, `onselect` calls `ondownload(season.number)`. Shown when `manage && titleId`.
  - Check releases: label `shows.seasonCard.checkReleases`, icon `list`, `onselect` calls `oncheck(season.number)`. Shown when `manage && titleId`.
  - Save to device: label `shows.seasonCard.saveToDevice`, icon `download`, `onselect` calls `onsave(season.number)`. Shown only when `manage && titleId && canSave && (season.facts?.in_library ?? 0) > 0`. Kids and people without `save_files` get `canSave = false`.
  A helper `seasonState(facts: SeasonSummary)` exported from the component module returns the state key and its `{n}`: 1. `downloading > 0`: `downloading`. 2. `failed > 0`: `failed`. 3. `aired > 0 && in_library >= aired`: `onServer`. 4. `aired === 0 && in_library === 0 && not_out_yet > 0`: `notOutYet`. 5. `in_library > 0 && aired > in_library`: `missing`. 6. else: `notOnServer`. The percentage comes from `GET /api/v1/downloads/view`: the active rows of this title whose `episodes` name the season, averaged by `progress`. Without such a row the line reads `Downloading`. The card header (art, chevron, title and date) is one button with `aria-expanded` and `aria-controls`. Download, the tick and the dots are separate buttons beside it, never inside it, and each name carries the season (`Download season 4`, `Actions for season 4`).
- **`title-downloads.svelte.ts`**: `createTitleDownloads()` with `refresh(titleId)`, `seasonPercent(n): number | null` and `titlePercent(): number | null`. It reads `GET /api/v1/downloads/view?limit=100&rest=0`, the read `lib/downloads/active.svelte.ts` uses, keeps rows of this title whose `phase` is in `nowPhases`, and averages `progress`. `TitlePage` calls `refresh` when the owned title changes while something is downloading; the store's live listeners already reload the title on each download event, so add no timer. A failed read keeps the last answer. A member sees only rows for their own requests, so their card reads `Downloading`.
- **Feature 1 ticks**: Feature 1 has mounted `PlayTick` on every episode (`006/episode-tick`) and `SeasonTick` beside the season heading (`006/mark-controls-and-sheets`) in `SeasonFolds.svelte`. The rewrite keeps both: `PlayTick` goes into the `tick` slot of each `EpisodeList` row and `SeasonTick` onto each `SeasonCard`, with the same props. The `plays` e2e project must still pass. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). This phase keeps the props as feature 1 mounted them.
- **Season source**: An owned show builds its cards from `owned.show.seasons`, so the numbers follow the chosen episode order. Metadata adds art and year by season number only while the order is the aired one. It loads all episodes once with `GET /api/v1/titles/{id}/episodes?files=1` for dates, ticks and rows. An unowned show builds cards and rows from the metadata seasons. The section heading reads `{n} seasons`. On desktop it also reads `Season {n} aired {first} to {last}` for the newest aired season. Phase 006 adds `Next up S2 E4` on phone. An opened season shows the buttons `Download season {n}` and, on desktop, `Check releases`. Each row shows the number, the name, the air date, a `Download` button and the watched tick. Phase 006 adds `Mark season watched` (phone `Mark watched`). On a show that is not in the Library the card `Download` opens the existing `AddShowDialog`, where the person picks seasons.
- **`SeasonFolds.svelte`**: Props: `tmdb: string`, `titleId?: number`, `seasons: { number: number, episodes: number, year?: number }[]`, `serverSeasons?: SeasonSummary[]`, `episodeOrder?: string`, `fallback?: string | null`, `manage: boolean`, `canAsk: boolean`, `canSave: boolean`, `onchanged: () => void | Promise<void>`, `oncheck: (n: number) => void`, `onrequest: (season: number, episode: number) => void`, `seasonPercent: (n: number) => number | null` (from `title-downloads.svelte.ts`). It maps metadata seasons to cards and attaches `SeasonSummary` by matching `number`. It sorts seasons ascending with specials last, starts with none open and keeps an `opened` set. For an owned show with `titleId` it calls `GET /api/v1/titles/{id}/episodes?files=1` once and groups the `EpisodeView[]` by season. It reads again when a season's `in_library`, `aired`, `downloading` or `failed` count changes or the store's `episodesRev` moves, keeping the old rows on screen until the answer lands. Only opened seasons put rows in the DOM, so a show with a thousand episodes stays light. It keeps `data-testid="season-row"` on the section and puts `data-testid="season-card"` on each card. For an unowned show or when the server call is not allowed it keeps the existing metadata call `GET /api/v1/metadata/show/{tmdb}/seasons/{n}`. It renders the opened season below the card with `EpisodeList` rows, manager Download, Save link and member Request. Download season calls `PUT /api/v1/titles/{id}/seasons/{n}` with `{"keep_up_to_date": true}` then `POST /api/v1/titles/{id}/search` with `{"season": n}`, then `onchanged()`. Episode Download calls `POST /api/v1/titles/{id}/search` with `{"item_id": episode.id}`. Rows show existing specials and order labels through `episodeLabel` and `episodeCode`. No new route.
- **Save sheet**: Within `SeasonFolds.svelte` use the existing `Sheet` component. `onsave(n)` collects from the loaded episodes of season `n` the slots where `fileHere(slot)` and `slot.file_id` is set, and opens a sheet listing each file. Each row shows episode code or `Season N` and an `href={saveHref(titleId, slot.file_id)}` link with `download`, built only by `saveHref`. When there is no such file or `saveHref` is empty, show `shows.seasonCard.noFiles` and no link.
- **`EpisodeList.svelte`**: Add optional `tick?: Snippet<[number]>` prop and render it at the row end after the action snippet. Also add `compact?: boolean`: one line per row with number, name, date, `status`, `action` and `tick`, no still and no overview, and the number stays visible at 600px and narrower (today's rule hides it). At phone width the name may take two lines and the date drops under it. Keep `status`, `action` and `after`. The row buttons are named with the episode (`Download S4 E2 {name}`). Adjust the `.top`/`.end` layout so Download, Save and Request controls fit at phone width and in RTL using logical properties. No new route or data.
- **Opened season and failures**: the buttons row (`Download season {n}` while the season has episodes to fetch, and `Check releases` on desktop) is for managers only. While `PUT` and `POST` run, that season's Download controls are busy and ignore presses; other seasons stay usable. When `PUT` fails nothing else is sent. When `POST` fails after `PUT`, the season stays kept up to date, the toast says so with the server message, and the button returns. Loading shows skeleton rows, a failed load shows `LoadError` with retry, an empty season shows `shows.seasonCard.noEpisodes` `No episodes listed yet`.
- **What shaped this**: `t-show-d`, `t-show-p`, `t-dots-d`, `t-dots-p`, `t-s6-d` and `t-s6-p`. From inspiration: episode rows without large pictures, one row per episode (Prime Video, TV series detail), and a season download that says how much it covers (Disney+, downloading a series).
- **`TitlePage.svelte`**: Pass `titleId={owned?.id}`, `serverSeasons={owned?.show?.seasons ?? []}`, `episodeOrder={owned?.show?.episode_order ?? 'aired'}`, `manage`, `canAsk={mayAsk}`, `canSave={session.can('save_files') && !session.s.maxRating}`, `fallback={d.backdrop}`, `onchanged={() => owned && void own.loadOwned(owned.id)}`, `oncheck={openSeasonReleases}` and `onrequest={() => askShow?.open(d.show as LookupShow, kept, complete)}`. Add state for the season ReleaseSheet scope and render the existing `ReleaseSheet` when the scope is set: `titleId={owned?.id ?? 0}`, `name={details?.name ?? ''}`, `scope={{ label: seasonName(n), query: 'season=' + n, body: { season: n } }}`, `show`, `bind:open`. Import `seasonName` from `#lib/shows/index.ts` and `ReleaseSheet` from `#lib/mediafiles/index.ts`. `SeasonFolds` stays in the same title page section.
- **`Season release scope`**: Add `seasonReleaseScope(season: number, label: string): { label: string, query: string, body: { season: number } }` in `SeasonCard.svelte` module script and export it through `shows/index.ts` and re-export it in `discover/index.ts`. `TitlePage` and tests use the same helper so the query and body stay aligned.
- **`TitleHeroActions.svelte`**: Accept and forward the same `onchanged` reload callback to the hero Download action so a season action and the hero state refresh from the same title record. This is a one-prop wiring edit.
- **Message files**: `app/frontend/src/lib/core/i18n/messages/en/shows.json` gets `shows.seasonCard.actions`, `onServer`, `downloading`, `downloadingPercent`, `failed`, `missing`, `notOutYet`, `download`, `checkReleases`, `saveToDevice`, `notOnServer`, `heading`, `aired`, `saveSheetTitle`, `saveFile`, `noFiles`, `noEpisodes`, `episodeOnServer`, `episodeDownloading`, `episodeFailed`, `noDate`, `episodeDownload`, `episodeRequest`, `episodeSave`, `downloadStarted` and `downloadFailed`. `app/frontend/src/lib/core/i18n/messages/en/discover.json` gets `discover.titlePage.seasonDownloadStarted` and `discover.titlePage.episodeDownloadStarted` for title page toasts. Use existing `shows.season.specials`, `shows.season.named`, `shows.list.countOne` and `shows.list.countOther` for labels.

### Data and Route Contract
New tables, columns, routes, permissions, scopes and part owners: None. `SeasonSummary` is already part of `TitleView.show.seasons` and `GET /api/v1/titles/{id}/seasons`. This phase reads it and calls existing routes only.

| Route method and path | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|
| `GET /api/v1/titles/{id}/episodes?files=1` | Query `files=1`, no `season` so all seasons come back, optional `points=1` not sent here | `{ "episodes": EpisodeView[], "episode_order": string }`. `EpisodeView` has `id`, `season`, `episode`, optional `absolute`, `name`, `air_date`, `air_day`, `runtime`, `runtime_minutes`, `still`, `keep_up_to_date`, `dropped`, `ids`, `slots`, `outside_order`, `tmdb_season`, `tmdb_episode`. Each slot has `id`, `version`, `version_id`, `state`, `state_label`, `reason`, `file_id`, `file_missing`, `good_enough`, `keep_up_to_date`, and with `files=1` optional `file` with `ID`, `RelativePath`, `Size`, `AddedAt` | `NeedSignedIn` at `accounts/scopes.go:263` | `read` in `ReadRoutes` at `scope_routes.go:327` | `shows` at `parts/table.go:719` | `KidGate` answers 404 above the Kid limit for `/titles/{id}` routes at `mediafiles/kid.go:381-384` |
| `GET /api/v1/downloads/view` | None | rows with `title_id`, `active`, `progress`, `episodes[].season` | `NeedSignedIn` | `read` | `core` | Existing Kid rule of the route |
| `PUT /api/v1/titles/{id}/seasons/{number}` | `{"keep_up_to_date": true}` bool. Optional `other_names` not sent | `SeasonSummary`: `number`, `name`, `keep_up_to_date`, `episodes`, `aired`, `in_library`, `missing`, `not_out_yet`, `downloading`, `failed` and other counts | `PermManageLibrary` at `scopes.go:386` | `write` by non-GET default | `shows` at `parts/table.go:717` | Kid lacks `manage_library`, so 403. `KidGate` 404 above limit |
| `POST /api/v1/titles/{id}/search` | `{"season": n}` int for Download season, `{"item_id": episodeId}` int for episode Download, `{"season": n, "choose": false}` for release listing. Optional `version_id`, `slot_id`, `words` not sent | HTTP 202 `{ "job_ids": number[], "imports_again": number }` | `PermManageLibrary` at `scopes.go:442` | `write` by non-GET default | `ByTitle` at `parts/table.go:621` | Kid lacks `manage_library`, so 403. `KidGate` 404 above limit |
| `GET /api/v1/titles/{id}/releases?season={n}&limit={limit}&offset={offset}` | Query `season` int, `limit`, `offset` | `ReleasePage`: `releases`, `total`, `limit`, `offset`, `running_job_ids`, `sources`, `rules_changed`, `last_search` | `PermManageLibrary` at `scopes.go:444` | `read` in `ReadRoutes` at `scope_routes.go:327` | `ByTitle` at `parts/table.go:622` | Kid lacks `manage_library`, so 403. `KidGate` 404 above limit |
| `POST /api/v1/releases/{id}/choose` | `{ "force": bool, "slot_id"?: number }`. Season scope sends no `slot_id` | `Choice`: `release_id`, `slot_id`, optional `slot_ids`, `forced`, `warnings`, optional `not_sent`, `sending` | `PermManageLibrary` at `scopes.go:448` | `write` by non-GET default | `Media` at `parts/table.go:564` | Kid lacks `manage_library`, so 403. `KidGate` 404 above limit |
| `GET /api/v1/titles/{id}/files/{fid}/save` | Path `id` and `fid`, optional Range | Binary file stream with range support, or 404 | `PermSaveFiles` at `scopes.go:96` | `read` in `ReadRoutes` at `scope_routes.go:285` | `ByTitle` at `parts/table.go:148` | `Caller.Has` refuses a Kid at `core/webserver/perms.go:83-84` and handler answers 404 at `library/routes_file_save.go:89-93`. `saveHref` returns empty at `mediafiles/save-to-device.ts:5-8` |
| `POST /api/v1/asks` | Existing show ask body from `AskShowDialog`: `kind: "show"`, `id: "tmdb:<n>"`, `seasons?: number[]`, `episodes?: [{ season: number, episodes: number[] }]`, `future_only?: bool`, `follow?: bool`, `quality?: string` | Existing ask answer `{ ask: Ask, joined: bool, already: bool }` | `PermAsk` at `scopes.go:297` | `write` by non-GET default | `wishlist` at `parts/table.go:766` | Members and Kids with `ask` may ask. No change in this phase |

### Upstream Files and Newer Release Move
Upstream files edited: `app/frontend/src/lib/shows/SeasonFolds.svelte`, `app/frontend/src/lib/shows/EpisodeList.svelte`, `app/frontend/src/lib/shows/index.ts`, `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/index.ts`, `app/frontend/src/lib/core/i18n/messages/en/shows.json` and `app/frontend/src/lib/core/i18n/messages/en/discover.json`. Fork-owned files edited: `TitleHeroActions.svelte` (new in phase 2), `title-page-buttons.spec.ts` (new in phase 2), design-system page docs and recipe. New files are ours: `SeasonCard.svelte` and `SeasonCard.test.ts`.

On a move to a newer release, `fork/repin.sh` rebases `sofa-time` and aborts on a conflict. Resolve each edited upstream file by taking the new release file as the base and reapplying our small change. For `SeasonFolds.svelte`, reapply the new `SeasonCard` stack and loaders around any new release season metadata behavior. For `EpisodeList.svelte`, keep new release row features and re-add the `tick` snippet slot and layout rules. For `TitlePage.svelte`, reapply the new `SeasonFolds` props, the ReleaseSheet block and keep `wc -l` at 800 or less. For `index.ts` files and both message JSON files, re-add our exports and keys. For `SeasonCard.svelte`, check `SeasonSummary` field names and `EpisodeView` fields after the rebase and adjust only the types. Re-run all phase checks after the rebase.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The season cards with every state line: downloading, failed, on server, not out yet, missing and not on server, with full, partial and empty watched circle. Phone and desktop.
- An opened season with episode rows in each state, and the season buttons. Phone and desktop.
- The season dots menu. Phone and desktop.
- A show outside the Library, loading, failed, and the member and Kid views.

Examples to learn from, in this folder:

- `context/inspiration/phone/Prime Video - Downloading a TV series - 04.webp`: one state icon per episode row
- `context/inspiration/phone/Hulu - Changing season - 02.webp`: seasons listed with their episode counts
- `context/inspiration/phone/Google TV - Movie detail - 06.webp`: unaired episodes locked with their date
- `context/inspiration/phone/Hulu - TV series detail - 05.webp`: rows with code, air date and a dots menu
- `context/inspiration/desktop/Prime Video - TV shows detail - 03.webp`: desktop rows with a download at the end
- `context/inspiration/desktop/Paramount+ - Episode guide - 02.webp`: a season list beside dated rows
- `context/inspiration/phone/Plex - Show detail - 05.webp`: season posters with episode counts
- `context/inspiration/desktop/Paramount+ - Series detail - 04.webp`: a desktop grid of episodes with codes and dates
- `context/inspiration/phone/Disney+ - Downloading a series - 02.webp`: asking before a whole season downloads, with the count
- `context/inspiration/phone/HBO Max - Downloading an episode - 04.webp`: a failed row marked while the others stay ready
- `context/inspiration/phone/Apple Podcasts - Episode options - 02.webp`: a row menu that holds download and mark as played
- `context/inspiration/desktop/TIDAL - Moving a playlist - 03.webp`: a desktop context menu with grouped actions
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run commands from the root of the repository. Use a checkout path without spaces because the frontend build reads an encoded path in `precompress.mjs` and `server-words`. Commands:

- `npm --prefix app/frontend run build`.
- `npm --prefix app/frontend run check`.
- `npm --prefix app/frontend run lint`.
- `npm --prefix app/frontend run test`.
- `npm --prefix app/frontend run e2e -- --project=shows`.
- `npm --prefix app/frontend run e2e -- --project=plays`.
- `npm --prefix app/frontend run e2e -- --project=titlebuttons`.
- `npm --prefix app/frontend run e2e -- --project=liverefresh`, after moving `app/tests/whole-app/live-refresh.spec.ts` from `.pill` to the season card. It still checks that the opened season, its rows and the anime absolute number stay when the page gets a fresh copy.
- `go test -tags structure ./app/backend/tools/structurecheck`.
- `node design-system/scripts/check.mjs`.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` from the root of the repository.

Use the Playwright routes to assert Download season sends `PUT seasons/{n}` then `POST search` with `season`, episode Download sends `POST search` with `item_id`, Check releases reads `GET releases?season={n}` and Save to device does not appear for a Kid. Full Go tests are not needed because no Go file changes. When a later related change does touch Go, use `make test` with its 25 minute limit.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `../002-download-labels-check-releases/` for the hero component and the `titlebuttons` project.
- `../003-movie-download-add-sheet/` as the predecessor in the phase order and shared title action files.
- Feature 1 `006/episode-tick` (`PlayTick`) and `006/mark-controls-and-sheets` (`SeasonTick`).
- Existing components `Menu`, `Sheet`, `EpisodeList`, `ReleaseSheet`, `ActionButton` and `Button`.
- Existing helpers `saveHref`, `episodeLabel`, `episodeCode`, `seasonName`, `fileHere`, `newestSeason` and `newSeason`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` and `specs/002-holyarrs-design-system/011-page-docs-main/` for docs.
- No new npm package, Go package, table, route or permission.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a season card shows the wrong server state, the dots menu shows Save to device to a Kid, Download season or episode Download sends the wrong body, or opening a season breaks the old metadata fallback. Revert the phase commit with `git revert <commit>`. The phase has no migration and no server state. Revert removes `SeasonCard.svelte` and restores `SeasonFolds.svelte`, `EpisodeList.svelte`, `TitlePage.svelte`, the message files and tests. Re-run the frontend tests, both e2e projects, structure check and design-system check on the reverted tree.
<!-- /ANCHOR:rollback -->

---

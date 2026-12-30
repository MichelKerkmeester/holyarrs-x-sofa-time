---
title: "Implementation Plan: Download actions and panel"
description: "Add Download and Ask actions for missing episodes on the Watch page, a bulk download banner for managers and a Downloading panel. Use the existing search, ask and downloads view routes and prove it with Vitest, Playwright, phone audit and design system checks."
trigger_phrases:
  - "download actions and panel plan"
  - "watch download ask plan"
  - "phase 7 download ask and panel plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: download-ask-and-panel

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 runes in the SvelteKit web app |
| **Framework** | HolyArrs web app with `lib/mediafiles`, shared `lib/ui` parts, `lib/core/api` and `messages/en` files |
| **Storage** | No new storage. Reads `/api/v1/my/up-next` and `/api/v1/downloads/view`, writes through existing search and ask routes |
| **Testing** | Vitest helper tests, Playwright `watch` project with route interception, phone audit and design system checks |

### Overview
Add four pure helpers to `lib/mediafiles/watch-view.ts` and extend `UpNextRow`, `PosterCell` and `UpNextHero` with Download or Ask controls based on session permissions. Add the panel load, live listeners and responsive layout to `routes/watch/+page.svelte`, the bulk banner to `routes/watch/up-next/+page.svelte`, and add `DownloadingPanel.svelte`. Prove it with Vitest, the `watch` e2e project, the phone audit and `node design-system/scripts/check.mjs`.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase `006-watch-page-groups` is in place. `test -f app/frontend/src/lib/mediafiles/UpNextHero.svelte && test -f app/frontend/src/lib/mediafiles/UpNextRow.svelte && test -f app/frontend/src/lib/mediafiles/PosterCell.svelte` exits 0.
- [ ] `rg -n "GET /api/v1/downloads/view|POST /api/v1/asks|POST /api/v1/titles/\{id\}/search" app/backend/internal/accounts/scopes.go` prints three lines.
- [ ] `rg -n "export \{ searchBody \}" app/frontend/src/lib/discover/index.ts` prints one line.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0.
- [ ] `(npm --prefix app/frontend run test)` and `(npm --prefix app/frontend run build)` exit 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0 and `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` prints `design check: ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Permission gated actions on shared row parts with a live side panel

### Key Components
- **`lib/mediafiles/watch-view.ts`**: `nextKind` and `stateKey` come from phase 3 and are not defined again. `stateKey` gains `watch.state.failed` for `failed` and `watch.state.needsDecision` for `needs_a_decision`, both still of kind `missing`. New `missingEpisodes(shows: UpNextShow[]): UpNextShow[]` keeps shows where `nextKind(show.next.state) === 'missing'` and `show.next.item_id > 0`. `askBody(show: UpNextShow, ids: Record<string, string> | null | undefined): Record<string, unknown> | null` builds the id with the same rule as feature 1 `playTarget`: use `tmdb` only when it is numeric and not equal to `tvdb` or `tvmaze`, else the first non-empty id in `tvmaze`, `tvdb`, `imdb` order. It returns `{ kind: 'show', id: '<kind>:<id>', episodes: [{ season: show.next.tmdb_season ?? show.next.season, episodes: [show.next.tmdb_episode ?? show.next.episode] }], follow: true }`, or `null` when no id exists. `inProgressDownloads(rows: DownloadRow[], titleIds: Iterable<number>): DownloadRow[]` keeps rows whose `phase` is in `waiting`, `downloading`, `stalled`, `paused`, `waiting_to_import`, `importing` and whose `title_id` is in the set. `DownloadRow` comes from `#lib/core/types.ts`, a lower layer, so the helper stays in `lib/mediafiles`.
- **`DownloadingPanel.svelte`**: Props `{ rows: DownloadRow[], shows: UpNextShow[] }`, the shows for posters. `DownloadingPanel` imports only core and UI parts, never `lib/downloads`. Shows the heading `t('watch.panel.title')` with `t('watch.panel.running', { n })`, then for each row the poster, `row.title` (never `row.name`, which is the release name), `tn('watch.panel.season', n, { s })` with `s` from `row.episodes[0].season` and `n` from the episode count, the percent, a progress bar with `aria-valuenow={Math.round(row.progress * 100)}`, `aria-valuemin="0"` and `aria-valuemax="100"` and a link to `/downloads` with `t('watch.panel.open')`. A row that is not `downloading` shows its `row.label` instead of the percent. A row with no episodes shows `row.label` alone. The count does not announce itself on each progress tick. Region uses `aria-label={t('watch.panel.title')}` and test id `watch-downloads-panel`.
- **`UpNextRow.svelte`, `PosterCell.svelte`, `UpNextHero.svelte`**: Each gets props `{ canDownload: boolean, canAsk: boolean, busy?: boolean, ondownload?: (show: UpNextShow) => void, onask?: (show: UpNextShow) => void }`. Each shows a Download `Button` when `canDownload && nextKind(show.next.state) === 'missing'` and an Ask `Button` when `canAsk && nextKind(show.next.state) === 'missing' && !show.next.keep_up_to_date`. Other states show the `stateKey` word, and a missing kept episode without `canDownload` reads `watch.state.kept`. Buttons are disabled while `busy`. A `searched` prop keeps the phase 3 "Searching" button, and an `asked` prop turns Ask into "Asked" with `aria-disabled="true"` until the page is opened again. Each button is named with the show and episode. The visible words come from `t()` only.
- **`routes/watch/up-next/+page.svelte`**: Uses the same Download and Ask handlers and renders the bulk banner above the groups for managers, with `tn('watch.bulk.missing', n)`, the names joined with `Intl.ListFormat` (a comma list below 768 px) and the button `t('watch.bulk.download', { n })`. `downloadAll()` runs one search for each show in `missing` that is not busy, with `Promise.allSettled`, and shows one toast instead of one per show. A call that fails, or queues nothing (empty `job_ids` and `imports_again` 0), counts as not done. All done shows `watch.bulk.started`, else `watch.bulk.partial`. The banner button is busy while it runs. Searched episodes leave `missing`, so the banner counts only what is left and hides at zero.
- **`routes/watch/+page.svelte`**: Sets `canManage = $derived(session.can('manage_library') && !session.kid)`, `mayAsk = $derived(session.can('ask') && !canManage)` and `missing = $derived(missingEpisodes(shows))`. Imports `searchBody` from `#lib/discover/index.ts` and `api` from `#lib/core/api.ts`. `download(show)` keeps the phase 3 three answers and sends `POST /api/v1/titles/{show.title_id}/search` with `searchBody({ kind: 'episode', item_id: show.next.item_id })`. `ask(show)` reads `GET /api/v1/titles/{show.title_id}`, calls `askBody(show, title.ids)`, sends `POST /api/v1/asks`, and toasts `watch.ask.already` when `already` is true, `watch.ask.joined` when `joined` is true, else `watch.ask.sent`. Status 409 toasts `watch.ask.inLibrary`. Any other error toasts `watch.ask.failed` with the server's message. Busy sets use `item_id` for download and `title_id` for ask.
- **Page downloads**: `api.get<{ downloads: DownloadRow[] }>('/downloads/view?limit=100&rest=0')` fills `downloadRows`. `panelRows = $derived(inProgressDownloads(downloadRows, new Set(shows.map((s) => s.title_id))))`. The panel renders when `panelRows.length > 0`. The phase 3 `slot`, `import`, `title` and `resync` reads now read the downloads too. This phase adds `live.on('download')`, which arrives every second or two. It reads the downloads at most once every 3 seconds and reads Up next only when an id's state differs from the last one seen, the rule of `downloadMoved` in `routes/(home)/home.ts:557`. Listeners are removed on destroy. When a row belongs to the header show, the page passes a `status` snippet to `UpNextHero` with `t('watch.panel.heroLine', { s, percent })`, from the first row of that show in phase `downloading`. A failed panel read keeps the last rows and shows no toast. After a search or ask succeeds the page reloads Up next and downloads.
- **Layout**: A `.watch-body` wrapper uses one grid at widths of 1024 px and up with a main column of `minmax(0, 1fr)`, a 320 px side column and `gap: var(--s-4)`. The list or grid column has `min-width: 0` to prevent sideways scroll. On phones it uses one column and the panel sits after the list. All spacing uses existing tokens and logical properties so right to left works.
- **`messages/en/watch.json`**: Adds the keys in the English texts table below. Download, its toasts and the state words are the phase 3 keys.
- **`lib/mediafiles/index.ts`**: Exports `DownloadingPanel`, `missingEpisodes`, `askBody` and `inProgressDownloads` beside the phase 6 exports. The page imports only through `#lib/mediafiles/index.ts`, `#lib/discover/index.ts` and `#lib/core/*`. No new module or `LAYER` row.

### English Texts
| Key | English |
|---|---|
| `watch.action.ask` | Ask |
| `watch.action.askAria` | Ask for {name} {code} |
| `watch.ask.sent` | Asked for {name} {code} |
| `watch.ask.joined` | {name} was already asked for. You will hear about it too. |
| `watch.ask.already` | You already asked for this. |
| `watch.ask.failed` | Could not ask for {name} |
| `watch.ask.inLibrary` | This is already in the library. |
| `watch.ask.noId` | {name} cannot be asked for from here. |
| `watch.state.asked` | Asked |
| `watch.state.kept` | Downloads by itself |
| `watch.state.failed` | Download failed |
| `watch.state.needsDecision` | Needs a decision |
| `watch.bulk.missing.one` / `.other` | {n} next episode is not on your server / {n} next episodes are not on your server |
| `watch.bulk.download` | Download {n} |
| `watch.bulk.started.one` / `.other` | Searching for {n} episode / Searching for {n} episodes |
| `watch.bulk.partial` | Searching for {done} of {n} episodes. Try the rest again. |
| `watch.panel.title` | Downloading |
| `watch.panel.running` | {n} running |
| `watch.panel.season.one` / `.other` | Season {s}, {n} episode / Season {s}, {n} episodes |
| `watch.panel.open` | Open Downloads |
| `watch.panel.progress` | {name}, {percent}% |
| `watch.panel.heroLine` | Season {s} downloading {percent}% |

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None new. No migration. |
| Table columns and types | None. |
| Route methods | None new. Consumes `GET /api/v1/my/up-next`, `GET /api/v1/downloads/view`, `GET /api/v1/titles/{id}`, `POST /api/v1/titles/{id}/search` and `POST /api/v1/asks`. |
| Request fields | Search: `POST /api/v1/titles/{id}/search` body `{"item_id": integer}` from `searchBody` for one episode. Ask: `POST /api/v1/asks` body `{"kind": "show", "id": "<tmdb|tvmaze|tvdb|imdb>:<value>", "episodes": [{"season": integer, "episodes": [integer]}], "follow": true}` with the id from the feature 1 `playTarget` rule. Title read has no body. Downloads read has query `limit=100&rest=0`. |
| Answer fields | Search answers `{"job_ids": [integer], "imports_again": integer}`. Ask answers `{"ask": object, "joined": boolean, "already": boolean}`. Title read answers `TitleView` with `ids: Record<string, string>`. Downloads view answers `{"downloads": DownloadRow[]}` where each row has `id`, `name`, `phase`, `progress`, `label`, `title_id`, `episodes` and `slot_state`. Up next answer keeps the phase 2 fields. |
| Permission | Existing routes: search needs `manage_library`, ask needs `ask`, title read and downloads view need a signed-in person. UI shows Download only for `session.can('manage_library') && !session.kid` and Ask only for `!canManage && session.can('ask')`. |
| Scope | Search and ask are non-GET routes with write scope by `RouteScope`. Title read and downloads view are GET routes in `ReadRoutes` with read scope. No scope row changes. |
| Part owner | Search is owned by `ByTitle`, ask by `wishlist`, title read by `ByTitle` and downloads view by `Core`, from `core/parts/table.go` lines 396, 614, 621 and 766. No route owner changes. |
| Kid rule | Up next shows are filtered by phase 2. A Kid with `ask` sees Ask only on those shows and the ask route checks the rating again. A Kid never sees Download because the Kid preset has no `manage_library`. The panel read is filtered by the server for non-managers. |
| Components and message files | Components in `lib/mediafiles`: new `DownloadingPanel.svelte`, modified `UpNextRow.svelte`, `PosterCell.svelte` and `UpNextHero.svelte`. Messages in `messages/en/watch.json` only. No new message file. |
| Upstream files edited | `lib/mediafiles/index.ts` is the only file that exists in upstream 1.4.26. The page, `UpNextRow`, `PosterCell`, `UpNextHero`, `watch-view.ts`, `watch.json` and the tests are new fork files or come from phases 3, 4 and 6. `design-system/` and `fork/sk-code--holyarrs/` are fork docs. |
| Conflict on a move to a newer release | `fork/repin.sh` rebases `sofa-time` onto the new release. Keep both sides of `lib/mediafiles/index.ts`, then rerun `npm --prefix app/frontend run check`, `test`, `build` and `e2e -- --project=watch`. If upstream adds a path under `routes/watch` or changes `UpNextRow` or `PosterCell`, keep the fork action props and merge new upstream fields and guards by hand. |
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms phase 6 components, the existing route permissions and `searchBody` export. Implementation adds helpers, tests, message keys, panel, action props, page wiring and e2e spec, then updates the design system folder and code skill in one commit. Verification runs the frontend checks, `watch` e2e, phone audit, design check and skill contract check.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Download and Ask on a row, a card and the header, with their busy and done states. Phone and desktop.
- The bulk banner on the Up next page, for one and for several episodes. Phone and desktop.
- The Downloading panel beside and below the list: running, waiting, failed and nothing running.

Examples to learn from, in this folder:

- `context/inspiration/phone/Netflix - Downloading a show - 02.webp`: the button reads Downloading right after the press
- `context/inspiration/phone/Disney+ - Downloading a series - 02.webp`: the count named before a season downloads
- `context/inspiration/phone/Prime Video - Downloading a TV series - 01.webp`: a download button that names the season
- `context/inspiration/phone/HBO Max - Downloading an episode - 05.webp`: a failed item with retry in a sheet
- `context/inspiration/desktop/YouTube - Downloads (2) - 02.webp`: desktop cards with waiting and percentage in words
- `context/inspiration/phone/HBO Max - Sorting downloads - 03.webp`: rows that mix an error, a count and a bar
- `context/inspiration/phone/Paramount+ - Downloads (2) - 02.webp`: a queued word that separates waiting from running
- `context/inspiration/phone/Disney+ - Downloads - 04.webp`: a ring on the running item and a count on the tab
- `context/inspiration/desktop/SoundCloud - Uploading a track - 04.webp`: a small progress line that stays in view on desktop
- `context/inspiration/desktop/YouTube Music - Uploading a music - 02.webp`: a corner card with progress on desktop
- `context/inspiration/phone/Spotify - Removing all downloads - 02.webp`: a short question that says what an action affects
- `context/inspiration/desktop/HBO Max - Removing all items - 03.webp`: a desktop question before acting on many items
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Unit tests in `watch-view.test.ts` cover: every state value maps to the right kind, empty state is missing, `missingEpisodes` skips on-server, getting and `item_id` 0 shows, `askBody` sends `tmdb_season` and `tmdb_episode` when they differ from `season` and `episode`, uses the feature 1 `playTarget` rule (numeric `tmdb` not equal to `tvdb` or `tvmaze` wins, else the first non-empty id in `tvmaze`, `tvdb`, `imdb` order) and returns `null` with no id or an episode below 1, and `inProgressDownloads` keeps only the six moving phases and title ids in the set.

The e2e file `app/tests/upnext/watch-download.spec.ts` uses `page.route` for `/api/v1/my/up-next`, `/api/v1/downloads/view`, `/api/v1/titles/{id}`, `/api/v1/titles/{id}/search`, `/api/v1/asks` and `/api/v1/auth/me`. As owner it checks Download, the bulk banner count, the search body `{"item_id":101}`, two searches from "Download 2" on `/watch/up-next`, a 500 on one search shows the partial failure toast, and the panel appears beside the list with one moving row from `/downloads/view?limit=100&rest=0`. As a member with `ask` it checks Download is absent, Ask sends the episode ask body, and the panel hides when no row matches. As a member without `ask` it checks neither action shows. A phone viewport checks the panel sits below the list with no sideways scroll.

Run `(npm --prefix app/frontend run check)` and expect exit 0. Run `(npm --prefix app/frontend run lint)` and expect exit 0. Run `(npm --prefix app/frontend run test)` and expect exit 0. Run `(npm --prefix app/frontend run build)` and expect exit 0. Run `(npm --prefix app/frontend run e2e -- --project=watch)` and expect exit 0. Run `(npm --prefix app/frontend run test:e2e:phone-audit)` and expect exit 0. Run `(node design-system/scripts/check.mjs)` and expect `design check: ok`. Run the skill contract check and the citation checker from the repo root and expect exit 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`specs/008-f03-up-next/006-watch-page-groups/` must land first with the page, hero, row, cell and helpers. `specs/002-holyarrs-design-system/` supplies the design system checks and capture script. `specs/001-holyarrs-code-skill/` supplies the UI part recipe and route guard reference. Node and npm from the web app. No new package.
- Later phase `../011-dropped-and-rewatched-shows/` brings finished shows back while they are watched again. Their next episode may have been removed after watching. It gets Download or Ask and counts in the bulk banner like any other row.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: Download shows to someone without `manage_library`, Ask sends the wrong body or shows on a kept episode, the bulk banner sends fewer searches than the missing count, the panel shows rows outside the page shows, the panel overlaps the list on a phone, or the phone audit fails. Revert the commits of this phase. The page returns to the phase 6 groups with no actions and no panel, `DownloadingPanel.svelte` is removed, `UpNextRow`, `PosterCell` and `UpNextHero` drop the action props, and `lib/mediafiles/index.ts` drops the five new export lines. No database or backend change is involved. Recapture the design system pictures if the page doc changes back, and rerun `node design-system/scripts/check.mjs`.
<!-- /ANCHOR:rollback -->

---

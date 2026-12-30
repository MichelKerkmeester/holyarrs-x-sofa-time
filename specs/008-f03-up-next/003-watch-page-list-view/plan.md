---
title: "Implementation Plan: Watch page list view"
description: "Add the /watch list page, row component and helper module in the mediafiles frontend module, with a Your stuff menu entry, account-saved sort, message files, browser tests, phone audit coverage, design system docs and code skill pointers."
trigger_phrases:
  - "watch page list view plan"
  - "watch route list plan"
  - "phase 3 watch page list view plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: watch-page-list-view

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript, Svelte 5 runes, JSON message files, Go screen part table row |
| **Framework** | HolyArrs SvelteKit web app, Playwright browser tests, Vitest unit tests, Node design system scripts |
| **Storage** | No table. The person's sort pick is stored on their account through `lib/core/views.svelte.ts` |
| **Testing** | Vitest beside the helper, Playwright `watch` project, phone audit, parts Go test, structurecheck, design system `check.mjs` and code skill contract checks |

### Overview
Add `routes/watch/+page.svelte` in a new route folder and a helper module file in the existing `lib/mediafiles/` module. The page reads `GET /api/v1/my/up-next`, sorts shows through `watch-view.ts`, renders one `UpNextRow` per show in one card, and saves the sort pick with `views.set('watch.sort', value)`. The row follows two patterns: the next episode written under the show name (Apple TV, Continue watching) and one action at the end of each row (Spotify, New episodes). The empty states say what will appear there (HBO Max, My stuff). Menu, screen part, messages, view names, Playwright project, phone audit, design system folder and code skill pointers change beside the new files.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `GET /api/v1/my/up-next` stands in `app/backend/internal/mediaservers/routes.go` and its answer fields match `../002-up-next-backend/spec.md`.
- [ ] `rg -n "href: '/(calendar|requests)'" app/frontend/src/routes/'(frame)'/nav.ts` prints two lines.
- [ ] `rg -n '"/calendar":' app/backend/internal/core/parts/table_screens.go` prints one line.
- [ ] The design system scripts and code skill recipes named in `Files to Change` exist from the other topic phases.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0.
- [ ] `(npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run build)` exits 0 from a path without spaces.
- [ ] `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(go test ./app/backend/internal/core/parts/...)` and `(go test -tags structure ./app/backend/tools/structurecheck)` exit 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks) and code skill checks pass.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Page with helper module and reusable row part.

### Key Components
- **`app/frontend/src/routes/watch/+page.svelte`**: Loads `/my/up-next` with `api.get`, holds answer, error and busy state, renders `PageHeader`, the heading "Up next" with the count "{n} shows" beside it, a sort pill (`Menu` from `lib/ui` with a pill trigger, checked item, accessible name "Sort: {choice}"), `LoadError`, `EmptyState` or the list of `UpNextRow`. The list renders whenever `shows` is not empty, also when `enabled` is false. `EmptyState` shows only when `shows` is empty, and a non-empty list with `enabled` false shows the `watch.watchHistoryOffText` line above the rows. It follows the Calendar page layout controls at `app/frontend/src/routes/calendar/+page.svelte` and its `canManage` rule at line 103.
- **`app/frontend/src/lib/mediafiles/watch-view.ts`**: Exports `UpNextAnswer`, `UpNextShow`, `UpNextEpisode`, `WatchSort` (`'last' | 'last-asc' | 'name' | 'name-desc'`), `sortShows`, `readSort`, `saveSort`, `startSort`, `nextKind`, `stateKey`, `onServer`, `isMissingNext`, `progressPercent`, `leftAfterNext` (`left - 1`, shown only when above 0) and `watchCode` ("E3" when `single_season`, else "S2 E4"). The name is `watchCode` because `lib/core/episodes.ts` already exports `episodeCode`, which writes "S02E04". `readSort` mirrors `readView` at `app/frontend/src/lib/discover/calendar.ts:209-222`: the account pick `views.get('watch.sort')` wins, then `sessionStorage`, then the default. `saveSort` writes `sessionStorage` like `saveView` at `calendar.ts:224-230` and separately calls `views.set('watch.sort', value)`, as `pickView` at `app/frontend/src/lib/discover/calendar-scroll.svelte.ts:331` does.
- **`app/backend/internal/accounts/saved_views.go`**: Adds `"watch.sort": true` to `viewNames` at line 26 so `putViews` keeps the key instead of skipping it at lines 90-92. **`saved_views_test.go`**: Adds a case that PUT `/api/v1/my/views` with `{"watch.sort":"last"}` reads back.
- **`app/frontend/src/lib/mediafiles/UpNextRow.svelte`**: Renders one show row with poster (`lib/ui/Poster`, which asks for small copies and draws a placeholder), name link to `/library/{title_id}`, next episode code with "+{n} left", "{watched}/{total} aired" with a `ProgressBar`, server state and Download button. From 768 px up the Download button stands in place of "Not on server". Below 768 px the row shows both. Props: `show: UpNextShow`, `canSearch: boolean`, `onsearch: (show: UpNextShow) => void`. It uses message keys from `messages/en/watch.json` and holds no episode name and no date. The name link is the row's first tab stop. The poster link has `tabindex="-1"` and `aria-hidden="true"`, so it is not read twice. The Download button is named "Download {name} {code}" for screen readers. Rows use `content-visibility: auto`, so a long list stays quick.
- **`app/frontend/src/lib/mediafiles/index.ts`**: Re-exports the helper functions and `UpNextRow`, so the page imports the module only through its `index.ts`.
- **`app/frontend/src/routes/(frame)/nav.ts`**: Adds `{ href: '/watch', label: t('frame.nav.watch'), icon: 'watch', need: null }` first under `id: 'yours'` at line 97, before Calendar at line 102 and Requests at line 104. **`app/frontend/src/lib/ui/Icon.svelte`**: Adds one `watch` path, a monitor.
- **`app/frontend/src/lib/core/views.svelte.ts`**: Adds `'watch.view'` and `'watch.sort'` to the `ViewName` union at line 5.
- **`app/frontend/src/lib/core/i18n/messages/en/frame.json`**: Adds `"frame.nav.watch": "Watch"` beside Calendar at line 12.
- **`app/frontend/src/lib/core/i18n/messages/en/watch.json`**: New message file. `i18n.svelte.ts:122` loads every `messages/en/*.json` file through `import.meta.glob`.
- **`app/backend/internal/core/parts/table_screens.go`**: Adds `"/watch": Media` beside `"/calendar": Media` at line 51, so `TestEveryScreenHasAPart` at `core/parts/screens_test.go:14-38` passes.
- **`app/tests/upnext/watch-list.spec.ts`**: Playwright spec that mocks `/api/v1/my/up-next` and checks the list, the heading count, `aired` count text, the sort pill, rows with `enabled:false`, three empty states, retry, Download visibility, the three answers to a Download press, refresh and phone layout.
- **Design system page folder**: `design-system/pages/watch/` holds `README.md`, four real pictures under `screenshots/` and code links under `code/`. `pages.json` and `pages/README.md` list the new route.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Tables for the ten features stay with their owner features in `specs/context/decisions/shared-decisions.md`. This phase defines none and writes none. |
| Table columns and types | None. The only stored pick is the person's view record through the existing `/my/views` route, key `watch.sort` with value `'last'`, `'last-asc'`, `'name'` or `'name-desc'`. `accounts/saved_views.go` allows the key in `viewNames`. |
| Route methods | No new backend route. The page calls `GET /api/v1/my/up-next` from phase `002-up-next-backend` and `POST /api/v1/titles/{id}/search` for Download. The new frontend route is `/watch`. |
| Request and answer fields | The page reads `enabled`, `linked`, `days` and `shows[]` with `title_id`, `tmdb_id`, `ref`, `name`, `year`, `poster`, `single_season`, `next{item_id, season, episode, tmdb_season, tmdb_episode, name, air_date, state, keep_up_to_date}`, `left`, `watched`, `total` and `last_watched_at`. Download sends only `{ item_id }` through `searchBody` from `lib/discover/index.ts:110`. No query fields are required on `/watch`. |
| Permission | `/watch` is for every signed-in person. The frontend frame sends signed-out people to `/login` at `routes/+layout.svelte:478`. No new backend permission. Download shows only when `session.can('manage_library') && !session.kid`. The existing `POST /api/v1/titles/{id}/search` needs `webserver.PermManageLibrary` at `accounts/scopes.go:442`. |
| Scope | Read for `GET /api/v1/my/up-next`. Write for `POST /api/v1/titles/{id}/search`. No new scope entry. |
| Part owner | Screen `/watch` belongs to `Media` in `core/parts/table_screens.go:51`. No new route part row because this phase adds no route. The menu row has `need: null` and is checked through `ScreenOwner` in `core/parts/screens_test.go:14-38`. |
| Kid rule | The endpoint already filters Kid titles through `KidMax` and `AllowedTitleIDs` in phase 2. The page shows what it receives, hides Download for `session.kid` and keeps the row read-only. The Your stuff row has no permission need, so a Kid sees it. |
| Component names | Existing UI parts: `PageHeader`, `Menu`, `Button`, `EmptyState`, `LoadError`, `Icon`, `ProgressBar`, `Poster`, `Skeleton`. New parts: `UpNextRow`. Helper: `watch-view.ts`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/frame.json` gains `frame.nav.watch`. New `app/frontend/src/lib/core/i18n/messages/en/watch.json` holds the words in the English texts table below. `watch.progress` and `watch.left` count aired episodes outside specials and say `aired` where the count can differ from the Library count, per shared decisions section 6 item 34. |

### English Texts
Later phases reuse these keys and do not add a second key for the same words. Counts use `tn()` with `.one` and `.other` keys.

| Key | English |
|---|---|
| `watch.title` | Watch |
| `watch.upNext` | Up next |
| `watch.shows.one` / `watch.shows.other` | {n} show / {n} shows |
| `watch.sortLabel` | Sort |
| `watch.sortLast` | Last watched |
| `watch.sortName` | Name |
| `watch.code` | S{s} E{e} |
| `watch.codeShort` | E{e} |
| `watch.left` | +{n} left |
| `watch.progress` | {watched}/{total} aired |
| `watch.state.onServer` | On server |
| `watch.state.missing` | Not on server |
| `watch.state.searching` | Searching |
| `watch.state.held` | Waiting |
| `watch.state.downloading` | Downloading |
| `watch.state.stalled` | Download stalled |
| `watch.state.importing` | Importing |
| `watch.action.download` | Download |
| `watch.action.downloadAria` | Download {name} {code} |
| `watch.download.started` | Searching for {name} {code} |
| `watch.download.none` | Nothing to search for {name}. Open the show to download it. |
| `watch.download.failed` | Could not search for {name} {code} |
| `watch.emptyTitle` | Nothing up next |
| `watch.emptyText` | Watch an episode of a show in your library and the next one shows up here. |
| `watch.watchHistoryOffTitle` | Watch history is off |
| `watch.watchHistoryOffText` | The owner turned off watch history. Only episodes you mark yourself count here. |
| `watch.notLinkedTitle` | No watch history yet |
| `watch.notLinkedText` | Nothing to show yet. Watch something on a linked media server, Trakt or Simkl, or mark an episode yourself. |
| `watch.loadError` | Could not load Up next |
| `watch.retry` | Try again |

### Page States

| State | What the page shows |
|---|---|
| Loading | Four `Skeleton` rows while the first read runs. A later refresh keeps the list and shows no placeholder. |
| Load error or offline | On the first read, `LoadError` with the `watch.loadError` line and a retry button. A failed refresh keeps the list as it is. |
| Watch history off, no rows | `EmptyState` with `watch.watchHistoryOffTitle`, `watch.watchHistoryOffText` and no retry loop. |
| Not linked, no rows | `EmptyState` with `watch.notLinkedTitle` and `watch.notLinkedText`. |
| No shows | `EmptyState` with `watch.emptyTitle` and `watch.emptyText` when `shows` is empty, `enabled` is true and `linked` is true. |
| Shows | Heading, sort pill and one `UpNextRow` per show in sorted order. This state wins whenever `shows` is not empty, also when `enabled` is false. With `enabled` false, show the `watch.watchHistoryOffText` line above the list and no `EmptyState`. |

### Default Sort and Download Rule
- `sortShows` with `'last'` orders by `last_watched_at` descending, null or missing dates after dated shows, then name and `title_id` to break ties.
- `sortShows` with `'name'` orders by `name.localeCompare` then `title_id`. `'last-asc'` and `'name-desc'` reverse the order. Shows without a date stay last in both date orders.
- `nextKind(state)` returns `on_server` for `in_library` and `better_wanted`, `getting` for `searching`, `held`, `chosen`, `downloading`, `stalled` and `importing`, and `missing` for every other state and the empty string. `onServer` is `nextKind === 'on_server'`. `isMissingNext` is `nextKind === 'missing'`.
- `stateKey(state)` gives the message key: `watch.state.onServer`, `watch.state.missing`, or for a `getting` state its own word (`held` and `chosen` both read "Waiting"). A `getting` row shows the word and no button.
- Download click calls `api.post(`/titles/${show.title_id}/search`, searchBody({ kind: 'episode', item_id: show.next.item_id }))`. Toasts follow the Calendar pattern at `routes/calendar/+page.svelte:107-118`.
- While the call runs the button is busy and ignores more presses.
- The route answers 202 with `job_ids` and `imports_again`. An episode with no Slot gives an empty `job_ids` and `imports_again` 0, so nothing happens on the server. Toast `watch.download.none` as a warning and leave the button as it was.
- Otherwise toast `watch.download.started`. That row's button reads "Searching" with `aria-disabled="true"`, so focus stays on it, until the next read brings a new state. The page keeps those item ids in a set and drops them when a read arrives after the press.
- An error toasts `watch.download.failed` with the server's message as the body, for example the 409 for a look-only folder or no Indexer.

### Refresh
The page reads again on `live.on('title')`, `'slot'`, `'import'` and `'resync'` and when `document.visibilityState` turns visible, which covers a change made in another tab or on a media server. It reads at most once every 2 seconds, with one trailing read for events that arrive in between. A sequence number drops an older reply that lands late. It removes the listeners when the page closes. A refresh keeps scroll position, sort and focus, because rows are keyed by `title_id`.

### Design System and Code Skill Updates
- `design-system/pages/pages.json` adds the `/watch` page entry and `design-system/pages/README.md` lists it. The exact entry shape follows `specs/002-holyarrs-design-system/006-links-and-pages/`.
- `design-system/pages/watch/README.md` uses the page README shape from `specs/002-holyarrs-design-system/011-page-docs-main/` and records the list screen, states, controls, Download rule and the two concept screens `shots/watch-list-d.jpg` and `shots/watch-p1.jpg`.
- `design-system/pages/watch/screenshots/` gets four real pictures from the capture script in `specs/002-holyarrs-design-system/005-capture-screenshots/`, for desktop light, desktop dark, phone light and phone dark.
- `design-system/pages/watch/code/` gets links to `routes/watch/+page.svelte`, `lib/mediafiles/watch-view.ts` and `lib/mediafiles/UpNextRow.svelte`.
- The same commit updates `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/recipes/frontend/add-messages.md` and `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` with this page, message file and test project.

### Upstream Files and Release Conflict
- Upstream files edited: `app/frontend/src/lib/mediafiles/index.ts`, `app/frontend/src/lib/core/i18n/messages/en/frame.json`, `app/frontend/src/lib/core/views.svelte.ts`, `app/backend/internal/accounts/saved_views.go`, `app/backend/internal/accounts/saved_views_test.go`, `app/frontend/src/routes/(frame)/nav.ts`, `app/frontend/src/routes/(frame)/nav.test.ts`, `app/frontend/src/structure-graph.ts` only if a new module is added, `app/backend/internal/core/parts/table_screens.go`, `app/frontend/playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`, `app/frontend/src/lib/ui/Icon.svelte`.
- No new frontend module folder is needed. The helper and row live in the existing `lib/mediafiles/` module, so `structure-graph.ts` keeps its layer list unchanged.
- New files are fork-owned: `routes/watch/+page.svelte`, `lib/mediafiles/watch-view.ts`, `lib/mediafiles/watch-view.test.ts`, `lib/mediafiles/UpNextRow.svelte`, `messages/en/watch.json`, `app/tests/upnext/watch-list.spec.ts`. The design system and skill folders are fork-owned.
- On a move to a newer release, take the upstream version of each edited file and reapply one fork row or export: the export lines in `lib/mediafiles/index.ts`, `frame.nav.watch` in `frame.json`, the two watch names in `ViewName`, the `watch.sort` row in `viewNames` at `saved_views.go:26`, the `/watch` row at `nav.ts:97-105`, the updated expected arrays in `nav.test.ts`, the `watch` icon path, `"/watch": Media` beside `table_screens.go:51`, one project row in `playwright.config.ts`, and `'/watch'` in the `pages` array of `phone-audit.spec.ts`.
- If upstream changes the nav sections, the Calendar view pick or the message loader, re-read those files and keep the `watch.sort` pick through `views.set`. Rerun `npm --prefix app/frontend run check`, `test`, `build`, the `watch` project, the phone audit, the parts Go test, the structure check, `node design-system/scripts/check.mjs` and the code skill checks.
- If upstream changes `routes/+layout.svelte` sign-in redirects, check `/watch` still sends signed-out people to `/login`. If upstream adds a new route, update `phone-audit.spec.ts` pages and `design-system/pages/pages.json` together.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 2 route, the existing nav and screen rows, and the design system and code skill files. Implementation adds the helper, tests, row, page, exports, messages, nav entry, sort pick name, screen part row, Playwright project, browser spec, phone audit entry and docs. Verification runs the frontend checks, Go parts and structure checks, `watch` browser project, phone audit, design system driver and code skill checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The Watch list with shows in progress: next episode, episodes left, bar, server state, Download, sort pill. Phone and desktop.
- Loading, load error, empty, watch history off and not linked. Kid without Download.
- The Watch entry in the menu. Phone menu sheet and desktop side bar.

Examples to learn from, in this folder:

- `context/inspiration/phone/Apple TV - Continue watching - 02.webp`: a short list that labels each show Next or Continue
- `context/inspiration/phone/HBO Max - My stuff - 04.webp`: rows with poster, code, bar and a menu
- `context/inspiration/phone/Tubi - Deleting a movie from continue watching - 02.webp`: a plain full page list with time left
- `context/inspiration/phone/Spotify - New episodes - 02.webp`: a list split into groups with one action row each
- `context/inspiration/phone/Audible - Library - 05.webp`: episode rows where the started one shows what is left
- `context/inspiration/phone/HBO Max - My stuff - 03.webp`: an empty tab that says what will appear
- `context/inspiration/desktop/HBO Max - My Stuff (2) - 04.webp`: a desktop tab with a sort pick above the items
- `context/inspiration/desktop/SoundCloud - Searching liked tracks - 01.webp`: a desktop list with a filter field above
- `context/inspiration/desktop/TIDAL - My Collection - 04.webp`: an empty saved page with one button
- `context/inspiration/phone/Apple TV - Library - 02.webp`: one short sentence on an empty phone page
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root

| Command | Expected result |
|---|---|
| `npm --prefix app/frontend run check` | Exits 0. |
| `npm --prefix app/frontend run lint` | Exits 0. |
| `npm --prefix app/frontend run test` | Exits 0, including `watch-view.test.ts`, `nav.test.ts` and `structure.test.ts`. |
| `npm --prefix app/frontend run build` | Exits 0 from a path without spaces. |
| `go test ./app/backend/internal/core/parts/...` | Exits 0. |
| `go test ./app/backend/internal/accounts -run TestMyViews` | Exits 0. |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exits 0. |
| `npm --prefix app/frontend run e2e -- --project=watch` | Exits 0. |
| `npm --prefix app/frontend run test:e2e:phone-audit` | Exits 0. |
| `node design-system/scripts/check.mjs` | Exits 0. |

Run these commands from the root of the repository

| Command | Expected result |
|---|---|
| `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

The web build fails when the folder path has a space because `app/frontend/scripts/precompress.mjs` and the `server-words` check read an encoded path. Build and test from a clone path without spaces.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phase `specs/008-f03-up-next/002-up-next-backend/` for `GET /api/v1/my/up-next`.
- Existing frontend files: `lib/discover/calendar.ts` for the view pick pattern and `searchBody`, `lib/core/views.svelte.ts`, `lib/core/api.ts`, `lib/core/session.svelte.ts`, `lib/core/format.ts`, `lib/core/i18n/i18n.svelte.ts`, `lib/ui` parts and `lib/mediafiles/index.ts`.
- Playwright project list and helpers in `app/frontend/playwright.config.ts` and `app/tests/helpers/helpers.ts`, plus `app/tests/helpers/data-folder.ts`.
- Design system scripts and page rules from `specs/002-holyarrs-design-system/`.
- Code skill folder `fork/sk-code--holyarrs/` from `specs/001-holyarrs-code-skill/`.
- No new npm package, Go module or database change.
- Later phase `../011-dropped-and-rewatched-shows/` adds a dots menu with Drop show to `UpNextRow`, the label "Watching again" and a link to the dropped titles, also under the empty states.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the page shows wrong next episodes or counts, Download shows for a member or fails with 403, a row breaks on phone or in right to left, or the nav, screen part or structure tests fail in a way that blocks a later phase. Revert the commit or commits of this phase with `git revert <commit>`. Remove the new route folder, helper, row and test files and restore the edited nav, message, view name, saved view allowlist, screen part, Playwright, phone audit and icon rows. No table, migration or stored row changes except the person's `watch.sort` pick, which is harmless and can stay. The design system and code skill edits are in the same commits and revert with them.
<!-- /ANCHOR:rollback -->

---

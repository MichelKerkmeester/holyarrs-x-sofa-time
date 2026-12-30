---
title: "Implementation Plan: Phase 9: tick-moves-row"
description: "Add an optimistic tick to Up next list rows, poster cells and the header, mark the next episode through the feature 1 plays route, advance the row after a fresh Up next read, offer Undo and restore the previous state on failure. Prove it with Vitest, Playwright and the design system checks."
trigger_phrases:
  - "tick moves row plan"
  - "watch tick implementation"
  - "phase 9 tick moves row plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: tick-moves-row

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, SvelteKit 3, CSS tokens |
| **Framework** | HolyArrs web app with Vitest 5 and Playwright 1.64 |
| **Storage** | No new table. The page reads `GET /api/v1/my/up-next` and calls feature 1 `POST /api/v1/my/plays` and `DELETE /api/v1/my/plays/{id}` through its `addPlay` and `removePlay` |
| **Testing** | `npm --prefix app/frontend run test`, `check`, `lint`, `build`, `e2e -- --project=watch`, `test:e2e:phone-audit`, `node design-system/scripts/check.mjs` and the code skill checks |

### Overview
Add `watch-tick.ts` with pure functions for the optimistic tick, the fresh row replacement, the drop on a last episode and the snapshot restore. `UpNextRow`, `PosterCell` and `UpNextHero` reuse the shared feature 1 tick part and call one callback from the Watch routes. The page marks the chosen episodes with feature 1 `addPlay`, refreshes the Up next answer, moves the row to the top under Last watched and pushes a toast with Undo. A rejected mark restores the previous row and order and shows a failure toast. The tick at the end of each row follows Spotify (New episodes), and a toast that names the title and offers Undo follows Netflix (Removing a show from My List). Vitest and Playwright prove each path.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls app/frontend/src/routes/watch/+page.svelte app/frontend/src/lib/mediafiles/UpNextRow.svelte app/frontend/src/lib/mediafiles/PosterCell.svelte app/frontend/src/lib/mediafiles/watch-view.ts app/frontend/src/lib/core/i18n/messages/en/watch.json` prints five paths.
- [ ] `ls app/frontend/src/lib/mediafiles/PlayTick.svelte app/frontend/src/lib/mediafiles/plays.ts app/frontend/src/lib/mediafiles/plays.svelte.ts app/backend/internal/mediaservers/routes_plays.go` prints four paths.
- [ ] `rg -n "name: 'watch'" app/frontend/playwright.config.ts` prints one line.
- [ ] `ls design-system/pages/watch/README.md` prints one path.
- [ ] `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-view.test.ts` exits 0.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts src/lib/mediafiles/watch-view.test.ts` exits 0 with `Test Files  2 passed`.
- [ ] `npm --prefix app/frontend run check`, `lint`, `test` and `build` exit 0.
- [ ] `npm --prefix app/frontend run e2e -- --project=watch` exits 0.
- [ ] `npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0.
- [ ] Code skill contract check and citation checker exit 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Optimistic client state with a server refresh and snapshot rollback

### Key Components
- **`app/frontend/src/lib/mediafiles/watch-tick.ts`**: Pure helpers and types. `WatchRow` and `TickSnapshot` hold client data. `tickShow(rows, titleId, now, count)` returns the optimistic rows and a snapshot. `markEpisodes(add, remove, target, episodes)` calls `add` once per episode in order, returns the created ids and on a failure removes the ids already created and rethrows. `unmarkAll(remove, ids)` removes every id. `replaceTick(rows, titleId, fresh)` applies the fresh server row or drops the row when the server has none. `restoreTick(rows, snapshot)` restores one show to its previous row and index. `canTick(show)` says whether the show has a usable key and next episode. It defines no request type and no `/my/plays` path. `add` and `remove` are passed in, so Vitest covers every branch with a fake. No Svelte runes.
- **`app/frontend/src/lib/mediafiles/watch-view.ts`**: Owns the Up next types from `../003-watch-page-list-view/`. This phase adds the `rawEpisode(next)` helper and the `moveRowToTop(rows, titleId)` helper under the Last watched order. Existing view and sort helpers stay as they are.
- **`app/frontend/src/lib/mediafiles/UpNextRow.svelte`**: List row. Places the shared feature 1 tick part for the next episode beside the existing Download and Ask controls. It passes `PlayTick` props `kind: 'show'`, `target` from the show `tmdb_id` and `ref` matching feature 1 `PlayTarget`, `season` and `episode` as raw TMDB numbers, `displaySeason` and `displayEpisode` as display numbers, `name`, `pressed={false}`, `pending` and `ontick`. It does not call the API itself.
- **`app/frontend/src/lib/mediafiles/PosterCell.svelte`**: Poster card. From 768 px up it places the same tick part over the poster corner with the same props and callback. Below 768 px it shows none. It does not call the API itself.
- **`app/frontend/src/lib/mediafiles/PlayTick.svelte`**: Shared tick part from `../../006-f01-watched-history/006-episode-tick/`, imported through `lib/mediafiles/index.ts`. It has optional `pending`, `pressed` and `ontick` props, and its accessible label comes from its own messages. With `ontick` it asks the earlier-episode question, writes nothing and calls `ontick(episodes)` with the chosen episodes (shared decisions section 6 item 36 and section 7 item 48). This phase passes the props and does not edit it, create a second tick or add a second question. The Up next answer holds no episode list, so this phase passes no `episodes` prop. `PlayTick` then reads the episodes and their air days itself, as `006/mark-controls-and-sheets` defines it (shared decision 79). `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). This phase passes no `episodes`.
- **`app/frontend/src/routes/watch/+page.svelte`**: Owns the live `rows` state, the per-title pending set, the request counter, the toast pushes and the `runTick` and `runUndo` functions. It calls `tickShow`, `markEpisodes` and `unmarkAll` with feature 1 `addPlay` and `removePlay`, `api.get('/my/up-next')`, `replaceTick` and `restoreTick`. It passes `ontick` to rows, poster cells and the header and renders the page as 003 to 007 built it.
- **`app/frontend/src/routes/watch/up-next/+page.svelte`**: Uses the same helpers and toast for its cards.
- **`app/frontend/src/lib/mediafiles/UpNextHero.svelte`**: Places the tick between the `actions` and `more` snippets.
- **`app/frontend/src/lib/core/i18n/messages/en/watch.json`**: Holds every tick word and message key listed below.
- **Design system page**: `design-system/pages/watch/README.md` and `design-system/pages/watch/screenshots/` record the tick state, the watched toast and Undo. Recapture the four existing page pictures `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` with the after-tick state visible, and refresh the hashes in `design-system/pictures.json` through the capture script.

### Data Flow
The Watch page reads `GET /api/v1/my/up-next` into `rows`. A tick on a row, poster cell or header calls `runTick` with the chosen episodes, which uses `tickShow` to make a snapshot and optimistic rows with a pending tick, raised watched count, lowered left count, new last date and a move to the top under Last watched. `runTick` calls `markEpisodes`, which calls `addPlay(target, season, episode)` once per episode. On a rejected promise it restores the snapshot with `restoreTick` and pushes `watch.tick.failed`. On success it reads `GET /api/v1/my/up-next` in a tracked request, calls `replaceTick` with the fresh row or drops the row when the show is gone, and pushes the watched toast with an Undo action. Undo calls `removePlay(id)` for every created id, restores the snapshot on success and refreshes again.

### Data Contract

#### Tables, Columns and Types

No table, column or migration is added or changed in this phase. The backend tables belong to feature 1 and the Up next answer belongs to phase 002. The client reads these values.

| Client type | Field | Type | Rule |
|-------------|-------|------|------|
| `UpNextAnswer` | `enabled` | boolean | Passed through from `GET /api/v1/my/up-next` |
| `UpNextAnswer` | `linked` | boolean | Passed through from `GET /api/v1/my/up-next` |
| `UpNextAnswer` | `days` | number | Split days from 005 |
| `UpNextAnswer` | `shows` | `UpNextShow[]` | Ordered list from the answer |
| `UpNextShow` | `title_id` | number | Row key for tick state, snapshot and fresh replace |
| `UpNextShow` | `name` | string | Toast words |
| `UpNextShow` | `year` | number or null | Display only |
| `UpNextShow` | `poster` | string | Artwork link |
| `UpNextShow` | `tmdb_id` | string, optional | From the 002 answer. Sent in the mark body when present |
| `UpNextShow` | `ref` | string, optional | From the 002 answer. Sent in the mark body when present |
| `UpNextShow` | `next` | `UpNextEpisode` | The episode the tick marks |
| `UpNextShow` | `left` | number | Lowered by one in the optimistic step |
| `UpNextShow` | `watched` | number | Raised by one in the optimistic step |
| `UpNextShow` | `total` | number | Display only |
| `UpNextShow` | `last_watched_at` | string or null | Set to the tick time in the optimistic step |
| `UpNextEpisode` | `item_id` | number | Item id from 002 |
| `UpNextEpisode` | `season` | number | Display season, may be alt order |
| `UpNextEpisode` | `episode` | number | Display episode, may be alt order |
| `UpNextEpisode` | `tmdb_season` | number, optional | From the 002 answer. Raw TMDB season. Falls back to `season` |
| `UpNextEpisode` | `tmdb_episode` | number, optional | From the 002 answer. Raw TMDB episode. Falls back to `episode` |
| `UpNextEpisode` | `name` | string | Episode name in toast and tests |
| `UpNextEpisode` | `air_date` | string | Display only |
| `UpNextEpisode` | `state` | string | Server state from 002 |
| `UpNextEpisode` | `keep_up_to_date` | boolean | Passed through from 002 |
| `WatchRow` | `UpNextShow` plus `pending` | boolean, optional | Client-only flag. Never stored or sent |
| `TickSnapshot` | `title_id` | number | Show that was ticked |
| `TickSnapshot` | `row` | `UpNextShow` | Deep copy of the row before the tick |
| `TickSnapshot` | `index` | number | Position before the tick, for restore order |
| `PlayTarget` | `kind`, `tmdb_id`, `ref` | strings | Built from the show and passed to `addPlay` |
| `PlayEpisode` | `season`, `episode` | numbers | Raw numbers, one `addPlay` call each |
| Feature 1 `addPlay` answer | first id of `ids` | number | Kept for Undo |

#### Route, Permission, Scope, Part Owner and Kid Rule

This phase adds no backend route. It calls two feature 1 routes and reads the existing Up next route.

| Item | Exact value |
|------|-------------|
| Read route | `GET /api/v1/my/up-next`, signed-in, read scope, part `Media`, owned by `mediaservers`, built in `../002-up-next-backend/`. Refreshed after a successful mark and after a successful Undo. |
| Mark route | `POST /api/v1/my/plays`, defined in `../../006-f01-watched-history/004-personal-plays-api/`. Permission `webserver.NeedSignedIn`, write scope by default (no `ReadRoutes` entry), part owner `Media` in the new route-owner file feature 1 defines per shared decisions section 6 item 10, owning module `mediaservers`. |
| Mark request body | Built inside feature 1 `addPlay` with one episode. No `title_id`, no `user_id` and no date field, so the server uses now. |
| Mark answer | `{ "ids": [ 7 ], "title_id": 12, "watched_at": "..." }` per shared decisions section 6 item 6. `addPlay` takes the created play id from the first item of `ids`. |
| Undo route | `DELETE /api/v1/my/plays/{id}`, same permission, scope, part owner, module and Kid rule as the mark route. No body. `204 No Content` on success. |
| Kid rule | The signed-in route is open to Kids, the person comes only from the session, and a Kid may tick their own Library show that appears in their Up next answer. Over-limit and non-Library titles are absent from the answer and never sent. No new Kid gate is added here. |
| Error result | Any non-2xx answer from mark or delete throws from `api.ts`. The page catches it, restores state on mark failure and shows the failure toast. |

Feature 1 owns `addPlay` and `removePlay` in `lib/mediafiles/plays.ts`. If feature 1 names them otherwise at build time, use what it built. `watch-tick.ts` and the components build no request bodies.

#### Optimistic State and Restore Rules

1. `tickShow` takes the current `rows`, the `title_id` and the current time. It copies the chosen row into `TickSnapshot` with its current `index`, then returns rows where that row has `pending: true`, `watched` raised by the number of chosen episodes, `left` lowered by it but not below zero, and `last_watched_at` set to the ISO time. Under the Last watched sort the row moves to the top with `moveRowToTop`. Under another sort it keeps the sort order.
2. The page ignores a tick for a title that is already pending. The tick control is disabled while `pending` is true.
3. The page builds the target `kind: "show"`, `tmdb_id`, `ref` from the show. For the ticked episode the numbers are `rawEpisode(show.next)`, which is `tmdb_season` and `tmdb_episode` when present, else `season` and `episode`. `PlayTick` hands the list of chosen episodes to `ontick`. No `title_id` is sent.
4. On mark success, `markEpisodes` returns the created play ids. The page calls `GET /api/v1/my/up-next` and applies the answer only if its request counter is the newest for that show. If the fresh answer has a row for `title_id`, `replaceTick` puts that row in place with `pending` cleared and the new `next`, `watched`, `left` and `last_watched_at`. If the answer has no row, the row drops out. The watched toast is pushed with an Undo action that holds the play ids and snapshot.
5. On mark failure, the page calls `restoreTick(rows, snapshot)` to remove the optimistic row for `title_id` and put the copied row back at its previous index with `pending` cleared, then shows `watch.tick.failed`.
6. On Undo success, every created play is deleted. The page calls `restoreTick(rows, snapshot)`, refreshes the answer and ignores a late refresh from the mark. On Undo failure, rows stay as they are and `watch.tick.undoFailed` shows.
7. `replaceTick` and `restoreTick` never change other shows except for list order returned by the sort helper.
8. The phase 3 live refresh can land while a mark is running. A title with a mark or its read in flight keeps its optimistic row. Every other row takes the fresh data. Other rows can be ticked at the same time.
9. When the mark is saved but the read after it fails, the row keeps its new counts and its tick stays disabled until the next successful read replaces the row. The toast is `watch.tick.marked` or `watch.tick.markedMany` with Undo, because the next episode is not known.
10. When the mark fails half way and removing a created play also fails, do not restore the snapshot. Read the answer again, show what the server holds and toast `watch.tick.failed`. Offline, the mark fails, the row is restored and the same toast shows.
11. Undo reads the answer again after the deletes. The snapshot only puts the row back until that read lands, so a later tick on the same show is never overwritten by an older snapshot.
12. Moving a keyed row can drop focus in the browser. After the move, focus the same row's tick again with `preventScroll`. When the row drops out, focus the next row's name link, or the heading when the list is empty.
13. The toast keeps the default time of `lib/core/toasts.svelte.ts`. `routes/(frame)/ToastList.svelte:153` already reads it out (`aria-live="polite"`) and holds it while it has the pointer or focus. After it is gone, the mark is removed on the title page.

#### Components and Messages

| Item | Exact value |
|------|-------------|
| Route file | `app/frontend/src/routes/watch/+page.svelte` |
| List row component | `UpNextRow.svelte` with `show` data and passes `PlayTick` props `kind`, `target`, `season`, `episode`, `displaySeason`, `displayEpisode`, `name`, `pressed`, `pending`, `ontick` |
| Poster card component | `PosterCell.svelte` with the same props and callback |
| Shared tick part | `PlayTick.svelte` from feature 1 with `pressed`, `pending` and `ontick(episodes)`, reused on rows, cards and the header |
| Helper files | `watch-view.ts`, `watch-tick.ts`, both exported through `lib/mediafiles/index.ts` |
| Message file | `app/frontend/src/lib/core/i18n/messages/en/watch.json` only. No frame, mediafiles or other message file changes. |

Exact keys in `app/frontend/src/lib/core/i18n/messages/en/watch.json`:

| Key | English value |
|-----|---------------|
| `watch.tick.markedNext` | `{name} S{season} E{episode} marked watched. Next is S{nextSeason} E{nextEpisode}.` |
| `watch.tick.marked` | `{name} S{season} E{episode} marked watched.` |
| `watch.tick.markedPhone` | `{name} S{season} E{episode} watched` |
| `watch.tick.markedMany` | `{name}: {n} episodes marked watched.` |
| `watch.tick.markedManyNext` | `{name}: {n} episodes marked watched. Next is S{nextSeason} E{nextEpisode}.` |
| `watch.tick.undo` | `Undo` |
| `watch.tick.failed` | `Could not mark {name} watched` |
| `watch.tick.undoFailed` | `Could not undo the mark for {name}` |

### Upstream Files Edited and Release-Move Conflicts

The only upstream file that exists in HolyArrs 1.4.26 and is edited by this phase is `app/frontend/src/lib/mediafiles/index.ts`. `routes/watch/+page.svelte`, `UpNextRow.svelte`, `PosterCell.svelte`, `watch-view.ts`, `watch.json` and the Playwright project are created by earlier fork phases, not by 1.4.26. `watch-tick.ts`, its test and `app/tests/upnext/watch-tick.spec.ts` are new files. `design-system/` and `fork/sk-code--holyarrs/` live in fork-owned folders.

To limit conflict on a move to a newer release, append the new exports in `lib/mediafiles/index.ts` at the end of the export block and keep the tick logic in `watch-tick.ts`. If upstream edits the same lines of `index.ts`, keep both sides, then restore any export order the module expects and run `npm --prefix app/frontend run test -- src/lib/core/structure.test.ts`. If upstream adds a file at `routes/watch/+page.svelte` or in `lib/mediafiles/`, keep the upstream file name or merge our page and helper into the upstream route, then rerun the structure test and the watch e2e project. If upstream adds `app/frontend/src/lib/core/i18n/messages/en/watch.json`, merge both key sets and run the i18n tests. If feature 1 changes the `PlayTick` props, `addPlay` or `removePlay`, update the imports in `UpNextRow`, `PosterCell` and `UpNextHero` and the page handlers in the same change. Never copy old page pictures onto a changed Watch screen. Capture them again from the throwaway demo install and rerun `node design-system/scripts/check.mjs`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the Watch page, rows, poster cards, messages and feature 1 tick part exist. Implementation adds the `watch-tick.ts` helpers and tests, extends `watch-view.ts`, places the tick on rows, cards and the header, wires the page state, toast, Undo and refresh, adds the messages and the Playwright spec. Verification runs the unit tests, e2e, phone audit, page words test, design system checks, skill checks and the design system and code skill sync.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Before and after a tick on a row, a desktop card and the header: the show moves on and to the top. Phone and desktop.
- The question about earlier episodes, the message with Undo, and a failed mark that restores the row.
- The last episode ticked, so the row leaves.

Examples to learn from, in this folder:

- `context/inspiration/phone/Spotify - New episodes - 02.webp`: a tick on each row beside download
- `context/inspiration/phone/Disney+ - Removing from continue watching - 01.webp`: a card that reads Watch Next Episode after it moved on
- `context/inspiration/phone/Apple Books - Home (2) - 07.webp`: a finished item that asks for a score in place
- `context/inspiration/phone/Fable - Tracking reading progress - 08.webp`: a tick and new progress on the same card
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: desktop cards that name the next episode
- `context/inspiration/desktop/Hulu - Removing items from my stuff - 04.webp`: the row closing up with a message that names the show
- `context/inspiration/desktop/Netflix - Removing a show from My List - 03.webp`: a desktop message with Undo
- `context/inspiration/phone/Google TV - Adding to watchlist - 02.webp`: a message with Undo above the bottom of the page
- `context/inspiration/phone/Audible - Removing a recommendation - 05.webp`: a phone message with Undo above the tab bar
- `context/inspiration/desktop/HBO Max - Removing a show from my list - 03.webp`: a small message beside the card that changed
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a path without spaces, per review note 001.

| Command | Expected result |
|---------|-----------------|
| `npm --prefix app/frontend run test -- src/lib/mediafiles/watch-tick.test.ts src/lib/mediafiles/watch-view.test.ts` | Exits 0 and prints `Test Files  2 passed`. |
| `npm --prefix app/frontend run test -- src/lib/core/i18n/page-words.test.ts` | Exits 0 and finds no English typed into pages. |
| `npm --prefix app/frontend run check` | Exits 0. |
| `npm --prefix app/frontend run lint` | Exits 0. |
| `npm --prefix app/frontend run test` | Exits 0 including `structure.test.ts`, `nav.test.ts` and i18n tests. |
| `npm --prefix app/frontend run build` | Exits 0. |
| `npm --prefix app/frontend run e2e -- --project=watch` | Exits 0. `watch-tick.spec.ts` covers tick control, top move, next episode, Undo and failed mark restore. |
| `npm --prefix app/frontend run test:e2e:phone-audit` | Exits 0. |
| `node design-system/scripts/check.mjs` | Exits 0. |
| `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

The Playwright spec seeds a signed-in member with a show partway through a season, an episode with a next episode, a last episode with no next, and a second show that must drop under the tick. It uses the existing `watch` project and route interception for the failed mark and failed Undo cases. The design system capture uses the throwaway demo install, never a real library.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `../002-up-next-backend/` and `../008-up-next-own-marks/` for `GET /api/v1/my/up-next` fields, including `tmdb_id`, `ref`, `tmdb_season` and `tmdb_episode`.
- `../003-watch-page-list-view/`, `../004-poster-grid-view/`, `../006-watch-page-groups/` and `../007-download-ask-and-panel/` for the page, row, poster card, view sort, groups, messages and Playwright project.
- `../../006-f01-watched-history/004-personal-plays-api/` for `POST /api/v1/my/plays` and `DELETE /api/v1/my/plays/{id}`.
- `../../006-f01-watched-history/006-episode-tick/` and `008-mark-controls-and-sheets/` for the shared `PlayTick` part, `addPlay` and `removePlay`.
- Topic 002 for `design-system/scripts/check.mjs`, `capture-screenshots.mjs` and `pictures.json`.
- Topic 001 for `fork/sk-code--holyarrs/recipes/frontend/add-state.md` and `references/frontend/state-and-runes.md`.
- Node.js 20 or newer, npm packages already in `app/frontend/package.json`, Playwright Chromium, and no new npm package or Go change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a tick marks the wrong episode, a failed mark leaves the optimistic counts or order on screen, Undo deletes the wrong play, or the e2e, phone audit or design system check fails in a way that blocks the phase. Revert the commits of this phase. This removes `watch-tick.ts`, its test, `watch-tick.spec.ts`, the exports in `lib/mediafiles/index.ts`, the tick controls in `UpNextRow`, `PosterCell` and `UpNextHero`, the page wiring, the new `watch.json` keys, the Watch page README and picture updates and the two code skill edits. No backend route, table, migration or answer field is added by this phase, so no schema rollback is needed. Plays created by a tick before rollback stay in feature 1 `user_plays` and can be removed through the feature 1 routes or the watched history page. If a design system picture change landed in a separate commit, revert that commit with the code so the page docs do not show a tick that is gone.
<!-- /ANCHOR:rollback -->

---

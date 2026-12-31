---
title: "Implementation Plan: Watch page groups"
description: "Group the Watch page shows by the saved split days and show the newest show as a header. Add a pure grouping helper, two Svelte components, an owner split control, message keys, an e2e test, design system page updates and code skill notes."
trigger_phrases:
  - "watch page groups plan"
  - "up next recent and away plan"
  - "phase 6 watch page groups plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: watch-page-groups

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 runes in the SvelteKit web app |
| **Framework** | HolyArrs web app with `lib/mediafiles`, shared `lib/ui` parts and `messages/en` files |
| **Storage** | Existing account setting `links/up_next_split_days` from phase 5, read through `GET /api/v1/my/up-next`, no local storage |
| **Testing** | Vitest helper tests, Playwright `watch` project, phone audit, design system Node checks |

### Overview
Add `splitWatch`, `parseSplitDays` and `filterShows` to `lib/mediafiles/watch-view.ts`, create `UpNextHero.svelte`, `UpNextFilter.svelte` and `SplitDaysControl.svelte`, wire them into `routes/watch/+page.svelte` and build `routes/watch/up-next/+page.svelte`. All visible text comes from `messages/en/watch.json`. The two dated groups follow the sectioned list of Spotify (New episodes). Filter and search beside the view controls follow SoundCloud (Searching liked tracks). Prove it with Vitest, the `watch` e2e project, the phone audit and `node design-system/scripts/check.mjs`.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase `005-split-days-setting` is in place. `rg -n "settings/up-next" app/backend/internal/mediaservers/routes_upnext.go` prints two lines.
- [ ] Phases `003-watch-page-list-view` and `004-poster-grid-view` are in place. `test -f app/frontend/src/routes/watch/+page.svelte && test -f app/frontend/src/lib/mediafiles/PosterCell.svelte` exits 0.
- [ ] `test -f design-system/pages/watch/README.md` exits 0 and `test -f sk-code--holyarrs/references/recipes/frontend/add-state.md` exits 0.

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
Thin page with a pure grouping helper

### Key Components
- **`lib/mediafiles/watch-view.ts`**: Keeps the existing `UpNextAnswer` and `UpNextShow` types from phases 3 and 4. New `WatchSplit = { hero: UpNextShow | null, recent: UpNextShow[], away: UpNextShow[] }`. `splitWatch(shows: UpNextShow[], days: number, now: Date | number = Date.now()): WatchSplit` picks the hero as the show with the newest parseable `last_watched_at`, keeps it in its group, and puts a show in `recent` when its `last_watched_at` is at or after `now - days * 86_400_000`. Older, missing or invalid dates go to `away`. Order from the input is kept. `parseSplitDays(value: string): number | null` returns a whole number from 1 to 3650 or `null`.
- **`filterShows`** in `watch-view.ts`: `filterShows(shows, {query, server, genre, listNames?})`. `query` is trimmed and case blind and matches `name`, any of `genres`, `year` or, when `listNames` holds the show's `show:{tmdb_id}` or `show:{ref}` key, a list name. `server` uses `onServer`, so `not_on_server` also holds episodes that are being fetched. An empty filter returns the input.
- **`UpNextHero.svelte`**: Props `{ show: UpNextShow, status?: Snippet<[UpNextShow]>, actions?: Snippet<[UpNextShow]>, more?: Snippet<[UpNextShow]> }`. `status` stands under the progress line, `actions` before the place of the tick of phase 009 and `more` after it. It shows the backdrop, the logo or the name, the label "Up next for you", `watchCode(show)` with `watch.left`, "{watched} of {total} aired watched" with `ProgressBar`, the server line and one link to `/library/{show.title_id}` through `to()` on the logo or name (the logo's alt text is the show name). The server line follows `nextKind`: `watch.hero.onServer`, `watch.hero.notOnServer`, or `watch.hero.getting` with the state word. With no `backdrop` it reads `GET /api/v1/metadata/show/{tmdb_id}` once and uses that backdrop, else it stays plain. Test id `watch-hero`.
- **`UpNextFilter.svelte`**: Props `{ server, genre, genres, onchange, split?: Snippet }`. A `Popover` from 768 px up and a `Sheet` below. It holds the server state choice, the genre choice (the genres found in the loaded shows, A to Z) and the `split` snippet on desktop. The button has the `sliders` icon, reads "Filter" and is named "Filter, on" with a dot while a filter is set. A chosen genre that no show has after a refresh goes back to "Any genre". Escape closes the panel and focus returns to the button, as `Popover` does; check `Sheet` does the same.
- **`SplitDaysControl.svelte`**: Props `{ days: number, editable: boolean, onsaved: (days: number) => void }`. When `editable` is false it shows `t('watch.split.readOnly', { days })` with test id `watch-split-readonly`. When true it shows a number input with `min="1"`, `max="3650"`, `step="1"`, `inputmode="numeric"`, an aria label from `t('watch.split.days')` and a Save `Button`, inside a form so Enter saves. Save is disabled while it runs. Success shows the `watch.split.saved` toast and keeps focus on Save. Two owners saving at once: the last save wins, and every page takes `answer.days` on its next read. Save checks `parseSplitDays`, sends `PUT /api/v1/settings/up-next` with body `{"days": n}`, and calls `onsaved(answer.days)` on success. A value `parseSplitDays` refuses shows `watch.split.invalid` under the input, sends nothing and keeps focus in the input. On failure it shows `t('watch.split.failed')` and a toast with `message(err)` and keeps the old days. Test ids `watch-split-days` and `watch-split-save`.
- **`routes/watch/+page.svelte`**: Takes the loaded `UpNextAnswer` from phase 3. Sets `days = $state(30)` from `answer.days ?? 30`. On the first read of a visit it keeps `splitWatch(shows, days).hero.title_id` and draws that show on later reads with their fresh data. It picks again only when that show is no longer in the answer. With no dated show there is no hero. It renders `UpNextHero` from 768 px up. The heading links to `/watch/up-next` and below 768 px a "View all ({n})" link stands beside it. In the grid view from 768 px up it renders a section with `data-testid="watch-group-recent"`, heading `t('watch.groups.recent')` and the count, only when the group has shows, then the same for `away`. The list view and the phone page render one flat set.
- **`routes/watch/up-next/+page.svelte`**: Loads `/my/up-next` with the same states as `/watch`. Calls `setTopCrumbs({ label: t('watch.title'), href: '/watch' }, t('watch.upNext'))`. It uses `sortShows` with the saved `watch.sort`, then `filterShows`, then `splitWatch`. It renders the heading with the count of shown shows, the sort pill, `UpNextFilter`, both groups and `PosterCell`. A filter or search that matches nothing shows `watch.filter.none` with a "Clear filters" button, and no group headings. Loading, error and the three empty states are those of `/watch`. Folded groups are not saved. While a search or filter is set, every group is open, so no match hides in a folded group. The search field is `type="search"`, named by its placeholder text, and filters as the person types. Below 768 px: its own back `IconButton` (`back` icon, name "Back", `history.back()` when there is history, else `/watch`), then header "Up next ({n})" with the sort pick as subtitle, filter icon and "…" opening a `Sheet` with `SplitDaysControl`, a fold button on each group heading (`aria-expanded`), a four column grid and a fixed search field above the tab bar. The phone needs its own back button because `routes/(frame)/TopBar.svelte:147` hides the top bar under 768 px and `PageHeader` draws none. From 768 px up the top bar gives the back arrows, and the crumbs from 1100 px. The grid gets bottom padding so the search field covers no card.
- **`core/parts/table_screens.go`**: Adds `"/watch/up-next": Media`.
- **`messages/en/watch.json`**: Adds the keys in the English texts table below. The page title is the phase 3 `watch.upNext`, counts use `watch.shows`, and state words are `watch.state.*`. All Svelte text and aria labels use `t()` or `tn()`.
- **`lib/mediafiles/index.ts`**: Exports `UpNextHero`, `UpNextFilter`, `SplitDaysControl`, `splitWatch`, `parseSplitDays`, `filterShows` and the existing phase 3 and 4 exports. The page imports only through `#lib/mediafiles/index.ts`. No new module or `LAYER` row is needed.

### English Texts
| Key | English |
|---|---|
| `watch.groups.recent` | Watching recently |
| `watch.groups.away` | Haven't watched in a while |
| `watch.hero.label` | Up next for you |
| `watch.hero.progress` | {watched} of {total} aired watched |
| `watch.hero.onServer` | {code} on server |
| `watch.hero.notOnServer` | {code} not on server |
| `watch.hero.getting` | {code}: {state} |
| `watch.viewAll` | View all ({n}) |
| `watch.upNextCount` | Up next ({n}) |
| `watch.back` | Back |
| `watch.split.days` | Days that count as recent |
| `watch.split.save` | Save |
| `watch.split.saved` | Saved |
| `watch.split.failed` | Could not save. Still {days} days. |
| `watch.split.invalid` | Enter a whole number from 1 to 3650. |
| `watch.split.readOnly.one` | Shows watched in the last day count as recent. Only the owner can change this. |
| `watch.split.readOnly.other` | Shows watched in the last {n} days count as recent. Only the owner can change this. |
| `watch.filter.button` | Filter |
| `watch.filter.active` | Filter, on |
| `watch.filter.server` | On server |
| `watch.filter.all` | All |
| `watch.filter.genre` | Genre |
| `watch.filter.anyGenre` | Any genre |
| `watch.filter.none` | No shows match. |
| `watch.filter.clear` | Clear filters |
| `watch.filter.search` | Title, genre, year, list |
| `watch.filter.more` | More options |

The server state choices are "All" (`watch.filter.all`), "On server" (`watch.state.onServer`) and "Not on server" (`watch.state.missing`).

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None new. No migration. |
| Table columns and types | None. |
| Route methods | No new backend route. New screen `/watch/up-next`. Consumes `GET /api/v1/my/up-next` from phase 2 `GET` and `PUT /api/v1/settings/up-next` from phase 5 and `GET /api/v1/metadata/show/{tmdb_id}` for a missing backdrop. |
| Request fields | Page reads `GET /api/v1/my/up-next` with no body. Save sends `PUT /api/v1/settings/up-next` body `{"days": integer}` where the integer is from 1 to 3650. |
| Answer fields | Up next answer fields used: `enabled: boolean`, `linked: boolean`, `days: integer`, `shows: UpNextShow[]`. Each `UpNextShow` has `title_id: number`, `name: string`, `year?: number`, `poster?: string`, `backdrop?: string`, `logo?: string`, `genres?: string[]`, `single_season: boolean`, `next: { item_id: number, season: number, episode: number, name?: string, air_date?: string, state: string, keep_up_to_date: boolean }`, `left: number`, `watched: number`, `total: number`, `last_watched_at?: string`. Settings PUT answer is `{"days": integer}`. |
| Permission | No new route. The settings route is owner only. The screen shows Save only for `session.can('owner')`. Non-owners see the read-only line (`tn('watch.split.readOnly', days)`). |
| Scope | Consumes the admin scope row of the settings route. The Up next read keeps its signed-in read scope from phase 2. |
| Part owner | No new route. Uses the `Media` part owner rows from phases 2 and 5. |
| Kid rule | No new route. The show list is already filtered by phase 2. A Kid cannot edit the setting because `session.can('owner')` is false and the route needs the owner. |
| Components and message files | Components `UpNextHero.svelte`, `UpNextFilter.svelte` and `SplitDaysControl.svelte` in `lib/mediafiles`. Messages in `messages/en/watch.json` only. No new message file. |
| Upstream files edited | `lib/mediafiles/index.ts`, `core/parts/table_screens.go` and `phone-audit.spec.ts` exist in upstream 1.4.26. `routes/watch/+page.svelte`, `lib/mediafiles/watch-view.ts`, `messages/en/watch.json`, both new components and the e2e spec are new fork files or were created in phases 3 and 4. `design-system/` and `sk-code--holyarrs/` are fork docs. |
| Conflict on a move to a newer release | `fork/repin.sh` rebases `sofa-time` onto the new release. Keep `lib/mediafiles/index.ts` exports from both sides. The new files avoid most conflicts. If upstream adds a `routes/watch` page, keep the fork page and re-apply any new upstream guards or message keys. Rerun `npm --prefix app/frontend run check`, `test`, `build` and `e2e -- --project=watch` after the rebase. |
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 3, 4 and 5 files and the design system page doc exist. Implementation adds the helper, tests, components, message keys, page wiring and e2e spec, then updates the design system folder and code skill in one commit. Verification runs the frontend checks, `watch` e2e, phone audit, design check and skill contract check.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The desktop header for the most recent show and the grid in two groups with counts. Desktop, and /watch on a phone with View all.
- The Up next page with sort, filter, search and both groups: phone and desktop, with the filter popover and sheet.
- The split days control for the owner and for others, and no search hit.

Examples to learn from, in this folder:

- `context/inspiration/phone/Audible - Library - 02.webp`: state filter chips above the list
- `context/inspiration/phone/Fable - Library - 03.webp`: watch lists grouped by status
- `context/inspiration/phone/Plex - Watchlist - 03.webp`: filter and sort chips above a grid
- `context/inspiration/phone/Apple Podcasts - Switching view to group by show - 02.webp`: a menu that switches grouping and sort
- `context/inspiration/phone/Disney+ - Removing from continue watching - 01.webp`: cards that read time left or Watch Next Episode
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: desktop cards that say why each show is there
- `context/inspiration/desktop/Prime Video - My stuff - 03.webp`: desktop filter chips with the sort on the right
- `context/inspiration/phone/Peacock - Home - 02.webp`: a header that names the exact episode
- `context/inspiration/desktop/Hulu - Home - 01.webp`: a desktop header naming the episode with one button
- `context/inspiration/desktop/Netflix - Home (2) - 01.webp`: a wide hero followed directly by the next row
- `context/inspiration/phone/Plex - Sorting watchlist - 02.webp`: a sort sheet with the active choice marked
- `context/inspiration/desktop/HBO Max - Sorting My List - 02.webp`: a small desktop sort menu with a tick
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Unit tests in `watch-view.test.ts` cover: a show one hour ago is recent, a show 31 days ago is away, a show exactly `days` old is recent under default 30, a missing or invalid date is away, the hero is the newest show even when the list is sorted by name, the hero stays in its group, input order is kept, `parseSplitDays` accepts `1` and `3650` and rejects `0`, `3651`, `1.5`, `-1`, `x` and empty, and `days` below 1 falls back to 30. `filterShows` cases cover name, genre, year, list name, server state and genre choice.

The e2e file `app/tests/upnext/watch-groups.spec.ts` uses `page.route` for `/api/v1/my/up-next`, `/api/v1/settings/up-next`, `/api/v1/auth/me` and the Up next reads. It runs at desktop and phone widths, checks both group headings in the desktop grid and on the Up next page, checks the list view and the phone Watch page have none, checks an empty group is hidden, checks the hero link and that phones have no header, filters and searches the Up next page, saves a new value as owner and sees the groups regroup, and checks a member sees the read-only text with no save button.

Run `(npm --prefix app/frontend run check)` and expect exit 0. Run `(npm --prefix app/frontend run lint)` and expect exit 0. Run `(npm --prefix app/frontend run test)` and expect exit 0. Run `(npm --prefix app/frontend run build)` and expect exit 0. Run `(npm --prefix app/frontend run e2e -- --project=watch)` and expect exit 0. Run `(npm --prefix app/frontend run test:e2e:phone-audit)` and expect exit 0. Run `(node design-system/scripts/check.mjs)` and expect `design check: ok`. Run the skill contract check and the citation checker from the repo root and expect exit 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`specs/008-f03-up-next/005-split-days-setting/`, `003-watch-page-list-view/` and `004-poster-grid-view/` must land first. `specs/002-holyarrs-design-system/` supplies `design-system/scripts/check.mjs` and `capture-screenshots.mjs`. `specs/001-holyarrs-code-skill/` supplies the recipe and reference files. Node and npm from the web app. No new package.
- Later phase `../011-dropped-and-rewatched-shows/` adds the menu to `UpNextHero` and a Dropped section to `/watch/up-next`. Dropped shows are in neither group. A show watched again sorts by its newest play.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: groups use the wrong date boundary, the hero leaves its group, a group heading shows for an empty group, a member or admin can see the save button, a save breaks the grouping, or the phone audit fails. Revert the commits of this phase. The page returns to the flat list from phase 4, `/watch/up-next`, `UpNextHero.svelte`, `UpNextFilter.svelte` and `SplitDaysControl.svelte` are removed, the screen row and the audit entry go, and `lib/mediafiles/index.ts` drops the new export lines. The saved setting row stays in `settings` and is harmless. Recapture the design system pictures if the page doc changes back, and rerun `node design-system/scripts/check.mjs`.
<!-- /ANCHOR:rollback -->

---

---
title: "Implementation Plan: Poster grid view"
description: "Add a PosterCell card and a saved list or grid view switch to the Watch page, with helper tests, a Playwright grid spec, design system page updates and code skill state rules."
trigger_phrases:
  - "poster grid view plan"
  - "watch poster cards plan"
  - "phase 4 poster grid view plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: poster-grid-view

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript, Svelte 5 runes, JSON message files |
| **Framework** | HolyArrs SvelteKit web app, Vitest unit tests, Playwright browser tests, Node design system scripts |
| **Storage** | No table. The view pick is stored on the person's account through `lib/core/views.svelte.ts` key `watch.view` |
| **Testing** | Vitest `watch-view.test.ts`, Playwright `watch-grid.spec.ts` in the `watch` project, phone audit, `check`, `lint`, `test`, `build`, design system `check.mjs` and code skill contract checks |

### Overview
Extend the phase 3 Watch page with a view switch between the list and a poster grid. Add `PosterCell.svelte` in `lib/mediafiles/` and extend `watch-view.ts` with `WatchView` and account-backed view helpers that follow the Calendar pick pattern. The switch beside the sort pill follows the grid and list switch of SoundCloud (Searching liked tracks). The card with a bar and the next episode under the poster follows Hulu (My stuff). Prove the grid, saved pick and phone layout with Vitest and `watch-grid.spec.ts`, then update design system and code skill docs in the same commit.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls app/frontend/src/routes/watch/+page.svelte app/frontend/src/lib/mediafiles/watch-view.ts` prints two paths.
- [ ] `rg -n "'watch.view'" app/frontend/src/lib/core/views.svelte.ts` prints one line.
- [ ] `rg -n "name: 'watch'" app/frontend/playwright.config.ts` prints one line.
- [ ] The Watch design system page and code skill files named in `Files to Change` exist from phases 002 and 003.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0.
- [ ] `(npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run build)` exits 0 from a path without spaces.
- [ ] `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] Docs updated (spec/plan/tasks) and code skill checks pass.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Page with helper module and reusable card part.

### Key Components
- **`app/frontend/src/lib/mediafiles/PosterCell.svelte`**: Renders one show card. Props: `show: UpNextShow`. It shows `lib/ui/Poster`, one link to `/library/{title_id}` around the poster and the show name (the accessible name is `watch.cardAria`, or `watch.cardAriaLast` when no episode follows the next one, so each card is one tab stop), the `watchCode(show)` text with "+{n} left" (the code alone when `leftAfterNext` is 0), a thin progress line on the poster's bottom edge, `ProgressBar` with `progressPercent(show)` and a text line from `watch.progress` with the `aired` count wording from shared decisions section 6 item 34, and the state word from `stateKey(show.next.state)`. It uses the phase 3 `watch.json` keys and the same helpers as `UpNextRow.svelte` for next episode and state. Later phases put buttons on the card, so nothing that can be pressed sits inside the link.
- **Grid layout**: `grid-template-columns: repeat(auto-fill, minmax(168px, 1fr))` from 768 px up, three equal columns below. Cards use `content-visibility: auto`, so a long grid stays quick. While the first read runs, the grid view shows `Skeleton` cards in the same columns. Changing the view reads nothing again, and focus stays on the switch. Error and empty states are the phase 3 ones in both views.
- **`app/frontend/src/lib/mediafiles/watch-view.ts`**: Adds `WatchView = 'list' | 'grid'`, `watchViewKey = 'holyarrs.watch-view'`, `defaultView = 'list'`, `viewFromAddress`, `readView`, `saveView` and `startView`. `readView` checks `views.get('watch.view')` first, then `sessionStorage`, mirroring the storage read in `app/frontend/src/lib/discover/calendar.ts:209-222`. The new `saveView` writes `sessionStorage` like `saveView` at `calendar.ts:224-230` and separately calls `views.set('watch.view', value)`, as `pickView` at `app/frontend/src/lib/discover/calendar-scroll.svelte.ts:331` does. The existing `saveView` in `calendar.ts` writes only `sessionStorage`.
- **`app/frontend/src/routes/watch/+page.svelte`**: Holds `let view = $state<WatchView>(startView(page.url.searchParams.get('view'), readView()))`. A `SegmentedControl` labeled with `watch.viewLabel` offers `grid` and `list`, grid first, with labels `watch.viewList` and `watch.viewGrid`. It sits in `PageHeader` actions on phones and in the controls bar on wide screens, following the Calendar `viewSeg` snippet at `app/frontend/src/routes/calendar/+page.svelte:461-479`. Below 768 px one `IconButton` in the header shows the icon of the other view and switches to it. Below 768 px a `PosterCell` shows only the poster, its progress line and the code with `+{n}`. Choosing a view calls the new `saveView`, which writes `sessionStorage` and calls `views.set('watch.view', value)`.
- **`app/backend/internal/accounts/saved_views.go`**: Adds `"watch.view": true` to `viewNames` at line 26 so `putViews` keeps the key instead of skipping it at lines 90-92. **`saved_views_test.go`**: Adds a case that PUT `/api/v1/my/views` with `{"watch.view":"grid"}` reads back.
- **`app/frontend/src/lib/mediafiles/index.ts`**: Re-exports `PosterCell`, `WatchView` type and the new view helpers. The page imports them through the module index only.
- **`app/frontend/src/lib/core/i18n/messages/en/watch.json`**: Adds `watch.viewLabel`, `watch.viewList`, `watch.viewGrid`, `watch.viewListAria`, `watch.viewGridAria`, `watch.cardNext`, `watch.cardAria` and `watch.cardAriaLast` beside the phase 3 keys, with the texts in the table below. The card's count line is the phase 3 `watch.progress`.
- **`app/tests/upnext/watch-grid.spec.ts`**: Mocks `/api/v1/my/up-next`. Checks grid cards, the view switch, saved pick on reload and in a second browser context, sort order in grid, phone width and right to left.
- **Design system page folder**: `design-system/pages/watch/README.md` records the grid layout, states, controls and the two concept screens `shots/watch-d.jpg` and `shots/watch-p2.jpg`. `design-system/pages/watch/screenshots/` gets real grid pictures from the capture script in `specs/002-holyarrs-design-system/005-capture-screenshots/`.
- **Code skill files**: `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md` gets the `PosterCell` part example. `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` gets the account-saved view pick rule.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Tables for the ten features stay with their owner features in `specs/context/decisions/shared-decisions.md`. This phase defines none and writes none. |
| Table columns and types | None. The only stored pick is the existing person view record through `/my/views`, key `watch.view` with value `'list'` or `'grid'`. `accounts/saved_views.go` allows the key in `viewNames`. |
| Route methods | No new backend or frontend route. The page keeps using `GET /api/v1/my/up-next` and the existing `POST /api/v1/titles/{id}/search` only on the list row from phase 3. The route stays `/watch`. |
| Request and answer fields | Same answer as phase `002-up-next-backend`: `enabled`, `linked`, `days`, `shows[]` with `title_id`, `tmdb_id`, `ref`, `name`, `year`, `poster`, `single_season`, `next{item_id, season, episode, tmdb_season, tmdb_episode, name, air_date, state, keep_up_to_date}`, `left`, `watched`, `total`, `last_watched_at`. The page reads `?view=list|grid` and no other query field. The account view save sends `{ "watch.view": "list" | "grid" }` through the existing views client. |
| Permission | Same as phase 3. `/watch` is for signed-in people. No new permission and no new Download button on cards in this phase. |
| Scope | Same as phase 3. Read for the Up next answer and write for the view pick through `/my/views`. No new scope entry. |
| Part owner | The page screen `/watch` keeps part `Media` from `core/parts/table_screens.go`. `PosterCell` and the helper live in the `mediafiles` frontend module, whose layer is `3` at `structure-graph.ts:10-33`. No new part row. |
| Kid rule | No change. The backend filters Kid titles and the page renders what it receives. Cards show no Download action. |
| Component names | Existing UI parts: `PageHeader`, `SegmentedControl`, `ProgressBar`, `Poster`, `Skeleton`, `Icon`. New part: `PosterCell`. Reused part: `UpNextRow`. Helper: `watch-view.ts`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/watch.json` only. It adds the keys in the table below. No change to `frame.json`. |

### English Texts
| Key | English |
|---|---|
| `watch.viewLabel` | View |
| `watch.viewList` | List |
| `watch.viewGrid` | Posters |
| `watch.viewListAria` | Show as list |
| `watch.viewGridAria` | Show as posters |
| `watch.cardNext` | {code} +{n} |
| `watch.cardAria` | {name}, {code}, {n} left |
| `watch.cardAriaLast` | {name}, {code} |

### View Pick Rules
- `viewFromAddress(v)` returns `'list'` for `list`, `'grid'` for `grid`, and null for any other value.
- `startView(address, remembered)` returns the address value first, then `remembered`, then `defaultView` (`'list'`).
- `readView(store, saved)` returns `saved` when it is `list` or `grid`, else reads `watchViewKey` from `store`. A private window storage failure returns null.
- `saveView(v, store)` writes `store` like the Calendar `saveView` at `calendar.ts:224-230` and separately calls `views.set('watch.view', v)`, as `pickView` at `calendar-scroll.svelte.ts:331` does. The `views` client saves to `/my/views` in the background as `lib/core/views.svelte.ts` shows. The save is kept because `saved_views.go` allows `watch.view` in `viewNames`.
- Both `UpNextRow` and `PosterCell` receive shows after `sortShows` with the saved `watch.sort` pick from phase 3. The grid does not add its own sort.

### Upstream Files and Release Conflict
- Upstream files edited: `app/frontend/src/lib/mediafiles/index.ts`, `app/backend/internal/accounts/saved_views.go`, `app/backend/internal/accounts/saved_views_test.go`.
- Files created or changed in phase 3 are fork-owned and do not conflict with HolyArrs 1.4.26: `routes/watch/+page.svelte`, `lib/mediafiles/watch-view.ts`, `lib/mediafiles/watch-view.test.ts`, `messages/en/watch.json`, `app/tests/upnext/watch-grid.spec.ts`.
- Fork-owned docs edited: `design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`.
- On a move to a newer release, take the upstream `lib/mediafiles/index.ts` and reapply the `PosterCell` and view helper export lines beside the other exports. Reapply the `watch.view` row in `viewNames` at `saved_views.go:26` and its test case. Keep the phase 3 page and helper changes. If upstream changes `lib/core/views.svelte.ts` or `lib/discover/calendar.ts`, re-read the saved pick code and keep `watch.view` through `views.set` and the `viewNames` allowlist.
- If upstream adds a shared card part or changes `ProgressBar` props, reopen those files before resolving `PosterCell.svelte`. Rerun `npm --prefix app/frontend run check`, `lint`, `test`, `build`, the `watch` browser project, the phone audit, `node design-system/scripts/check.mjs` and the code skill checks.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 3 page, helper, `watch.view` name, `watch` Playwright project and docs files. Implementation adds the view helpers and tests, `PosterCell`, the view switch and grid render, exports, messages, the grid browser spec and the design system and code skill updates. Verification runs the frontend checks, `watch` project, phone audit, design system driver and code skill checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The poster grid with next episode, left, bar and server state: three columns on phones with the short card, and desktop.
- The view switch in both states, and loading, empty and error in grid form. Phone and desktop.

Examples to learn from, in this folder:

- `context/inspiration/phone/Hulu - My stuff - 01.webp`: a count badge, a bar and the next episode on one card
- `context/inspiration/phone/Netflix - Home - 04.webp`: a progress line right under the poster
- `context/inspiration/phone/Letterboxd - Category list - 02.webp`: a tight grid with small marks under each poster
- `context/inspiration/phone/Plex - Home - 04.webp`: two short text lines under each poster
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: desktop cards with three text lines for state
- `context/inspiration/desktop/HBO Max - My Stuff (2) - 04.webp`: a desktop grid with a sort control
- `context/inspiration/phone/Letterboxd - Watchlist - 02.webp`: a three column poster grid with one view button
- `context/inspiration/desktop/Prime Video - My stuff - 03.webp`: filter chips and a sort menu above desktop cards
- `context/inspiration/desktop/Disney+ - Browse full catalog - 02.webp`: a bar with time left on desktop cards
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 02.webp`: a card that grows on hover with its actions
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root

| Command | Expected result |
|---|---|
| `npm --prefix app/frontend run check` | Exits 0. |
| `npm --prefix app/frontend run lint` | Exits 0. |
| `npm --prefix app/frontend run test` | Exits 0, including `watch-view.test.ts` and `structure.test.ts`. |
| `go test ./app/backend/internal/accounts -run TestMyViews` | Exits 0. |
| `npm --prefix app/frontend run build` | Exits 0 from a path without spaces. |
| `npm --prefix app/frontend run e2e -- --project=watch` | Exits 0, including `watch-list.spec.ts` and `watch-grid.spec.ts`. |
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

- Phase `specs/008-f03-up-next/003-watch-page-list-view/` for `routes/watch/+page.svelte`, `lib/mediafiles/watch-view.ts`, `UpNextRow.svelte`, `messages/en/watch.json`, the `watch` Playwright project and `/watch` design system page.
- Phase `specs/008-f03-up-next/002-up-next-backend/` for the answer fields read through `watch-view.ts`.
- Existing frontend parts `PageHeader`, `SegmentedControl`, `ProgressBar`, `Poster` and `Skeleton`, plus `lib/core/views.svelte.ts` and `lib/core/format.ts`.
- Design system scripts and page rules from `specs/002-holyarrs-design-system/`.
- Code skill folder `fork/sk-code--holyarrs/` from `specs/001-holyarrs-code-skill/`.
- No new npm package, Go module or database change.
- Later phase `../011-dropped-and-rewatched-shows/` adds a dots menu and the label "Watching again" to the text line of `PosterCell`, outside the card link.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the grid shows wrong next episodes, progress or server state, the saved view pick does not survive reload, cards break on phone or in right to left, or the layout blocks a later phase. Revert the commit or commits of this phase with `git revert <commit>`. Restore the phase 3 page and helper, remove `PosterCell.svelte`, `watch-grid.spec.ts` and the added message keys, remove the new export lines from `lib/mediafiles/index.ts`, and remove the `watch.view` allowlist row and test. No backend, table, migration or stored row changes except the person's `watch.view` pick, which is harmless and can stay. The design system and code skill edits are in the same commits and revert with them.
<!-- /ANCHOR:rollback -->

---

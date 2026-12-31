---
title: "Implementation Plan: Phase 3: your-month-screen"
description: "Add the /profile/viewing SvelteKit page, its rune state, MonthGrid part and day view. They read GET /api/v1/my/month with the browser time zone and render a Monday-first month grid with navigation and clear states."
trigger_phrases:
  - "your month screen plan"
  - "month grid component plan"
  - "month page states and checks plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: your-month-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 runes with SvelteKit 3 |
| **Framework** | SvelteKit app with `#lib` modules and `#lib/ui` parts |
| **Storage** | None of its own. Reads the month route, reads and writes the profile settings. |
| **Testing** | Vitest, Playwright project `month`, phone audit |

### Overview
Build the block Viewing activity once, show it on its own page under Profile and, compact, on the phone profile page. Prove it with unit, browser and design system checks.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run test && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other (SvelteKit page with a rune store and presentational parts)

### Key Components
- **Shaped by**: the Fable profile month calendar and the Hypelist diary grid (day number in every tile, empty days stay quiet), the Apple Music Replay month view (the running month says so in words) and the YouTube Studio video analytics cards (too little data is said in words, not drawn as an empty chart).
- **`month.svelte.ts`**: types `MonthDay`, `MonthTotals`, `MonthTopShow` (with `title_id`, `poster`, `backdrop`), `MonthBusiestDay`, `MonthSummary` (with `top_genre`), `MonthAnswer`, `GridCell`, `DayAnswer`, `DayTitle`, `DayItem`. State `monthState` and `dayState`, helpers `browserTimeZone`, `currentMonth`, `shiftMonth`, `monthLabel`, `monthGrid(month, days)`, `intensityLevel(plays)`, `loadMonth(month, tz)` with a request counter, `loadDay(date, tz)` with its own counter, `moveDay(date, key, rtl, today)` (pure, gives the next date), `resetMonth` on `onSignedOut`, which clears both states.
- **`MonthGrid.svelte`**: props `month`, `days`, `today`, `compact`, `onday: (date: string) => void`, `onmonth: (delta: -1 | 1, focus: string) => void`. A real `<table role="grid">` (so right to left mirrors by itself) with a caption for screen readers holding the month name, column heads from `Intl` `{ weekday: 'short' }`, and one cell per day with `data-date`, `data-level` and hidden text from the day labels below. Number and dots are `aria-hidden`. Each cell holds a `<button>` at least 44 px high whose accessible name is the day label. One button has `tabindex="0"`: today in the current month, else the last day with plays, else day 1, then the last focused one. The keys are those of `DayGrid` in `006/mark-controls-and-sheets`. A day to come has `aria-disabled="true"` and a press does nothing. On level 3 the number uses `--on-accent`, else `--text`. Today has a 2 px `--text` ring, days to come use `--text-muted` on a fainter fill. `intensityLevel` is 0, 1, 2 or 3 for 0, 1, 2 and 3 or more plays. Fills are `color-mix` of `--accent` and `--surface-2`. Compact shows one dot per level instead of the number.
- **`ViewingActivity.svelte`**: prop `compact`. Full: the head, `VisibleTo`, the grid card with arrows and legend, and the panel with its four numbers, estimate line and privacy note. At desktop width the panel stands beside the card, below 768 px under it, and the tiles show dots there. Compact: title, chip, month row with arrows, grid, totals line. States are below. A named Snippet `after` below the block takes the parts of phases 004 and 007.
- **`DayPlays.svelte`**: props `date: string | null`, `tz: string`, `plays: number` (the number on the tile), `monthSource: 'plays' | 'stored'`, `historyEnabled: boolean`, `onclose`, `onstale: () => void`. A `Sheet` from `#lib/ui/Sheet.svelte` with `placement="auto"`, so a centred box on desktop and a bottom sheet on the phone. `ViewingActivity` mounts one for both layouts.
- **`visibility.svelte.ts`**: `loadVisibility()` reads `GET /api/v1/my/profile-settings`. `setActivityVisible(on)` reads it again, then sends `PUT` with `favourites`, `shared_lists`, `totals`, `scores` and `cover` from that fresh answer and `activity: on`. The same setting as Edit profile (shared decisions 32 and 54). State is `unknown`, `private` or `shared`. `resetVisibility` runs on `onSignedOut`.
- **`VisibleTo.svelte`**: desktop pill "Visible to only you" with a lock (`shared`: "Visible to people on this server", no lock) and a menu (`Menu` part) with the two choices, the current one `checked`, and the owner and admin line as a heading. Phone chip "Only you" or "People on this server". The menu is off while saving. While the state is `unknown` the pill is not drawn. A Kid (`session.kid`) gets a plain pill "only you" with no menu and no request.
- **`routes/profile/viewing/+page.svelte`**: renders the block and calls `setTopCrumbs({ href: '/profile', label }, title)` from `#lib/core/top-crumbs.svelte.ts`. `?month=YYYY-MM` opens that month. A missing, bad or future value means the current month. The arrows set it with `replaceState`, so Back leaves the page and reload keeps the month.
- **`ProfileView.svelte`**: at phone width the compact block below My TV shows. At desktop width a `SettingsCard` link to `/profile/viewing`. Choose with a `matchMedia('(max-width: 767px)')` state in an `{#if}`, not with CSS, so the desktop page sends no month request. When movies, shows and music are all off (`partOff` of `lib/mediafiles`), draw neither. `lib/profile` is layer 9 and may import `lib/mediaservers/index.ts`.
- **Shaped by (day view)**: the Fable streak log (a past day is the title and lists what was finished) and the Letterboxd diary rows (day, poster, name).
- **Messages** under `mediaservers.month`: `title`, `subtitle`, `visibleTo`, `onlyYou`, `peopleHere`, `ownersSee`, `notePrivate`, `noteShared`, `previous`, `next`, the rest as the table Words says. English below. Plural keys end in `.one` and `.other` and are chosen with `tn`.
- **Registrations**: `"/profile/viewing": Media` in `screenOwners`, project `month` in `playwright.config.ts`, the page in `phone-audit.spec.ts`. The route map of `013/own-profile-first-cut` already covers `routes/profile`.
- **Design system page**: `pages/viewing-activity/README.md` also describes the day view, its states and its keys. No picture of the concept page shows it.
- **Code skill**: add what the page teaches to `references/recipes/frontend/add-a-page.md`, `references/frontend/routes-and-guards.md` and `references/frontend/testing-and-checks.md`. No recipe per feature (shared decision 76).

### Words

Keys start with `mediaservers.month.`.

| Key | English |
|-----|---------|
| `title` | `Viewing activity` |
| `subtitle` | `What you watched, day by day, from your watch history.` |
| `visibleTo`, `onlyYou`, `peopleHere` | `Visible to`, `only you`, `people on this server` |
| `chipPrivate`, `chipShared` | `Only you`, `People on this server` |
| `ownersSee` | `The owner and admins can still see server playback if it is switched on.` |
| `notePrivate` | `Nobody else sees this page. The owner and admins can still see server playback if it is switched on.` |
| `noteShared` | `People on this server can see your viewing activity. The owner and admins can also see server playback if it is switched on.` |
| `previous`, `next` | `Previous month`, `Next month` |
| `soFar` | `{month} so far` |
| `episodes`, `movies`, `activeDays`, `watchTime` | `Episodes`, `Movies`, `Days with something watched`, `Watch time` |
| `hours`, `underOneHour`, `notKnown` | `{n} h`, `Under 1 h`, `Not known` |
| `estimate` | `Watch time is an estimate.` |
| `legendLess`, `legendMore` | `Fewer`, `3 or more episodes` |
| `dayPlays.one`, `dayPlays.other` | `{date}: {n} play`, `{date}: {n} plays` |
| `dayEmpty`, `dayAhead`, `today` | `{date}: nothing watched`, `{date}: still to come`, `Today` (added before the label of today) |
| `episodeCount.*`, `movieCount.*`, `dayCount.*` | `{n} episode(s)`, `{n} movie(s)`, `{n} day(s)`, one key per form |
| `loading`, `loadFailed` | `Loading your month`, `Could not load this month.` |
| `emptyText` | `Nothing marked as watched in {month}.` |
| `historyOff` | `Reading watch history is off on this server. Only what you mark yourself shows here.` |
| `approxDays` | `Some days come from the last time you watched, so rewatches and exact days may be missing.` |
| `saveFailed` | `Could not save who can see this. Try again.` |
| `day.plays.one`, `day.plays.other` | `{n} play`, `{n} plays` |
| `day.empty` | `Nothing marked as watched on this day.` |
| `day.movie`, `day.times` | `Movie`, `Watched {n} times` |
| `day.episode`, `day.episodeUnknown` | `S{season} E{episode}`, `Episode not known` |
| `day.showAll` | `Show all {n}` |
| `day.moreEpisodes.*`, `day.moreTitles.*` | `and {n} more episode(s)`, `and {n} more title(s)`, one key per form |
| `day.history` | `Open Watched history` |
| `day.noDate` | `Plays without a date are on no day.` |
| `day.approx` | `Some plays come from the last time you watched, so this may not be the only or the right day.` |
| `day.loading`, `day.failed` | `Loading this day`, `Could not load this day.` |
| `noTitle`, `notOnServer` | `Unknown title`, `Not on the server` |

`{date}` is `Intl` `{ weekday: 'long', day: 'numeric', month: 'long' }` with `appLocale()` and `timeZone: 'UTC'`. Watch time shows `summary.about_hours`. With plays and `watch_ms` 0 it shows `notKnown`, with `watch_ms` above 0 and `about_hours` 0 it shows `underOneHour`.

### States

| State | What shows |
|-------|------------|
| First load | Head, then the card with the month name, working arrows and the empty grid of that month. The four numbers are `Skeleton`. |
| Month change | The new grid at once with no counts, numbers as `Skeleton`. A late answer of an older month is dropped. |
| Failed or offline | `LoadError` with `loadFailed` in place of the grid, its retry reloads that month. Head and arrows stay. The panel shows the note only. |
| Month without plays | The grid, the four numbers as zero and `emptyText` under the legend. |
| `history_enabled: false` | `historyOff` under the legend. Plays still show. |
| `exact_days: false` | `approxDays` under the legend. With history off, only `historyOff`. |
| Kid | As anyone, but the plain pill and `notePrivate`. |
| Signed out | State is cleared. |

A screen reader hears the month name (`aria-live="polite"`) after an arrow. The arrows are `IconButton`s named `previous` and `next`. The next arrow is `disabled` on the current month. The page reads again when it opens and when the month changes, so a play marked in another tab shows after that.

### Day view

The heading is the date as `Intl` `{ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }` with `appLocale()` and `timeZone: 'UTC'`, over the date string the server used. Under it stands `day.plays` with `total`.

Each title is a row: poster (`sized(poster, 'poster')`, else `ArtPlaceholder`), name (else `noTitle`), then `notOnServer` when `title_id` is 0.

- Link: `to('/library/' + title_id)` when `title_id` is above 0, else `detailPath(kind, tmdb_id)` from `#lib/core/paths.ts` through `to`, else plain text.
- Movie: `day.movie`, and `day.times` when `plays` is above 1.
- Show: `episodeCount` with `plays`, then one line per item: `day.episode` and the episode name, or `day.episodeUnknown` when `episode` is 0. The first 3 lines show. With more, a button `day.showAll` shows the rest, then `day.moreEpisodes` when `more_items` is above 0.
- Under the rows `day.moreTitles` when `more_titles` is above 0.
- Foot: `day.approx` when `exact_days` is false, `historyOff` when history is off, `day.noDate` always, and the link `day.history` to `/settings/watched-history?month=YYYY-MM`.

No clock time is shown. The sheet scrolls and its head stays.

| State | What shows |
|-------|------------|
| Tile with 0 plays, past day or today | `day.empty`, `day.noDate` and the history link. No request. |
| Loading | Heading and `Skeleton` rows. A late answer of another date is dropped. |
| Failed or offline | `LoadError` with `day.failed`, retry reads the same date. |
| Answer `total` differs from the tile | The answer shows, and `onstale` reads the month again. An answer of 0 shows `day.empty`. |
| Kid | As anyone. |
| Signed out, or the month changes | The sheet closes. |

The zone is `browserTimeZone()`, the same value the month request used.

### Route contract used

| Request | Use |
|---------|-----|
| `GET /api/v1/my/month?month&tz` | Grid, panel, states |
| `GET /api/v1/my/month/day?date&tz` | Day view |
| `GET /api/v1/my/profile-settings` | Current visibility |
| `PUT /api/v1/my/profile-settings` | Change it |

### Grid rules
- Parse the month with `Date.UTC`, back up to Monday with `(getUTCDay() + 6) % 7`, fill whole weeks, format labels with `timeZone: 'UTC'`.
- "Today" is the local date of the browser.

### Upstream files and repin conflict
Upstream files edited: `lib/mediaservers/index.ts`, `messages/en/mediaservers.json`, `table_screens.go`, `playwright.config.ts`, `phone-audit.spec.ts`. On a conflict in `fork/repin.sh`, re-add the lines on the new file and recapture the pictures.

### Data Flow
The page reads `?month` or the current month, calls `loadMonth` with the browser zone and `loadVisibility`. The grid and panel draw from `monthState.answer`. A press sets the chosen date, `DayPlays` calls `loadDay` when the tile has plays and draws from `dayState`.
### Mockups

Round `feature-09` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `014/003`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Viewing activity, month card and panel. States: loading, error with retry, empty month, filled month, history off, exact days missing, past month.
- Day view (dialog on desktop, bottom sheet on the phone). States: loading, error, filled, empty day, many titles with "Show all", a title not on the server.
- "Visible to" menu and privacy note: only you, people on this server, setting unknown, Kid.
- The compact block on the phone profile page and the link card on the desktop profile page.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Hypelist - Diary - 04.webp`: month grid with watched days marked and counts under it.
- `context/inspiration/phone/Fable - Profile (2) - 05.webp`: calendar that marks active days, with month chips.
- `context/inspiration/phone/Letterboxd - Member stats - 03.webp`: big totals as the headline numbers of the month.
- `context/inspiration/phone/Plex - Watch history - 02.webp`: totals above the titles with their dates.
- `context/inspiration/phone/Fable - Editing streaks log - 04.webp`: one date as the title of the day view.
- `context/inspiration/phone/Letterboxd - Diary (profile) - 02.webp`: rows with poster and day number for the day view.
- `context/inspiration/desktop/Netflix - Viewing activity - 02.webp`: plain desktop table of date and title.
- `context/inspiration/desktop/Apple Music - Replay monthly - 03.webp`: month strip and one headline sentence on desktop.
- `context/inspiration/desktop/Spotify - Profile - 03.webp`: an Only visible to you label beside the content.
- `context/inspiration/desktop/YouTube - Video analytics - 05.webp`: cards that say in words when data is missing.
- `context/inspiration/phone/Apple Podcasts - Saved - 02.webp`: empty state with icon, heading and one sentence.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`. Setup confirms the routes and the profile page. Implementation adds state, parts, the day view, page, profile block, messages, tests and docs. Verification runs the frontend checks, browser projects, part check, design system and citation checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from a clone path without spaces. Each exits 0.

- `(npm --prefix app/frontend run test)`, then `check`, `lint`, `build`.
- `(npm --prefix app/frontend run e2e -- --project=month)`: grid, counts, strengths, arrows, the day view and its keys, states, visibility write, Kid, both notes, phone profile block, light, dark, RTL, axe.
- `(npm --prefix app/frontend run test:e2e:phone-audit)`
- `(go test ./app/backend/internal/core/parts)`
- `(node design-system/scripts/check.mjs)`
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .`
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `014/month-read-api`, `006/watched-history-page`, `013/own-profile-first-cut`, `013/my-tv-shows`, `013/profile-edit-view-api`.
- The design system and code skill folders of topics 002 and 001.
- Shared parts `Sheet`, `ArtPlaceholder`, `PageHeader`, `Menu`, `SettingsCard`, `PageLoader`, `LoadError`, `EmptyState`, `Icon`. No new npm package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify line fails, the page shows another person's month after sign-out, or a switch other than Viewing activity changes. Revert the phase commit. No table or migration changes. A visibility the person chose stays in `profile_settings`.
<!-- /ANCHOR:rollback -->

---

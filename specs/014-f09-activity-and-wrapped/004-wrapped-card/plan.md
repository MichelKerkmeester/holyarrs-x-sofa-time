---
title: "Implementation Plan: Phase 4: wrapped-card"
description: "Add a WrappedCard part that renders the monthly summary already returned by GET /api/v1/my/month. Open it from Viewing activity for a finished month, with artwork, five pages and clear empty states."
trigger_phrases:
  - "wrapped card plan"
  - "month summary card plan"
  - "wrapped card states plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: wrapped-card

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6 and Svelte 5 runes |
| **Framework** | SvelteKit, a native `<dialog>` as `routes/library/+page.svelte:286` uses |
| **Storage** | None. Reads `answer.summary` and `answer.totals`. |
| **Testing** | Playwright project `month`, Vitest, check, lint, build |

### Overview
Add the Wrapped view and a button that opens it for a finished month. It takes a heading and a summary, so phase 007 uses it for the year too.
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
- [ ] `(npm --prefix app/frontend run test && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other (presentational Svelte part)

### Key Components
- **Shaped by**: the Spotify Wrapped story viewer (progress bars, one large fact per page, the last page keeps the share actions, taps to move), the Airbuds weekly recap card (the person, three totals and share on one card) and the Apple Music Replay highlight reel. Unlike them no page moves by itself.
- **`WrappedCard.svelte`**: props `{ whose: string; heading: string; summary: MonthSummary; estimated: boolean; actions?: Snippet; onclose: () => void }`. A modal `<dialog>` opened with `showModal()`, full screen at phone width, with `overscroll-behavior: contain`, `aria-labelledby` the heading, and focus on the close button. Each opening starts at page 1. Layout: five bars, `BrandMark` with `wrapped.title`, close button, `whose`, `heading`, the three numbers, the three tiles, the line about history and estimate, and the `actions` Snippet for phase 005. Background `sized(summary.top_show.backdrop, 'backdrop')` under a gradient from `--surface-1`. Poster `sized(summary.top_show.poster, 'poster')`. Both from `lib/core/tmdb-image.ts`, which serves the app's own cached copy, so the browser never calls TMDB and phase 005 can draw them. A picture that fails is removed. State `page`, an index into the list of pages present.
- **Pages**: in this order, each with its own heading, all from the same answer.

| Page | Shows | Left out when |
|------|-------|---------------|
| Overview | name line, month, three numbers, three tiles, footer | never |
| Most watched | large poster, show name, `episodeCount`, `mediaservers.month.notOnServer` | `top_show` is null |
| Busiest day | the date, `busiestPlays` | `busiest_day` is null |
| Top genre | the genre | `top_genre` is `""` |
| Watch time | hours, then `{episodes} and {movies}` | `watch_ms` is 0 |

- **Moving**: the next arrow, `ArrowRight` and a tap on the end half of the card go forward. The previous arrow, `ArrowLeft` and a tap on the start third go back. In right to left the keys and halves mirror. Taps on a button or link do not move. The first page has no previous arrow, the last no next arrow. A polite live line says `pageOf`. The bars are `aria-hidden`: the filled ones are the pages up to the shown one. Nothing animates when motion is reduced.
- **Footer**: `counted`, then `hoursEstimated` when `totals.estimated`. On the phone it stands above the `actions` place, on desktop above the button row. Phase 005 adds the server name sentence.
- **`month.svelte.ts`**: `wrappedHasData(answer, today)` is true when the month is before the month of `today` and (`answer.days.length > 0` or `answer.source === 'stored'`). `busiestDayLabel(date)` uses `Intl.DateTimeFormat(appLocale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })`.
- **`ViewingActivity.svelte`**: button `wrapped.open` when `wrappedHasData`, the line `wrapped.later` for the running month, `whose` from the `display_name` of `GET /api/v1/my/profile`, read once when the view first opens: `wrapped.whose` with it, else `wrapped.mine`. Never `session.s.name`, which is the sign-in name. While that read runs the line is empty.
- **Messages** under `mediaservers.month.wrapped`: `title`, `open`, `later`, `close`, `next`, `previous`, `whose`, `mine`, `pageOf`, `episodes.*`, `movies.*`, `watched`, `hours`, `watchTime`, `both`, `hoursEstimated`, `busiestPlays.*`, `mostWatched`, `busiestDay`, `topGenre`, `topShowPlays.one`, `topShowPlays.other`, `counted`. The words for an unknown title and for a title not on the server are `mediaservers.month.noTitle` and `mediaservers.month.notOnServer` of phase 003 (shared decision 28).

| Key (`mediaservers.month.wrapped.`) | English |
|-----|---------|
| `title`, `open`, `later` | `Wrapped`, `Open {month}`, `Your {month} Wrapped is ready when the month ends.` |
| `whose`, `mine` | `{name}’s month`, `My month` |
| `close`, `next`, `previous`, `pageOf` | `Close`, `Next page`, `Previous page`, `Page {n} of {total}` |
| `episodes.one`, `episodes.other`, `movies.one`, `movies.other` | `episode`, `episodes`, `movie`, `movies` (the word under a number) |
| `watched`, `hours` | `watched`, `{n} h` |
| `mostWatched`, `busiestDay`, `topGenre`, `watchTime` | `Most watched`, `Busiest day`, `Top genre`, `Watch time` |
| `topShowPlays.one`, `topShowPlays.other` | `{n} episode`, `{n} episodes` |
| `busiestPlays.one`, `busiestPlays.other` | `{n} play`, `{n} plays` |
| `both` | `{episodes} and {movies}` |
| `counted`, `hoursEstimated` | `Counted from your watch history.`, `Hours are estimated.` |

`mediaservers.month.noTitle` stands when `top_show.title` is empty.
- **Not on the server**: when `summary.top_show.title_id` is 0, the "Most watched" tile adds `mediaservers.month.notOnServer`. The saved image of phase 005 does not draw it.
- **Code skill**: add what the view teaches to `references/recipes/frontend/add-ui-part.md`. No recipe per feature (shared decision 76).

### Route and answer contract
No new request for the shown month, only `GET /api/v1/my/profile` for the name. Fields used: `month`, `days` length, `source`, `summary.*`, `totals.estimated`. Permission, scope, part and Kid rule are those of the month route.

### Upstream files and repin conflict
Upstream files edited: `lib/mediaservers/index.ts` and `messages/en/mediaservers.json`. Re-add the lines after a conflict and recapture the pictures.

### Data Flow
`monthState.answer` feeds the button and the view. Nothing is fetched on open.
### Mockups

Round `feature-09` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `014/004`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Wrapped view (dialog on desktop, full screen on the phone), all five pages. States: loading, error, filled, a month with a missing fact (page left out), top show not on the server.
- Viewing activity with the "Open {month}" button, and with the line for the running month. Kid when the numbers differ.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Spotify - Watching Spotify Wrapped - 04.webp`: one big fact per page with progress on top.
- `context/inspiration/phone/Spotify - 2025 Wrapped - 04.webp`: one huge number with one line of context.
- `context/inspiration/phone/Spotify - Watching Spotify Wrapped - 06.webp`: short ranked list with thumbnails.
- `context/inspiration/phone/Letterboxd - Year in Review - 07.webp`: a full card for the top title with artwork.
- `context/inspiration/phone/Spotify - 2025 Wrapped - 06.webp`: top genre shown large.
- `context/inspiration/phone/Spotify - Watching Spotify Wrapped - 13.webp`: last page with Share and Replay.
- `context/inspiration/phone/YouTube Music - Recap - 02.webp`: what to say when there is too little data.
- `context/inspiration/desktop/Apple Music - Replay monthly - 03.webp`: desktop recap with a sentence of totals and ranked cards.
- `context/inspiration/desktop/YouTube - YouTube impact 2021 - 01.webp`: three large figures as a recap header.
- `context/inspiration/desktop/YouTube - YouTube impact 2021 - 04.webp`: number cards side by side on a wide screen.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`. Setup confirms phase 003. Implementation adds helpers, view, button, keys, tests and docs. Verification runs the frontend, design system and citation checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from a clone path without spaces. Each must exit 0.

- `(npm --prefix app/frontend run test)` exits 0.
- `(npm --prefix app/frontend run check)` exits 0 with no warnings.
- `(npm --prefix app/frontend run lint)` exits 0.
- `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
- `(npm --prefix app/frontend run e2e -- --project=month)` passes all month cases, including the Wrapped card fields, states, keyboard close, no Save and Share controls, phone, light, dark, RTL and axe.
- `(node design-system/scripts/check.mjs)` exits 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `014/your-month-screen` and `014/month-read-api`.
- The design system and code skill folders.
- `BrandMark`, `Button`, `IconButton` from `lib/ui`. No new npm package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify line fails, the view sends a second month request or shows a made-up name. Revert the phase commit. No table or stored data changes.
<!-- /ANCHOR:rollback -->

---

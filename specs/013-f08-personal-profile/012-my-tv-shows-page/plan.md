---
title: "Implementation Plan: Phase 12: my-tv-shows-page"
description: "Build /profile/shows over the my shows read, with filter, sort, three card forms and Download."
trigger_phrases:
  - "my tv shows page plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 12: my-tv-shows-page

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 with runes, TypeScript |
| **Framework** | HolyArrs frontend, one Go screen owner row |
| **Storage** | None |
| **Testing** | Vitest, Playwright `profile`, phone audit |

### Overview
One read, then filter and sort in the browser.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] The phase 006 route and card and `ProfileDownload.svelte` exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Frontend, parts, design system, phone audit and code skill checks exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin page, module view, pure helpers

### Key Components
- **`routes/profile/shows/+page.svelte`**: calls `setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.myShows.title'))`, draws `PageHeader` with the title and `{n} titles`, on a phone a back `IconButton` to `/profile` before the title (`PageHeader` draws no back control), and renders `ProfileShowsPage`.
- **`ProfileShowsPage.svelte`**: calls `loadMyShows()` once on mount, draws `FilterChips`, the sort `Menu` (the button reads the chosen sort, the menu marks it) and a grid per group. Group and sort are read from the address and written with `replaceState`, so Back leaves the page in one press. An unknown `?group=` means `all` and an unknown `?sort=` means `last`. Changing either makes no new request.
- **`profile-shows-view.ts`**: `countGroups(shows)`, `filterAndSort(shows, group, sort)`, `airWords(upcoming, now, t)`.
- **`ProfileShowCard.svelte`**: gains `layout: 'tile'`. Props `show`. It uses `PosterCard`, `ProgressBar` and, when the next episode is not on the server, `ProfileDownload` (outside the Library) or a link to `/library/{title_id}`. The button is beside the card link, never inside it. Waiting and finished tiles carry no server line, as the picture draws them. The finished check is decoration (`aria-hidden`); the words under the poster say it.

### Rules
- Groups come from the `group` of phase 006, also `dropped`. Section order is In progress, Waiting, Finished, Dropped. `View all` of Dropped works as the one of Finished.
- `airWords`: no `upcoming` or empty `air_day` gives `No date yet`. Else `S{s} E{e}` and `Airs today`, `Airs tomorrow` or `Airs {day month}`, comparing the air day with the viewer's local day.
- Sort `last` orders by `last_watched_at` newest first, `name` by name with `localeCompare`, `left` by `left` ascending. Ties by name. A show whose lookup failed (`total` 0) sorts last under `left`. Sort works inside each section; section order never changes.
- Chip counts are of all shows and do not change with the sort. A chip with 0 stays and its view says `profile.myShows.emptyGroup`.
- `+{n} left` is `left - 1`, the episodes after the next one (`9/36` reads `+26 left`). With `left` 1 the line is the episode code alone.

### Layout
- Desktop: 6 columns, fewer as the width shrinks. Under `All`, when the grid has 6 columns, Waiting has 1 to 4 shows and Finished has at least one, both stand in one row as the picture shows: Waiting takes one column per show, Finished takes the rest and draws that many cards. In every other case each section has its own rows and Finished draws the first 6.
- `View all` stands by the Finished heading when it has more shows than are drawn. It chooses the `Finished` chip and moves focus to it.
- Phone: two columns, sections stacked, Finished cut to 6. The chips scroll sideways in their own row and the page does not.
- Under one chip the section draws all its shows.

### States
- First load: the title, then poster skeletons; no counts and no chips yet.
- Failed first load: `LoadError` with retry. A failed later load keeps what is shown.
- No show at all: `EmptyState` with `empty`, `emptyText` and a link to `/library`. When `enabled` is false the text is `profile.empty.offText`, when `linked` is false `profile.empty.linkText`, the keys of phase 003.
- Two tabs: each mount reads again. No write happens on this page.

### Words

| Key (`profile.myShows.`) | English |
|--------------------------|---------|
| `title` | `My TV shows` |
| `count` / `countOne` | `{count} titles` / `1 title` |
| `sort` | `Sort` (button name for screen readers, followed by the choice) |
| `sortLast`, `sortName`, `sortLeft` | `Last watched`, `Name`, `Episodes left` |
| `all`, `inProgress`, `waiting`, `finished`, `dropped` | `All`, `In progress`, `Waiting`, `Finished`, `Dropped` |
| `waitingTitle` | `Waiting for new episodes` |
| `viewAll` | `View all` |
| `left` / `leftLast` | `{code} +{n} left` / `{code}` |
| `watchedOf` | `{watched}/{total}` |
| `finishedOf` | `{watched} of {total} watched` |
| `airsToday`, `airsTomorrow`, `airs` | `Airs today`, `Airs tomorrow`, `Airs {date}` |
| `noDate` | `No date yet` |
| `empty`, `emptyText` | `No TV shows yet`, `Shows you watch appear here.` |
| `emptyGroup` | `Nothing here right now` |

The episode code is `profile.shows.code` or `codeOne` of phase 006. `On server`, `Not on the server` and `Download` are the keys of phase 006 and 005.

Screens that shaped the choices: Audible (Library, a finished filter with its own empty words), Fable (Library, groups with counts) and Apple Books (Sorting Library, one sort button that names the choice). The HolyArrs picture decides the layout.

### Routes and screen owner
Reads `GET /api/v1/my/shows?tz=` only. Screen `/profile/shows`, owner `Core`.

Upstream files edited: `table_screens.go`, `phone-audit.spec.ts`. Reapply after a release move.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile/shows`, phone and desktop, with chips, sort and every section.
- The sort menu, one chosen chip and the `View all ({n})` link on `/profile`.
- States: loading, load failed, no show, an empty group, a dropped show, a show without a date and a person who may only ask.

Example screens, what to take from each:

- `context/inspiration/phone/Audible - Library - 01.webp`: filter chips, a count and one sort button.
- `context/inspiration/phone/Audible - Library - 03.webp`: an empty filter with its own words.
- `context/inspiration/phone/Netflix - My list (2) - 02.webp`: a dense grid of posters.
- `context/inspiration/phone/Apple Books - Sorting Library - 01.webp`: a sort menu that marks the choice.
- `context/inspiration/phone/Fable - Library - 03.webp`: groups with their counts.
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: cards with the next episode.
- `context/inspiration/desktop/Prime Video - My stuff - 03.webp`: chips at the start and sort at the end.
- `context/inspiration/desktop/HBO Max - Sorting My List - 02.webp`: the open sort menu on desktop.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Vitest covers filter, sort, counts and air words with a fixed clock. `shows.spec.ts` stubs `/my/shows` with the groups of the concept picture and checks chips, sort, cards, Download, `+n` at 27 and 1 left, the shared Waiting and Finished row with 4 waiting and its absence with 5, an unknown `?group=`, loading, empty, failure and the phone grid. Run from the root of the repository.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `013/my-tv-shows`, `013/open-favourites-screen`, `008/dropped-and-rewatched-shows`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the phase commit. The page and the `View all` link go. No data changes.
<!-- /ANCHOR:rollback -->

---

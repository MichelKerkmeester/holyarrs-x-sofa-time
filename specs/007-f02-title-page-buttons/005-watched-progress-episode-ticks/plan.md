---
title: "Implementation Plan: Phase 5: watched progress and server progress"
description: "Add the watched and server progress panel, the next episode rule and watched dates on episode rows."
trigger_phrases:
  - "watched progress episode ticks plan"
  - "title page watched progress plan"
  - "watched and server progress plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: watched-progress-episode-ticks

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, JSON message files |
| **Framework** | SvelteKit web app under `app/frontend` |
| **Storage** | No new table or state file. Client state in feature 1's `plays.svelte.ts` and this phase's `watched.svelte.ts` only |
| **Testing** | Vitest beside each part and `app/frontend/playwright.config.ts` project `titlebuttons` |

### Overview
Add a progress panel above the action row: the watched part from feature 1's per-title answer and the server part from the season summaries. Put the next episode rule in `watched.ts` and date the watched rows. The ticks stay as feature 1 built them.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/frontend/src/lib/discover/TitleHeroActions.svelte && test -f app/frontend/src/lib/shows/SeasonCard.svelte && test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && echo ready` prints `ready`.
- [ ] `rg -q 'GET /api/v1/my/watched/\{kind\}/\{key\}' app/backend/tools/structurecheck/testdata/route-table.txt && echo ready` prints `ready`.
- [ ] `test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ready` prints `ready`.
- [ ] `test ! -e app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte && test ! -e app/frontend/src/lib/mediafiles/EpisodeTick.svelte && echo absent` prints `absent`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=titlebuttons && go test -tags structure ./app/backend/tools/structurecheck && node design-system/scripts/check.mjs) && echo done` prints `done`.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 from the root of the repository.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin presentational components over feature 1's shared store and the existing season summaries.

### Key Components
- **Server counts**: An episode counts as aired when its air day (`air_day`, else the day part of `air_date`) is known and not after today (shared decision 44). `tally` in `shows/show_info.go` sets `aired_in_library` when it counts an aired episode as in the Library. `ShowEpisodeRows` and `OrderEpisodeRows` give `Dropped`, and a dropped episode is not aired. `InfosOf` sums seasons above 0 into `Info.aired` and `Info.aired_in_library`. `AddVersionCounts` reads `dropped_at` too and fills `VersionCounts.aired_in_library`. Nothing is stored: the Library list already reads every episode row once. `library.SeasonCounts` and `arrapi` stay as they are.
- **`TitleWatchedProgress.svelte`**: The watched part reads `Watched {seen} of {aired}` with a bar and, when an episode is left, `Next S2 E4`. It counts aired episodes outside the specials. It shows when the per-title answer holds at least one watched episode, also with watch history off and with no linked account, because own plays stay visible then. It is absent when nothing is watched, when the read fails or answers 404, and on a movie. It calls feature 1's `loadPlays(target)` and reads `playsNow`. It takes the episode list as a prop and matches a watched entry to a listed episode with the same matching feature 1's ticks use (`plays.ts`), so a chosen episode order cannot make the count and the ticks disagree. Write no second matching rule.
- **`TitleServerProgress.svelte`** (in `lib/discover/`): The server part reads `On your server {have} of {aired}` for a show in the Library, with one bar segment per season: full for a season whose aired episodes are all on the server, a moving colour for a downloading season, else empty. Desktop labels the segments `S1` to `S{n}`. While a season downloads it also reads `Season {n} {percent}%`, from the same source as the season card of phase 004. It does not depend on any watched read. Counts come from `owned.show.aired_in_library` and `owned.show.aired`, segments from `owned.show.seasons` (`aired_in_library`, `aired`, `downloading`), regular seasons only, not dropped. The percentage is `seasonPercent(n)` of the lowest downloading season, from phase 004's `title-downloads.svelte.ts`. Without a row, leave the `Season {n}` text out.
- **Panel layout and states**: both parts sit in one card with a divider between them, as in `t-show-d` and `t-show-p`. With one part the card holds that part. With none there is no card. At 767px and narrower the card is full width above the Mark watched row. At 1100px and wider it sits at the end side of the hero, above the season list, and in between it is a full-width row above the buttons. While the watched read runs and the server part shows, the watched part is one skeleton row, so the buttons under it do not jump. It never reads `Watched 0`. A failed read removes the skeleton with no error message. Each bar is a `progressbar` with `aria-valuenow`, `aria-valuemax` and the visible line as its name. The season segments are decoration (`aria-hidden`), with a hidden line `Seasons on your server: {list}` for screen readers. A downloading segment is still under `prefers-reduced-motion`. More than 12 seasons drop the `S{n}` labels and keep the segments.
- **What shaped this**: `t-show-d`, `t-show-p`, `t-after-d` and `t-after-p`. From inspiration: the progress of a show and its next episode named together (Hulu, My Stuff).
- **`watched.ts`**: `titleWatchedTotals` counts watched and aired episodes outside the specials. Aired means an air date on or before the viewer's today, and `watched: true` counts once per episode however many plays it has. The next episode is the first aired, unwatched episode outside the specials in the show's chosen order, taken from the episode list phase 004 loads (the Library episodes for an owned show, else the metadata seasons). `nextEpisode` in `watched.ts` is the only place with this rule. For a show in the Library the total is `show.aired` from the server, so title page and card agree. The whole Library `MyWatched` functions and card counts change in phase 010.
- **`SeasonCard.svelte`, `SeasonFolds.svelte`, `EpisodeList.svelte`**: The season card of the next episode adds `next up E4`, the phone heading reads `Next up S2 E4`, and the next episode row has a `Next up` chip. A watched episode row reads `Watched {date}`, or `Watched today`, from `last_watched_at` on the viewer's clock.
- **Ticks**: The ticks are feature 1's `PlayTick` and `SeasonTick`, which phase 004 keeps. This phase neither mounts nor changes them. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). This phase passes nothing.
- **`TitleHeroActions.svelte` and `TitlePage.svelte`**: Mount both parts above the action row and pass `kind`, `tmdb` and season facts, on both title addresses. `TitlePage.svelte` stays under 800 lines.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. |
| Server fields | `SeasonSummary.aired_in_library`, `VersionCounts.aired_in_library`, `Info.aired`, `Info.aired_in_library`. JSON names as written. |
| Routes | None added. Reads `GET /api/v1/my/watched/{kind}/{key}` (feature 1) and `GET /api/v1/downloads/view` (existing). |
| Watched answer | `kind`, `key`, `in_library`, `title_id` and `episodes[]` with `season`, `episode`, optional `tmdb_season` and `tmdb_episode`, `watched`, `hidden`, optional `last_watched_at`, `source`, `synced`, optional `play_id`. |
| Kid rule | Feature 1 answers 404 for a title a Kid may not see, and the watched part is then absent. |
| Message files | `messages/en/mediafiles.json` (`mediafiles.titleWatched.*`) and `messages/en/discover.json` (`discover.serverProgress.*`). |

### Data Flow
`TitleHeroActions` mounts both parts. The watched part reads feature 1's cache, the server part reads the season summaries and the download rows. A write in phase 6 goes through feature 1's store, so progress, `next up` and dates update together.

### Upstream Files and Release Moves
Upstream files edited: the five Go files of the counts, `openapi.json`, `core/types.ts`, `TitlePage.svelte`, `watched.ts`, `mediafiles/index.ts`, `SeasonFolds.svelte`, `EpisodeList.svelte` and the two message files. On a release move with `fork/repin.sh`, keep the new upstream code and re-apply the small mounts and props.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the predecessor files, feature 1 route and shared parts, and target docs. Implementation adds the helpers, the two progress parts, the next words and dates, message keys and browser checks. Verification runs the checks, updates the design system folder and code skill in one task, then runs the design system and citation checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The progress panel: watched and on your server with season segments, partly and fully watched, a season downloading. Phone and desktop.
- The next up season card, heading and episode row, and watched rows with their date. Phone and desktop.
- A show outside the Library, the panel absent with nothing watched, and watch history off.

Examples to learn from, in this folder:

- `context/inspiration/phone/Disney+ - Episodes - 02.webp`: progress lines under episode pictures
- `context/inspiration/phone/Hulu - Watching an episode - 02.webp`: rows labelled Watching and Up next
- `context/inspiration/desktop/Netflix - Show detail (2) - 05.webp`: a thin watched line under each desktop row
- `context/inspiration/phone/Netflix - Show detail - 05.webp`: the next episode named under the main button with its bar
- `context/inspiration/phone/Hulu - TV series detail - 04.webp`: a resume button that names the episode
- `context/inspiration/phone/Apple TV - TV show detail - 03.webp`: a progress pill with a tick beside it
- `context/inspiration/phone/Peacock - TV Show detail - 02.webp`: season and episode facts above the button
- `context/inspiration/desktop/HBO Max - Show details - 03.webp`: a desktop header whose button names the next episode
- `context/inspiration/phone/Hulu - My stuff - 01.webp`: a card that counts unwatched and names where to start
- `context/inspiration/desktop/HBO Max - My stuff - 03.webp`: a desktop row with a bar and code under each card
- `context/inspiration/phone/Letterboxd - Marking a film as watched - 04.webp`: a plain line that says you have watched it
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run the web commands from the repository root, from a clone path without spaces.

| Command | Expected result |
|---|---|
| `(go test ./app/backend/internal/shows ./app/backend/internal/arrapi ./app/backend/internal/library)` | Exits 0. |
| `(npm --prefix app/frontend run build)` | Exits 0. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run test)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=plays)` | Exits 0. |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | Exits 0. |
| `(node design-system/scripts/check.mjs)` | Exits 0. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0 from the root of the repository. |
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/` for `SeasonCard.svelte`, `SeasonFolds.svelte`, episode row slots and the extracted hero actions component.
- `specs/006-f01-watched-history/004-personal-plays-api/` for `GET /api/v1/my/watched/{kind}/{key}`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for the merged per-episode answer fields, dates, source, synced, hidden and play id.
- `specs/006-f01-watched-history/006-episode-tick/` for feature 1's shared `plays.ts` and `plays.svelte.ts`, which phase 004 keeps mounted.
- `specs/002-holyarrs-design-system/` for page docs, screenshots, `pictures.json` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for the general UI part recipe.
- Node, npm, `rg`, Vitest, Playwright and `bash` as the tools that run the Verify lines. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: progress shows a wrong count, `next up` or a date lands on the wrong episode after an order change, the file size cap fails, or `node design-system/scripts/check.mjs` or the title page browser project fails. Revert the phase commit or commits in `sofa-time` with `git revert <commit>` and rebuild the web app. No table, route, permission or stored row changes, so no data rollback is needed. On sign out feature 1's client state resets, and a reload drops any stale per-title answer.
<!-- /ANCHOR:rollback -->

---

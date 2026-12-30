---
title: "Implementation Plan: Phase 10: level-and-badges"
description: "Level and badge rules on the server, one read route, a card on /profile, a page at /profile/badges and the level for others."
trigger_phrases:
  - "level and badges plan"
  - "profile level rules plan"
  - "phase 10 level and badges plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: level-and-badges

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, Svelte 5 with runes, TypeScript |
| **Framework** | HolyArrs modules `mediaservers`, `requests`, `mediafiles` and the frontend `profile` module |
| **Storage** | None in this phase |
| **Testing** | Go tests, Vitest, Playwright `profile`, phone audit |

### Overview
The server works out the counts, the level and the badges. The rules live in one Go file, so phase 013 can date them from the plays and another person's level needs no second copy. The app only draws.

This phase has more than 25 files. Build it in two commits, each with its own checks: first the server (rules, route, level for others, 18 files), then the screens and documents.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ProfilePlays`, `TotalsOf`, `ShowsOf`, `FavouritesOf`, `RatingsForProfile`, `user_lists` and the other-person route exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Go, frontend, phone audit, structure, design system and code skill checks exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Server-side rules, thin Svelte views

### What Sofa Time shows

Read on 2026-12-30. Sofa Time is another app. We copy no name, text or picture of it.

| Point | What was found | Source |
|-------|----------------|--------|
| Level on the profile | A row with a lightning sign, `Level 26: Exceptional`, a `Share` line and a ring that shows progress, above Stats. The example person has 16.4K episodes and 1.8K movies. | Press kit of the maker, `https://sofatime.app/press/`, picture `Sofa-Time-Android-Profile-and-Stats.png`. It is promotional art with a made-up person, so the numbers may not be a real case. |
| Badges | Badges are earned for watching and for making lists. | A user review quoted on `https://apps.apple.com/us/app/sofa-time-tv-show-tracker/id1491037404` |
| Changes | Release notes say all achievements were redesigned, and that the profile takes badges and effects. | Same App Store page, and `https://play.google.com/store/apps/details?id=com.theclashsoft.sofatime` |
| Names of the other levels and their signs | Not found. | UNKNOWN |
| Families of badges | Only watching and lists are named. | UNKNOWN beyond that |
| How the level grows | Not found. A guess: it grows with watched episodes and movies and slows down, because 16.4K episodes give only level 26. | Guess |
| What happens at a new level or badge | Not found. A guess: a celebration on screen, and `Share` on the level row suggests it can be shared. | Guess |

### Level

Points = `episodes + 2 * movies`. `episodes` counts different episodes outside season 0, `movies` different movies, as `TotalsOf` counts them. The level is the number of thresholds that are at most the points. Level 50 is the top. The percent is `floor((points - t[level]) / (t[level+1] - t[level]) * 100)`, and 100 at level 50. The list is written out in `level_rules.go`, so no floating point decides a level. It was made with `floor(2.4 * (level - 1) ^ 2.7)`.

| Levels | Points needed for each |
|--------|------------------------|
| 1-10 | 0, 2, 15, 46, 101, 185, 302, 459, 658, 905 |
| 11-20 | 1202, 1555, 1967, 2442, 2983, 3594, 4278, 5039, 5880, 6805 |
| 21-30 | 7816, 8916, 10110, 11399, 12787, 14277, 15872, 17574, 19388, 21315 |
| 31-40 | 23358, 25520, 27804, 30213, 32749, 35415, 38214, 41148, 44220, 47433 |
| 41-50 | 50789, 54290, 57940, 61741, 65695, 69804, 74072, 78501, 83092, 87849 |

Examples:

| Episodes | Movies | Points | Level | Percent |
|----------|--------|--------|-------|---------|
| 0 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 1 | 50 |
| 0 | 1 | 2 | 2 | 0 |
| 24 | 3 | 30 | 3 | 48 |
| 100 | 10 | 120 | 5 | 22 |
| 500 | 50 | 600 | 8 | 70 |
| 1,000 | 100 | 1,200 | 10 | 99 |
| 1,204 | 186 | 1,576 | 12 | 5 |
| 2,500 | 250 | 3,000 | 15 | 2 |
| 5,200 | 540 | 6,280 | 19 | 43 |
| 10,000 | 900 | 11,800 | 24 | 28 |
| 16,400 | 1,800 | 20,000 | 29 | 31 |
| 50,000 | 3,000 | 56,000 | 42 | 46 |

### Level names and signs

Signs are existing names of `lib/ui/Icon.svelte`. No new icon.

| Levels | Key (`profile.level.rank.`) | English | Sign |
|--------|------------------------------|---------|------|
| 1-2 | `opening` | `Opening scene` | `play` |
| 3-5 | `curious` | `Curious eye` | `eye` |
| 6-8 | `regular` | `Regular` | `coffee` |
| 9-11 | `wanderer` | `Story wanderer` | `compass` |
| 12-14 | `marathoner` | `Marathoner` | `clock` |
| 15-18 | `nightOwl` | `Night owl` | `moon` |
| 19-23 | `projectionist` | `Projectionist` | `film` |
| 24-29 | `archivist` | `Archivist` | `library` |
| 30-39 | `lighthouse` | `Lighthouse` | `sun` |
| 40-50 | `constellation` | `Constellation` | `star` |

### The 60 badges

Id is `{family}.{goal}`. The title key is `profile.level.badge.{family}.{goal}`, the line key `profile.level.line.{family}` with `{goal}` and a `One` form. Pictured badges keep the words of the concept page.

| Family | Goals and titles | Line | Count |
|--------|------------------|------|-------|
| `episodes` | 1 `Pilot light`, 25 `Settling in`, 100 `Triple digits`, 250 `Season ticket`, 500 `Deep cushion`, 1000 `1,000 episodes`, 2500 `Well-worn sofa`, 5000 `Five thousand club`, 10000 `Ten thousand tales`, 20000 `No end credits` | `{goal} ticks` | 10 |
| `movies` | 1 `First reel`, 10 `Ten tickets`, 25 `Back row`, 50 `Half a hundred`, 100 `100 movies`, 250 `Film club`, 500 `Picture palace`, 1000 `Thousand screens`, 2000 `Endless reel` | `{goal} ticks` | 9 |
| `started` (different shows with a watched episode) | 1 `New world`, 5 `Five doors`, 25 `Channel hopper`, 50 `Fifty stories`, 100 `Open mind`, 250 `Every channel` | `Started {goal} shows` | 6 |
| `finished` (finished shows of My TV shows) | 1 `Whole show`, 5 `Closer`, 10 `Full circle`, 25 `No loose ends`, 50 `Finale regular`, 100 `Every last one` | `Finished a whole show` for 1, else `Finished {goal} shows` | 6 |
| `again` (rewatches) | 1 `Seen it again`, 10 `Old favourite`, 50 `Comfort viewing`, 100 `Knows the lines`, 500 `On a loop` | `First rewatch` for 1, else `{goal} rewatches` | 5 |
| `scores` | 1 `First verdict`, 10 `Has opinions`, 50 `Fair judge`, 100 `100 scores`, 250 `Sharp critic`, 1000 `The last word` | `{goal} titles rated` | 6 |
| `lists` (own lists, without the Watchlist) | 1 `First shelf`, 3 `List maker`, 10 `Curator`, 25 `Librarian` | `Made {goal} lists` | 4 |
| `favourites` | 1 `First heart`, 10 `Big heart`, 25 `Hall of fame` | `{goal} favourites` | 3 |
| `hours` | 10 `Warming up`, 100 `Four days in`, 500 `Three weeks deep`, 1000 `Thousand hours`, 2500 `A season of your life`, 5000 `Half a year` | `{goal} hours watched` | 6 |
| `months` (different months with a dated play, gaps allowed) | 1 `On the calendar`, 6 `Half year of stories`, 12 `All seasons`, 36 `Three years on`, 60 `Long memory` | `Watched in {goal} months` | 5 |

The `months` family counts months in any order. A missed month costs nothing, so it is no streak.

### Key Components
- **`mediaservers/level_rules.go`**: `LevelFor(episodes, movies int) Level` with `Level{Level, Next, Points, Percent int, Rank string}`. `Badges` is the table of 60. `BadgesFor(c LevelCounts) []Badge` with `Badge{ID, Family string, Goal, Current int, Earned bool}`.
- **`mediaservers/level_counts.go`**: `func (h *Handlers) countsOf(ctx, userID, max, before) (LevelCounts, []keptPlay, error)`. Plays come from `keptPlays`, finished shows from `ShowsOf` entries with `group` `finished`, favourites from `mediafiles.FavouritesOf`, scores and lists from the field `h.LevelExtras(ctx, userID) (requests.LevelTimes, error)`, wired in `cmd/holyarrs/routes.go` because `mediaservers` sits below `requests`. `LevelTimes` holds `Scores []string` (the `UpdatedAt` of `RatingsForProfile`) and `Lists []string` (`created_at` of own lists with `kind` other than `watchlist`). A part that fails leaves its families out and sets `Partial`.
- **`keptPlays`**: `func (h *Handlers) keptPlays(ctx, userID, max, before) ([]keptPlay, error)`, a `ProfilePlay` with its running minutes, `Hidden` rows and titles above the Kid limit removed. `TotalsOf` is rewritten on top of it and keeps its tests.
- **`ProfileLevelCard.svelte`**: props `level`, `href?`. Sign in a round accent tile, `Level {n} · {name}`, `ProgressBar` with the label `{percent}% of the way to level {next}`, and `{earned} / 60` with a small `star` icon. With `href` the whole card is one link.
- **`ProfileBadges.svelte`**: no props. Loads once and draws the blocks.

### Route

| Field | Value |
|-------|-------|
| Method and path | `GET /api/v1/my/level` |
| Permission, scope, part | `NeedSignedIn` (`accounts/scopes_level.go`), `read`, `Media` (`core/parts/table_fork.go`), closed to plugins |
| AI key group | `see`, because it only reads |
| Answer | `level`, `next`, `points`, `percent`, `rank`, `earned`, `total` (60), `partial`, `badges[]` of `id`, `family`, `goal`, `current`, `earned` |
| Kid rule | Own only. Counts use the Kid limit and hidden parts like the totals |

`GET /api/v1/users/{id}/profile` gains `level?: {level, percent, rank}`. `mediafiles.Handlers` gets `ProfileLevel func(episodes, movies int) (level, percent int, rank string)`, called with the delayed totals the route already reads (shared decision 81).

### Views and states

- `/profile`: the card stands first in the card row, before the totals. It reads `/my/level` on its own. Loading: a skeleton card. Failed: no card on `/profile`, `LoadError` with retry on `/profile/badges`. No badge: `0 / 60`.
- `/profile/badges`: `setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.level.title'))`, a back button on a phone. Card with `Level {n}, {name}` and `{percent}% of the way to level {next}`, and `Top level reached` at 50. Then `Almost there` or `First up` (three columns on desktop, two on a phone; badge title, bar, `{current} of {goal}`), then `Earned, {n} of 60`, then `All badges`, a button that opens the ten families with all 60, each earned or with `{current} of {goal}`.
- `Earned` order: the highest earned badge of each family in the order episodes, movies, again, finished, scores, lists, hours, favourites, started, months, then the others in the same order, highest first. The first row then reads like the picture.
- Partial: the line `Some badges could not be counted just now.` shows and `of 60` is hidden.
- Watch history off with no plays: level 1, 0 percent.
- Other profile: one line in the totals block, sign, `Level {n} · {name}` and a small bar.
- Right to left: `ProgressBar` already mirrors. Numbers use the grouping of the app language.

### Words

| Key (`profile.level.`) | English |
|------------------------|---------|
| `title` | `Level and badges` |
| `short`, `long` | `Level {n} · {name}`, `Level {n}, {name}` |
| `toNext`, `top` | `{percent}% of the way to level {next}`, `Top level reached` |
| `count`, `countLabel` | `{earned} / 60`, `{earned} of 60 badges` |
| `almost`, `first`, `earned`, `earnedPlain` | `Almost there`, `First up`, `Earned, {n} of 60`, `Earned` |
| `progress` | `{current} of {goal}` |
| `all`, `open` | `All badges`, `Not yet` |
| `noneEarned` | `Your first badge is one movie or episode away.` |
| `partial` | `Some badges could not be counted just now.` |
| `family.{family}` | `Episodes`, `Movies`, `Shows started`, `Shows finished`, `Watched again`, `Scores`, `Lists`, `Favourites`, `Hours`, `Months` |

The rank, badge title and line keys are in the tables above.

Screens that shaped the choices: Audible (Listening level, one ladder with the next step; Badge collection), Apple Music (Milestones, earned in colour and open in grey) and Goodreads (Achievement detail, one title and one line). The HolyArrs pictures decide the layout.

Upstream files edited: `routes.go` of `mediaservers` and `cmd`, `table_screens.go`, `plugin_scopes.json`, `openapi.json`, `route-table.txt`, `api-routes.md`, `route-groups.txt`, `phone-audit.spec.ts`. Regenerate the generated files after a release move.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- The level card on `/profile`, phone and desktop.
- `/profile/badges` with Almost there, Earned and all 60 open, phone and desktop.
- The level on the profile of another person.
- States: loading, load failed, level 1 with no badge, level 50, a long level name, a Kid and counts that are partial.

Example screens, what to take from each:

- `context/inspiration/phone/Audible - Listening level - 02.webp`: named levels with what is still to go.
- `context/inspiration/phone/Audible - Badge collection - 03.webp`: a grid of 3 across with names.
- `context/inspiration/phone/Audible - Badge collection - 05.webp`: one badge opened with what earns it.
- `context/inspiration/phone/Apple Music - Milestones - 02.webp`: earned badges with their date.
- `context/inspiration/phone/Goodreads - Achievement detail - 03.webp`: progress towards one badge.
- `context/inspiration/phone/Goodreads - Challenge detail - 01.webp`: a bar with percent and count.
- `context/inspiration/desktop/Apple Music - Milestone detail - 02.webp`: earned in colour and open ones in grey.
- `context/inspiration/desktop/Twitch - Achievements - 02.webp`: groups that open and close.
- `context/inspiration/desktop/Twitch - Achievements - 03.webp`: almost there rows with a count.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`: the server first, then the screens.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Go tests cover the threshold table, every example row, the 60 badges, counts from own, synced and imported plays, watch history off, a Kid, a failed extra and the view of another person. Vitest covers the near and Earned order. Playwright stubs `/my/level` and checks the card, the page and its states. Run from the root of the repository.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `006/synced-join-and-dedupe`, `009/list-tables-store`, `012/ratings-table-store`.
- `013/profile-tables-cleanup`, `013/own-profile-first-cut`, `013/my-tv-shows`, `013/profile-edit-view-api`, `013/see-it-as-others`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the phase commits. The route, the card, the page and the level line go. No data changes.
<!-- /ANCHOR:rollback -->

---

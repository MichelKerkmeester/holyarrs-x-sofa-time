---
title: "Implementation Plan: Phase 11: aired-count-home-calendar"
description: "Home, Calendar, the request window, the season tools and the AI tool list count aired episodes, and the old-app answers stay as they are."
trigger_phrases:
  - "aired count home calendar plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: aired-count-home-calendar

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, TypeScript, Svelte 5, JSON message files |
| **Framework** | HolyArrs server and SvelteKit web app |
| **Storage** | No table and no migration. Counts are read |
| **Testing** | Go tests, Vitest, design system check |

### Overview
Add the aired counts beside the old counts in the home and calendar answers, and switch the screens to them. Pin the old-app values with a test before the change.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `rg -q 'airedInLibrary' app/frontend/src/lib/mediafiles/library-state.ts && echo ready` prints `ready`.
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(make test && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build) && echo done` prints `done`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
New counts beside old

### Key Components
- **`discover/home_aired.go`**: `homeAiredCounts(ctx, db, where string, args []any, nowStr string) (aired, onDisk int, nextAir string, err error)`. It joins `titles`, season `parts` with `number > 0` and `dropped_at IS NULL`, episode `items` with `dropped_at IS NULL`, the main version, `slots` and `files`, with the caller's `where` and `t.kind = 'show'`. `aired` counts an episode whose air day (`air_day`, else the day part of `air_date`) is known and not after today (shared decision 44). `nextAir` is the earliest later air day. `onDisk` counts those with `f.state = 'present'` and a slot state other than `not_out_yet`, `wanted` and `chosen`, the same rule as `tally` in `shows/show_info.go`. `nextAir` is the smallest later `air_date`.
- **`discover/home.go`**: `homeLibraryKind` gets `Aired int json:"aired"` and `AiredOnDisk int json:"aired_on_disk"`, filled for `show`. `homeLibraryCountsWithNextAir` calls the new function and keeps the earlier of the two next air dates.
- **`library/calendar.go`**: `CalendarEntry` gets `SeasonAired int json:"season_aired,omitempty"` and `SeasonAiredHave int json:"season_aired_have,omitempty"`. Both season count queries add two sums with today, by the air day rule above. `addSeasonCounts` keeps its signature. The old-app calendar (`arrapi/lists.go:245`) does not read these fields.
- **`ai/tools_lists.go`**: the `pick` call at the show list adds the two names.
- **`home.ts`**: for `show`, `items` and `on_disk` of the tile come from `aired` and `aired_on_disk`. `all` stays the largest of that total and the sum of the three segments.
- **`calendar-captions.ts`**: `seasonCount` follows REQ-004.
- **`SeasonToolsSheet.svelte`**: counts episodes whose air day is known and not after today, and of those the ones with a file row.

### Routes
None added. `GET /api/v1/home` and `GET /api/v1/calendar` gain fields. Permission, scope, part owner and Kid rule stay.

### States and screens
Home and Calendar keep their loading, empty and error states. A missing field reads as 0 and the calendar then shows no season words. The phone tile and the desktop tile show the same text, which may wrap on the phone.

### Messages (English)

| Key | Text |
|---|---|
| `home.airedEpisode` | `{n} aired episode` |
| `home.airedEpisodes` | `{n} aired episodes` |
| `discover.calendarCaptions.seasonHave` (changed) | `{have} of {total} aired in the Library` |
| `discover.calendarCaptions.seasonAiredFull` | `All {total} aired episodes in the Library` |
| `shows.tools.onDisk` (changed) | `{have} of {all} aired episodes on disk` |

### Upstream Files and Release Moves
All edited files except `home_aired.go` and its test are upstream files. On a conflict in `fork/repin.sh`, keep the upstream code and add the fields again.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The Home TV tile with its counts and bar, also with 0 aired episodes. Phone and desktop.
- Calendar entries with each season wording. Phone and desktop.
- The request window with complete and incomplete seasons, and the season tools line. Phone and desktop.

Examples to learn from, in this folder:

- `context/inspiration/phone/YouTube TV - Scheduled recordings - 02.webp`: entries grouped by day with a state word
- `context/inspiration/phone/Netflix - Coming soon - 01.webp`: a date rail beside each coming title
- `context/inspiration/phone/Plex - Upcoming airings - 03.webp`: a plain list of airings with episode codes
- `context/inspiration/desktop/Twitch - Stream schedule - 02.webp`: a desktop week of dated entries
- `context/inspiration/desktop/Apple Music - Nearby concerts - 02.webp`: dated desktop rows in compact columns
- `context/inspiration/phone/Netflix - Home - 04.webp`: cards with a bar that shows how much is done
- `context/inspiration/phone/Plex - Home - 05.webp`: a row of cards with a short progress line
- `context/inspiration/desktop/Netflix - Home (2) - 01.webp`: a desktop home with a shelf under the hero
- `context/inspiration/phone/YouTube TV - Show detail - 04.webp`: upcoming episodes marked apart from aired ones
- `context/inspiration/phone/Hulu - Changing season - 02.webp`: seasons listed with their episode counts
- `context/inspiration/desktop/Netflix - Filtering episodes - 02.webp`: a season menu that shows the episode count of each
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Write `TestOldAppCountsUnchanged` in `arrapi/aired_unchanged_test.go` in phase 005 first. It uses one show with missing, unaired, special and unkept episodes and fixes the season and series statistics as numbers. This phase only runs it.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `007/aired-count-everywhere` and `007/watched-progress-episode-ticks`.
- `002/maintenance-release-gate` for the design system Refresh step.
- `005/fork-feature-commands`, the groundwork of the command line program (shared decision 117).
- Go, Node, npm. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a count differs from the Library, an old-app test fails or the home page is slow. Run `git revert <phase commit>`, then rebuild. No data changes. The new answer fields disappear with the revert.
<!-- /ANCHOR:rollback -->

---


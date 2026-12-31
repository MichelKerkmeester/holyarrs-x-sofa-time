---
title: "Feature Specification: Phase 5: watched-progress-episode-ticks"
description: "Show watched progress and server progress on the title page, the next episode, and the watched date on episode rows."
trigger_phrases:
  - "watched progress episode ticks"
  - "title page watched progress"
  - "watched and server progress"
  - "phase 5 title page buttons"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: watched-progress-episode-ticks

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 5 of 11 |
| **Predecessor** | 004-season-cards-episode-rows |
| **Successor** | 006-mark-watched-sheet |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `app/tests/discover/title-page-buttons.spec.ts` covers progress and watched dates, and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Show the progress panel (watched and on your server), the next episode and the watched date on episode rows. Add no mark action, no write call, no list or heart button and no backend route or table. This phase does add the aired counts to the show and season answers, because the server part needs them (shared decision 103). The ticks are feature 1's `PlayTick` and `SeasonTick`, which phase 004 keeps. This phase neither mounts nor changes them. `PlayTick` takes the optional prop `episodes` (`PlayEpisode[]` of the season with `air_day`) and reads them itself when it is absent (shared decisions section 7 item 79). This phase passes nothing.

**Dependencies**:
- `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/` for `SeasonCard.svelte`, `SeasonFolds.svelte`, the loaded episode list, the feature 1 ticks and the hero actions component.
- `specs/006-f01-watched-history/004-personal-plays-api/` for `GET /api/v1/my/watched/{kind}/{key}`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for the merged per-episode answer with date, source, synced, hidden and play id fields.
- `specs/006-f01-watched-history/006-episode-tick/` for feature 1's shared `plays.ts` and `plays.svelte.ts`.
- `specs/002-holyarrs-design-system/` for the title page README, screenshots, `pictures.json` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`.

**Deliverables**:
- The fields `aired` and `aired_in_library` on the show, its seasons and its version counts. Phases 010 and 011 and every other topic read these.
- `TitleWatchedProgress.svelte` and `TitleServerProgress.svelte` with their Vitest tests.
- `titleWatchedTotals` and `nextEpisode` in `watched.ts`.
- The next episode words and the watched date on season cards and episode rows.
- English message keys, browser coverage, the design system page and the code skill recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The title page shows no progress at all. The watched read behind `watched.ts` returns counts for the whole Library by title id, so the page cannot say how many episodes of a show a person watched, which one is next, or when one was watched. It also does not say how much of the show is on the server.

### Purpose
Show watched progress and server progress side by side, name the next episode and date each watched row.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
Run from the repository root.

```text
$ rg -n "export type MyWatched|export type WatchedMark|my/watched|TitleWatchedProgress|PlayTick" app/frontend/src/lib/mediafiles/watched.ts app/frontend/src/lib/mediafiles/watched.svelte.ts app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/shows/SeasonFolds.svelte
app/frontend/src/lib/mediafiles/watched.svelte.ts:17:		watchedNow.ix = watchedIndex(await api.get<MyWatched>('/my/watched'));
app/frontend/src/lib/mediafiles/watched.ts:3:// GET /my/watched: the person's watched movie ids and, per show id and season number, how many episodes they watched.
app/frontend/src/lib/mediafiles/watched.ts:4:export type MyWatched = { enabled: boolean; linked: boolean; movies: number[]; shows: Record<string, Record<string, number>> };
app/frontend/src/lib/mediafiles/watched.ts:7:export type WatchedMark = { state: 'watched' | 'partly'; seen: number; of: number };
$ rg -n "library\.SeasonCounts|AiredInLibrary|aired_in_library" app/backend/internal
app/backend/internal/arrapi/shows.go:180:	counts, err := library.SeasonCounts(ctx, h.Store.Read(), ids, h.now())
```

The first command finds only the whole Library count read and no per-title read, progress component or episode tick. The second shows that no count of aired episodes with a file exists, and that the old-app API has its own count.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- The watched part reads `Watched {seen} of {aired}` with a bar and, when an episode is left, `Next S2 E4`. It counts aired episodes outside the specials. For a show in the Library `{aired}` is `show.aired`, the number the Library card uses, and `{seen}` is never larger. It shows when the per-title answer holds at least one watched episode, also with watch history off and with no linked account, because own plays stay visible then. It is absent when nothing is watched, when the read fails or answers 404, and on a movie.
- The server part reads `On your server {have} of {aired}` from `show.aired_in_library` and `show.aired` for a show in the Library, with one bar segment per season: full for a season whose aired episodes are all on the server, a moving colour for a downloading season, else empty. Desktop labels the segments `S1` to `S{n}`. While a season downloads it also reads `Season {n} {percent}%`, from the same source as the season card of phase 004. It does not depend on any watched read.
- The next episode is the first aired, unwatched episode outside the specials in the show's chosen order, taken from the episode list phase 004 loads (the Library episodes for an owned show, else the metadata seasons). `nextEpisode` in `watched.ts` is the only place with this rule. The season card of the next episode adds `next up E4`, the phone heading reads `Next up S2 E4`, and the next episode row has a `Next up` chip.
- A watched episode row reads `Watched {date}`, or `Watched today`, from `last_watched_at` on the viewer's clock.
- Read the per-title answer through feature 1's shared `plays.ts` and `plays.svelte.ts`. Add no second client or per-title state file.
- Add the server counts (shared decisions 44 and 103). `aired` counts an episode when its air day (`air_day`, else the day part of `air_date`) is known and not after today on the server (shared decision 44). `tally` in `shows/show_info.go` compares the air time today, so this phase changes how it counts `aired` and `aired_in_library`. Its `Gaps` and next air date stay as they are. An episode with `dropped_at` is not counted. `aired_in_library` is how many aired ones are counted as in the Library. `SeasonSummary` and `VersionCounts` get `aired_in_library`. `Info` gets `aired` and `aired_in_library`, summed over seasons with a number above 0, so specials never count, also when kept. No stored count, no new query: the fields are filled in the one batch read of `InfosOf`.
- Fields that exist keep their meaning: `episodes`, `in_library`, `missing`, `not_out_yet`. `library.SeasonCounts`, which answers the old-app API, does not change.
- The marks on Library cards change in phase 010, which reads these fields.
- Add English message keys, tests, browser coverage, design system page docs and the code skill recipe.

### Out of Scope
- The Mark watched button, menu, sheet, writes and Undo - owned by `006-mark-watched-sheet`.
- The episode and season ticks - built by feature 1 and kept by `004-season-cards-episode-rows`.
- Lists button and favourite heart - owned by `008-lists-and-favourite-buttons`.
- A new route, permission, scope, part owner, Kid filter or table - none is needed. Feature 1 owns the watched read in `specs/006-f01-watched-history/`.
- The owner-only `PUT /api/v1/titles/{id}/watched` route - kept for compatibility and not called here.
- The phone Download bar and app shell changes - owned by `009-phone-bar-and-polish`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte` | Create | Watched part of the progress panel |
| `app/frontend/src/lib/mediafiles/TitleWatchedProgress.test.ts` | Create | Unit tests for visible, hidden, 404 and failed states |
| `app/frontend/src/lib/discover/TitleServerProgress.svelte` | Create | Server part with season segments |
| `app/frontend/src/lib/discover/TitleServerProgress.test.ts` | Create | Unit tests for counts, segments and percentage |
| `app/frontend/src/lib/mediafiles/watched.ts` | Modify | Add `titleWatchedTotals` and `nextEpisode` |
| `app/frontend/src/lib/mediafiles/watched.test.ts` | Modify | Tests for both helpers |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export the component and helpers |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Modify | Mount both parts above the action row |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Pass kind, TMDB id and season facts |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Modify | Next episode words and watched dates |
| `app/frontend/src/lib/shows/SeasonCard.svelte` | Modify | `next up` on the card line |
| `app/frontend/src/lib/shows/EpisodeList.svelte` | Modify | Row line for the watched date and `Next up` chip |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Modify | Progress and next words |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Server progress words |
| `app/backend/internal/shows/show_info.go` | Modify | `aired_in_library` in `SeasonSummary`, `VersionCounts` and `tally`, dropped episodes not aired |
| `app/backend/internal/shows/show_info_batch.go` | Modify | `Info.aired` and `Info.aired_in_library` |
| `app/backend/internal/shows/episode_order.go` | Modify | The same for a chosen episode order |
| `app/backend/internal/mediafiles/store_show_batch.go` | Modify | `ShowEpisodeRow` carries `Dropped` |
| `app/backend/internal/library/store_episode_lists.go` | Modify | `OrderEpisodeRow` carries `Dropped`. `SeasonCounts` is not touched |
| `app/backend/internal/shows/aired_count_test.go` | Create | Counting cases |
| `app/backend/internal/arrapi/aired_unchanged_test.go` | Create | `TestOldAppCountsUnchanged` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | The new fields in the answer types |
| `app/frontend/src/lib/core/types.ts` | Modify | The new fields |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Add progress, next and date browser checks for desktop, phone, light, dark, RTL and watch history off |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the progress panel, next episode and watched dates |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Capture the open season screen with progress and dates |
| `design-system/pictures.json` | Modify | Record the new title page picture hashes and states |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the watched read, hidden states and next episode rule to the UI part recipe |
| `fork/holyarrs-cli/cmd_library.go` | Modify | Command line part of this phase |
| `fork/holyarrs-cli/library_test.go` | Modify | Command line part of this phase |
| `sk-cli--holyarrs/references/commands.md` | Modify | Command line part of this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The watched part reads `Watched {seen} of {aired}` with a bar and, when an episode is left, `Next S2 E4`. It counts aired episodes outside the specials. It shows when the per-title answer holds at least one watched episode, also with watch history off and with no linked account, because own plays stay visible then. It is absent when nothing is watched, when the read fails or answers 404, and on a movie. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/TitleWatchedProgress.test.ts)` exits 0 and covers the counts, watch history off with own plays, no watched row, 404 and a failed read. |
| REQ-002 | The server part reads `On your server {have} of {aired}` for a show in the Library, with one bar segment per season: full for a season whose aired episodes are all on the server, a moving colour for a downloading season, else empty. Desktop labels the segments `S1` to `S{n}`. While a season downloads it also reads `Season {n} {percent}%`, from the same source as the season card of phase 004. It does not depend on any watched read. | `(npm --prefix app/frontend run test -- src/lib/discover/TitleServerProgress.test.ts)` exits 0 and covers a partly downloaded show and a downloading season. |
| REQ-003 | The next episode is the first aired, unwatched episode outside the specials in the show's chosen order, taken from the episode list phase 004 loads (the Library episodes for an owned show, else the metadata seasons). `nextEpisode` in `watched.ts` is the only place with this rule. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/watched.test.ts)` exits 0 and covers specials, a gap, an unaired episode, a chosen order and a finished show. |
| REQ-004 | The per-title answer is read through feature 1's `plays.ts` and `plays.svelte.ts`. This phase adds no second per-title store or play client. | `test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && echo ok` prints `ok`. |
| REQ-005 | The season card of the next episode adds `next up E4`, the phone heading reads `Next up S2 E4`, and the next episode row has a `Next up` chip. A watched episode row reads `Watched {date}`, or `Watched today`, from `last_watched_at` on the viewer's clock. The ticks are feature 1's `PlayTick` and `SeasonTick`, which phase 004 keeps. This phase neither mounts nor changes them. | `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` and `--project=plays` exit 0. |
| REQ-012 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |
| REQ-013 | The command line program and its skill know the changed answers or rules of this phase (shared decisions 117, 122 and 136). | `bash fork/holyarrs-cli/check-release.sh` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | For a show that is not in the Library, the metadata seasons load one at a time on open (phase 004). Only when the watched answer holds a watched episode, the page loads the other regular seasons, at most 4 requests at a time, and keeps them for the season cards. The watched part appears when all of them have answered. When one fails, the part stays absent. An episode counts as aired when it has an air date on or before the viewer's today. | `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` checks that a show with nothing watched asks for no season on open, and that a watched one asks for each season once. |
| REQ-006 | New English keys live in `messages/en/mediafiles.json` and `messages/en/discover.json` with no banned words. | `(npm --prefix app/frontend run build)` exits 0. |
| REQ-007 | The title page browser spec covers desktop and phone, light and dark, right to left and watch history off. | `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0. |
| REQ-008 | The design system title page README, screenshots and `pictures.json` and the code skill recipe change in the same commit. | `rg -q 'TitleWatchedProgress|watched progress' 'design-system/pages/title/[kind]/[tmdb]/README.md' && rg -q 'watched progress' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ok` prints `ok` and `(node design-system/scripts/check.mjs)` exits 0. |
| REQ-010 | The show answer, each season and each version count carry the new counts by the rules in In Scope, with one episode that has a file and no air date, one future episode with a file, one dropped episode and a kept special left out of the show total, and the same numbers for a chosen episode order. | `(go test ./app/backend/internal/shows -run TestAiredCount)` exits 0 and `(go test ./app/backend/cmd/holyarrs -run OpenAPI)` exits 0. |
| REQ-011 | `episodeFileCount`, `episodeCount`, `totalEpisodeCount` and `percentOfEpisodes` of the old-app API keep their values and shape. Write the test before the change. | `(go test ./app/backend/internal/arrapi -run 'TestPinArrAnswerShapes|TestOldAppCountsUnchanged')` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A show in the Library shows `Watched 9 of 36`, `Next S2 E4` and `On your server 12 of 36` with season segments.
- **SC-002**: A person with watch history off who marked an episode by hand sees it counted.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` exits 0.
- **SC-004**: `(node design-system/scripts/check.mjs)` exits 0 and the code skill recipe names the progress rules.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Feature 1 per-title read and `plays.svelte.ts` | High | Wait for feature 1. Keep all reads through its store. |
| Dependency | `004-season-cards-episode-rows` for the episode list and cards | High | Wait for phase 4. Keep mounts small and `TitlePage.svelte` under 800 lines. |
| Risk | Episode order changes move dates or `next up` to the wrong row | Med | Key on the display `season` and `episode` of the per-title answer and the episode list. |
| Risk | Server and watched counts use different totals | Med | Both count aired episodes outside the specials. |
| Risk | The download read is not available | Low | The segment stays empty and no percentage is shown. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- When is the watched part hidden? Decision: when no episode of the show is watched, or the read fails. Watch history and linked accounts do not hide it, because own plays stay visible.
- Does a movie get the panel? Decision: no. A movie has no episodes to count, and the concept page shows none.
- What shape does the per-title answer have? Decision: the contract of `specs/006-f01-watched-history/005-synced-join-and-dedupe/`. This phase adds no local type copy.
<!-- /ANCHOR:questions -->

---

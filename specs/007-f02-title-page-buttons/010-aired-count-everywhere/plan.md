---
title: "Implementation Plan: Phase 10: aired-count-everywhere"
description: "Library cards, watched marks and the show lists count aired episodes outside the specials, so a show with missing episodes never looks finished."
trigger_phrases:
  - "aired count everywhere plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: aired-count-everywhere

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript, Svelte 5 runes, JSON message files |
| **Framework** | SvelteKit web app under `app/frontend` |
| **Storage** | No table. One `localStorage` key for the closed note |
| **Testing** | Vitest, Playwright project `airedcount` |

### Overview
Change the few helpers that every Library screen already calls, so they read `aired` and `aired_in_library`. Add one note. Prove it with one show that has missing and unaired episodes.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `rg -q 'aired_in_library' app/backend/internal/shows/show_info.go && echo ready` prints `ready`.
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=airedcount && node design-system/scripts/check.mjs) && echo done` prints `done`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One counting rule, shared helpers

### Key Components
- **`library-state.ts`**: `airedEpisodes(s: ShowInfo): number` returns `s.aired`. New `airedInLibrary(s: ShowInfo): number` returns `s.aired_in_library`. `allEpisodes` is removed. `inLibrary` writes `mediafiles.state.inLibraryOf` with `{ have: airedInLibrary, total: aired }`, sets `half` when `have < total`, and writes the plain state when `total` is 0.
- **`table.ts`**: `progressOf` returns `{ have, total }` for a show and no `all`. `LibraryList.svelte` and `library-view.ts` already write `all ?? total`, so they need no edit.
- **`watched.ts`**: `SeasonLike` gets `aired_in_library?: number`. `countOf` returns `s.aired ?? 0`. `WatchedMark` gets `onServer?: number`. `state` is `watched` only when `seen >= of` and `onServer >= of`. `watchedWords` picks `mediafiles.watched.allFewerFiles` when `seen >= of > onServer`. `titleWatchedTotals` and `nextEpisode` of phase 005 stay as they are.
- **`labels.ts`**: `showProgress` passes `airedInLibrary` and `aired`. `seasonLine` passes `aired_in_library`.
- **`title-library-words.ts`**: `showOwnedWords` gives `In library` when `aired > 0` and all are there, `In library` when `aired` is 0 and files exist, `Not downloaded` when there is nothing, else `{have} of {total} aired episodes`.
- **`TitleLibrary.svelte`**: The season row writes `{aired_in_library} / {aired}`, `full` needs `aired > 0`. With a picked version it reads `by_version[id].aired_in_library` of phase 005.
- **`title-download-words.ts` and `SeasonCard.svelte`**: replace `in_library` with `aired_in_library` in the comparison with `aired`.
- **`AiredCountNote.svelte`**: props `shows: boolean`. A quiet line with `Button` `Got it`, `role="status"`. It renders nothing when `shows` is false or the key is set.

### States
Loading: the Library skeletons, no note. Empty or no shows: no note. Error: the list error, no note. Phone: the note is full width above the grid and the button wraps under the text. Desktop: one row.

### Messages (English)

| Key | Text |
|---|---|
| `mediafiles.airedNote.text` | `Show counts now use aired episodes. Specials and episodes still to air no longer count. A show is finished only when every aired episode is on the server.` |
| `mediafiles.airedNote.close` | `Got it` |
| `mediafiles.watched.allFewerFiles` | `Watched all {of} aired. {have} on the server.` |
| `shows.progressListed` (changed) | `{in} of {total} aired episodes in the Library` |
| `discover.titleOwned.episodesOf` (changed) | `{have} of {total} aired episodes` |

### Rights and Kid
No route or permission changes. Counts travel inside answers that are already filtered for a Kid.

### Data Flow
`GET /api/v1/titles` and the title view give `show.aired`, `show.aired_in_library` and both per season. The helpers turn them into cards, rows, marks and words.

### Upstream Files and Release Moves
All changed frontend files are upstream files except `AiredCountNote.svelte`, its test and the browser spec. On a conflict in `fork/repin.sh`, keep the upstream code and re-apply the field swap.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Library cards and list rows with the aired count, the finished mark, and a show with fewer files than aired episodes. Phone and desktop.
- The progress column, the Library title page season rows and the season card. Phone and desktop.
- The one time note on the Library page, in light, dark and right to left.

Examples to learn from, in this folder:

- `context/inspiration/phone/Hulu - My stuff - 01.webp`: a count badge and a bar on one card
- `context/inspiration/phone/Plex - Home - 04.webp`: two short lines under each poster
- `context/inspiration/phone/Apple Books - Home (2) - 07.webp`: a small state word under each cover
- `context/inspiration/phone/Fable - Library - 04.webp`: a number at the foot of each cover
- `context/inspiration/desktop/Hulu - My stuff - 03.webp`: desktop cards with a bar and state words
- `context/inspiration/desktop/HBO Max - Filtering search - 01.webp`: desktop cards with seasons under the art
- `context/inspiration/phone/Google TV - Movie detail - 06.webp`: episodes not aired yet shown apart with their date
- `context/inspiration/phone/YouTube TV - Show detail - 04.webp`: upcoming labels that keep them out of the watched count
- `context/inspiration/desktop/Netflix - Filtering episodes - 02.webp`: episode counts per season in a menu
- `context/inspiration/phone/HBO Max - Series detail (2) - 05.webp`: a mark for new episodes in the newest season
- `context/inspiration/desktop/Netflix - Changing communication settings - 04.webp`: a banner that explains one change at the top of a page
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The fixture of `aired-count.spec.ts`: one show with 10 aired episodes, 8 files, 2 episodes with a future air day and 1 special with a file. Expected everywhere: `8/10`, no finished check, and after all 8 are ticked the words `Watched 8 of 10`. Run the web commands from a clone path without spaces.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `007/watched-progress-episode-ticks`, `007/season-cards-episode-rows`, `007/download-labels-check-releases`, `006/synced-join-and-dedupe`.
- `002/maintenance-release-gate` for the design system Refresh step.
- `005/fork-feature-commands`, the groundwork of the command line program (shared decision 117).
- Node, npm, Vitest and Playwright. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a count shows more than its total, two screens differ, or `airedcount` fails. Run `git revert <phase commit>`, then rebuild. No data changes, so nothing else is needed. The `localStorage` key may stay.
<!-- /ANCHOR:rollback -->

---


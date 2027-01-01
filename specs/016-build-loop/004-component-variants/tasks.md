---
title: "Tasks: Phase 4: Five design variants per component"
description: "One list, ten lanes, one look and the choice of the owner."
trigger_phrases:
  - "component variants tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: Five design variants per component

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation
| Prefix | Meaning |
|---|---|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup
- [x] T001 List the unique components behind the proposals (`spec.md`). Verify: every proposal that draws a new component has one in the list.
- [x] T002 Let the mockup tool take a picture of one part (`../001-graph/design/preview/shoot.mjs`). Verify: a state with `crop` writes four pictures of that part.
- [x] T003 Measure one base rule for text wrapping (`spec.md`). Verify: the numbers stand under Measured Behavior.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation
- [ ] T004 [P] First two components of each of the ten areas (`../001-graph/design/variant-*/`). Verify: 20 components have all 44 pictures.
- [ ] T005 Compare designs from a prompt per component with designs from the common order (`implementation-summary.md`). Verify: the result names the better one with its reason.
- [ ] T006 [P] The other 38 components (`../001-graph/design/variant-*/`). Verify: 58 components have all 44 pictures.
- [B] T009 A stronger designer improves the five forms of each component (`../001-graph/design/variant-*/`). Stopped by the owner on 2026-12-31 after 13 components, T010 takes its place.
- [ ] T010 Go through the components with the owner, one at a time: HolyArrs today, the best form so far, the new design (`../001-graph/design/`). Verify: 58 components have the answer of the owner.
- [x] T011 Redraw the shared parts and their palette from Untitled UI and HeroUI before the next component (`../001-graph/design/variant-up-next-hero/`). Verify: the sheet of the parts shows each one before and after in light and dark, and the owner says yes. Yes on 2026-12-31.
- [x] T012 Draw every icon of the app with Phosphor (`app/frontend/src/lib/ui/Icon.svelte`). Verify: `node design-system/scripts/check-icons.mjs` prints `icons 104 ok`.
- [x] T013 Take pictures of the whole page (`../001-graph/design/preview/shoot.mjs`). Verify: `page-F` of `variant-up-next-hero` shows the page to its end.
- [x] T014 Choose the form of the row with sort and view, from three (`../001-graph/design/variant-up-next-hero/`). Verify: the owner names one. The bright circle, chosen on 2026-12-31.
- [x] T015 Bring the source of every mockup into Git (`../001-graph/design/status.md`). Verify: the list names 58 components, each with its folder.
- [x] T016 Give every icon the bold weight and Download one look (`app/frontend/src/lib/ui/Icon.svelte`, `../001-graph/design/variant-up-next-hero/`). Verify: `git grep -nE '<Icon[^>]*stroke=' app/frontend/src` finds nothing.
- [x] T017 Give every size in rem (`app/frontend/px-to-rem.ts`, `app/frontend/src/lib/core/tokens.css`, `../001-graph/design/variant-up-next-hero/`). Verify: `node design-system/scripts/px-to-rem.mjs --check app/frontend/src/lib/core/tokens.css` prints `0 sizes in px`.
- [x] T018 Draw the show row from the shared parts (`../001-graph/design/variant-up-next-row/variants.json`). Verify: the owner says yes to `page-row` and `part-row`. Yes on 2026-12-31.
- [x] T019 Draw the poster card from the shared parts (`../001-graph/design/variant-poster-cell/variants.json`). Verify: the owner says yes to `page-posters` and `part-cell`. Yes on 2026-12-31.
- [x] T020 Draw the filter as a dropdown and a sheet (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to `filter-open` and the three `filter-short` pictures. Yes on 2027-01-01.
- [x] T021 Draw the line of dropped shows and keep the panels Downloading and Movies to watch (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to `dropped-open` and to both panels. Yes on 2027-01-01.
- [x] T022 Draw the menus as a dropdown and a sheet, and the movie card on the frame of the poster card (`../001-graph/design/variant-up-next-hero/`). Verify: the state `sheet-drag` passes with real touches, and the owner says yes to the menus, the sheets and the movie card. Yes on 2027-01-01.
- [x] T023 Draw Mark as watched as a panel and a sheet, with the steps after marking (`../001-graph/design/variant-up-next-hero/`). Verify: the states `mark-twice` and `mark-show` pass, and the owner says yes to `mark` and `mark-seen`. Yes on 2027-01-01.
- [x] T024 Draw the chosen views with the corrections of the owner: the bar level with the list on the desktop, and filled buttons on the phone (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to `more-compact`, `more-small`, `more-pictures`, `more-shelves` and `switch-menu` (shared decision 172). Yes on 2027-01-01.
- [x] T025 Draw the two groups in every view (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to `more-groups` and `more-groups-posters` (shared decision 172). Yes on 2027-01-01.
- [ ] T026 Draw the setting for a default view, and ask whether a phone keeps its own view (`../001-graph/design/variant-up-next-hero/`). Verify: the owner answers both (shared decision 173).
- [x] T027 Test frosted glass on every approved design as a concept, in light and dark, with its cost while scrolling (`../001-graph/design/variant-up-next-hero/`). Verify: the owner sees glass beside each approved design and says where it may come (shared decision 174). Yes on 2027-01-01.
- [ ] T028 Look again at the other approved parts beside the phone screens of both apps: filter and sort, large card, movies, dropped shows and panels (`../001-graph/design/variant-up-next-hero/`). Verify: each has an answer of the owner (shared decision 171).
- [ ] T029 Draw the phone bar, the way through Library, Profile and the phone Settings (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to each (shared decision 176).
- [ ] T036 Draw the empty states of Profile on the phone: no cover, no avatar, no favourites, no lists, a new person and a quiet day (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to the page with its empty states (shared decision 180).
- [ ] T037 Draw Profile on the desktop from the wide screens in the references (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to it (shared decision 181).
- [x] T034 Lock the Watch page and make every component it touched a coded part of the design system (`design-system/`, `../001-graph/design/variant-up-next-hero/`). Comes before T030. Verify: the owner says yes to the page, and the library shows each part with its states (shared decision 177). Yes on 2027-01-01.
- [ ] T030 Redesign Movies and TV shows, component by component: the head with sort, filter and view, the poster, the row, the filter, selecting, and the empty and loading states (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to each (shared decision 177).
- [ ] T031 Redesign Calendar, component by component (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to each (shared decision 177).
- [ ] T032 Redesign Music, component by component (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to each (shared decision 177).
- [ ] T033 Redesign Lists and the page of one list, component by component (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to each (shared decision 177).
- [ ] T035 Redesign the sidebar of the desktop from Untitled UI and the other references (`../001-graph/design/variant-up-next-hero/`). Verify: the owner says yes to it (shared decision 178).
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification
- [ ] T007 Look at the five forms of each component side by side (`../001-graph/design/variant-*/`). Verify: the best form so far is named for each component before its round.
- [ ] T008 Copy the choices of the owner (`../001-graph/design/decisions.json`). Verify: each component has one chosen form.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria
- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] The owner chose a form for every component
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References
- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Mockups**: See `../001-graph/design/README.md`
<!-- /ANCHOR:cross-refs -->

---

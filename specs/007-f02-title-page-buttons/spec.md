---
title: "Feature Specification: Title page buttons"
description: "Put every action for a title in one labelled row that changes as soon as it is pressed."
trigger_phrases:
  - "f02 title page buttons phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "007-f02-title-page-buttons"
    last_updated_at: "2026-04-11T00:00:00Z"
    last_updated_by: "template-author"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "template-session"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: phase-parent-spec | v2.3 -->

<!-- SPECKIT_LEVEL: 2 -->
<!-- CONTENT DISCIPLINE: PHASE PARENT
  FORBIDDEN content (do NOT author at phase-parent level):
    - merge/migration/consolidation narratives (consolidate*, merged from, renamed from, collapsed, X→Y, reorganization history)
    - migrated from, ported from, originally in
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md — these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: Title page buttons

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `main` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 007-f02-title-page-buttons |
| **Predecessor** | 006-f01-watched-history |
| **Successor** | 008-f03-up-next |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The title page is about files. Marking something watched, using lists and downloading a missing season have no clear button there.

### Purpose
Put every action for a title in one labelled row that changes as soon as it is pressed.

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Labelled Download and visible Check releases: The title page shows its facts, score tiles and action row as the concept pictures do. Owned show Download names the missing seasons and unowned movie actions read Download or Download when released, with Check releases beside Trailer and members still seeing Request. It also adds the named firstScore, titleActions and titleExtras places on TitlePage.svelte with their exact contracts.
- Movie Download button and add sheet: One tap on Download adds the movie at once with the saved choices and then opens a sheet with quality, Start looking and Undo, without leaving the page. The button shows Download, Download when released, Looking for a release, Downloading with a percentage, or On server with Save to device, members get the same button as Request, and a movie not out yet shows its release facts.
- Season cards, dots menu and episode rows: Show seasons appear as cards with server state, a watched tick, an inline Download and a dots menu for Download season, Check releases and Save to device, and an opened season shows each episode with its own Download for managers while members keep Request. The ticks of feature 1 stay.
- Watched and server progress: The title page shows watched progress counted against aired episodes beside server progress, names the next episode on the panel, the season card and the episode row, and dates each watched row.
- Mark watched button and sheet: A signed-in person marks the next episode, a season, the whole show, or a movie watched with a date from any title page, in the Library or not, through feature 1 plays, gets a message with Undo, answers the earlier-episode question under the ticked row, and gets feature 1's TargetPlays with `seasonsOnly` on a show outside the Library, with one Mark watched control.
- Change date, watched again and remove: The green Watched button of a watched movie or a fully watched show offers Change date, Watched again and Remove from watched, without losing history, and Undo after a removal brings every play back with its date.
- Lists button and favourite heart: The lists button ticks which lists a title belongs on and makes a new list, the heart toggles favourites, and a watched title drops off the Watchlist while its item is never deleted by the page. A show also shows Dropped with Bring back, or Drop show.
- Phone Download bar and final polish: Phone title pages show a Download bar in place of the tab bar with watched, lists and favourite icons once the labelled buttons scroll past, Where to watch, Cast and crew and Related links stand as in the concept pictures, a downloading show fills its button, and the final board passes light, dark, phone, RTL and accessibility checks.
- Aired episodes everywhere: Library cards, list rows, watched marks, the Library title page and the season card count aired episodes outside the specials, a show with fewer files than aired episodes is never shown as finished, and a note explains the change once.
- Aired episodes on Home and Calendar: Home, Calendar, the request window, the season tools and the AI tool list count aired episodes, and the old-app answers stay as they are.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Create or modify | 002-download-labels-check-releases | Labelled Download and visible Check releases |
| `app/frontend/src/lib/discover/TitleDownloadButton.svelte` | Create or modify | 002-download-labels-check-releases | Labelled Download and visible Check releases |
| `app/frontend/src/lib/discover/title-download-words.ts` | Create or modify | 002-download-labels-check-releases | Labelled Download and visible Check releases |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Create or modify | 002-download-labels-check-releases | Labelled Download and visible Check releases |
| `app/frontend/src/lib/discover/title-owned.svelte.ts` | Create or modify | 002-download-labels-check-releases | Labelled Download and visible Check releases |
| `app/frontend/src/lib/discover/index.ts` | Create or modify | 002-download-labels-check-releases | Labelled Download and visible Check releases |
| `app/frontend/src/lib/discover/TitleMovieDownloadButton.svelte` | Create or modify | 003-movie-download-add-sheet | Movie Download button and add sheet |
| `app/frontend/src/lib/discover/TitleMovieDownloadButton.test.ts` | Create or modify | 003-movie-download-add-sheet | Movie Download button and add sheet |
| `app/frontend/src/lib/requests/AddMovieDialog.svelte` | Create or modify | 003-movie-download-add-sheet | Movie Download button and add sheet |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Create or modify | 003-movie-download-add-sheet | Movie Download button and add sheet |
| `app/frontend/src/lib/core/i18n/messages/en/library.json` | Create or modify | 003-movie-download-add-sheet | Movie Download button and add sheet |
| `app/tests/discover/title-page-buttons.spec.ts` | Create or modify | 003-movie-download-add-sheet | Movie Download button and add sheet |
| `app/frontend/src/lib/shows/SeasonCard.svelte` | Create or modify | 004-season-cards-episode-rows | Season cards, dots menu and episode rows |
| `app/frontend/src/lib/shows/SeasonCard.test.ts` | Create or modify | 004-season-cards-episode-rows | Season cards, dots menu and episode rows |
| `app/frontend/src/lib/shows/SeasonFolds.svelte` | Create or modify | 004-season-cards-episode-rows | Season cards, dots menu and episode rows |
| `app/frontend/src/lib/shows/EpisodeList.svelte` | Create or modify | 004-season-cards-episode-rows | Season cards, dots menu and episode rows |
| `app/frontend/src/lib/shows/index.ts` | Create or modify | 004-season-cards-episode-rows | Season cards, dots menu and episode rows |
| `app/frontend/src/lib/core/i18n/messages/en/shows.json` | Create or modify | 004-season-cards-episode-rows | Season cards, dots menu and episode rows |
| `app/frontend/src/lib/mediafiles/TitleWatchedProgress.svelte` | Create or modify | 005-watched-progress-episode-ticks | Watched and server progress |
| `app/frontend/src/lib/mediafiles/TitleWatchedProgress.test.ts` | Create or modify | 005-watched-progress-episode-ticks | Watched and server progress |
| `app/frontend/src/lib/mediafiles/watched.ts` | Create or modify | 005-watched-progress-episode-ticks | Watched and server progress |
| `app/frontend/src/lib/mediafiles/watched.test.ts` | Create or modify | 005-watched-progress-episode-ticks | Watched and server progress |
| `app/frontend/src/lib/mediafiles/index.ts` | Create or modify | 005-watched-progress-episode-ticks | Watched and server progress |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Create or modify | 005-watched-progress-episode-ticks | Watched and server progress |
| `app/frontend/src/lib/discover/TitleWatchedButton.svelte` | Create or modify | 006-mark-watched-sheet | Mark watched button and sheet |
| `app/frontend/src/lib/discover/TitleWatchedButton.test.ts` | Create or modify | 006-mark-watched-sheet | Mark watched button and sheet |
| `app/frontend/src/lib/discover/TitleWatchedSheet.svelte` | Create or modify | 006-mark-watched-sheet | Mark watched button and sheet |
| `app/frontend/src/lib/discover/TitleWatchedSheet.test.ts` | Create or modify | 006-mark-watched-sheet | Mark watched button and sheet |
| `app/frontend/src/lib/discover/TitleMovieFacts.svelte` | Create or modify | 006-mark-watched-sheet | Mark watched button and sheet |
| `app/frontend/src/lib/discover/title-page.test.ts` | Create or modify | 006-mark-watched-sheet | Mark watched button and sheet |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Create or modify | 007-change-watched-date | Change date, watched again and remove |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Create or modify | 007-change-watched-date | Change date, watched again and remove |
| `design-system/pictures.json` | Create or modify | 007-change-watched-date | Change date, watched again and remove |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Create or modify | 007-change-watched-date | Change date, watched again and remove |
| `app/frontend/src/lib/discover/TitleListButton.svelte` | Create or modify | 008-lists-and-favourite-buttons | Lists button and favourite heart |
| `app/frontend/src/lib/discover/TitleListButton.test.ts` | Create or modify | 008-lists-and-favourite-buttons | Lists button and favourite heart |
| `app/frontend/src/lib/discover/TitleFavouriteButton.svelte` | Create or modify | 008-lists-and-favourite-buttons | Lists button and favourite heart |
| `app/frontend/src/lib/discover/TitleFavouriteButton.test.ts` | Create or modify | 008-lists-and-favourite-buttons | Lists button and favourite heart |
| `app/frontend/src/lib/discover/title-marks.svelte.ts` | Create or modify | 008-lists-and-favourite-buttons | Lists button and favourite heart |
| `app/frontend/src/lib/ui/Icon.svelte` | Create or modify | 008-lists-and-favourite-buttons | Lists button and favourite heart |
| `app/frontend/src/lib/discover/TitlePhoneBar.svelte` | Create or modify | 009-phone-bar-and-polish | Phone Download bar and final polish |
| `app/frontend/src/lib/discover/TitlePhoneBar.test.ts` | Create or modify | 009-phone-bar-and-polish | Phone Download bar and final polish |
| `app/frontend/src/lib/ui/TitleHero.svelte` | Create or modify | 009-phone-bar-and-polish | Phone Download bar and final polish |
| `app/frontend/src/routes/(frame)/AppShell.svelte` | Create or modify | 009-phone-bar-and-polish | Phone Download bar and final polish |
| `app/tests/whole-app/phone-audit.spec.ts` | Create or modify | 009-phone-bar-and-polish | Phone Download bar and final polish |
| `app/frontend/src/lib/discover/TitleSidePanel.svelte` | Create or modify | 009-phone-bar-and-polish | Phone Download bar and final polish |
| `app/frontend/src/lib/mediafiles/library-state.ts` | Create or modify | 010-aired-count-everywhere | Aired episodes everywhere |
| `app/frontend/src/lib/mediafiles/library-state.test.ts` | Create or modify | 010-aired-count-everywhere | Aired episodes everywhere |
| `app/frontend/src/lib/mediafiles/table.ts` | Create or modify | 010-aired-count-everywhere | Aired episodes everywhere |
| `app/frontend/src/lib/mediafiles/table.test.ts` | Create or modify | 010-aired-count-everywhere | Aired episodes everywhere |
| `app/frontend/src/lib/mediafiles/AiredCountNote.svelte` | Create or modify | 010-aired-count-everywhere | Aired episodes everywhere |
| `app/frontend/src/lib/mediafiles/AiredCountNote.test.ts` | Create or modify | 010-aired-count-everywhere | Aired episodes everywhere |
| `app/backend/internal/discover/home_aired.go` | Create or modify | 011-aired-count-home-calendar | Aired episodes on Home and Calendar |
| `app/backend/internal/discover/home_aired_test.go` | Create or modify | 011-aired-count-home-calendar | Aired episodes on Home and Calendar |
| `app/backend/internal/discover/home.go` | Create or modify | 011-aired-count-home-calendar | Aired episodes on Home and Calendar |
| `app/backend/internal/library/calendar.go` | Create or modify | 011-aired-count-home-calendar | Aired episodes on Home and Calendar |
| `app/backend/internal/library/calendar_season_counts_test.go` | Create or modify | 011-aired-count-home-calendar | Aired episodes on Home and Calendar |
| `app/backend/internal/ai/tools_lists.go` | Create or modify | 011-aired-count-home-calendar | Aired episodes on Home and Calendar |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-title-page-buttons/ | Research: what exists, what is missing and which build phases follow | Complete |
| 2 | 002-download-labels-check-releases/ | The title page shows its facts, score tiles and action row as the concept pictures do. Owned show Download names the missing seasons and unowned movie actions read Download or Download when released, with Check releases beside Trailer and members still seeing Request. It also adds the named firstScore, titleActions and titleExtras places on TitlePage.svelte with their exact contracts. | Draft |
| 3 | 003-movie-download-add-sheet/ | One tap on Download adds the movie at once with the saved choices and then opens a sheet with quality, Start looking and Undo, without leaving the page. The button shows Download, Download when released, Looking for a release, Downloading with a percentage, or On server with Save to device, members get the same button as Request, and a movie not out yet shows its release facts. | Draft |
| 4 | 004-season-cards-episode-rows/ | Show seasons appear as cards with server state, a watched tick, an inline Download and a dots menu for Download season, Check releases and Save to device, and an opened season shows each episode with its own Download for managers while members keep Request. The ticks of feature 1 stay. | Draft |
| 5 | 005-watched-progress-episode-ticks/ | The title page shows watched progress counted against aired episodes beside server progress, names the next episode on the panel, the season card and the episode row, and dates each watched row. | Draft |
| 6 | 006-mark-watched-sheet/ | A signed-in person marks the next episode, a season, the whole show, or a movie watched with a date from any title page, in the Library or not, through feature 1 plays, gets a message with Undo, answers the earlier-episode question under the ticked row, and gets feature 1's TargetPlays with `seasonsOnly` on a show outside the Library, with one Mark watched control. | Draft |
| 7 | 007-change-watched-date/ | The green Watched button of a watched movie or a fully watched show offers Change date, Watched again and Remove from watched, without losing history, and Undo after a removal brings every play back with its date. | Draft |
| 8 | 008-lists-and-favourite-buttons/ | The lists button ticks which lists a title belongs on and makes a new list, the heart toggles favourites, and a watched title drops off the Watchlist while its item is never deleted by the page. A show also shows Dropped with Bring back, or Drop show. | Draft |
| 9 | 009-phone-bar-and-polish/ | Phone title pages show a Download bar in place of the tab bar with watched, lists and favourite icons once the labelled buttons scroll past, Where to watch, Cast and crew and Related links stand as in the concept pictures, a downloading show fills its button, and the final board passes light, dark, phone, RTL and accessibility checks. | Draft |
| 10 | 010-aired-count-everywhere/ | Library cards, list rows, watched marks, the Library title page and the season card count aired episodes outside the specials, a show with fewer files than aired episodes is never shown as finished, and a note explains the change once. | Draft |
| 11 | 011-aired-count-home-calendar/ | Home, Calendar, the request window, the season tools and the AI tool list count aired episodes, and the old-app answers stay as they are. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-title-page-buttons | 002-download-labels-check-releases | The owner approved the phase list | Approval recorded in this file |
| 002-download-labels-check-releases | 003-movie-download-add-sheet | The title page shows its facts, score tiles and action row as the concept pictures do. Owned show Download names the missing seasons and unowned movie actions read Download or Download when released, with Check releases beside Trailer and members still seeing Request. It also adds the named firstScore, titleActions and titleExtras places on TitlePage.svelte with their exact contracts. | Every Verify line in `tasks.md` of 002-download-labels-check-releases passes |
| 003-movie-download-add-sheet | 004-season-cards-episode-rows | One tap on Download adds the movie at once with the saved choices and then opens a sheet with quality, Start looking and Undo, without leaving the page. The button shows Download, Download when released, Looking for a release, Downloading with a percentage, or On server with Save to device, members get the same button as Request, and a movie not out yet shows its release facts. | Every Verify line in `tasks.md` of 003-movie-download-add-sheet passes |
| 004-season-cards-episode-rows | 005-watched-progress-episode-ticks | Show seasons appear as cards with server state, a watched tick, an inline Download and a dots menu for Download season, Check releases and Save to device, and an opened season shows each episode with its own Download for managers while members keep Request. The ticks of feature 1 stay. | Every Verify line in `tasks.md` of 004-season-cards-episode-rows passes |
| 005-watched-progress-episode-ticks | 006-mark-watched-sheet | The title page shows watched progress counted against aired episodes beside server progress, names the next episode on the panel, the season card and the episode row, and dates each watched row. | Every Verify line in `tasks.md` of 005-watched-progress-episode-ticks passes |
| 006-mark-watched-sheet | 007-change-watched-date | A signed-in person marks the next episode, a season, the whole show, or a movie watched with a date from any title page, in the Library or not, through feature 1 plays, gets a message with Undo, answers the earlier-episode question under the ticked row, and gets feature 1's TargetPlays with `seasonsOnly` on a show outside the Library, with one Mark watched control. | Every Verify line in `tasks.md` of 006-mark-watched-sheet passes |
| 007-change-watched-date | 008-lists-and-favourite-buttons | The green Watched button of a watched movie or a fully watched show offers Change date, Watched again and Remove from watched, without losing history, and Undo after a removal brings every play back with its date. | Every Verify line in `tasks.md` of 007-change-watched-date passes |
| 008-lists-and-favourite-buttons | 009-phone-bar-and-polish | The lists button ticks which lists a title belongs on and makes a new list, the heart toggles favourites, and a watched title drops off the Watchlist while its item is never deleted by the page. A show also shows Dropped with Bring back, or Drop show. | Every Verify line in `tasks.md` of 008-lists-and-favourite-buttons passes |
| 009-phone-bar-and-polish | 010-aired-count-everywhere | Phone title pages show a Download bar in place of the tab bar with watched, lists and favourite icons once the labelled buttons scroll past, Where to watch, Cast and crew and Related links stand as in the concept pictures, a downloading show fills its button, and the final board passes light, dark, phone, RTL and accessibility checks. | Every Verify line in `tasks.md` of 009-phone-bar-and-polish passes |
| 010-aired-count-everywhere | 011-aired-count-home-calendar | Library cards, list rows, watched marks, the Library title page and the season card count aired episodes outside the specials, a show with fewer files than aired episodes is never shown as finished, and a note explains the change once. | Every Verify line in `tasks.md` of 010-aired-count-everywhere passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer

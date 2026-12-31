---
title: "Tasks: Phase 10: Watchlist UI and download"
description: "Ordered tasks to add the dialog host, server state words, Download or Request, the Watchlist suggestions and to verify the screens."
trigger_phrases:
  - "watchlist ui and download tasks"
  - "list download and request tasks"
  - "phase 10 watchlist ui and download tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: watchlist-ui-and-download

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T018 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0.
- [ ] T001 Confirm phase 9 read fields exist (`app/backend/internal/requests`). Verify: `(rg -n 'server_state|in_cinemas|missing_count' app/backend/internal/requests)` prints matching lines.
- [ ] T002 Confirm the dialogs and the one-tap option exist (`app/frontend/src/lib/requests/AddMovieDialog.svelte`). Verify: `(rg -n 'oneTap' app/frontend/src/lib/requests/AddMovieDialog.svelte && ls app/frontend/src/lib/requests/AddShowDialog.svelte app/frontend/src/lib/requests/AskMovieDialog.svelte app/frontend/src/lib/requests/AskShowDialog.svelte)` prints matching lines and three paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create the dialog host with `one`, `walk` and `all` (`app/frontend/src/lib/requests/ListDownload.svelte`). Verify: `(rg -n 'oneTap|walk|AskAllSheet|AddShowDialog|AskMovieDialog' app/frontend/src/lib/requests/ListDownload.svelte)` prints at least five lines.
- [ ] T004 Add `actionFor`, `serverWords`, `searchServerWords`, `bulkPlan`, `missingShows`, `ownWatchlist`, `watchlistSuggestions`, `rowState` and `lookupForItem`, with the exported input type `DownloadTitle`, with Vitest cases (`app/frontend/src/lib/requests/personal-lists.ts`, `personal-lists.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0.
- [ ] T005 Add the optional `onclose` prop to the four dialogs (`app/frontend/src/lib/requests/AddMovieDialog.svelte`, `AddShowDialog.svelte`, `AskMovieDialog.svelte`, `AskShowDialog.svelte`). Verify: `(rg -l 'onclose' app/frontend/src/lib/requests/AddMovieDialog.svelte app/frontend/src/lib/requests/AddShowDialog.svelte app/frontend/src/lib/requests/AskMovieDialog.svelte app/frontend/src/lib/requests/AskShowDialog.svelte)` prints four paths.
- [ ] T006 Add "Download what is missing" or "Request what is missing" with "Movies: {n}" to the menu (`app/frontend/src/lib/requests/ListMenu.svelte`). Verify: `(rg -n 'menuDownloadMissing|menuRequestMissing|missingMovies' app/frontend/src/lib/requests/ListMenu.svelte)` prints at least three lines.
- [ ] T016 Add `AskAllCard`, `notOut`, `later`, the `max` argument, the card in `AskAllPost` and the search words, with cases, and keep every series case (`app/frontend/src/lib/requests/ask-all.ts`, `ask-all.test.ts`). Verify: `(npm --prefix app/frontend run test -- src/lib/requests/ask-all.test.ts)` exits 0.
- [ ] T017 Add the count line, the limit line, the note, the search call and the optional fifth argument of `open` (`app/frontend/src/lib/requests/AskAllSheet.svelte`). Verify: `(rg -n 'askAll\.count|countLimit|note|/search' app/frontend/src/lib/requests/AskAllSheet.svelte)` prints at least four lines.
- [ ] T020 Add `watched` to `bulkPlan` with a Vitest case, and the extra question with its five strings in `all` of the dialog host (`app/frontend/src/lib/requests/personal-lists.ts`, `personal-lists.test.ts`, `ListDownload.svelte`, `app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -q 'onlyNotWatched' app/frontend/src/lib/requests/ListDownload.svelte && rg -q 'watchedToo' app/frontend/src/lib/requests/ListDownload.svelte && npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0.
- [ ] T007 Add state words, row buttons, the empty list rows and the menu action (`app/frontend/src/lib/requests/ListItemsView.svelte`), and the state words and "From your Watchlist" on the add page (`app/frontend/src/lib/requests/AddTitlesView.svelte`). Verify: `(rg -n 'serverWords|startWithWatchlist|fromWatchlist' app/frontend/src/lib/requests/ListItemsView.svelte app/frontend/src/lib/requests/AddTitlesView.svelte)` prints at least three lines.
- [ ] T008 Mount `ListDownload` on the list page, reload after an action and export it with `actionFor` and `DownloadTitle` (`app/frontend/src/routes/lists/[id]/+page.svelte`, `app/frontend/src/lib/requests/index.ts`). Verify: `(rg -n 'ListDownload' 'app/frontend/src/routes/lists/[id]/+page.svelte' app/frontend/src/lib/requests/index.ts)` prints matching lines.
- [ ] T009 Add the new `requests.personalLists.*`, `requests.askAll.*` and `requests.addAll.*` keys of `plan.md` (`app/frontend/src/lib/core/i18n/messages/en/requests.json`). Verify: `(rg -n '"requests\.(personalLists\.(menuDownloadMissing|showsLeftOut)|askAll\.later)"' app/frontend/src/lib/core/i18n/messages/en/requests.json)` prints three lines.
- [ ] T010 Add Playwright cases for state words, Download with "Search started" and its Undo, Request, the one press with its count, its weekly limit and its per-title results, Watchlist titles, Undo return and the menu (`app/tests/requests/personal-lists.spec.ts`). Verify: `(rg -n 'Download|Request|From your Watchlist|Start with your Watchlist' app/tests/requests/personal-lists.spec.ts)` prints at least four lines.
- [ ] T021 Add Playwright cases titled `watched movies question`: both choices with their counts, Cancel and Escape with no `/asks` or `/titles` POST, only watched movies with the main button off, no question without watched movies, a member and a Kid (`app/tests/requests/personal-lists.spec.ts`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts -g 'watched movies question')` exits 0.
- [ ] T011 Update the list page and add page docs and screenshots, and add the lesson on one host for dialogs to the general UI part recipe (`design-system/pages/lists/[id]/README.md`, `pages/lists/[id]/add/README.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `(node design-system/scripts/check.mjs && rg -n 'one host' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md)` prints a matching line and exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Run the frontend check, lint and unit tests (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T013 Run the web build and the personal lists browser spec (`app/frontend`, `app/tests`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0.
- [ ] T015 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T014 Run the phone audit and the design system check (`app/tests`, `design-system`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs)` exits 0.
- [ ] T019 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] List rows show their server state, missing titles offer Download or Request, Watchlist titles can be added to a list, and all checks pass.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../009-watchlist-read-and-state/spec.md`
- **Successor phase**: See `../011-lists-page-shelves/spec.md`
- **Research**: See `../001-research-watchlist-and-lists/research/research.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---

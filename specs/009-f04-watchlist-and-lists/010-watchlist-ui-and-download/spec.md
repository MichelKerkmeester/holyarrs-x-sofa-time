---
title: "Feature Specification: Phase 10: Watchlist UI and download"
description: "Show the server state on list rows and search results, add Download or Request per title, request every missing movie of a list in one press, and offer titles from the Watchlist on the add page and on an empty list."
trigger_phrases:
  - "watchlist ui and download"
  - "list download and request"
  - "empty list suggestions watchlist"
  - "phase 10 watchlist ui and download"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: watchlist-ui-and-download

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
| **Phase** | 10 of 11 |
| **Predecessor** | 009-watchlist-read-and-state |
| **Successor** | 011-lists-page-shelves |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes. List rows and search results show the server state, missing titles offer Download or Request, the menu requests every missing movie in one press, the add page and an empty list offer titles from the Watchlist, and `ListDownload.svelte` is ready for phase 011. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Watchlist and personal lists specification.

**Scope Boundary**: Add the server state words and Download or Request on list rows, the one press for every missing movie in the list menu, and titles from the Watchlist on the add page and on an empty list. The Watchlist shelves and tiles of the Lists page belong to phase 011. Do not change backend routes, list tables or read fields.

**Dependencies**:
- `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` supplies `server_state`, `in_cinemas`, `missing_count`, `watched` and `next_episode`.
- `specs/009-f04-watchlist-and-lists/008-sharing-order-covers/` supplies `ListMenu` with its `onmissing` prop.
- `specs/009-f04-watchlist-and-lists/007-add-titles-and-ticks/` supplies the add page `AddTitlesView`, ticks with Undo and `ListRow`.
- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` supplies `AddMovieDialog.open(movie, { oneTap: true })` (shared decisions section 6.30).
- `specs/002-holyarrs-design-system/` owns the page docs, screenshots and `design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` owns the general UI part recipe.

**Deliverables**:
- New `ListDownload.svelte`, the one place where a list opens the add, ask and "all" sheets.
- Server state words and a Download or Request button on list rows. State words in search results.
- "Download what is missing" or "Request what is missing" in the list menu, built on the source's Request all sheet, with a count before the press and a result per title (shared decisions section 8.111).
- "From your Watchlist" on the add page and "Start with your Watchlist" on an empty list.
- The extra question before that sheet when watched movies are missing (shared decision 138).
- Messages, Vitest tests, Playwright cases, design system pages and one lesson in the general UI part recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 9 the list answers carry server state and missing counts, but no list screen shows them. A row cannot say whether a title is on the server or offer to get it, and a new empty list gives no way to start from the Watchlist.

### Purpose
Show what is on the server, let a person get or ask for what is missing through the normal dialogs, and let a list be filled from the Watchlist without starting a download.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
$ ls app/frontend/src/lib/requests/ListDownload.svelte app/frontend/src/lib/requests/personal-lists.ts app/tests/requests/personal-lists.spec.ts 2>&1
ls: app/frontend/src/lib/requests/ListDownload.svelte: No such file or directory
ls: app/frontend/src/lib/requests/personal-lists.ts: No such file or directory
ls: app/tests/requests/personal-lists.spec.ts: No such file or directory
$ grep -c "onclose" app/frontend/src/lib/requests/AddMovieDialog.svelte
0
$ rg -n 'export function planAskAll|export async function runAskAll|export function askAll\(' app/frontend/src/lib/requests
app/frontend/src/lib/requests/ask-all.ts:26:export function planAskAll(cards: ExploreCard[], adding = false): AskAllLine[] {
app/frontend/src/lib/requests/ask-all.ts:51:export async function runAskAll(lines: AskAllLine[], post: AskAllPost, onLine: (l: AskAllLine, i: number) => void = () => {}, noRoom = false): Promise<AskAllLine[]> {
app/frontend/src/lib/requests/QuickAsk.svelte:69:	export function askAll(seriesName: string, cards: ExploreCard[], each?: (tmdb: string, news: { ask?: Ask; titleId?: number }) => void, fresh?: () => Promise<ExploreCard[]>) {
$ rg -n 'const asksPerMinute' app/backend/internal/requests/routes_asks.go
46:const asksPerMinute = 120
$ wc -l app/frontend/src/lib/requests/AskAllSheet.svelte app/frontend/src/lib/requests/ask-all.ts
     208 app/frontend/src/lib/requests/AskAllSheet.svelte
     121 app/frontend/src/lib/requests/ask-all.ts
     329 total
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `ListDownload.svelte`. It hosts `AddMovieDialog`, `AddShowDialog`, `AskMovieDialog`, `AskShowDialog` and the source's `AskAllSheet`. It gives `one(item)` for a row, `all(name, items)` for every missing movie and `walk(items)` for missing TV shows one by one. Its input is the exported type `DownloadTitle` of `plan.md`, so later pages can use it with their own rows.
- On list rows: a "Download" or "Request" button for an unwatched title that is not on the server, else the words "On server", "Not on server", "In cinemas" or "Not out yet". A watched title that is missing shows "Not on server" and no button.
- A movie Download from a row follows shared decisions section 6.30: `AddMovieDialog.open(movie, { oneTap: true })` and nothing else. The dialog posts and keeps the sheet.
- "Download what is missing" in the list menu for `manage_library`, or "Request what is missing" for `ask` without it, with the value "Movies: {n}". It opens `AskAllSheet` for the movies. One press there sends them all.
- What the one press can take: every movie of the list with `server_state` `not_on_server`, also a watched one (shared decisions 111 and 138).
- The extra question (shared decision 138). When at least one of those movies is watched by the viewer, the press first asks in a small sheet: "Include watched movies?" and "Movies you watched that are not on the server: {n}". The main button is "Only not watched", the second "Watched ones too", and "Cancel". Escape and a press outside are Cancel. Cancel sends nothing and opens no further sheet. A choice opens the sheet that sends all with those movies, and still sends nothing by itself. When every movie the press could send is watched, "Only not watched" is off and a line says so. Without watched movies there is no extra question. The choice is not remembered.
- A Kid and a person with only the `ask` right get the same question with the same words. The count covers only the titles their list answer shows. The sheet after it is "Request all of {name}", with their weekly limit and approval applied to the chosen movies. Movies that are not out yet stand in the sheet as "Not out yet" and are not sent.
- TV shows are not part of the one press. A show needs a choice of seasons. The sheet says "TV shows left out: {n}. Use the button on each row."
- Before the press the sheet says how many. With a weekly limit below that number it says how many fit now. After the press each title has its own result.
- At most 100 movies go out in one press. The others stand as "Press again to send this one". 100 stays below the server's 120 asks per person per minute (`routes_asks.go:46`).
- On the add page: the state words in each result line ("On server", "Not on server", "In cinemas") and the section "From your Watchlist" with up to three titles.
- On an empty personal list: "Start with your Watchlist" with up to three rows "Movie, 2016. On server" and "+ Add".
- Picked viewers of a list also get the add page section and the empty list rows, from their own Watchlist (shared decisions section 7.50).
- Add an optional `onclose` to the four dialogs so the walk over TV shows can go on.
- Extend `ask-all.ts` and `AskAllSheet.svelte` for a list: not out yet lines, the cap, a search for a Library movie without a file, the count before the press and one note line. The Request all of a movie series keeps its behaviour.

### Out of Scope
- The Watchlist shelves, the Watchlist cover tiles, the featured list card and "Download {n}" on a shelf - owned by `011-lists-page-shelves`.
- Watchlist read filtering and server state API fields - owned by `009-watchlist-read-and-state`.
- Sharing, order and cover controls - owned by `008-sharing-order-covers`.
- A one-press request for TV shows - a show needs seasons, and the source's bulk sheet takes movies only (`ask-all.ts:30`).
- A new bulk route on the server - the source already sends one normal ask or add per movie, so limits, approval and age rules need no second code path.
- Requests approval, weekly limits or downloader choices - owned by existing ask routes and screens.
- Backend routes, list tables, play tables or migrations - owned by phases 002, 003, 004 and feature 1.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/requests/ListDownload.svelte` | Create | Host of the add and ask dialogs for one title or a walk |
| `app/frontend/src/lib/requests/AddMovieDialog.svelte` | Modify | Optional `onclose` |
| `app/frontend/src/lib/requests/AddShowDialog.svelte` | Modify | Optional `onclose` |
| `app/frontend/src/lib/requests/AskMovieDialog.svelte` | Modify | Optional `onclose` |
| `app/frontend/src/lib/requests/AskShowDialog.svelte` | Modify | Optional `onclose` |
| `app/frontend/src/lib/requests/AskAllSheet.svelte` | Modify | Count before the press, note line, search for a Library movie, per-title words |
| `app/frontend/src/lib/requests/ask-all.ts` | Modify | `AskAllCard`, not out yet, the cap, the search result |
| `app/frontend/src/lib/requests/ask-all.test.ts` | Modify | Cases for the new rules and the unchanged series rules |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | Modify | State words, row button, empty list rows, menu action |
| `app/frontend/src/lib/requests/ListMenu.svelte` | Modify | "Download what is missing" or "Request what is missing" |
| `app/frontend/src/lib/requests/AddTitlesView.svelte` | Modify | State words and "From your Watchlist" |
| `app/frontend/src/lib/requests/personal-lists.ts` | Modify | State words, action choice, missing items, suggestions, lookup |
| `app/frontend/src/lib/requests/personal-lists.test.ts` | Modify | Vitest cases for the helpers |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export `ListDownload`, `actionFor` and the type `DownloadTitle` |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | Modify | Mount `ListDownload` and reload after an action |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | Add the new `requests.personalLists.*` keys |
| `app/tests/requests/personal-lists.spec.ts` | Modify | Download, Request, suggestions and permission cases |
| `design-system/pages/lists/[id]/README.md` | Modify | State words, actions and empty list rows, with refreshed screenshots |
| `design-system/pages/lists/[id]/add/README.md` | Modify | State words and the Watchlist section, with refreshed screenshots |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the general lesson on one host for dialogs |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `ListDownload.svelte` is the only place where a list screen opens an add, ask or "all" sheet. `walk(items)` is for TV shows: it opens one dialog at a time in the given order, opens the next after an add or ask and a close, and stops when a dialog closes without one. It never opens with `oneTap` and never posts by itself. | The browser walk case of phase 011 confirms the first show dialog, sees the second, closes it and sees no further dialog and only one new title. In this phase `rg -n 'walk' app/frontend/src/lib/requests/ListDownload.svelte` prints a line and Vitest covers the order of `missingShows`. |
| REQ-002 | A watched movie leaves the Watchlist list page, and a show leaves after its last aired episode. Undo of the tick brings it back. | The Playwright Watchlist undo case sees the title again after Undo. |
| REQ-003 | Each list row shows either a button or one of "On server", "Not on server", "In cinemas", "Not out yet". The button is "Download" for `manage_library` and "Request" for `ask` without it, only when the title is unwatched and `not_on_server`. A movie with `in_cinemas` shows "In cinemas". | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0 and covers `actionFor` and `serverWords`, also a watched missing title. The Playwright permission case sees Download as owner and Request as member. |
| REQ-004 | A movie Download calls `AddMovieDialog.open(movie, { oneTap: true })` and nothing else, so the tap adds the movie and the sheet shows quality, Start looking and Undo (shared decisions section 6.30). A show opens `AddShowDialog` from `/shows/lookup?term=tmdb:{tmdb}&source=tmdb`. A Library title that is not on the server calls `POST /api/v1/titles/{id}/search` with `{"choose":false}`. Request opens `AskMovieDialog` or `AskShowDialog` and goes through `POST /api/v1/asks`. | The Playwright Download case sees one `POST /api/v1/titles` and the sheet with Undo. The Playwright Request case sees the ask on the Requests page. |
| REQ-005 | The add page shows "From your Watchlist" and an empty personal list shows "Start with your Watchlist", each with up to three titles of the viewer's own Watchlist (`kind` `watchlist` and `owner_id` 0) that are not on the list, in Watchlist order. "+ Add" calls `POST /api/v1/my/lists/{id}/items` and starts no download. An empty Watchlist, or the Watchlist itself, shows no section. | The Playwright suggestion case adds one title from each place and sees no `/titles` call. Vitest `watchlistSuggestions` covers filtering, order and the empty cases. |
| REQ-006 | The list menu shows "Download what is missing" for `manage_library`, or "Request what is missing" for `ask` without it, with "Movies: {n}" from `bulkPlan(items).send`. It is absent when `n` is 0, without both permissions, and for a picked viewer. It calls `ListDownload.all(name, items)`, which opens the extra question of REQ-014 when it applies, else `AskAllSheet`, and sends nothing by itself. | The Playwright menu case sees the entry and the count for the owner, not for a picked viewer, and no `/asks` or `/titles` POST before the button in the sheet. |
| REQ-013 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0. |
| REQ-014 | When a missing movie the press could send is watched, the press asks first (shared decision 138). It says how many, offers "Only not watched" as the main choice and "Watched ones too" as the second, and Cancel. Cancel, Escape and a press outside send nothing and open nothing. Without such movies there is no extra question. | `(npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts -g 'watched movies question')` exits 0: both choices with their counts, Cancel with no `/asks` or `/titles` POST, a list without watched movies with no question, and a Kid and a member. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | All new words are `requests.personalLists.*` keys, the screens work in light and dark, on desktop and phone, and right to left, and the design system pages match. The general UI part recipe says that one host component opens the dialogs, and `rg -n 'one host' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints a line. | `(npm --prefix app/frontend run build)` exits 0. `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0. `(node design-system/scripts/check.mjs)` exits 0. |
| REQ-008 | A title that was just sent cannot be sent twice by accident. After a Download the row shows "Search started" and after a Request "Requested" for this page visit, also once the list has reloaded. A title the one press sent or found there counts as sent too, so the next press takes the ones left over. An Undo in the add sheet brings the button back. A watched title added to the Watchlist says that it stays hidden. A failed lookup or search says so and brings the button back. | Vitest covers `rowState` for sent, undone and requested items, and `bulkPlan` with a sent set. The Playwright Download case sees "Search started" after the reload and the button again after Undo. |
| REQ-009 | The one press takes every movie with `server_state` `not_on_server`, and watched ones only after "Watched ones too" (REQ-014). It leaves out movies on the server, TV shows and movies without a TMDB id. A movie that is not out yet shows as "Not out yet" and is not sent. Missing TV shows are named by their number in the note line. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts src/lib/requests/ask-all.test.ts)` exits 0 with a case for each of these. |
| REQ-010 | Limits, approval and rights are those of one ask each. An ask-only person sends `POST /api/v1/asks` with `{"id":"tmdb:<n>","follow":true}` per movie, one after the other. The weekly limit stops new asks at the first 429 and marks the rest "Weekly limit reached". A movie that waits for approval shows "Requested". A person with `manage_library` adds each movie with the folder and Pick rules chosen in the sheet, and starts a search for a Library movie without a file. A refusal shows the server's reason on that line and the others go on. | `ask-all.test.ts` covers the 429 stop, a refusal and the search card. The Playwright Request case presses "Request all" as a member with a weekly limit of 1 and sees one "Requested" and one "Weekly limit reached". |
| REQ-011 | Before the press the sheet says how many of the chosen movies go out, and how many fit the weekly limit when that is lower. After the press every movie has a result and a summary stands on top. A closed sheet keeps sending and ends with a toast. | The Playwright Request case reads "Movies to request: 2" and the limit line before the press and both results after it. |
| REQ-012 | A long list sends at most 100 movies per press, and no press of a person without approval rights passes 120 asks in a minute by itself. | `ask-all.test.ts` plans 130 movies with `max` 100 and gets 100 to send and 30 "later". The series Request all plans without a cap as before. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A list row says whether the title is on the server and offers Download or Request when it is missing and unwatched.
- **SC-002**: A member without `manage_library` gets Request, and weekly limits and approval apply through the normal ask flow.
- **SC-003**: The add page and an empty list offer Watchlist titles and "+ Add" starts no download.
- **SC-004**: One press in the sheet requests or adds every missing movie, says how many before and shows a result per title. TV shows are named as left out.
- **SC-005**: The frontend check, lint, test, build, the `personal-lists` browser project, the phone audit and the design system check exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` | No server state or missing count | Wait for phase 9. |
| Dependency | `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` | No one-tap movie add | Wait for that phase. Quote its `open` options and build no second add path. |
| Risk | One press starts many downloads for a person with `manage_library` | High | The sheet lists every movie and its count before the button. Folder and Pick rules are shown. At most 100 per press. |
| Risk | A person sees Download without `manage_library` | Med | Gate on `session.can('manage_library')`. The add routes enforce the same permission. Test a member. |
| Risk | A suggestion "+ Add" starts a download | High | It calls only the list item route. Test that no `/titles` call happens. |
| Risk | The four upstream dialogs, `AskAllSheet.svelte` or `ask-all.ts` change on a newer release | Med | Each edit is optional with the old behaviour as default. The series cases in `ask-all.test.ts` stay unchanged and catch a break. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does one press add many movies? Decision: the source's Add all and Request all sheet. It chooses folder and Pick rules once and sends one normal call per movie.
- What ends a walk over TV shows? Decision: closing a dialog without an add or an ask.
- Which titles count as missing? Decision: a row button needs not watched and `not_on_server`. The one press can take every movie that is `not_on_server`. Watched ones go only after the person picks them in the extra question (shared decision 138). The picture `m-menu-d.jpg` shows "2 to watch". The menu says "Movies: {n}" with all of them and not "{n} to watch".
- Does `missing_count` of phase 009 change? Decision: no. It counts unwatched missing titles, which matches the main choice and the counts of phase 011. The menu and the question count from the items.
- What if every missing movie is watched? Decision: the question still comes, with "Only not watched" off.
- Can a movie that is not out yet be requested? Decision: not by the one press. The title page still offers it, as in HolyArrs.
- How many Watchlist titles are offered? Decision: up to three, in Watchlist order.
- Does a picked viewer get Download on rows? Decision: yes, by their own permission. The menu entry stays with the owner of the list (shared decisions section 7.50).
- What about a Kid? Decision: a Kid with the ask permission gets "Request what is missing" on their own lists. The list answer already hides titles above the limit, the server checks the age rating again, and a Kid sees no shared list (shared decisions section 7.93).

<!-- /ANCHOR:questions -->

---

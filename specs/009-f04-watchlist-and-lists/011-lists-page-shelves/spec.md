---
title: "Feature Specification: Phase 11: lists-page-shelves"
description: "The Lists page shows every list as one plain row, while the concept pictures show Watchlist shelves for TV shows and movies, a featured personal list with its titles, side cards and Watchlist cover tiles. This phase builds that page from the existing list answers."
trigger_phrases:
  - "lists page shelves"
  - "watchlist shelves"
  - "featured list card"
  - "phase 11 lists page shelves"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 11: lists-page-shelves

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
| **Phase** | 11 of 11 |
| **Predecessor** | 010-watchlist-ui-and-download |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, and `/lists` shows the Watchlist shelves, the featured list, the side cards and the Watchlist cover tiles as the four pictures draw them. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Watchlist and personal lists specification.

**Scope Boundary**: Build the content of `/lists` in the Rows view and the Watchlist part of the Covers view, and the kind filter of the list page that "View all" opens. No backend file, route or table changes.

**Dependencies**:
- `../010-watchlist-ui-and-download/` for `ListDownload.svelte`, the state words, `bulkPlan` and `missingShows`.
- `../009-watchlist-read-and-state/` for `server_state`, `in_cinemas`, `runtime_minutes`, `release_date`, `next_episode`, `aired_seasons`, `seen_episodes`, `aired_episodes` and `last_watched_at`.
- `../008-sharing-order-covers/` for the Rows and Covers control, `ListCard`, `ListCover` and `ListSection`.
- `../006-lists-and-list-page/` for the pages, `personal-lists.ts` and `resolveListDisplay`.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for page docs and the general recipe.

**Deliverables**:
- New `WatchlistShelves.svelte` and `FeaturedList.svelte`, a side variant of `ListCard`, and the new `/lists` layout.
- A `?kind=movie` or `?kind=show` filter on `/lists/[id]`.
- Messages, Vitest tests, browser cases, the `/lists` design system page and one lesson in the general UI part recipe.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 010 `/lists` shows each list, the Watchlist too, as one plain row. The pictures show the Watchlist as a TV shows shelf and a Movies shelf with counts and a download button, one personal list with its titles, the other lists as side cards, and two Watchlist tiles in the Covers view. A person cannot see what comes next or what is missing without opening each list.

### Purpose
Draw the Lists page as the concept pictures show it, from the answers the earlier phases give.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/routes/lists app/frontend/src/lib/requests/WatchlistShelves.svelte app/frontend/src/lib/requests/FeaturedList.svelte 2>&1
ls: app/frontend/src/lib/requests/FeaturedList.svelte: No such file or directory
ls: app/frontend/src/lib/requests/WatchlistShelves.svelte: No such file or directory
ls: app/frontend/src/routes/lists: No such file or directory
$ grep -n "tools?: Snippet\|onseeall?:" app/frontend/src/lib/ui/Shelf.svelte
41:		onseeall?: () => void;
42:		tools?: Snippet;
$ grep -n "progress?: number" app/frontend/src/lib/ui/PosterCard.svelte
62:		progress?: number;
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Draw the "Watchlist" section with a "TV shows" shelf and a "Movies" shelf. Each shelf head has a sort control ("Last watched" first for shows, "Release date" first for movies, also "List order" and "Name"), "{n} on server", on desktop also "{m} not out yet", "Download {n}" or "Request {n}", and "View all ({n})".
- Caption each poster: a show "S2 E4 +26 left" (on phone "S2 E4 +26"), "E3 +2 left" when the show has one season, "S1 E1 Not started" when nothing is seen, with a progress bar when partly seen. A movie shows "In cinemas" or its running time as "2 h 12 min".
- Draw "Personal lists" with "{n} lists": one featured card with the list's name, "Shared" badge, "{watched} of {total} watched" bar, sort control, posters with check marks and progress, captions "17 of 42" (counted in aired episodes, as everywhere since shared decisions section 8.103), "Not watched" or the watched date, and under each poster "Download", "On server" or "Not on server". The other lists are side cards with a square cover, "{watched} of {total} watched", a bar and "Private" or "Shared". A Watchlist that another person shares (`kind` `watchlist`, `owner_id` above 0) is a side card too, named with the message key and its owner, with "{n} titles" and no bar.
- Draw the Watchlist in the Covers view as two wide tiles: "TV shows" with "{n} titles" and "Next: {name} S{s} E{e}", and "Movies" with "{n} titles" and "{n} in cinemas now".
- Show each shared Watchlist in the Covers view as a tile after the personal list tiles, with the same name, owner and count.
- Fold the "Watchlist" and "Personal lists" sections with a chevron on phone, and show the header there as a view button and a "+" button.
- Filter `/lists/[id]` by `?kind=movie` or `?kind=show`, which is where "View all" goes.

### Out of Scope
- The sidebar entries and phone tab bar drawn around the page - the Lists menu entry is built by phase 006, the tab bar by `013/manage-into-profile`, the others by their own features.
- New backend routes, fields or tables - owned by phases 002 to 009.
- A saved shelf sort - the pictures show a sort control and no setting; the sort holds while the page is open.
- A one-press request for TV shows - a show needs seasons. "Download {n}" on the TV shows shelf walks the normal dialogs. On the Movies shelf it opens the one press of phase 010.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/requests/WatchlistShelves.svelte` | Create | The two Watchlist shelves and the two cover tiles |
| `app/frontend/src/lib/requests/FeaturedList.svelte` | Create | The featured personal list |
| `app/frontend/src/lib/requests/ListCard.svelte` | Modify | Side card variant with a square cover |
| `app/frontend/src/lib/requests/ListItemsView.svelte` | Modify | Kind filter |
| `app/frontend/src/lib/requests/personal-lists.ts` | Modify | Shelf sort, shelf counts, captions, featured pick |
| `app/frontend/src/lib/requests/personal-lists.test.ts` | Modify | Tests for those helpers |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export the two parts |
| `app/frontend/src/routes/lists/+page.svelte` | Modify | New layout, two detail reads, dialog host |
| `app/frontend/src/routes/lists/[id]/+page.ts` | Modify | Read `?kind=` |
| `app/frontend/src/routes/lists/[id]/+page.svelte` | Modify | Pass the kind filter |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | New `requests.personalLists.*` keys |
| `app/tests/requests/personal-lists.spec.ts` | Modify | Browser cases for the page |
| `design-system/pages/lists/README.md` | Modify | Page states and words, with refreshed screenshots |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the general lesson on using only public props of shared parts |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The Rows view shows "Watchlist" with a "TV shows" and a "Movies" shelf built from the items of the own Watchlist (`kind` `watchlist`, `owner_id` 0). A kind without items has no shelf. An empty Watchlist shows "Nothing on your Watchlist yet". Watched titles are absent. | `(npm --prefix app/frontend run e2e -- --project=personal-lists)` exits 0 with the shelf case. |
| REQ-002 | Each shelf head shows the sort control, "{n} on server", on desktop "{m} not out yet" when above 0, "Download {n}" (or "Request {n}") when a title is missing, and "View all ({n})". `n` of the button is the number of unwatched `not_on_server` items of that kind. The button calls `ListDownload.walk(missingShows(items))` on the TV shows shelf and `ListDownload.all(name, movies)` on the Movies shelf (shared decisions section 8.111). "View all" opens `/lists/{id}?kind=show` or `movie`. | `(npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts)` exits 0 with the count and sort cases. The browser case opens View all and sees only that kind. |
| REQ-003 | Show captions are "S{s} E{e} +{n} left" with `n` the aired episodes left after the next one, "+{n}" without "left" on phone, no season part when `aired_seasons` is 1, no count part when `n` is 0, and "Not started" in place of the count when nothing is seen. A movie caption is "In cinemas" when `in_cinemas`, else the running time "{h} h {m} min" or "{h} h", else empty. | `personal-lists.test.ts` exits 0 and covers each caption form. |
| REQ-004 | "Personal lists" shows "{n} lists" and one featured card: the personal list with the newest `updated_at`, and the lowest id when two are equal, as after an import. It has the name, "Shared" badge, "{watched} of {total} watched" bar, the sort "Not watched first" or "List order", and one poster per title with a check mark when watched, a progress bar when partly seen, the caption "{seen} of {aired}", "Not watched" or the watched date, and "Download", "Request", "On server" or "Not on server". The other personal lists are side cards, and so is every shared Watchlist, with the Watchlist message name, "Shared by {name}", "{n} titles" and no bar. A shared Watchlist is never featured. "{n} lists" counts every card of the section. With no personal list the section offers "+ New list". | The browser case seeds two lists, changes the older one and sees it become featured, and sees a Watchlist another person shares as a side card. `personal-lists.test.ts` covers `sideCards`. |
| REQ-005 | The Covers view shows the Watchlist as two wide tiles with "{n} titles" and "Next: {name} S{s} E{e}" or "{n} in cinemas now", above the personal list tiles of phase 008. A shared Watchlist has its own tile after those. | The browser case switches to Covers and sees both tiles and the shared Watchlist tile. |
| REQ-009 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-04` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | On phone both sections fold with a chevron and the header holds a view button and "+". The page works in light and dark and right to left with no sideways scroll outside the shelves. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and the phone browser case folds a section. |
| REQ-007 | All words are `requests.personalLists.*` keys, and the `/lists` design system page matches. The general UI part recipe says to use only public props of shared parts, and `rg -n 'public props' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints a line. | `(npm --prefix app/frontend run build && node design-system/scripts/check.mjs)` exits 0. |
| REQ-008 | The page stays quick and honest with long lists. A shelf and the featured card draw and look up at most 20 titles, and "View all ({n})" reaches the rest, while counts and "Download {n}" cover all of them. The list cards show as soon as the list answer is there, and each of the two detail reads has its own placeholder and its own retry. A filtered list page names the filter in a chip that removes it. | `personal-lists.test.ts` covers the cap with full counts. The browser spec seeds 25 movies and sees 20 posters and "View all (25)", routes one failed detail read and still sees the cards, and removes the chip to see both kinds. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `/lists` shows the Watchlist shelves, the featured list and the side cards with the words of `lists-d` and `lists-p1`.
- **SC-002**: The Covers view shows the two Watchlist tiles of `lists-cov-d` and `lists-p2`.
- **SC-003**: The frontend check, lint, test, build, the `personal-lists` browser project, the phone audit and the design system check exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../009-watchlist-read-and-state/` item fields and `../010-watchlist-ui-and-download/` `ListDownload` | No captions, counts or download | Build after both. |
| Risk | A large Watchlist makes the page slow | Med | One detail read for the Watchlist and one for the featured list, one batched name read per 500 ids, and shelves that draw only what fits (`Shelf` does this). |
| Risk | The shelf counts differ from the list page | Med | Both count the items of the same answer. Test the counts. |
| Risk | A newer release changes `Shelf` or `PosterCard` | Low | Use only their public props. The type check catches a change. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which list is featured? Decision: the personal list with the newest `updated_at`, own or shared with the viewer. The picture names no rule. The owner of the plan may choose another one.
- What does the sort control offer besides the word in the picture? Decision: "List order" and "Name" on the shelves, "List order" on the featured card.
- Is the shelf sort saved? Decision: no.
- Does "View all" need a new page? Decision: no. The list page of the Watchlist with a kind filter shows it.
- What does "+26 left" count? Decision: the aired episodes after the next one.

<!-- /ANCHOR:questions -->

---

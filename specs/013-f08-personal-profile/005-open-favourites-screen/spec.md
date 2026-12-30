---
title: "Feature Specification: Open Favourites screen"
description: "Phase 5 adds /profile/favourites with tabs for TV shows and movies, a heart on every card and an on-server mark or Download, and two favourite shelves on /profile."
trigger_phrases:
  - "open favourites screen"
  - "profile favourites page"
  - "hearted titles with on-server badge"
  - "phase 5 open favourites screen"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: open-favourites-screen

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
| **Phase** | 5 of 12 |
| **Predecessor** | 004-favourites-api-store |
| **Successor** | 006-my-tv-shows |
| **Handoff Criteria** | `/profile/favourites` has tabs for TV shows and movies with counts, a heart on every card and an on-server mark or Download button, `/profile` shows the Favourite TV shows and Favourite movies shelves with `View all`, the empty state shows, the phone audit covers `/profile/favourites`, the design system and code skill are updated and the phase tests pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Personal profile specification.

**Scope Boundary**: Add the `/profile/favourites` route page, the `ProfileFavourites` component, the `profile-favourites` helper and tests, the two `/profile` favourite shelves, the heart and Download buttons, the `profile.json` message keys, the screen owner, the phone audit entry, the browser test coverage, the design system page folder and the general code skill recipe. No table, no API route and no backend change. `ProfileDownload.svelte` holds the Download button and its sheets.

**Dependencies**:
- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` for the one-tap mode of `AddMovieDialog` (shared decision 30).
- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for the `/profile` page, `lib/profile/index.ts`, `messages/en/profile.json`, the `profile` Playwright project and the `/profile` phone audit entry.
- `specs/013-f08-personal-profile/004-favourites-api-store/` for `GET /api/v1/my/favourites`, its Kid filter and the favourites store in `lib/mediafiles/favourites.svelte.ts` exported through `lib/mediafiles/index.ts`.
- `specs/002-holyarrs-design-system/` for the design system folder, `design-system/pages/pages.json` and `design-system/pictures.json`.
- `specs/001-holyarrs-code-skill/` for the general recipe `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`.
- `specs/context/decisions/shared-decisions.md` sections 3 and 4 for permissions, Kid rules, words and shared parts.

**Deliverables**:
- `routes/profile/favourites/+page.svelte`, `lib/profile/ProfileFavourites.svelte`, `lib/profile/profile-favourites.ts` and `lib/profile/profile-favourites.test.ts`.
- Updated `lib/profile/index.ts`, `routes/profile/+page.svelte` with the two favourite shelves, `messages/en/profile.json` and `core/parts/table_screens.go`.
- Updated `app/tests/profile/profile.spec.ts` and `app/tests/whole-app/phone-audit.spec.ts`.
- Updated `design-system/pages/profile/README.md`, `design-system/pages/profile/screenshots/`, `design-system/pages/profile/favourites/README.md`, `design-system/pages/profile/favourites/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json` and `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
After phase 004 a signed-in person can add a heart to movies and shows, but nothing lists the hearted titles. The person cannot see what they hearted, cannot tell whether each title is on the server, and has no page linked from `/profile` that shows the list or says it is empty.

### Purpose
Open a page at `/profile/favourites` with the person's favourite TV shows and movies, let them take one off or download one that is not on the server, and show both kinds as shelves on `/profile`.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/profile 2>&1
ls app/frontend/src/lib/profile 2>&1
rg -n '/profile/favourites|profile\.favourites' app/frontend/src app/tests || true
rg -n '"/profile' app/backend/internal/core/parts/table_screens.go || true
ls: app/frontend/src/routes/profile: No such file or directory
ls: app/frontend/src/lib/profile: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `/profile/favourites` as a thin route page with a `Profile > Favourites` back link, the title and `ProfileFavourites`. On desktop it shows the line `Press a heart to take a title off.`
- Add `ProfileFavourites.svelte` that reads the shared favourites store from `#lib/mediafiles/index.ts`. The page has two tabs, `TV shows` and `Movies`, each with its count, and a poster grid of the chosen kind with the name below.
- Put a filled heart button on every card of the page. It calls `toggleFavourite`, the card leaves the grid and the count moves down. The concept page shows it (shared decision 41).
- Mark every card `On server`, or give it a `Download` button when it is not on the server (shared decision 38). A movie downloads with `AddMovieDialog` in its one-tap mode (shared decision 30). A show, and any title for a person who may only ask, uses the same sheets as the `+` on cards (`QuickAsk.svelte` in `lib/requests`). A person who may neither add nor ask sees `Not on the server`.
- Add `profile-favourites.ts` with the card model. It uses the `Favourite` type and `favouriteKey` of phase 004 from `#lib/mediafiles/index.ts`. The list answer of phase 004 already carries the name, year and poster of titles outside the Library, so the page makes no other lookup.
- Cover the states loading, load failed, offline, empty kind and nothing at all, and give the removal an Undo. The exact rules and words are in `plan.md`.
- Show an `EmptyState` with links to `/library` and `/profile` when there is no favourite. On `/profile` render two shelves, `Favourite TV shows` and `Favourite movies`, each with a `View all (n)` link to `/profile/favourites?kind=show` or `?kind=movie`, the newest first, with the same marks and Download buttons and no heart. An empty kind hides its shelf.
- Add the `/profile/favourites` screen owner `Core` in `core/parts/table_screens.go` and the `/profile/favourites` entry in `phone-audit.spec.ts`.
- Add message keys under `profile.favourites.` in `messages/en/profile.json`, add Vitest and Playwright coverage, and update the design system profile/favourites folder and the general code skill recipe.

### Out of Scope
- New API routes, tables, stores or backend changes - phase 002 owns the `favourites` table, phase 004 owns the `/api/v1/my/favourites` routes and the frontend store.
- Adding hearts. Feature 2 owns the heart on title pages and phase 004 owns the toggle.
- Another person's favourites or visibility switches - phases 007 and 009 own visibility and `/profile/[id]`.
- `/profile` totals, My TV shows, edit controls and badges - phases 003, 006, 008 and 010 own those.
- The cover from a favourite - phase `../008-edit-profile-screen/`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/profile/favourites/+page.svelte` | Create | Thin `/profile/favourites` page with `PageHeader` and `ProfileFavourites` |
| `app/frontend/src/lib/profile/ProfileFavourites.svelte` | Create | Tabs, card grid, shelf variant, hearts, marks and empty state |
| `app/frontend/src/lib/profile/ProfileDownload.svelte` | Create | Download button and the add or ask sheets |
| `app/frontend/src/lib/profile/profile-favourites.ts` | Create | Card model over the list answer |
| `app/frontend/src/lib/profile/profile-favourites.test.ts` | Create | Vitest tests for the card model and fallbacks |
| `app/frontend/src/lib/profile/index.ts` | Modify | Export `ProfileFavourites` and the helpers |
| `app/frontend/src/routes/profile/+page.svelte` | Modify | Add the two favourite shelves below the profile summary |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add `profile.favourites.*` keys |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/profile/favourites": Core` to `screenOwners` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile/favourites` to `pages` |
| `app/tests/profile/profile.spec.ts` | Modify | Add favourites page and profile shelf browser cases |
| `design-system/pages/profile/README.md` | Modify | Document the two favourite shelves on `/profile` |
| `design-system/pages/profile/screenshots/` | Modify | Recapture the four profile page pictures with the two shelves |
| `design-system/pages/profile/favourites/README.md` | Create | Page doc for Open Favourites |
| `design-system/pages/profile/favourites/screenshots/` | Create | Four PNG page pictures `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` |
| `design-system/pages/pages.json` | Modify | Add the `/profile/favourites` page entry |
| `design-system/pictures.json` | Modify | Add the four Open Favourites picture entries |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the Open Favourites page teaches |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `/profile/favourites` opens with the back link, the title and two tabs `TV shows (n)` and `Movies (n)`. `?kind=movie` opens the Movies tab. `/profile` shows `Favourite TV shows` and `Favourite movies` shelves with `View all (n)` and hides a shelf whose kind is empty. | `(npm --prefix app/frontend run e2e -- --project=profile)` passes the tab, count, shelf and `View all` cases. |
| REQ-002 | `ProfileFavourites` lists every favourite from the shared store of the chosen kind with name and poster. A card on the server is marked `On server`. A card not on the server and not in the Library has a `Download` button, or `Not on the server` for a person who may neither add nor ask. A Library title without a file shows `Not on the server` and no button. | `(npm --prefix app/frontend run test)` exits 0 and the profile browser test sees a card and its mark for a hearted title. |
| REQ-003 | A title outside the Library shows the name, year and poster that `GET /api/v1/my/favourites` carries. Without a name the card shows `TMDB {id}`, or the `ref`, over the poster placeholder. The page asks no metadata route. | `(npm --prefix app/frontend run test)` exits 0 and `profile-favourites.test.ts` covers the full answer and both fallbacks; the profile e2e sees no request to `/api/v1/metadata`. |
| REQ-011 | The heart on a page card removes the favourite, the card leaves and the chip count moves down. A toast says it and holds `Undo`, which adds the title again. A failed call keeps the card and shows a toast. A second press while the call runs does nothing. Focus moves to the heart of the next card, else of the previous card, else to the selected chip. | The profile e2e presses a heart and sees the card and the count go and focus on the next heart, presses `Undo` and sees the card come back, and with a 500 answer sees the card stay. |
| REQ-012 | `Download` on a movie opens the one-tap add of `AddMovieDialog`, on a show the show add sheet, and for a member who may ask the ask sheet. Tracking a favourite never starts a download by itself. | The profile e2e presses `Download` for a stubbed movie and show as owner and as member and sees the matching sheet and request. |
| REQ-004 | An empty list shows an `EmptyState` with `profile.favourites.emptyTitle` and `profile.favourites.emptyText` and links to `/library` and `/profile`. | `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 and the empty case sees the empty title and both links. |
| REQ-005 | A title keyed only by `ref` shows `name` when present, else `ref`, with no link. A Library title that was removed (no `title_id`) still shows with the name and poster of the answer and `Not on the server` or `Download`. | `(npm --prefix app/frontend run test)` exits 0 and `profile-favourites.test.ts` covers both cases. |
| REQ-006 | The Kid-filtered answer from phase 004 is shown as received. No above-limit favourite appears for a Kid and no hidden-part favourite appears. | `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 and a Kid case with an above-limit favourite does not see that card. |
| REQ-015 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The page works in light and dark, on desktop and phone, in right-to-left, and has no sideways scroll or small tap target. The phone audit lists `/profile/favourites` in `pages`. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `rg -n "'/profile/favourites'" app/tests/whole-app/phone-audit.spec.ts` prints one line. |
| REQ-008 | `table_screens.go` gives `/profile/favourites` the owner `Core` and the parts tests pass. | `(go test ./app/backend/internal/core/parts/...)` exits 0 and `rg -n '"/profile/favourites":\s*Core' app/backend/internal/core/parts/table_screens.go` prints one line. |
| REQ-009 | The design system profile/favourites folder, the updated profile page folder and pictures, `pages.json`, `pictures.json` and the general code skill recipe describe the page, the shelf on `/profile` and its four PNG page pictures. | `(node design-system/scripts/check.mjs)` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-014 | While the first load runs the page shows poster skeletons and no empty state. A failed first load shows `LoadError` with retry. A failed later load keeps the last cards. The `/profile` shelves show nothing until the list is loaded and nothing when the first load fails, and the rest of `/profile` stays. | The profile e2e holds the list answer and sees skeletons, answers 500 and sees the retry, and on `/profile` with a 500 sees totals and no shelf. |
| REQ-010 | All new app words use `profile.favourites.*` in `profile.json` and no banned word appears in them. | `(go test ./app/backend/cmd/holyarrs -run TestNoBannedWords)` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run build)` exits 0.
- **SC-002**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=profile && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- **SC-004**: `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs)` exits 0.
- **SC-005**: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/013-f08-personal-profile/004-favourites-api-store/` | The page has no list route or store to read | Build after phase 004. Treat the response `{favourites:[...]}` and the exported store as fixed contracts and do not duplicate the fetch. |
| Dependency | `specs/013-f08-personal-profile/003-own-profile-first-cut/` | The `/profile` page, `profile.json`, `profile` Playwright project and `/profile` phone audit entry are missing | Build after phase 003. Put the two shelves below the profile summary. |
| Risk | A person has hundreds of favourites | Medium | One list call, no lookup per card, and `PosterCard` loads pictures lazily. No paging and no virtual list. |
| Risk | The provider was down, so an outside title has no name or poster | Medium | Fall back to `TMDB {id}` or `ref` over the placeholder and keep the heart and the button usable. The fallback is covered by a unit test. |
| Risk | A Kid or a hidden part sees a title that should stay hidden | High | Render only the rows from the Kid-filtered `GET /api/v1/my/favourites` answer. Never fetch or merge extra titles on the client. The end-to-end Kid case guards this. |
| Risk | The design system folder or code skill path does not exist yet | Medium | Confirm the folder from `specs/002-holyarrs-design-system/` and the general recipe from topic 001 first. Fail the task with the missing path instead of skipping the update. |
| Risk | `profile.json` keys collide with phases 003, 006, 008 and 010 | Low | Keep all new keys under the `profile.favourites.` prefix and make additive JSON edits. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What layout does the page use? Decision: two chips, `TV shows` and `Movies` (`FilterChips`, the pills of the picture), each a poster grid in API order (`created_at DESC`) with `PosterCard`. The shelves on `/profile` use `Shelf`.
- How does every poster say whether it is on the server? Decision: a card on the server is marked `On server`. Else it has `Download`, or `Not on the server` for a person who may neither add nor ask.
- What does a card open? Decision: `/library/{title_id}` when `title_id` is present, else `detailPath(kind, tmdb_id)` when `tmdb_id` is non-empty, else no link.
- What does a show keyed only by `ref` show? Decision: the API `name` when present, else `ref`, and no link.
- Does the page add or remove hearts? Decision: it removes them, as the concept page shows. A heart is added on the title page by feature 2.
- Does removing a heart ask first? Decision: no. It is one press, as the picture says, and the toast holds Undo. The title comes back as the newest favourite.
- What does `/profile` show for favourites? Decision: two shelves, `Favourite TV shows` and `Favourite movies`, each with `View all (n)`, as the concept page shows.
<!-- /ANCHOR:questions -->

---

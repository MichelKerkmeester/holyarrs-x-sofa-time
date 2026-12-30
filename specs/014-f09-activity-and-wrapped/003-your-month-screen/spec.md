---
title: "Feature Specification: Phase 3: your-month-screen"
description: "Viewing activity under Profile. A signed-in person has no screen for their own month of plays. HolyArrs 1.4.26 has playback screens for the owner only and no personal month grid, month navigation or empty states."
trigger_phrases:
  - "your month screen"
  - "personal month grid page"
  - "month view desktop and phone"
  - "phase 3 your month screen"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: your-month-screen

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
| **Phase** | 3 of 7 |
| **Predecessor** | 002-month-read-api |
| **Successor** | 004-wrapped-card |
| **Handoff Criteria** | `/profile/viewing` shows the signed-in person's month grid with day intensity and month navigation from `GET /api/v1/my/month`, and a press on a day shows what was watched, on desktop and phone in light, dark and right to left. Every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Viewing activity and Wrapped specification.

**Scope Boundary**: The page Viewing activity at `/profile/viewing`, its month grid, the day view that a press on a day opens, the month panel, the choice "Visible to", the privacy note, and the same block on the phone profile page. It stands under Profile and gets no menu entry (shared decision 27). The Wrapped card is phase 004. The Wrapped row, earlier months, the year and the tiles are phase 007.

**Dependencies**:
- `014/002-month-read-api` for `GET /api/v1/my/month` and `GET /api/v1/my/month/day`.
- `006/009-watched-history-page` for the page `/settings/watched-history` that the day view links to.
- `013/003-own-profile-first-cut` for `/profile`, `lib/profile/ProfileView.svelte` and the `profile` route map.
- `013/006-my-tv-shows` for the shelf the phone block stands under.
- `013/007-profile-edit-view-api` for `GET` and `PUT /api/v1/my/profile-settings`.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/`.

**Deliverables**:
- `routes/profile/viewing/+page.svelte`, `lib/mediaservers/ViewingActivity.svelte`, `VisibleTo.svelte`, `MonthGrid.svelte`, `DayPlays.svelte`, `month.svelte.ts`, `visibility.svelte.ts`, `month.test.ts`.
- Changes to `ProfileView.svelte`, screen owner, messages, tests, design system page and code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A signed-in person cannot see their own month of plays in HolyArrs 1.4.26. The only playback page is the owner and admin view at `/activity/playback`, and it groups days in UTC.

### Purpose
Show the page Viewing activity of the concept picture: the month day by day, what was watched on a pressed day, the month's numbers, and who can see it.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/routes/profile app/frontend/src/lib/mediaservers/ViewingActivity.svelte app/frontend/src/lib/mediaservers/MonthGrid.svelte
ls: app/frontend/src/lib/mediaservers/MonthGrid.svelte: No such file or directory
ls: app/frontend/src/lib/mediaservers/ViewingActivity.svelte: No such file or directory
ls: app/frontend/src/routes/profile: No such file or directory
$ rg -n 'profile/viewing' app/frontend/src app/backend/internal | wc -l | tr -d ' '
0
$ rg -n 'profile-settings' app/backend/internal app/frontend/src | wc -l | tr -d ' '
0
$ rg -n 'month' app/frontend/playwright.config.ts | wc -l | tr -d ' '
0
$ ls app/frontend/src/lib/ui/Sheet.svelte app/frontend/src/lib/mediaservers/DayPlays.svelte 2>&1
ls: app/frontend/src/lib/mediaservers/DayPlays.svelte: No such file or directory
app/frontend/src/lib/ui/Sheet.svelte
$ rg -n 'export function detailPath' app/frontend/src/lib/core/paths.ts
37:export function detailPath(kind: 'movie' | 'show', tmdb: string): string {
$ rg -n 'role="grid"' app/frontend/src | wc -l | tr -d ' '
0
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Page head "Viewing activity" with "What you watched, day by day, from your watch history." and the top bar trail "Profile > Viewing activity".
- "Visible to" with "only you" and "people on this server", which writes the same setting as the Viewing activity switch of Edit profile (shared decision 32).
- A card with the month name, previous and next arrows, Monday to Sunday heads and one tile per day. A tile shows the day number and the number of plays (dots on the phone), in three strengths for 1, 2 and 3 or more. Today is outlined, days to come are dimmed.
- The legend "Fewer", four squares, "3 or more episodes".
- The panel "{Month} so far" (a past month: "{Month}") with Episodes, Movies, Days with something watched and Watch time.
- The note "Nobody else sees this page. The owner and admins can still see server playback if it is switched on." with a second text when others can see it.
- On the phone profile page: "Viewing activity", a lock chip "Only you", the month, the grid and the line "17 episodes 2 movies 9 days".
- Loading, error, empty, history-off and exact-days states, as the table States in `plan.md` says.
- The month kept in the address (`?month=`), so Back and reload keep it.
- A press on a day (click, tap, Enter or Space) opens what was watched that day: a centred box on desktop, a bottom sheet on the phone, on the page and on the phone profile block (shared decision 108). It is read only.
- The grid works by keyboard with one tab stop.
- Empty days, days to come, many titles, plays without a date and the time zone of the viewer, as `plan.md` says under Day view.

### Out of Scope
- Wrapped card: phase 004. Wrapped row, the earlier month and year lines of the panel, the year card and the six tiles under it: phase 007.
- Menu, search, phone tab bar and profile header in the pictures: they exist in HolyArrs or come from feature 8.
- A menu entry: shared decision 27 puts this page under Profile.
- Marking plays and editing dates: feature 1 owns them. The day view has no tick, no date change and no delete.
- Badges and levels on the month: no picture of this page shows them (shared decision 115). They stay on the profile (topic 013).

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/profile/viewing/+page.svelte` | Create | The page, sets the top bar trail |
| `app/frontend/src/lib/mediaservers/ViewingActivity.svelte` | Create | The block, full and compact |
| `app/frontend/src/lib/mediaservers/VisibleTo.svelte` | Create | The visibility menu and chip |
| `app/frontend/src/lib/mediaservers/MonthGrid.svelte` | Create | Monday-first grid with a button per day |
| `app/frontend/src/lib/mediaservers/DayPlays.svelte` | Create | The day view in a `Sheet` |
| `app/frontend/src/lib/mediaservers/month.svelte.ts` | Create | Types, state, month math, day keys, month and day loaders |
| `app/frontend/src/lib/mediaservers/visibility.svelte.ts` | Create | Read and write of the setting |
| `app/frontend/src/lib/mediaservers/month.test.ts` | Create | Vitest tests |
| `app/frontend/src/lib/mediaservers/index.ts` | Modify | Export `ViewingActivity` and helpers |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Modify | Phone: the compact block below My TV shows. Desktop: a link card "Viewing activity" |
| `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json` | Modify | `mediaservers.month.*` keys |
| `app/backend/internal/core/parts/table_screens.go` | Modify | `"/profile/viewing": Media` |
| `app/frontend/playwright.config.ts` | Modify | Project `month` |
| `app/tests/mediaservers/month.spec.ts` | Create | Browser tests |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `'/profile/viewing'` |
| `design-system/pages/viewing-activity/README.md` | Create | Page doc |
| `design-system/pages/viewing-activity/screenshots/` | Create | Four PNG files |
| `design-system/pages/pages.json` | Modify | Page entry |
| `design-system/pictures.json` | Modify | Picture hashes |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | What the page teaches |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | The route |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | The test project |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `/profile/viewing` fetches the month with the browser time zone and draws the card: month name, arrows, Monday-first tiles with number and count, strengths for 1, 2 and 3 or more, today outlined, days to come dimmed, legend. The next arrow is off on the current month. | Vitest `month.test.ts` passes. The `month` Playwright project passes grid, count, navigation and time zone cases. |
| REQ-002 | Loading, error with retry, empty month, history off and `exact_days: false` states show as in `plan.md`. The arrows and the grid stay usable in the error and empty states. Own plays still show while history is off. | The `month` project passes one case for each, and the line is absent when `exact_days` is true. |
| REQ-003 | All words come from `messages/en/mediaservers.json` and pass the word checks. | `npm --prefix app/frontend run test` passes and the build prints `word check: clean`. |
| REQ-004 | The page works on desktop and phone, light, dark and right to left, with no sideways scroll and no serious axe violation. Dots replace the counts on the phone. | The `month` project cases and the phone audit pass. |
| REQ-005 | `/profile/viewing` is screen owner `Media`, shows the trail to Profile, and no menu row is added. | `go test ./app/backend/internal/core/parts` passes. `rg -c 'viewing' 'app/frontend/src/routes/(frame)/nav.ts'` exits 1. |
| REQ-008 | The panel shows Episodes, Movies, Days with something watched and Watch time, with the line "Watch time is an estimate." | A browser case checks the four numbers from a stubbed answer. |
| REQ-009 | "Visible to" reads `GET /api/v1/my/profile-settings`. A choice reads it again, then writes `PUT` with that answer and only `activity` changed, so a change made in another tab is not undone. A failed save puts the old choice back and says so. A Kid sees "only you", cannot change it, and no settings request is made. | Browser cases check the request body after a change in between, the failed save and the Kid. |
| REQ-010 | The privacy note matches the setting and always says that the owner and admins can see server playback. While the setting is unknown (loading or failed), no text claims "only you". | A browser case checks both texts and a failed settings read. |
| REQ-011 | On the phone `/profile` shows the compact block below My TV shows, and on desktop a link to the page. At desktop width the block is not rendered, so no month request is made there. | A browser case at both widths counts the requests. |
| REQ-012 | Every tile has a spoken label with its date and number of plays. Strength is never told by colour alone. | A browser case reads the labels of a day with plays, an empty day, today and a day to come. |
| REQ-013 | A press on a past day or today with plays opens the day view for that date and the browser zone: the full date, the number of plays, and each title with picture, name and, for a show, its episodes. A title links to `/library/{id}`, else to its title page, else it has no link. A title with `title_id` 0 says "Not on the server". Closing returns the focus to the tile. | The `month` project opens a day on desktop and as a bottom sheet on the phone, checks the request has `date` and `tz`, follows a link and closes with Escape and the close button. |
| REQ-014 | The grid is one tab stop. Left and right move a day (mirrored right to left), up and down a week, Home and End to the ends of the week, Page Up and Page Down a month, never past the current month. Enter and Space open the day. A day to come can take focus and does not open. | Vitest tests `moveDay`. A browser case does each key in left to right and right to left. |
| REQ-015 | An empty past day or an empty today opens the day view with "Nothing marked as watched on this day." and sends no request. A day with more than 3 episodes of a show shows 3 and "Show all {n}". Titles and episodes over the caps are told as "and {n} more". | Browser cases count requests on an empty day and use a stubbed day with 120 titles and 60 episodes of one show. |
| REQ-016 | Days are those of the browser zone. The day view says that plays without a date are on no day, and says when a day may be inexact (`exact_days: false`) or watch history is off. Loading, failure with retry and a signed-out state work. A day whose total differs from its tile reads the month again. | The `month` project runs one case in `Europe/Amsterdam` with a play at 23:30 UTC, and one case per state. |
| REQ-017 | A Kid gets the same day view, with only what the server sends. | A browser case as a Kid opens a day and sees no other request than the day route. |
| REQ-018 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-09` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | Design system page, pictures and code skill describe the screen. | `node design-system/scripts/check.mjs` and `check-citations.cjs` exit 0. |
| REQ-007 | Month math handles 28 to 31 days, Monday starts, six weeks and no zone drift. | Vitest boundary tests pass. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run test)` exits 0.
- **SC-002**: `check`, `lint` and `build` of the frontend exit 0.
- **SC-003**: The `month` Playwright project and the phone audit exit 0.
- **SC-004**: The design system and citation checks exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Month route and profile settings routes | Page or visibility cannot work | Block the build on the listed phases |
| Dependency | Feature 10 replaces the old switches (shared decision 15) | "Visible to" would write a setting nobody reads | Request to feature 10 (shared decision 71): its visibility phase replaces the choice in `VisibleTo.svelte` with a link to its page, stops the write in `visibility.svelte.ts`, takes the privacy note from the watched part, updates `month.spec.ts` and depends on `014/your-month-screen`. |
| Risk | Writing one switch resets another | High | Send back every value of the `GET` answer. Test it. |
| Risk | Hard-coded colours or physical spacing | Medium | `color-mix(in oklab, var(--accent) N%, var(--surface-2))` and logical properties |
| Risk | The web build fails on a path with a space | Low | Build from a clone path without spaces |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- May the page be called Viewing activity? Decision: yes. The banned word check is case sensitive (`cmd/holyarrs/words_test.go`), and only the capital word is banned.
- What number stands in a tile? Decision: all plays of the day, a movie counts as one. The legend keeps the words of the picture.
- The desktop profile picture shows no way to this page. Decision: a link card on `/profile`, so it can be reached.
- The phone picture has no privacy note. Decision: the chip menu says the line about owner and admins.
- How far back do the arrows go? Decision: the previous arrow is always on. An old month without plays draws an empty grid and says so.
- What does a press on a tile do? Decision: it opens the day view (shared decision 108). No picture shows one, so it uses the sheet of HolyArrs and the rows of a diary.
- What does a press on an empty day do? Decision: it opens the view and says that nothing is marked. A day that does nothing would look broken.
- A day to come? Decision: it takes focus, so the arrows cross it, and opens nothing.
- Does the day view change anything? Decision: no. It links to the title page and to Watched history, where feature 1 has the changes.
- Badges or a level on the month or year? Decision: none, because no picture of this topic shows them (shared decision 115).
- `phases.json` once named `month.spec.ts` for the unit test. Decision: `month.test.ts`, because Vitest runs only `src/**/*.test.ts` (`app/frontend/vite.config.ts:42`).
<!-- /ANCHOR:questions -->

---

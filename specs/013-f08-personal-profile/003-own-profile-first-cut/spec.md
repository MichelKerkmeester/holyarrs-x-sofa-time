---
title: "Feature Specification: Phase 3: own-profile-first-cut"
description: "A signed-in person has no Profile page. This phase adds /profile with a sidebar row, a row in the phone menu sheet, name, role and picture, totals with an estimated total time from one new read, the current download, a Still to rate link with its count and clear empty states, with Kid totals filtered."
trigger_phrases:
  - "own profile first cut"
  - "phase 3 own profile first cut"
  - "holyarrs profile page first cut"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: own-profile-first-cut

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
| **Phase** | 3 of 12 |
| **Predecessor** | 002-profile-tables-cleanup |
| **Successor** | 004-favourites-api-store |
| **Handoff Criteria** | `/profile` opens from the sidebar and from the phone menu sheet for a signed-in person. It shows name, picture, the role line, the bell and settings buttons, episodes, movies and total time, the current download, the Still to rate link with its count, the privacy note and the empty states, with Kid totals filtered. The profile e2e, phone audit, structure check, design system check and code skill checks pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Personal profile specification.

**Scope Boundary**: The signed-in person's own `/profile` page, its navigation entries, the Still to rate link with its count, and the shared helpers and tests. No favourites, no shows, no edit controls and no other-person view. One new read route supplies the totals. Existing routes supply the rest.

**Dependencies**:
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` for the earlier phase order and the tables used by later phases.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` for `ProfilePlays`, the reader of everything a person watched (shared decision 45). The totals route merges nothing itself. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds), and `loc` and `title` nil.
- `specs/012-f07-personal-ratings/005-still-to-rate` for `GET /api/v1/my/ratings/still` and its `total` count.
- `specs/002-holyarrs-design-system` for `design-system/` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill` for the general recipes and frontend references.
- `specs/013-f08-personal-profile/001-research-personal-profile/research/research.md` sections 2.4, 3.2, 3.3, 4.1, 4.2 and phase 2.

**Deliverables**:
- `/profile` page and `lib/profile` module with `ProfileView`, `profile-totals.ts` and `profile-download.svelte.ts`.
- `GET /api/v1/my/profile-totals` with movies, TV shows, episodes, rewatches and estimated minutes, filtered for a Kid on the server.
- Still to rate link on `/profile` with the count from `GET /api/v1/my/ratings/still?limit=1`, pointing to `/profile/ratings`.
- Profile row under Your stuff in the sidebar, which the phone menu sheet shows too, and a Profile link in the account menu.
- `messages/en/profile.json` and `messages/en/frame.json` key.
- Playwright `profile` project and `app/tests/profile/profile.spec.ts`, plus phone audit entry and backend screen owner row.
- Design system page doc and pictures for `/profile`, and additions to the general code skill recipes and references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A signed-in person has no page of their own. Their name and picture sit in Account, their watch counts sit in the Library, and their current download sits on Home or Downloads. The sidebar and the phone menu have no Profile entry, and a person whose watch history is off or who signs in with a password only sees no explanation of why counts are empty.

### Purpose
Give the signed-in person a `/profile` page with their name, picture, totals, current download and clear empty states, reachable from the sidebar and the phone menu sheet, with Kid totals filtered.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
test -e app/frontend/src/routes/profile/+page.svelte || echo 'no /profile route'
test -e app/frontend/src/lib/core/i18n/messages/en/profile.json || echo 'no profile.json'
rg -n "href: '/profile'|to\('/profile'\)" 'app/frontend/src/routes/(frame)/nav.ts' app/frontend/src/routes/+layout.svelte || echo 'no /profile link in menu or tabs'
no /profile route
no profile.json
no /profile link in menu or tabs
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `routes/profile/+page.svelte` and the `lib/profile` module with `ProfileView.svelte`, `profile-totals.ts`, `profile-download.svelte.ts`, `index.ts` and their unit tests.
- Show the person's display name or username, picture and role line (`Owner of this server`, `Admin of this server` or `Member of this server`, with a shield mark), tiles for Episodes, Movies and Total time, the current download with poster, name, bar and a chevron to `/downloads`, and the empty states.
- Add `GET /api/v1/my/profile-totals` in `mediaservers`. It reads `ProfilePlays` of phase `006/synced-join-and-dedupe`, so own and synced plays count with watch history off (shared decisions 45 and 56). Total time uses the running time in the Library, else from TMDB, and the tile says it is an estimate (shared decision 7). The exact rules are in `plan.md`.
- Show a bell button that opens the existing alerts panel (`alertsPanel` in `#lib/core/toasts.svelte.ts`) and a settings button. The settings button opens `/settings` when the person may open it, else `/account`. On a phone the bell is at the start and the settings button at the end.
- Show the note under the page: `People on this server see your name, picture and favourites. Your viewing activity and scores stay private unless you share them.` The concept page starts the second sentence with a word the app bans (`app/backend/cmd/holyarrs/words_test.go`), so the sentence starts differently.
- Show a Still to rate link to `/profile/ratings` with the count from `GET /api/v1/my/ratings/still?limit=1` (from phase `012/005-still-to-rate`). Hide only the link when that read fails, and keep the rest of the page.
- Filter totals for a Kid in the route with the Kid limit, so the page never holds a number that counts a hidden title.
- Add a Profile row under Your stuff after Calendar and before Requests in `routes/(frame)/nav.ts`, so the order reads Watch, Lists, Calendar, Profile (shared decision 27). There is no entry for the month. The phone menu sheet lists the same rows. Add a Profile link in the account menu. The phone tab bar does not change here: phase `../011-manage-into-profile/` changes it once (shared decision 68).
- Add `messages/en/profile.json` for the page and the `frame.nav.profile` key in `messages/en/frame.json`.
- Add `profile: 9` and the route mapping to `structure-graph.ts`, add `/profile` to `screenOwners` as Core, add the `profile` Playwright project and `app/tests/profile/profile.spec.ts`, and add `/profile` to the phone audit page list.
- Update `design-system/pages/profile/README.md`, its `screenshots/` folder, `design-system/pages/pages.json`, `design-system/pictures.json` and the general code skill recipes and frontend references (shared decision 76).

- Draw the picture with an accent ring, title the download card `Downloading now` with the season when the download is one season, refresh it every 5 seconds while the page is visible, and on a phone keep the name with the bell and the buttons in a top bar once the page is scrolled, as the concept pictures show.
- Show skeletons while loading and a retry when the totals fail. The layout, states and English words are in `plan.md`.

### Out of Scope
- Favourite shelves, `/profile/favourites` and its link - phase `../005-open-favourites-screen/`.
- My TV shows on the profile - phase `../006-my-tv-shows/`. The My TV shows page - phase `../012-my-tv-shows-page/`.
- The Edit profile button, the Edit profile page and the cover from a favourite - phases `../007-profile-edit-view-api/` and `../008-edit-profile-screen/`.
- The share button - phase `../009-see-it-as-others/`, which builds the page it points to.
- Other-person profile and preview - phase `../009-see-it-as-others/`.
- The level card and the badge count - phase `../010-level-and-badges/`.
- New tables or migrations.
- The month grid under My TV shows on the phone picture. That is Viewing activity, which phase `014/003-your-month-screen` builds on `/profile` (shared decisions 27 and 32).
- The phone tab bar of the picture (Explore, Watch, Lists, Calendar, Profile). Phase `../011-manage-into-profile/` builds it (shared decision 68).
- Moving Manage into Profile - phase `../011-manage-into-profile/`. This phase keeps the phone tab bar, the Manage or More tab and its sheet.
- The Still to rate page, route and list - phase `012/005-still-to-rate` owns them. This phase adds only the link and count on `/profile`.
- New shared UI parts or new tokens - reuse existing parts under `#lib/ui/` and existing tokens in `tokens.css`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/profile/+page.svelte` | Create | Thin page that renders `ProfileView` through `#lib/profile/index.ts` |
| `app/frontend/src/lib/profile/index.ts` | Create | Public surface for `ProfileView`, totals helpers, download state and helper types |
| `app/frontend/src/lib/profile/ProfileView.svelte` | Create | Own profile view with identity, role line, buttons, totals, download, privacy note, Still to rate link and count and empty states |
| `app/frontend/src/lib/profile/profile-totals.ts` | Create | Totals type, read of `/my/profile-totals` and the days and hours words |
| `app/frontend/src/lib/profile/profile-totals.test.ts` | Create | Unit tests for total time words and the zero cases |
| `app/frontend/src/lib/profile/profile-download.svelte.ts` | Create | Current download selection, fetch and sign-out reset |
| `app/frontend/src/lib/profile/profile-download.test.ts` | Create | Unit tests for active row choice and reset |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Create | English page keys with the `profile.` prefix, including `profile.still.*` |
| `app/frontend/src/lib/core/i18n/messages/en/frame.json` | Modify | Add `frame.nav.profile` |
| `app/frontend/src/structure-graph.ts` | Modify | Add `profile: 9` to `LAYER` and map `routes/profile` in `ROUTES` |
| `app/frontend/src/routes/(frame)/nav.ts` | Modify | Add the Profile row in the `yours` section after Calendar and before Requests |
| `app/frontend/src/routes/(frame)/nav.test.ts` | Modify | Update expected rows under Your stuff for owner, member and approver in the same order |
| `app/frontend/src/routes/+layout.svelte` | Modify | Add the Profile link in the account menu |
| `app/frontend/src/lib/downloads/index.ts` | Modify | Export `nowPhases` so the profile download helper uses the same phase set |
| `app/frontend/playwright.config.ts` | Modify | Add the `profile` project with `testMatch: '**/profile/*.spec.ts'` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profile` to the `pages` list |
| `app/tests/profile/profile.spec.ts` | Create | Browser tests for navigation, identity, totals, download, empty states, Still to rate link and count and Kid totals |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `"/profile": Core` to `screenOwners` |
| `app/backend/internal/mediaservers/routes_profile_totals.go` | Create | Handler, totals rules and the title lookup fields |
| `app/backend/internal/mediaservers/routes_profile_totals_test.go` | Create | Totals, running time, Kid and history-off tests |
| `app/backend/internal/mediaservers/routes.go` | Modify | Register the route and hold the wired functions |
| `app/backend/internal/accounts/scopes_profile_totals.go` | Create | Permission and read scope |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the route to the closed list |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Wire the Kid functions and the title lookup |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Describe the route |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated |
| `docs/dev/api-routes.md` | Modify | Regenerated |
| `design-system/pages/profile/README.md` | Create | Page doc for `/profile` |
| `design-system/pages/profile/screenshots/` | Create | Four PNG page pictures for `/profile` named as topic 002 requires |
| `design-system/pages/pages.json` | Modify | Add the `/profile` page entry |
| `design-system/pictures.json` | Modify | Add the `/profile` screenshot entries |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the profile page teaches |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-module.md` | Modify | Add what the `profile` module teaches |
| `fork/sk-code--holyarrs/recipes/frontend/add-messages.md` | Modify | Add the `profile.json` prefix rule |
| `fork/sk-code--holyarrs/recipes/frontend/add-test.md` | Modify | Add the `profile` Playwright project |
| `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md` | Modify | Add what the totals route teaches |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the `/profile` page and menu entries |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Record the `profile.json` message file rule |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the `profile` Playwright project and phone audit page |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A signed-in person opens `/profile` from the Profile row under Your stuff in the sidebar, after Calendar and before Requests, and on a phone from the same row in the menu sheet. The phone tab bar does not change in this phase (shared decision 68). | `npm --prefix app/frontend run e2e -- --project=profile` passes the navigation test, and `npm --prefix app/frontend run test` passes `nav.test.ts` with `Profile` between `Calendar` and `Requests`. |
| REQ-002 | `/profile` shows the display name when set, else the username, and the avatar from the session with the `Avatar` placeholder when there is none. | The profile e2e identity assertion sees the saved display name, and the empty name case sees the username. |
| REQ-003 | `GET /api/v1/my/profile-totals` counts distinct watched movies, distinct shows with a watched episode outside season 0 and distinct watched episodes outside season 0, from `ProfilePlays` without hidden rows. It counts own plays and imported plays with watch history off and titles that are not in the Library. | `(go test ./app/backend/internal/mediaservers -run TestProfileTotals)` passes. |
| REQ-004 | The current download card shows the first row of `/api/v1/downloads/view?limit=100&rest=0` whose `phase` is in `nowPhases` from `lib/downloads`. A done or failed row is not shown. With no active row the page shows the no-download line. | `npm --prefix app/frontend run test` passes `profile-download.test.ts`, and the profile e2e download assertion sees only the downloading row. |
| REQ-005 | Empty states follow this order. Totals above zero show totals even when `enabled` or `linked` is false (shared decision 37). With zero totals and `enabled` false, the page shows the watch-history-off state. With zero totals, `enabled` true and `linked` false, the page shows the password-only state. With zero totals, `enabled` true and `linked` true, the page shows the nothing-watched-yet state. | The profile e2e passes the watch-history-off, password-only and nothing-watched tests with the exact English headings from `profile.json`. |
| REQ-006 | For a Kid the route leaves out every play of a title above the limit, and every title outside the Library with no known rating, before it counts. | `(go test ./app/backend/internal/mediaservers -run TestProfileTotalsKid)` passes. |
| REQ-007 | `/profile` has a `screenOwners` row as Core, the `profile` Playwright project depends on `setup`, and `/profile` is in the phone audit `pages` list. | `(go test ./app/backend/internal/core/parts/...)` passes `TestEveryScreenHasAPart`, and `npm --prefix app/frontend run test:e2e:phone-audit` includes `/profile` in its page list. |
| REQ-015 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| REQ-008 | The design system folder records `/profile` and the code skill records the new route, module, message file and test project, in the same commit. | `(node design-system/scripts/check.mjs)` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-009 | The page has no typed English text outside the message files, no banned word, no new token and no new shared UI part. It works in light and dark, desktop and phone, and right to left with logical CSS properties. | `npm --prefix app/frontend run build` prints `word check: clean`, `npm --prefix app/frontend run check`, `lint` and `test` exit 0, and the phone audit passes at 360 and 390 wide. |
| REQ-014 | Each part loads on its own, with a skeleton. A failed totals read shows `LoadError` with retry and keeps the rest of the page. The download card refreshes every 5 seconds while the page is visible and names the season of a one season download. | The profile e2e holds the answers and sees skeletons, answers 500 to totals and retries, and sees the progress change and `Season 3`. |
| REQ-010 | `/profile` reads `GET /api/v1/my/ratings/still?limit=1` (route defined by `specs/012-f07-personal-ratings/005-still-to-rate/`) and renders a link to `/profile/ratings` labelled from `profile.still.link` with the count from `total` shown through `profile.still.count` only when `complete` is true. An answer with `complete` false is asked again up to five times and shows no number. When the read fails the link is hidden and the rest of the page still renders. | The profile e2e stubs `/my/ratings/still` with `total: 31` and `complete: true`, sees the link and `31`, sees no number for a stub with `complete: false`, follows it to `/profile/ratings`, and sees no link when the read returns 500. |
| REQ-011 | Total time is the sum of running minutes of every play without hidden rows, rewatches included: the Library running time of the episode or movie, else the TMDB running time, else nothing is added. The tile shows days and hours and says `estimate`. | `(go test ./app/backend/internal/mediaservers -run TestProfileTotalsTime)` passes and the profile e2e sees `52 d 11 h` for a stubbed 75540 minutes. |
| REQ-012 | The page shows the role line, the bell, the settings button and the privacy note. | The profile e2e opens the alerts panel from the bell, follows the settings button as owner to `/settings` and as member to `/account`, and reads the role line and the note. |
| REQ-013 | `GET /api/v1/my/profile-totals` needs a signed-in person, has read scope, part owner `Media` and is closed to plugins. It takes no user id. | `(go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run TestEveryRouteHasAPart)` passes. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`.
- **SC-002**: `(npm --prefix app/frontend run check)`, `lint`, `test` and `e2e -- --project=profile` all exit 0.
- **SC-003**: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and covers `/profile` at 360 and 390 wide.
- **SC-004**: `(go test ./app/backend/internal/core/parts/...)` and `(go test -tags structure ./app/backend/tools/structurecheck)` exit 0.
- **SC-005**: `(node design-system/scripts/check.mjs)` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/012-f07-personal-ratings/005-still-to-rate/` for `GET /api/v1/my/ratings/still` and `total` | `/profile` has no Still to rate count | Build after that phase or stub the answer in tests. Read only `total` and `complete` from `GET /my/ratings/still?limit=1` and hide the link when the read fails. |
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe` for `ProfilePlays` | Without a reader of all watched titles the totals are empty when watch history is off | Shared decision 45 assigns that reader to phase 005. This phase calls it and merges nothing. If it lacks synced or Kodi rows, fix it there. |
| Dependency | `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill` | The page doc, picture manifest and general recipe files do not exist yet | Run those phases first or concurrently. This phase adds the `/profile` entries and edits the listed references only. |
| Risk | A Kid sees numbers that count hidden titles | The route filters before it counts and `TestProfileTotalsKid` proves it. |
| Risk | Existing frame tests read the Your stuff rows | Update `nav.test.ts`. The number in `appframe.spec.ts` counts waiting requests and does not change (shared decision 27). Check `phone.spec.ts` still finds the Manage tab. |
| Risk | A new layer or route regex conflicts on a newer release | The frontend structure test or a rebase fails | Keep the edits to one `LAYER` row, one route regex, one nav row and one menu item. Reapply beside the newer release code after `repin.sh` reports a conflict. |
| Risk | The web build and tests run from a path with spaces and fail in `precompress.mjs` or the server words check | False failures block the handoff | Run the frontend build and tests from a clone path without spaces, as the review notes require. |

<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Where does Profile sit in Your stuff? Decision: after Calendar and before Requests (shared decision 27). Requests stays where HolyArrs has it.
- Does this phase add a phone tab? Decision: no. The page stands in the menu sheet until phase `../011-manage-into-profile/` changes the bar once (shared decision 68).
- Which empty state wins when watch history is off and the person has no linked account? Decision: watch history off wins when totals are zero, because turning it on alone still needs a linked account. Any own play makes totals above zero and hides both states.
- Should the page show a retry control when a read fails? Decision: yes for the totals, with `LoadError` as other pages do. A failed download read leaves no card, or keeps the last one.
- Does the avatar come from `/api/v1/my/profile`? Decision: not until phase 007 adds fields. Use `session.s.avatar` from the existing session answer.
- What does `/profile` show when the Still to rate read fails? Decision: hide the link and keep the rest of the page. When the read succeeds, show the link, with the number from `total`, including 0, only when `complete` is true.
<!-- /ANCHOR:questions -->

---

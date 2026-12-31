---
title: "Feature Specification: Download actions and panel"
description: "Missing episodes on the Watch page show server state but offer no way to start a search or ask for them. This phase adds per-row Download for people who may search, Ask for people who may not, a bulk download banner on the Up next page and a Downloading panel beside the Watch page list."
trigger_phrases:
  - "download ask and panel"
  - "watch download actions"
  - "phase 7 download ask and panel"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: download-ask-and-panel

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
| **Phase** | 7 of 11 |
| **Predecessor** | 006-watch-page-groups |
| **Successor** | 008-up-next-own-marks |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the web check, lint, unit tests, build, watch e2e, phone audit, design check and skill contract check exit 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Up next specification.

**Scope Boundary**: Add per-row Download for people with `manage_library`, per-row Ask for people with `ask` who cannot manage the library, a bulk download banner for managers on `/watch/up-next` and a Downloading panel on `/watch` fed by `GET /api/v1/downloads/view`. Do not add backend routes, tables, migrations, tick behavior or new ask sheets.

**Dependencies**:
- `specs/008-f03-up-next/006-watch-page-groups/` supplies the page layout, `UpNextHero`, `UpNextRow`, `PosterCell` and the `watch-view.ts` helpers.
- `specs/002-holyarrs-design-system/` supplies `design-system/pages/watch/README.md` and the capture script.
- `specs/001-holyarrs-code-skill/` supplies the UI part recipe and the route guard reference.

**Deliverables**:
- State and body helpers in `watch-view.ts` with unit tests.
- Download and Ask actions in `UpNextRow`, `PosterCell` and `UpNextHero`, plus the bulk banner on the Up next page and the downloading line in the header.
- `DownloadingPanel.svelte` beside the list, fed by `/downloads/view` and refreshed by live events.
- `watch.json` keys, `watch-download.spec.ts`, design system page doc and screenshots, and two skill notes.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The Watch page names the next missing episode but gives no way to start a search for it or ask someone to add it. People without `manage_library` must not see a Download button that fails with 403, and the page shows nothing about downloads already in progress.

### Purpose
Offer the right action for each missing episode by permission, add one bulk download banner for managers on the Up next page, and show the running downloads beside the Watch list.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/lib/mediafiles/DownloadingPanel.svelte app/frontend/src/lib/mediafiles/UpNextRow.svelte app/frontend/src/lib/mediafiles/PosterCell.svelte 2>&1 || true
ls: app/frontend/src/lib/mediafiles/DownloadingPanel.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/PosterCell.svelte: No such file or directory
ls: app/frontend/src/lib/mediafiles/UpNextRow.svelte: No such file or directory
$ rg -n '"POST /api/v1/asks":|"POST /api/v1/titles/\{id\}/search":|"GET /api/v1/downloads/view":|nowPhases:|export \{ searchBody' app/backend/internal/accounts/scopes.go app/frontend/src/lib/downloads/downloaders.ts app/frontend/src/lib/discover/index.ts
app/frontend/src/lib/downloads/downloaders.ts:492:export const nowPhases: ReadonlySet<string> = new Set(['waiting', 'downloading', 'stalled', 'paused', 'waiting_to_import', 'importing']);
app/frontend/src/lib/discover/index.ts:110:export { searchBody } from './calendar.ts';
app/backend/internal/accounts/scopes.go:297:	"POST /api/v1/asks":                      webserver.PermAsk,
app/backend/internal/accounts/scopes.go:442:	"POST /api/v1/titles/{id}/search":             webserver.PermManageLibrary,
app/backend/internal/accounts/scopes.go:525:	"GET /api/v1/downloads/view":                                 webserver.NeedSignedIn, // everyone; non-managers see only their own asks
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `missingEpisodes(shows)`, using the phase 3 `nextKind`, for shows whose next item is missing and has `item_id` above 0, `askBody(show, ids)` for a single missing episode ask, and `inProgressDownloads(rows, titleIds)` filtering `/downloads/view` rows to the moving phases and the show ids on the page.
- Show Download on `UpNextRow`, `PosterCell` and `UpNextHero` when the next episode is missing and `session.can('manage_library') && !session.kid`, the same check as phase 003. On phones the list row reads "Not on server" beside Download, and a card in the Watch page grid shows Download under it. A card on the phone Up next page shows the words only, as the pictures do. Show Ask when the next episode is missing, `next.keep_up_to_date` is false, `session.can('manage_library')` is false and `session.can('ask')` is true. Show state words for all other states. A missing episode that is kept up to date reads "Downloads by itself" for people without `manage_library`. `failed` and `needs_a_decision` show their own words and, for managers, still offer Download.
- Download sends `POST /api/v1/titles/{title_id}/search` with the body from `searchBody` exported at `lib/discover/index.ts:110` (`{item_id}` for one episode) and shows a toast.
- Ask first reads `GET /api/v1/titles/{title_id}` for its `ids`, builds the id with the same rule as feature 1 `playTarget` (numeric `tmdb` not equal to `tvdb` or `tvmaze`, else first non-empty in `tvmaze`, `tvdb`, `imdb` order), then sends `POST /api/v1/asks` with `{"kind": "show", "id": "<kind>:<id>", "episodes": [{"season": s, "episodes": [e]}], "follow": true}`. A 409 answer shows the in-library message.
- Show a bulk banner on `/watch/up-next` for managers when one or more next episodes are missing: "2 next episodes are not on your server" ("1 next episode is not on your server" for one), a line naming them ("The Last of Us S2 E1 and Stranger Things S3 E1", with a comma instead of "and" on phones) and the button "Download 2". The press sends one episode search per missing show and reports the count and any failures.
- Add `DownloadingPanel.svelte` on `/watch` only, beside the list on wide screens and below it on phones. It reads `GET /api/v1/downloads/view?limit=100&rest=0` and shows the heading "Downloading" with "{n} running", then for each row the show poster, show name (the row's `title`, never its `name`, which is the release name), "Season {s}, {n} episodes", a progress bar, the percent and "Open Downloads". It hides itself when no row matches, and refreshes on live `download`, `slot`, `import` and `resync` events.
- Show "Season {s} downloading {percent}%" in the header of phase 006 when the header show has a moving download, through its `status` snippet.
- Add message keys to `messages/en/watch.json`, add `watch-download.spec.ts`, update `design-system/pages/watch/README.md` and its four screenshots, update `references/recipes/frontend/add-ui-part.md` and `references/frontend/routes-and-guards.md`.

### Out of Scope
- New backend routes, tables or migrations - every route used already exists in HolyArrs 1.4.26.
- Tick, Undo and row move to the top - phase `009-tick-moves-row` owns that behavior.
- Grouping, hero choice and the split control - phase `006-watch-page-groups` owns them.
- A season or episode ask sheet - this phase asks for the one missing episode only. Existing Ask sheets stay where they are.
- Download removal, pause or choosing a release - the Downloads page owns those actions.
- Own plays and hidden plays - phase `008-up-next-own-marks` owns that read.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/watch/+page.svelte` | Modify | Add permissions, Download and Ask handlers, the downloads read, live listeners, the header line and the two column layout. |
| `app/frontend/src/routes/watch/up-next/+page.svelte` | Modify | Add Download, Ask and the bulk banner. |
| `app/frontend/src/lib/mediafiles/UpNextRow.svelte` | Modify | Show state words and the Download or Ask button on a list row. |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | Modify | Show state words and the Download or Ask button on a grid card. |
| `app/frontend/src/lib/mediafiles/UpNextHero.svelte` | Modify | Show state words and the Download or Ask button on the hero. |
| `app/frontend/src/lib/mediafiles/DownloadingPanel.svelte` | Create | Panel with the moving downloads for the page shows. |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | Add `missingEpisodes`, `askBody` and `inProgressDownloads`, and give `stateKey` the failed and needs a decision words. |
| `app/frontend/src/lib/mediafiles/watch-view.test.ts` | Modify | Unit tests for state kinds, missing list, ask body, ids order and download filtering. |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Export `DownloadingPanel` and the three new helpers. |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | Add the action, state, bulk banner and panel keys. |
| `app/tests/upnext/watch-download.spec.ts` | Create | End-to-end test for owner Download, bulk banner, member Ask and panel. |
| `design-system/pages/watch/README.md` | Modify | Document the actions, bulk banner and panel states. |
| `design-system/pages/watch/screenshots/` | Modify | Refresh `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Record permission gated action props and the side panel pattern. |
| `sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the `manage_library` and `ask` checks for Download and Ask. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `missingEpisodes` uses the phase 3 `nextKind`, so an episode that is being fetched is never missing. It adds no second state list. | `(npm --prefix app/frontend run test -- watch-view.test.ts)` passes cases for every state name and empty state. |
| REQ-002 | Download shows only for missing episodes to people with `manage_library` who are not a Kid and sends `POST /api/v1/titles/{title_id}/search` with `{"item_id": next.item_id}`. | `watch-download.spec.ts` captures the search request as owner and checks no Download button shows for a member or Kid. |
| REQ-003 | Ask shows only for missing episodes that are not kept up to date to people with `ask` who lack `manage_library`. It reads title ids, builds the id with the feature 1 `playTarget` rule, then sends `POST /api/v1/asks` for that one episode. | `watch-download.spec.ts` captures the ask with `kind` show, an id from the `playTarget` rule such as `tmdb:<n>`, `episodes` with season 2 and episode 3, and `follow` true, and checks no Ask for a kept episode. |
| REQ-004 | A bulk banner on `/watch/up-next` for managers states the missing count, names the episodes and "Download {n}" sends one search for every missing episode. Partial failures show a failure toast. | `watch-download.spec.ts` checks the banner text, its names line and two search requests, and a mocked 500 shows the partial failure toast. |
| REQ-005 | `DownloadingPanel` shows moving downloads for the Up next show ids from `/downloads/view?limit=100&rest=0`, with "{n} running", poster, season and episode count, progress, percent and a Downloads link, and hides when empty. The header shows the downloading line for its show. It refreshes on live events. | `watch-view.test.ts` covers filtering and `watch-download.spec.ts` sees the panel beside the list on desktop and below on phone. |
| REQ-006 | All new text comes from `messages/en/watch.json` with no literal English in Svelte files, and light, dark, phone and right to left layouts hold. | `(npm --prefix app/frontend run test)` exits 0 and the phone audit exits 0. |
| REQ-010 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The design system page doc, its four screenshots and the code skill notes change together in one commit. | `(node design-system/scripts/check.mjs)` prints `design check: ok` and `rg -n "Download|Ask|DownloadingPanel" sk-code--holyarrs/references/recipes/frontend/add-ui-part.md sk-code--holyarrs/references/frontend/routes-and-guards.md` prints lines in both files. |
| REQ-009 | A busy download never makes the page jump. A `download` event reads the downloads again at most once every 3 seconds, and reads Up next again only when a download's state changes. | `watch-download.spec.ts` sends progress events and counts no new Up next read, then a state change and counts one. |
| REQ-008 | No backend route, table, migration or module layer row is added. The panel and actions use existing routes and stay inside `lib/mediafiles`. | `git diff --name-only` lists no backend file and `(npm --prefix app/frontend run test)` runs `structure.test.ts` clean. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run test -- watch-view.test.ts)` exits 0.
- **SC-002**: `(npm --prefix app/frontend run check)`, `(npm --prefix app/frontend run lint)`, `(npm --prefix app/frontend run test)` and `(npm --prefix app/frontend run build)` exit 0.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0 and `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- **SC-004**: `(node design-system/scripts/check.mjs)` prints `design check: ok`.
- **SC-005**: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/008-f03-up-next/006-watch-page-groups/` supplies the page, hero, row and grid cell. | No place for the actions or layout. | Wait for phase 6 and modify its files only. Do not create a second `/watch` page. |
| Risk | `watch-view.ts` is in `lib/mediafiles` at layer 3 and `searchBody` lives in `lib/discover` at layer 9. Importing it there breaks `structure.test.ts`. | Structure test fails. | Import `searchBody` in `routes/watch/+page.svelte` only and pass the built body or callbacks down to components. |
| Risk | A Download button shows to a member who lacks `manage_library` and the route answers 403. | Broken action for members. | Gate Download on `session.can('manage_library')`. Test member and Kid cases in `watch-download.spec.ts`. |
| Risk | Ask is refused with 409 when the episode is kept up to date. | Member sees a failing Ask. | Hide Ask when `next.keep_up_to_date` is true and catch 409 with the in-library toast. |
| Risk | The Up next answer has no TMDB id and Ask needs one. | Ask cannot build its body. | Read `GET /api/v1/titles/{title_id}` and build the id with the same rule as feature 1 `playTarget`: use `tmdb` only when it is numeric and not equal to `tvdb` or `tvmaze`, else the first non-empty id in `tvmaze`, `tvdb`, `imdb` order. If no id exists, show the no-id toast. |
| Risk | A newer release edits `lib/mediafiles/index.ts` or adds routes under `routes/watch`. | Rebase conflict on a move to a newer release. | Keep helpers and components in new files, rebase and keep both export sets, then rerun the frontend tests and e2e. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does Ask name an episode when a show uses its chosen episode order? Decision: send `next.tmdb_season` and `next.tmdb_episode`, the raw numbers, and use `season` and `episode` only when they are absent. The page keeps showing the display numbers.
- What does the panel show when no moving download matches the page? Decision: hide the panel.
- Can a Kid ask from Watch? Decision: yes, only for titles left after the phase 2 Kid filter, and the backend checks the rating again.
- What happens when a show title has no usable external id? Decision: hide Ask or show `watch.ask.noId`, and never send a bad ask.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Hide a title"
description: "A person who shares watched history needs a way to keep one movie or show out of what other people see without deleting their own mark. This phase adds per-title hidden rows on the existing visibility table, three signed-in routes, filtering for every other-person view, and a title page button placed through the title page seam owned by feature 2."
trigger_phrases:
  - "hide a title"
  - "hide title from profile"
  - "phase 6 hide title"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Hide a title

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
| **Phase** | 6 of 15 |
| **Predecessor** | 005-maker-pages |
| **Successor** | 007-follow-requests-and-privacy |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and a hidden title is absent from every profile view another person sees while the hider's own data stays unchanged. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Public profiles and following specification.

**Scope Boundary**: This phase stores and serves per-person hidden titles for the same-server profiles built in phase 004 and exposes shared filtering for later preview and hosted copy phases. It does not publish anything, does not edit the existing browsing Hide sheet and does not delete the hider's own plays.

**Dependencies**:
- `specs/015-f10-public-profiles/002-visibility-settings-api` for the `public_profile_hidden_titles` table, the seven parts, the feature switch and the `NeedSelf` visibility routes.
- `specs/015-f10-public-profiles/004-same-server-profiles` for the same-server profile read routes and their visibility helper.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases` for the named title page place `titleActions`. Feature 2 owns `TitlePage.svelte` and its buttons per `specs/context/decisions/shared-decisions.md`, and this phase does not edit that file.
- `specs/007-f02-title-page-buttons/009-phone-bar-and-polish` for the phone bar rules only.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables` for personal plays, `import_run_id` and the same `kind`, `tmdb_id` and `ref` title key.
- `specs/013-f08-personal-profile/007-profile-edit-view-api` for `getProfileView` in `mediafiles/routes_profile_view.go`, where this phase adds the hidden-title check.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` for the code skill and design-system page updates.
- `specs/012-f07-personal-ratings/004-score-tile-and-sheet/` for `LibraryTitlePage.svelte`, where the Library route passes its title snippets (shared decision 97).

**Deliverables**:
- Store and service helpers for `public_profile_hidden_titles`, including the other-person filter and privacy helpers.
- `GET`, `PUT` and `DELETE /api/v1/my/profile-visibility/hidden-titles` with permission, scope, part owner and Kid rule.
- Shared filter for same-server profiles and for the later preview and hosted copy phases, with no hosted service call in this phase.
- `HideTitleButton.svelte`, state store wiring and title page integration through the named `titleActions` place from feature 2 phase `002-download-labels-check-releases`.
- Tests, snapshots, API docs, messages, design-system title page update and code skill updates.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Today a person who opens watched history to other people on the same server has no way to keep one title out of what they see. There is no hidden-title route or button in the app, and the existing `hidden` table from `0113_hidden.sql` only hides titles and genres from browsing, not from profile sharing. The only workarounds hide a whole part or remove the person's own watched mark.

### Purpose
Let a person hide or show one title from its title page, keep a hidden title out of every profile view other people can see, and leave the person's own history and Library untouched.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/profiles 2>&1
ls: app/backend/internal/profiles: No such file or directory
$ rg -n "hidden-titles|HideTitleButton" app || echo "no hidden-titles route or button"
no hidden-titles route or button
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add store and service functions over the existing `public_profile_hidden_titles` table from phase 002. Key rows by person plus `kind`, `tmdb_id` and `ref` and upsert `hidden_at`.
- Add `GET`, `PUT` and `DELETE /api/v1/my/profile-visibility/hidden-titles` with `NeedSelf`, read or write scope, part owner `Core`, Kid rule 403 and owner feature switch 404 code `feature_off`.
- Filter hidden titles from every profile read, including the other-person view `getProfileView` in `mediafiles/routes_profile_view.go`, and every preview or publish payload builder, so a hidden title stays out of what other people see on this server now and in later hosted phases.
- On `getProfileView` and `/profiles/{handle}` the hidden check covers favourites, scores, the cover (chosen and fallback), totals, days and list items, and nothing younger than a day is counted or shown (shared decisions section 7.81).
- In the Calendar, a follower who hid the title, or who followed it less than a day ago, is not named and counts in `followers_hidden`.
- Add shared privacy helpers and tests for date-only one-day-delayed public timestamps, imported history never counting as new activity, watch history off dropping a stored preview, removed titles marking off-server, preview required before publish and never-sent fields.
- Add `HideTitleButton.svelte` and state store support, and place it on the title page through the named `titleActions` place from `specs/007-f02-title-page-buttons/002-download-labels-check-releases`. Do not change `TitlePage.svelte`, the existing browsing Hide sheet or the `hidden` table.
- Update messages, snapshots, OpenAPI, API route doc, phone audit, profile browser test, design-system title page doc and the code skill.
- Keep these privacy rules word for word with a test for each: PR-02 "Others see the day, never the time, and only a day later." with `TestPublicTimestampIsDayAndOneDayDelayed`, PR-03 "Imported history never appears as new activity." with `TestImportedHistoryIsNeverNewPublicItem`, PR-04 "Switching off deletes the public copy." (going private, phase 002; here the stored preview is dropped) with `TestWatchHistoryOffKeepsAudienceAndClearsPreview`, PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." with `TestKidViewerIsRefused`, PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." with `TestNeverSentFields`, PR-14 "You see only what this person opened. What you have in common is worked out on your own server." with `TestHiddenTitleStaysOutOfAllOtherViews`, and PR-17 "You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public." with `TestPreviewRequiredBeforePublish`.
- The watched history page of feature 1 gets what the picture `s-hide` shows: the banner "Followers see a title one day later, so you have time to hide it.", a chip "Only you" with a lock on a hidden title's row, and in the row menu (a bottom sheet on a phone, with poster, title and "Watched today") the item "Hide from others" with "It stays in your own history", or "Show to others" on a hidden title. The banner and the menu item show only to a non-Kid whose watched part is open to someone.

### Out of Scope
- Hosted publishing, hosted delete, preview pages and public list pages - those phases (`010-hosted-copy-and-outbox`, `011-public-lists-screen`, `012-profile-preview`, `013-public-profile-and-find`) are blocked until the owner decides who runs an online service or drops them. This phase only adds the local table use and filter they must call.
- Deleting or editing the person's own plays, watched marks or Library titles - hiding changes what other people see only.
- Direct edits to `TitlePage.svelte` buttons and layout - feature 2 owns that file. This phase uses only the named `titleActions` place and adds no prop to that file.
- Reusing or changing the browsing `hidden` table and `HideSheet.svelte` - that feature hides titles from Explore and search, not from profile sharing.
- Cross-server hidden titles or an online service - all data stays on the signed-in home server.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/profiles/routes_visibility.go` | Modify | Register and serve the three hidden-title routes |
| `app/backend/internal/profiles/store_visibility.go` | Modify | Hidden-title SQL over `public_profile_hidden_titles` and other-person filter |
| `app/backend/internal/profiles/service.go` | Modify | Validation, public timestamp, imported-history filter, preview hash, watch off and removed-title helpers |
| `app/backend/internal/profiles/public_test.go` | Modify | Tests for hidden titles, privacy rules, watch off and removed titles |
| `app/backend/internal/mediaservers/store_watch.go` | Modify | Expose a watch-history-off hook registry for profiles |
| `app/backend/internal/mediaservers/routes_watch.go` | Modify | Run the watch-history-off hook after the setting commits |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add permissions and read scope for the hidden-title routes |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the three hidden-title routes to the closed list |
| `app/backend/internal/mediafiles/routes_profile_view.go` | Modify | Add a hidden-title callback and call it for favourites, scores and the cover in `getProfileView` |
| `app/backend/internal/mediafiles/routes_profile_view_test.go` | Modify | Add tests for hidden favourites, scores and cover and for the delay of a day |
| `app/backend/internal/mediaservers/routes_profile_totals.go` | Modify | `TotalsOf` takes the hidden title keys to leave out before it sums |
| `app/backend/internal/mediaservers/routes_profile_totals_test.go` | Modify | `TestTotalsOfDropsHiddenTitles` |
| `app/backend/cmd/holyarrs/routes.go` | Modify | Set the hidden-title callback to `profiles.HiddenTitleKeys` and filter the totals, days and scores functions |
| `app/backend/internal/discover/calendar.go` | Modify | Do not name a follower who hid the title or followed it less than a day ago |
| `app/backend/internal/discover/calendar_waiting.go` | Modify | Apply the same hidden-title and one-day rule to waiting shows |
| `app/backend/internal/discover/calendar_privacy_test.go` | Modify | Test both |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add Core part owners for the hidden-title routes |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Generated OpenAPI entries for the hidden-title routes |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Route snapshot for the hidden-title routes |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | JSON key snapshot for new fields |
| `docs/dev/api-routes.md` | Modify | Generated route doc |
| `app/frontend/src/lib/profiles/HideTitleButton.svelte` | Create | Hide or show the title on the profile with state and toast |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Hidden-title GET, PUT and DELETE calls |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Hidden-title key and answer types |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | Modify | Hidden-title list state and refresh |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export `HideTitleButton` and its types |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass title key and render `HideTitleButton` in the `titleActions` place |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | English strings under `profiles.hideTitle.*` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Keep title route audited and include the hide control state |
| `app/tests/profiles/public-profile.spec.ts` | Create | Browser test for hiding and showing a title |
| `app/tests/profiles/other.spec.ts` | Modify | Add a hidden favourite to the other-person profile browser test |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Document the profile hide control on the title page |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/` | Modify | New desktop and phone screenshots with the hide control |
| `design-system/pages/pages.json` | Modify | Keep title page picture and code globs current |
| `design-system/pictures.json` | Modify | New picture hashes for the title page |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Record the hidden-title rule and button recipe |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Record hidden-title state store guidance |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the hidden-title and privacy test commands |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Modify | Pass the same title snippets as the title page route, because both routes draw the same page |
| `app/frontend/src/routes/settings/watched-history/+page.svelte` | Modify | Banner, hidden keys and hide actions passed down to the history parts |
| `app/frontend/src/lib/mediafiles/HistoryDay.svelte` | Modify | Pass the hidden flag and the extra menu item to each row |
| `app/frontend/src/lib/mediafiles/HistoryEntry.svelte` | Modify | "Only you" chip on a hidden row |
| `app/frontend/src/lib/mediafiles/EntryMenu.svelte` | Modify | Extra menu item given by the page |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | A signed-in non-Kid person can list hidden titles, hide a title and show a title again through `GET`, `PUT` and `DELETE /api/v1/my/profile-visibility/hidden-titles`. Rows are per person, keyed by `kind`, `tmdb_id` and `ref`, repeated hide is idempotent, and invalid keys return 400. | `(go test ./app/backend/internal/profiles -run 'TestHiddenTitle')` prints `ok`. |
| REQ-002 | A hidden title never appears in any other-person profile read, including `GET /api/v1/users/{id}/profile`, or in a preview or publish payload. It keeps PR-14 "You see only what this person opened. What you have in common is worked out on your own server." with `TestHiddenTitleStaysOutOfAllOtherViews` and PR-17 "You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public." with `TestPreviewRequiredBeforePublish`. | `(go test ./app/backend/internal/profiles -run 'TestHiddenTitleStaysOutOfAllOtherViews|TestPreviewRequiredBeforePublish')` prints `ok` and `(go test ./app/backend/internal/mediafiles -run 'TestProfileViewHides|TestProfileViewShowsNothingYoungerThanADay')` prints `ok`. |
| REQ-003 | Shared profile helpers keep public timestamps date-only and delayed one day, keep imported history out of new activity only, keep the watched audience and drop the stored preview when watch history turns off, mark removed titles off-server and keep never-sent fields out. It keeps PR-02 "Others see the day, never the time, and only a day later." with `TestPublicTimestampIsDayAndOneDayDelayed`, PR-03 "Imported history never appears as new activity." with `TestImportedHistoryIsNeverNewPublicItem`, PR-04 "Switching off deletes the public copy." (going private, phase 002; here the stored preview is dropped) with `TestWatchHistoryOffKeepsAudienceAndClearsPreview` and PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." with `TestNeverSentFields`. Hosted copy delete remains out of this phase and is noted for `010-hosted-copy-and-outbox`. | `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued')` prints `ok`. |
| REQ-004 | Every hidden-title route needs `NeedSelf`, has read or write scope through `ReadRoutes`, has part owner `Core`, is in the plugin closed list, returns 403 for a Kid and returns 404 code `feature_off` when the owner switch is off. It keeps PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." with `TestKidViewerIsRefused`. | `go test ./app/backend/internal/profiles -run TestKidViewerIsRefused` and `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` print `ok`. |
| REQ-005 | The title page shows a `HideTitleButton` with Hide from others and Show to others states for a non-Kid person, passed from the title route in the named `titleActions` place with no edit to `TitlePage.svelte` and no change to the browsing Hide sheet. It works in light and dark, desktop and phone, right to left, and keeps the hider's own plays and watched marks. | `(npm --prefix app/frontend run check)` exits 0, `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing, and `npm --prefix app/frontend run e2e -- --project=profiles` exits 0. |
| REQ-014 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-006 | Route snapshots, OpenAPI and API route doc match the new routes, the design-system title page doc and pictures pass the design check, and the code skill updates pass validation and citation checks. | `go test -tags structure ./app/backend/tools/structurecheck` exits 0, `node design-system/scripts/check.mjs` exits 0 and the skill checks exit 0. |
| REQ-007 | Everything this phase adds to the title page shows at both addresses, `/title/{kind}/{tmdb}` and `/library/{id}` (shared decisions section 7.58). The title route page and `LibraryTitlePage.svelte` of `012/score-tile-and-sheet` pass the same snippets. | The browser test of this phase opens one Library title at both addresses and finds the added part on each. |
| REQ-008 | The watched history page shows the banner, the "Only you" chip and the menu item "Hide from others" with its second line, on desktop and phone. Hiding from there and from the title page change the same row. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes with the case `hide from watched history`. |
| REQ-009 | A profile read keeps imported plays in totals, watched counts and overlap and keeps a title removed from the Library, marked not on the server. Only lists of new activity leave imported plays out (shared decisions section 7.56). | `(go test ./app/backend/internal/profiles -run TestImportedAndRemovedStayOnProfile)` prints `ok`. |
| REQ-010 | A hidden title is absent from the scores, the cover, the totals and the days of both profile routes, and other people see only what is at least a day old there. | `(go test ./app/backend/internal/mediafiles -run 'TestProfileViewHides|TestProfileViewShowsNothingYoungerThanADay')` and `(go test ./app/backend/internal/mediaservers -run TestTotalsOfDropsHiddenTitles)` print `ok`. |
| REQ-011 | The Calendar does not name a follower who hid that title or followed it less than 24 hours ago. That person counts in `followers_hidden`. | `(go test ./app/backend/internal/discover -run 'TestCalendarHiddenTitleFollowerNotNamed')` prints `ok`. |
| REQ-012 | Hide and show follow Behaviour of the Controls in `plan.md`: Undo in the toast, the old state after a failure, and the whole-show words for a show. | The browser cases `hide undo` and `hide a show from an episode row` pass. |
| REQ-013 | A profile read and a Calendar read ask for hidden titles a fixed number of times, not once per row or date. | `TestCalendarHiddenTitleFollowerNotNamed` and `TestProfileViewHides` pass with the one-call fakes. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/profiles -run 'TestHiddenTitle')` prints `ok`.
- **SC-002**: `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused')` prints `ok`.
- **SC-003**: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` prints `ok`.
- **SC-004**: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok`.
- **SC-005**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- **SC-006**: `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test`, `npm --prefix app/frontend run build` and `npm --prefix app/frontend run test:e2e:phone-audit` exit 0 from a clone path without spaces.
- **SC-007**: `(npm --prefix app/frontend run e2e -- --project=profiles)` prints `ok`.
- **SC-008**: `node design-system/scripts/check.mjs` exits 0 and `check-citations.cjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `002-visibility-settings-api` creates `public_profile_hidden_titles`, the visibility service and feature switch. | No table or switch means the phase cannot start. | Block T001 until phase 002 passes validation and read the table shape from its migration. |
| Dependency | `004-same-server-profiles` and `006-hide-title` share the profile read path. | Hidden filtering can be missed in one view. | Put the filter in one exported service helper and call it from every same-server and preview read. |
| Dependency | `007-f02-title-page-buttons/002-download-labels-check-releases` owns the named title page places, including `titleActions`. | A direct edit to `TitlePage.svelte` conflicts with feature 2 and can exceed the 800-line file cap. | Pass `HideTitleButton` from the title route into `titleActions` and do not edit `TitlePage.svelte`. |
| Risk | Watch history off (`mediaservers/store_watch.go:26-57`, `routes_watch.go:22-38`) deletes synced rows but leaves `user_plays` and has no profile hook today. | Synced plays vanish, so a stored preview no longer matches. | Add a hook registry and call it after the off setting commits, then drop stored previews. The audience stays, because own plays do not depend on watch history. Test it. |
| Risk | A title leaves the Library with `titles.state = 'removed'` and keeps its row. | A hosted copy could still show it as on-server. | Key hidden rows by `kind`, `tmdb_id` and `ref`, add a removed-title helper that invalidates the preview hash and calls a queue callback, and test it. |
| Risk | The existing browsing Hide sheet in `TitlePage.svelte:135-139` uses the `hidden` table. | A shared label or table could mix browsing hide with profile hide. | Keep separate table, separate message keys, new component name and explicit UI words Hide from profile and Show on profile. |
| Risk | Upstream edits to `mediaservers`, `mediafiles`, `cmd/holyarrs/routes.go`, plus generated snapshots and messages, can conflict on a newer release. | Repin conflicts and stale files. | Keep edits small, regenerate snapshots and OpenAPI, and use the named `titleActions` place after `fork/repin.sh`. |
| Risk | `npm --prefix app/frontend run build` fails when the checkout path has a space. | Build and e2e checks fail for the wrong reason. | Build and test from a clone whose path has no spaces. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which `ref` value is used for a show without a TMDB id? Decision: use the `source:id` key from `006-f01-watched-history` and store it unchanged in `ref`.
- Should a hidden title also disappear from the hider's own history and Library? Decision: no, hiding affects only what other people see.
- Should the hosted copy delete or mark a hidden title removed? Decision: this phase defines the shared filter and invalidates preview data. Hosted copy behavior belongs to the blocked phases `010-hosted-copy-and-outbox` and `012-profile-preview`.
- Does the title page have a stable place for the hide action? Decision: yes. `007-f02-title-page-buttons/002-download-labels-check-releases` adds the named `titleActions` place. Use it and do not add a second button row or edit `TitlePage.svelte`.
<!-- /ANCHOR:questions -->

---

---
title: "Feature Specification: Phase 4: same-server-profiles"
description: "A signed-in person needs to open another person's profile on the same server and see only the parts that person opened. Calendar also shows every follower name to any signed-in person today, which breaks the private default. This phase adds the local profile directory and profile read routes, the profile page with local overlap labels, and the Calendar follower privacy fix."
trigger_phrases:
  - "same server profiles"
  - "public profile page local"
  - "calendar follower privacy"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: same-server-profiles

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 4 of 15 |
| **Predecessor** | 003-visibility-settings-screen |
| **Successor** | 005-maker-pages |
| **Handoff Criteria** | `GET /api/v1/profiles` and `GET /api/v1/profiles/{handle}` return only opened parts to a signed-in non-Kid person and 404 for a Kid viewer or a private target. Calendar adds `followers_hidden` and hides follower names until `title_follows` opens. `/profiles/[handle]` renders the opened parts with local overlap labels. Every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Public profiles and following specification.

**Scope Boundary**: Only same-server profile reads and the local Calendar privacy fix. This phase adds two backend read routes, one local profile page, one Calendar rule and their tests, snapshots, design system page and skill updates. It adds no hosted copy, no outbound call, no follow button, no hide-title action and no find-people page.

**Dependencies**:
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the four tables, feature gate, Kid rules and audience matrix.
- `specs/015-f10-public-profiles/003-visibility-settings-screen/` for the `profiles` frontend module, message file, `profiles` Playwright project and screen owner pattern.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for the merged personal plays read used by the watched part and local overlap. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil.
- `specs/013-f08-personal-profile/007-profile-edit-view-api/` for `accounts.ProfileFactsOf`, `accounts.ProfileSettingsOf`, `mediafiles.FavouritesOf` and the profile cover data.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the exported `requests.ListsOfPerson` reader added in that phase, used for the lists part without SQL over list tables.
- `specs/015-f10-public-profiles/001-research-public-profiles/research/research.md` sections 4, 9, 11, 12 and 14.

**Deliverables**:
- New `profiles/routes_public.go` with the profile directory and profile read routes. Store and service helpers for visibility, local overlap and the Calendar follower check.
- New `profiles/public_test.go` and `discover/calendar_privacy_test.go`.
- Updated `discover/calendar.go` with `followers_hidden` and filtered follower names.
- Updated `accounts/scopes_profiles.go`, `core/parts/table_fork.go`, generated snapshots and API docs.
- New frontend `ProfileHeader.svelte`, `PublicProfile.svelte` and route `/profiles/[handle]`, plus messages, tests, design system page and skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no route to list profiles on the same server or read another person's profile by handle, and no profile page under `/profiles`. The Calendar route returns every follower's name and avatar to any signed-in person, even when that follower has not opened the `title_follows` part. A person who chose the private default can still be named on Calendar.

### Purpose
Add same-server profile reads that return only opened parts with local overlap labels, and fix Calendar so follower names appear only when that person opened `title_follows` to the viewer.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
(rg -n 'followers_hidden|FollowersHidden' app/backend/internal/discover/calendar.go || echo 'calendar.go has no followers_hidden field') && (rg -n '/api/v1/profiles' app/backend/internal app/backend/cmd/holyarrs || echo 'no /api/v1/profiles route')
calendar.go has no followers_hidden field
no /api/v1/profiles route
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/profiles` with `?limit=` and `?cursor=` that lists only enabled profiles whose `profile` part is open to `this_server` or `everyone`.
- Add `GET /api/v1/profiles/{handle}` that returns only parts opened to `this_server` or `everyone` to a signed-in non-Kid viewer, with local `in_common` labels worked out on the home server and no outbound call.
- Apply the feature-off gate and Kid rule to both routes. Return 404 for a Kid viewer, a Kid target, a removed or disabled target, an unknown handle, a private profile, or a profile with no part visible to the viewer. Treat `followers` as hidden until `../007-follow-requests-and-privacy/` adds approved follows.
- Add `followers_hidden` to Calendar rows and filter other follower names through `profiles.TitleFollowsVisible`. Keep the viewer's own name always visible.
- Add `ProfileHeader.svelte`, `PublicProfile.svelte` and the route `/profiles/[handle]` that render only the returned parts and the local overlap block.
- Register the two routes in `scopes_profiles.go` and `table_fork.go`, add the screen owner row, update snapshots and API docs, add `tests/profiles/profile-local.spec.ts` and update the phone audit.
- Add the design system page `design-system/pages/profiles/[handle]/` and update the named code skill references.

### Out of Scope
- "Verified maker", "Made for HolyArrs" and the download counts under it. HolyArrs has no GitHub sign-in and cannot check who owns a plugin or theme.
- The Followers and Following counts and the three-dot menu - added to this page by `../007-follow-requests-and-privacy/`.
- "Saved by {n} people" and opening a list - added by `../011-public-lists-screen/`.
- Follow requests, the follow button, approved followers and blocks - owned by `../007-follow-requests-and-privacy/`. The `followers` audience stays hidden to every viewer in this phase.
- Hide-title button on title pages - owned by `../006-hide-title/`.
- Following feed and title people rows - owned by `../008-following-feed/`.
- Find people and overlap ranking - owned by `../013-public-profile-and-find/`. This phase shows only the local in-common block for one opened profile.
- Hosted public copy, preview and public pages - owned by `../010-hosted-copy-and-outbox/`, `../011-public-lists-screen/`, `../012-profile-preview/` and `../013-public-profile-and-find/`. They are blocked until the owner decides on an online service. This phase makes no outbound call and names no real host.
- Feature 8's `GET /api/v1/users/{id}/profile` route keeps its path and answer shape, but from phase 002 it asks `profiles.PartVisible` for every key: `profile`, `totals`, `watched` for days, `ratings` for scores, `lists` for `shared_lists`, `favourites`, and both `profile` and `favourites` for the cover. The old `profile_settings` switches are ignored. `/profiles/{handle}` exists only for a person with a public profile row and also follows the part audiences in phase 002.

> Shared decision 6 item 15: "One visibility setting. Feature 8 starts with `profile_settings`. Phase `015/visibility-settings-api` takes those choices over into the parts of feature 10, never wider than they were. From then on the parts decide everywhere, also for `GET /api/v1/users/{id}/profile` and for hidden titles, and the old switches make way for a link to the new page."
- Ratings and followed-title content on the profile page - feature 7 readers are not a dependency of this phase. The answer leaves those two arrays empty when their parts are open and later phases may fill them.
- Design system and skill changes beyond the named page and references.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/profiles/routes_public.go` | Create | `GET /api/v1/profiles` and `GET /api/v1/profiles/{handle}` handlers |
| `app/backend/internal/profiles/store_visibility.go` | Modify | Directory query, profile read query and batch title-follows visibility query |
| `app/backend/internal/profiles/service.go` | Modify | Profile answer builder, local overlap and `TitleFollowsVisible` |
| `app/backend/internal/profiles/public_test.go` | Create | Tests for private hiding, opened parts, local overlap and Kid refusal |
| `app/backend/internal/discover/calendar.go` | Modify | Add `followers_hidden` and filter follower names through `profiles` |
| `app/backend/internal/discover/calendar_waiting.go` | Modify | Filter follower names of waiting shows |
| `app/backend/internal/discover/calendar_privacy_test.go` | Create | `TestCalendarFollowerHiddenWhenPrivate` |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add `NeedSignedIn` and read-scope entries for the two routes |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both profile routes to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add the two routes as `Core` |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Add `/profiles/[handle]` as `Core` so the screen owner test passes |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerated API contract with summaries and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated route table snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerated JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerated route documentation |
| `app/frontend/src/lib/profiles/ProfileHeader.svelte` | Create | Profile header with picture, display name, handle and cover |
| `app/frontend/src/lib/profiles/PublicProfile.svelte` | Create | Opened part sections and local overlap block |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Add `getProfiles` and `getProfile` |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Add public profile card, answer and overlap types |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export the new parts and types |
| `app/frontend/src/routes/profiles/[handle]/+page.svelte` | Create | Profile route page with loading, found and not found states |
| `app/frontend/src/structure-graph.ts` | Modify | Add the `routes/profiles` mapping if not already added in phase 003 |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Add public profile and local overlap English keys |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/profiles/[handle]` to the not-audited list with its reason |
| `app/tests/profiles/profile-local.spec.ts` | Create | Browser tests for opened parts, local overlap label, private 404 and Kid 404 |
| `design-system/pages/profiles/[handle]/README.md` | Create | Page doc with layout, states and privacy rules |
| `design-system/pages/profiles/[handle]/screenshots/` | Create | Desktop and phone screenshots |
| `design-system/pages/pages.json` | Modify | Add the page row and screenshots |
| `design-system/pictures.json` | Modify | Add the new pictures |
| `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md` | Modify | Record the 404 Kid viewer and Kid target rule |
| `fork/sk-code--holyarrs/recipes/add-a-kid-check.md` | Modify | Record the profile read Kid check |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the `/profiles/[handle]` page rule |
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
| REQ-001 | Register `GET /api/v1/profiles` and `GET /api/v1/profiles/{handle}` with `NeedSignedIn`, read scope and `Core` part owner. Both GET routes have explicit read-scope entries and are in the closed list in `accounts/plugin_scopes.json`. | `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` passes and `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes'` passes. |
| REQ-002 | A private person is hidden from the directory and returns 404 from the handle route. A person who has a handle but no part open to the viewer also returns 404. A removed or disabled target returns 404. | `(go test ./app/backend/internal/profiles -run TestPrivateProfileIsUnsearchableAndUnpublished)` passes. |
| REQ-003 | The profile answer includes only parts with audience `this_server` or `everyone`. `only_me` and `followers` parts are omitted and their fields are empty. The `profile` part controls display name, avatar and `bio`. `cover` names the favourite backdrop feature 8 keeps in `profile_settings`, only when both the `profile` and `favourites` parts are visible and that title is still a favourite (shared decisions section 7.83). An empty display name falls back to the handle, never the sign-in name. A caller who opens the own handle gets the answer of an adult on this server who does not follow. Totals, watched rows, Watching now, overlap, favourites and list items use only what is at least a day old (section 7.81). Every list entry carries `kind`. The `watched`, `totals`, `favourites` and `lists` parts carry only their own opened data. | `(go test ./app/backend/internal/profiles -run TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap)` passes. |
| REQ-004 | Local overlap is worked out on the home server from the viewer's merged plays and the target's visible watched and favourites parts. The answer includes `in_common` with counts and at most 500 title entries, and the page shows five posters. No viewer history leaves the server and no outbound call is made. | The `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` assertions on `in_common` pass and `(rg -n 'core/outbound|http\.Client' app/backend/internal/profiles | wc -l | tr -d ' ')` prints `0`. |
| REQ-005 | A Kid viewer gets 404 on both profile routes. A Kid target gets 404. The feature-off switch returns 404 code `feature_off` on both routes. | `(go test ./app/backend/internal/profiles -run TestKidViewerIsRefused)` passes. |
| REQ-006 | The directory route pages by cursor with `limit` from 1 to 500 default 50 and returns only enabled profiles whose `profile` part is `this_server` or `everyone`. | `(go test ./app/backend/internal/profiles -run TestPrivateProfileIsUnsearchableAndUnpublished)` passes with the directory order and cursor checks. |
| REQ-007 | Calendar adds `followers_hidden` to its row JSON and counts hidden active followers. The viewer's own name always shows. Another follower's name shows only when that person's `title_follows` audience is `this_server` or `everyone`. Missing or `only_me` or `followers` hides the name. So does a followed person who is a Kid, removed, disabled or at level `private`, also after `title_follows` was opened. While the owner switch is off, the Calendar names followers exactly as HolyArrs 1.4.26 does (decision 100). | `(go test ./app/backend/internal/discover -run 'TestCalendarFollowerHiddenWhenPrivate|TestCalendarNamesUnchangedWhenSwitchOff')` passes. |
| REQ-008 | The `/profiles/[handle]` page renders the header and only returned parts, shows the local overlap block with the Compared on your server label, and shows a not found state on 404. It works in light and dark, desktop and phone, and right to left. | `(npm --prefix app/frontend run check && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0 and `(npm --prefix app/frontend run e2e -- --project=profiles)` passes. |
| REQ-009 | Add the screen owner row, phone audit entry, messages, design system page and skill references. | `(go test ./app/backend/internal/core/parts -run TestEveryScreenHasAPart)` passes, `(node design-system/scripts/check.mjs)` exits 0, and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-010 | Regenerate the route table, JSON key snapshot, OpenAPI file and API routes document with summaries and answers for both new routes. | `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` passes and `go test -tags structure ./app/backend/tools/structurecheck` passes. |
| REQ-018 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | The watched part returns date-only day labels with a one-day delay and never a time of day. Watching now, totals and overlap count only plays at least 24 hours old. It never includes fields from PR-10 such as sign-in name, email, library paths, downloads or requests. | The `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` assertions on watched rows and absent fields pass. |
| REQ-012 | `discover` imports `profiles` through the root package only, and `profiles` imports only lower layers. The two new routes are covered by package route tests so `CheckRouteHits` passes. | `(go test -tags structure ./app/backend/tools/structurecheck -run 'TestModuleEdges|TestTableOwnership')` passes and `go test ./app/backend/internal/profiles` passes in full. |
| REQ-013 | The page shows every control, text and number of the pictures `s-pub` and `s-priv` that this phase owns, as listed in Profile Screen in `plan.md`: header with bio, totals, the in-common sentence with both counts and posters, "View all ({n})", Watching now with progress, Recently watched with the server state, and for a profile with nothing open the approval card and "Open to everyone". | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes with `full profile` and `nothing open`. |
| REQ-014 | Days follow the viewer's time zone, imported plays count in totals but never show as recent, removed Library titles stay and show as not on the server, and a show is finished only when every aired episode has a play. | `(go test ./app/backend/internal/profiles -run 'TestProfileDaysFollowViewerZone|TestImportedPlaysCountButAreNotRecent')` passes. |
| REQ-015 | Follower names are filtered in both Calendar readers: dates of Library titles (`calendar.go`) and dates of shows that are still waiting (`calendar_waiting.go`). | `TestCalendarFollowerHiddenWhenPrivate` has a case with a followed show that is not in the Library. |
| REQ-016 | Recent rows, Watching now and In common follow "What Each Block Holds" in `plan.md`. A row for a title that is not on the server offers only what the viewer may do. | `(go test ./app/backend/internal/profiles -run TestProfileBlocksShape)` passes, and the `full profile` browser case checks a member without download rights. |
| REQ-017 | `ProfilePlays` gives a play without a date with a zero `WatchedAt` (shared decision 123). It is not treated as a day old news: It counts in totals and overlap and stands in no recent row and not under Watching now as a day. | `(go test ./app/backend/internal/profiles -run TestPublicUndated)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/profiles -run 'TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused')` exits 0 and prints `ok`.
- **SC-002**: `(go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate)` exits 0 and Calendar returns `followers_hidden` for private followers.
- **SC-003**: `(go test ./app/backend/internal/accounts -run TestEveryGETHasAnExplicitScope && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- **SC-004**: `(npm --prefix app/frontend run check && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles && node design-system/scripts/check.mjs)` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/015-f10-public-profiles/002-visibility-settings-api/` | No tables, feature gate or audience matrix | Wait for phase 002 and call its exported visibility helper. |
| Dependency | `specs/006-f01-watched-history/005-synced-join-and-dedupe/` | Watched part and overlap have no merged plays | Read plays through the exported merged reader from that phase and stub it in tests where needed. |
| Dependency | `specs/013-f08-personal-profile/007-profile-edit-view-api/` | Profile name, avatar, cover choice and favourites have no exported readers | Use `accounts.ProfileFactsOf`, `accounts.ProfileSettingsOf` and `mediafiles.FavouritesOf`. Never query their tables from `profiles`. |
| Risk | Calendar names stay visible for a private follower or leak a name to a Kid | High | Route every non-self follower id through `profiles.TitleFollowsVisible` in one batch and test showing, hiding and switching back. |
| Risk | `followers` audience leaks before approved follows exist | High | Treat `followers` as hidden for every viewer in this phase and assert it in `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap`. |
| Risk | `discover/calendar.go` and generated snapshots conflict on a move to a newer release | Medium | Keep the Calendar edit to one struct field and one filtered follower loop. Regenerate snapshots and rerun both package tests after `fork/repin.sh` stops. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does a Kid viewer see any same-server profile? Decision: no. Both profile routes return 404 for a Kid viewer, matching feature 8 and research section 12.4.
- What happens when a profile has a handle but no part visible to the viewer? Decision: the handle route returns 404 and the directory omits the profile.
- How does the lists part read another person's lists? Decision: call `requests.ListsOfPerson` added by phase 002 in the `requests` package that owns the lists, through the profiles service. Never query `user_lists` or `user_list_items` in `profiles` SQL.
- Should watched dates on the local profile be delayed a day like public pages? Decision: yes. Show the day only and only after 24 hours, matching PR-02.
- Is anything posted to another server or hosted service? Decision: no. This phase is same-server only and makes no outbound call.
<!-- /ANCHOR:questions -->

---

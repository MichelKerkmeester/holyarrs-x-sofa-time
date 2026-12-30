---
title: "Feature Specification: Public profile reads and find people"
description: "A signed-in non-Kid person opens a published profile with only opened parts and local overlap labels, and uses Find people to see people ranked by overlap worked out on the home server. The phase is blocked until the owner decides who runs an online profiles service or drops this phase."
trigger_phrases:
  - "public profile and find"
  - "find people page"
  - "open a public profile"
  - "phase 13 public profile and find"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Public profile reads and find people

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
| **Phase** | 13 of 15 |
| **Predecessor** | 012-profile-preview |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the Go profiles, accounts, OpenAPI and structure checks pass, the frontend checks and `profiles` browser project pass, the design system check and skill citation checker pass, and every privacy rule named in `spec.md` has a passing test. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 13** of the Public profiles and following specification.

**Scope Boundary**: This phase is blocked as a whole (shared decision 105). Find people and profiles of people on this server need no online service, but they are built with the phase. Completes the home server read path for published profiles and the Find people page. It extends `GET /api/v1/profiles/{handle}` and adds `GET /api/v1/profiles/find`, reads public profile and directory snapshots through the outbound hosted client, computes overlap and taste labels locally from public data and the viewer's local history, and adds the Find people and updated public profile screens. It adds no table or migration. The phase is blocked until the owner decides who runs an online profiles service or drops this phase. It covers only the home server side and a stand-in service in tests, with no real host named.

**Dependencies**:
- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox` owns `public_copy`, `public_outbox`, the hosted client, credential and outbound transport.
- `specs/015-f10-public-profiles/002-visibility-settings-api` owns `public_profiles`, `public_profile_parts` and `public_list_audiences`.
- `specs/015-f10-public-profiles/004-same-server-profiles` creates `ProfileHeader.svelte`, `PublicProfile.svelte`, the `/profiles/[handle]` route and the first local profile read.
- `specs/015-f10-public-profiles/007-follow-requests-and-privacy` creates `PersonFollowButton.svelte` and the follow rules reused on find rows and the profile header.
- `specs/015-f10-public-profiles/012-profile-preview` owns the published snapshot shape, preview hash, preview page and published `everyone` parts.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `004-personal-plays-api` and `005-synced-join-and-dedupe` own own plays and the local played keys used for overlap. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and `loc` as `time.UTC`, and `title` as nil.
- `specs/015-f10-public-profiles/002-visibility-settings-api` adds `requests.ListsOfPerson` with its `PersonList` and `ListKey` types in a new file in `requests`. Phase `011-public-lists-screen` builds the copy route.
- `specs/012-f07-personal-ratings/002-ratings-table-store` owns `requests.RatingsForProfile(ctx, q, userID)` returning `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` with no `note`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` and `007-profile-edit-view-api` own `accounts.ProfileFactsOf`, `accounts.ProfileSettingsOf`, `mediafiles.FavouritesOf`, display name, avatar and cover readers.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill` own the design system and skill files updated here.
- `specs/context/decisions/shared-decisions.md` section 3 sets the Kid, scope, part, privacy and migration rules.

**Deliverables**:
- Extended `routes_public.go`, `store_visibility.go` and `hosted_client.go` with the published profile read, Find people ranking, local overlap labels and outbound read messages.
- New `GET /api/v1/profiles/find` route entry in `scopes_profiles.go` and `table_fork.go`, plus regenerated OpenAPI, route table, JSON key snapshot and API route docs.
- Updated `FindPeople.svelte`, `PublicProfile.svelte`, `ProfileHeader.svelte`, routes `/profiles/find` and `/profiles/[handle]`, `api.ts`, `types.ts`, `index.ts`, the Find people tab and tests.
- Added English keys in `messages/en/profiles.json`, browser tests, phone audit, design system pages and screenshots, and skill recipe and references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phase 012 builds a published profile snapshot and phase 010 stores it. A signed-in person has no read route that returns only the opened parts of a published profile, no local overlap labels and no Find people page ranked on this server. A naive implementation could show unopened parts, send the viewer's history to the hosted service or report local overlap back to the maker. This phase is blocked until the owner decides who runs an online profiles service or drops this phase. The build covers only the home server side and a stand-in service for tests.

### Purpose
Open a published profile with only the parts its owner opened and see Find people ranked by overlap worked out locally without sending any history.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/profiles/FindPeople.svelte app/frontend/src/routes/profiles/find 'app/frontend/src/routes/profiles/[handle]' app/backend/internal/profiles/routes_public.go 2>&1
ls: app/frontend/src/lib/profiles/FindPeople.svelte: No such file or directory
ls: app/frontend/src/routes/profiles/find: No such file or directory
ls: app/frontend/src/routes/profiles/[handle]: No such file or directory
ls: app/backend/internal/profiles/routes_public.go: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Blocked note: This phase is blocked as a whole (shared decision 105). Find people and profiles of people on this server need no online service, but they are built with the phase. The blocked part covers only the home server side, a stand-in service in tests and no real host.
- "Find people" draws `s-find`: the tabs, a search field "Name or @handle", the group "Makers of your add-ons" (the makers of the installed plugins and themes, each with "Makes {name}" and a link to the maker page of phase 005), the group "Similar taste" (people with "{n} titles in common with you" and, for a person of this server, "Follow", "Following" or "Ask" when they approve followers) and the line "Your server compares their public lists with your history. Your history isn't sent."
- Extend `GET /api/v1/profiles/{handle}` to read a local same-server profile through phase 004's audience rules or a published profile snapshot through `hosted_client.go` outbound. A profile from the service is never stored: `public_copy` holds only what this server's own people published (shared decisions section 7.60). Return only opened parts plus local overlap counts and labels computed on this server.
- Add `GET /api/v1/profiles/find` with query `q`, `limit` and `cursor`. Take the people of this server whose profile the viewer may see, and, when the service address is set, the public directory rows of the service. Compare their public list titles with the viewer's local plays and Library on this server, and return people ranked by `in_common_count` then handle. Send no history and return no overlap count to the maker.
- Add the hosted read messages for directory and profile snapshot in `hosted_client.go` through `core/outbound`, with offline refusal and response size limits.
- Add `FindPeople.svelte`, extend `PublicProfile.svelte` and `ProfileHeader.svelte`, add `/profiles/find`, update `/profiles/[handle]`, add the "Find people" tab of `ProfileTabs.svelte` (no menu entry, shared decisions section 6.27), and add English keys, tests, phone audit entries, design system page docs and skill references.

### Out of Scope
- Choosing or running an online profiles service - blocked until the owner decides who runs it or drops phases 010 to 013. No real host is named. Tests use a stand-in service only.
- New tables or migrations - `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_copy` and `public_outbox` are owned by phases 002 and 010. Plays, lists, ratings, favourites, settings and accounts tables belong to features 1, 4, 7 and 8. This phase calls exported readers only.
- Writing follow requests, blocks or reports - owned by `specs/015-f10-public-profiles/007-follow-requests-and-privacy`. The page reuses `PersonFollowButton.svelte`.
- "Follow", "Following" and the verified tick on the "Makers of your add-ons" rows of `s-find`. A maker is only a GitHub login; HolyArrs cannot link it to a person or check it.
- "Follow", list opening and "Save to my lists" for a person of another server. No phase builds following or list reads across servers (section 7.60), so their rows show none of these.
- Comments, reactions, like counts or private notes - forbidden by the concept and PR-19.
- Preview, hide title and public list pages - owned by phases 011, 012 and 006.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/profiles/routes_public.go` | Modify | Extend profile read and add find handler |
| `app/backend/internal/profiles/store_visibility.go` | Modify | Read published profile parts and compute local overlap |
| `app/backend/internal/profiles/hosted_client.go` | Modify | Add outbound directory and profile snapshot read messages |
| `app/backend/internal/profiles/public_test.go` | Modify | Add profile read, find and overlap tests and only genuinely new test names. Run or extend existing privacy tests in their owning files |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add `GET /api/v1/profiles/find` permission and read scope |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add `GET /api/v1/profiles/find` to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Route owner and screen owner for find and profile reads |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate the find route and profile answer fields |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Refresh route snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Refresh JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate API route docs |
| `app/frontend/src/lib/profiles/FindPeople.svelte` | Create | Find people page part |
| `app/frontend/src/lib/profiles/PublicProfile.svelte` | Modify | Keep phase 004 props and add published parts, overlap labels and local on-server tags |
| `app/frontend/src/lib/profiles/ProfileHeader.svelte` | Modify | Keep `profile` prop and add optional published badge, updated day and follow button slot |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Add `findPeople` and extend `getProfile(handle, limit?, cursor?)` |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Add find row, profile read and overlap types |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export the new part and types |
| `app/frontend/src/routes/profiles/find/+page.svelte` | Create | Find people route page |
| `app/frontend/src/routes/profiles/[handle]/+page.svelte` | Modify | Load the profile answer with `getProfile(handle, limit?, cursor?)` and pass profile and state props to `PublicProfile` |
| `app/frontend/src/structure-graph.ts` | Modify | Map `/profiles/find` to the profiles module |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Add find and public profile words |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add find page and keep dynamic handle route left out |
| `app/tests/profiles/public-profile.spec.ts` | Modify | Add find page and published profile browser tests |
| `design-system/pages/profiles/find/README.md` | Create | New folder and page doc: the Find people page parts and states |
| `design-system/pages/profiles/find/screenshots/` | Create | Capture the four desktop and phone screenshots |
| `design-system/pages/profiles/[handle]/README.md` | Modify | Record published parts, overlap labels and local tags |
| `design-system/pages/profiles/[handle]/screenshots/` | Modify | Capture desktop and phone screenshots |
| `design-system/pages/pages.json` | Modify | Add the find page entry and update the profile page entry |
| `design-system/pictures.json` | Modify | Register the new screenshots |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Add the find and public profile recipe |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Add the find and profile read guards |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the find and overlap browser checks |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row for `/profiles/find` as `Core` |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/profiles/{handle}` returns the phase 004 `PublicProfile` field names with phase 007 `user_id` and `follow_state` plus `published`, `source`, `updated_on` and `next_cursor`, only its opened parts, local overlap counts and taste labels in `in_common`, and local on-server tags for titles in its public lists. For a person of this server every value is read live through `PartVisible`, without hidden titles and only when at least a day old (shared decisions section 7.81), and the answer of the own handle is that of an adult here who does not follow. `display_name`, `avatar_url` and `avatar_etag` come only from an opened `profile` part, and an empty name shows the handle, never the sign-in name. Local `cover_url` needs both the `profile` and `favourites` parts and a title that is still a favourite (section 7.83). It is read through `accounts.ProfileSettingsOf`. Every list carries `kind`. With `profile` at `only_me` the answer returns the handle and a null avatar. A part not opened to the viewer is absent and not listed as empty. Unknown, private, blocked, disabled, removed and Kid handles all answer the same 404 status and body. | `(go test ./app/backend/internal/profiles -run 'TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestPublishedProfileWithoutProfilePartHidesNameAndAvatar' -count=1)` exits 0. |
| REQ-002 | `GET /api/v1/profiles/find?q=&limit=&cursor=` returns rows for the people of this server, read live, and published rows of the service when its address is set, ranked by `in_common_count` descending then handle. Only rows with at least one opened public part appear. `display_name`, `avatar_url` and `avatar_etag` appear only when the published snapshot has an opened `profile` part; otherwise the row carries the handle and no name or avatar. For a person of this server `PartVisible` for `profile` decides this, not a snapshot. `q` matches display name or `@handle` with a plain text match of at most 64 characters. `limit` is 1 to 100 and default 20. `cursor` is opaque. A bad limit answers 400. | `(go test ./app/backend/internal/profiles -run 'TestFindPeopleComputesOverlapLocally|TestPublishedProfileWithoutProfilePartHidesNameAndAvatar' -count=1)` exits 0. |
| REQ-003 | The server computes `in_common_count`, `both_love_count`, `similar_taste_count`, `on_your_server_count` and `not_on_your_server_count` on this server and returns them in `in_common`. `in_common_count` counts distinct titles in the person's public lists that the viewer played. `both_love_count` equals `favourites_both` of phase 004. `on_your_server_count` and `not_on_your_server_count` compare public list keys with the local Library. | `(go test ./app/backend/internal/profiles -run 'TestCommonTasteLabelsAreLocal|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap' -count=1)` exits 0. |
| REQ-004 | The maker of a list never receives a local overlap or on-server count. No request to the hosted service contains the viewer's play, history, Library, download or request data. | `(go test ./app/backend/internal/profiles -run TestListOverlapNotReportedToMaker -count=1)` exits 0. |
| REQ-005 | `PublicProfile.svelte` renders the header, opened parts, In common with you, Similar taste and On your server labels, public lists and Recently watched dates. It shows an empty state for a missing part and a not found state for a 404. It has no comment, reaction or like control. | `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and covers the published profile header, opened parts, overlap labels and local tags. |
| REQ-006 | `FindPeople.svelte` at `/profiles/find` shows every text and control of `s-find` listed in Scope, is reached through the "Find people" tab, and is left out for a Kid, when the owner switch is off and when `showPeople()` is false. The menu files are not changed. | `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 with the case `find people matches the picture`, and `git diff --name-only -- 'app/frontend/src/routes/(frame)/nav.ts' app/tests/whole-app/appframe.spec.ts` prints nothing. |
| REQ-007 | Privacy rule PR-02 "Others see the day, never the time, and only a day later." Test: runs or extends existing `TestPublicTimestampIsDayAndOneDayDelayed` in `public_test.go` (phase 006), asserts public profile watched dates are `YYYY-MM-DD` only and at least 24 hours old. | `(go test ./app/backend/internal/profiles -run TestPublicTimestampIsDayAndOneDayDelayed -count=1)` exits 0. |
| REQ-008 | Privacy rule PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." Test: runs or extends existing `TestKidViewerIsRefused` in `public_test.go` (phase 004) and runs existing `TestOwnerFeatureSwitchOff` in its owning `visibility_test.go` (phase 002). Find cases use a new test name in `public_test.go`. Assert Kid viewers get 404 on profile and find and the owner switch off answers 404 code `feature_off`. | `(go test ./app/backend/internal/profiles -run 'TestKidViewerIsRefused|TestOwnerFeatureSwitchOff' -count=1)` exits 0. |
| REQ-009 | Privacy rule PR-06 "Private is the normal state, and it isn’t a lesser version." Test: runs existing `TestProfileDefaultsToPrivate` in its owning `visibility_test.go` (phase 002) and adds any new assertion as a new test name in `public_test.go`. Asserts a private person has no public profile read and no find row. | `(go test ./app/backend/internal/profiles -run TestProfileDefaultsToPrivate -count=1)` exits 0. |
| REQ-010 | Privacy rule PR-07 "Nobody can find you, and none of your data leaves your server." Test: runs or extends existing `TestPrivateProfileIsUnsearchableAndUnpublished` in `public_test.go` (phase 004), asserts a private person is absent from find and sends no outbound call. | `(go test ./app/backend/internal/profiles -run TestPrivateProfileIsUnsearchableAndUnpublished -count=1)` exits 0. |
| REQ-011 | Privacy rule PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." Test: runs or extends existing `TestNeverSentFields` in its owning `publish_test.go` (phase 010), asserts every outbound read and every profile or find answer has no such field or value. New assertions use a new test name in `public_test.go`. | `(go test ./app/backend/internal/profiles -run TestNeverSentFields -count=1)` exits 0. |
| REQ-012 | Privacy rule PR-11 "Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside." Test: adds `TestPublicReadUsesOutboundOnly` as a new test name in `public_test.go`, asserts profile and directory reads use `core/outbound`, the stand-in address and no inbound port. | `(go test ./app/backend/internal/profiles -run TestPublicReadUsesOutboundOnly -count=1)` exits 0. |
| REQ-013 | Privacy rule PR-14 "You see only what this person opened. What you have in common is worked out on your own server." Test: runs or extends existing `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap` in `public_test.go` (phase 004), asserts unopened parts are missing and overlap comes from local computation. | `(go test ./app/backend/internal/profiles -run TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap -count=1)` exits 0. |
| REQ-014 | Privacy rule PR-15 "Your server compares their public lists with your history. Your history isn’t sent." Test: adds `TestFindPeopleComputesOverlapLocally` as a new test name in `public_test.go`, asserts the stand-in receives no viewer history and the overlap count comes from local comparison. | `(go test ./app/backend/internal/profiles -run TestFindPeopleComputesOverlapLocally -count=1)` exits 0. |
| REQ-015 | Privacy rule PR-16 "The maker of the list doesn’t see that." Test: adds `TestListOverlapNotReportedToMaker` as a new test name in `public_test.go`, asserts no local overlap or on-server count appears in any hosted request or maker-visible answer. | `(go test ./app/backend/internal/profiles -run TestListOverlapNotReportedToMaker -count=1)` exits 0. |
| REQ-016 | Privacy rule PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." Test: runs or extends existing `TestNoCommentsReactionsOrLikes` in its owning `follow_test.go` (phase 007), asserts no such field exists in API answers and no such control exists on the profile or find page. | `(go test ./app/backend/internal/profiles -run TestNoCommentsReactionsOrLikes -count=1)` exits 0 and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-017 | Privacy rule PR-20 "“In common with you”, “Similar taste” and “On your server” are worked out on your own server from what others made public." Test: adds `TestCommonTasteLabelsAreLocal` as a new test name in `public_test.go`, asserts each label count comes from local comparison and the hosted service returns only public data. | `(go test ./app/backend/internal/profiles -run TestCommonTasteLabelsAreLocal -count=1)` exits 0. |
| REQ-018 | Privacy rule PR-21 "A public profile shows that someone uses HolyArrs. That is why the handle is made up." Test: runs or extends existing `TestSuggestedHandleDoesNotContainRealName` in its owning `visibility_test.go` (phase 002), asserts the profile and find answer show the handle and never the sign-in or real name. New assertions use a new test name in `public_test.go`. | `(go test ./app/backend/internal/profiles -run TestSuggestedHandleDoesNotContainRealName -count=1)` exits 0. |
| REQ-028 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-019 | Every new visible word sits in `messages/en/profiles.json` and no new key or value uses a word on the app banned list. | `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`. |
| REQ-020 | Both screens work in light and dark, on desktop and phone, and in right to left layout. The phone audit lists the find page and keeps the dynamic profile route left out with a reason. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `(rg -n "/profiles/find|/profiles/\\[handle\\]" app/tests/whole-app/phone-audit.spec.ts)` prints two lines. |
| REQ-021 | The new design system folder of `/profiles/find` with its pictures and `pages.json` entry (shared decision 90), and the profile page docs, screenshots and registries, describe the new parts and states. The code skill recipe and references record the find route, overlap rule and browser test rule. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-022 | The Go profiles tests, accounts scope and plugin closed tests, OpenAPI and part tests and structure checks pass. Every route has a permission, scope, part owner, closed plugin entry and Kid rule. | `(go test ./app/backend/internal/profiles -count=1 && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0. |
| REQ-023 | The frontend check, lint, unit tests, build and `profiles` browser project pass. | `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-024 | This phase adds no new migration or table and does not edit `TitlePage.svelte` or any title page button. | `git diff --name-only -- app/backend/internal/core/database/migrations app/frontend/src/lib/discover/TitlePage.svelte` prints nothing. |
| REQ-025 | Every new page has a screen owner row: `/profiles/find` as `Core` in `core/parts/table_screens.go`. | `(go test ./app/backend/internal/core/parts)` prints `ok`. |
| REQ-026 | Find people works with `HOLYARRS_PROFILES_URL` empty: it ranks the people of this server, makes no outbound call, and a profile of another server is never written to `public_copy`. | `(go test ./app/backend/internal/profiles -run 'TestFindPeopleWithoutService|TestRemoteProfileIsNotStored')` prints `ok`. |
| REQ-027 | Find people is ordered, searched and shown as "Find people: order, search and states" in `plan.md`. A search never matches a hidden display name or a sign-in name. | `(go test ./app/backend/internal/profiles -run TestFindSearchSeesOnlyOpenNames)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A signed-in non-Kid person opens a published profile and sees only opened parts, local overlap labels and local on-server tags.
- **SC-002**: `/profiles/find` lists published profiles ranked by overlap computed on the home server, with search, paging, follow state and no history sent.
- **SC-003**: Every privacy rule named in the requirement table has a named passing Go or browser test in this phase.
- **SC-004**: A Kid viewer gets 404 on profile and find routes and does not see the Find people tab. The owner switch off hides the screens and answers 404 code `feature_off`.
- **SC-005**: The Go checks, structure checks, frontend checks, build, `profiles` browser project, phone audit, design system check, skill citation checker and citation checker pass.
- **SC-006**: The owner has decided who runs an online profiles service or dropped this phase. Until then no real host is named and tests use a stand-in only.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Blocked: the owner must decide who runs an online profiles service or drop this phase | High | Keep all work on the home server side, test with an `httptest` stand-in and name no real host. Record the decision in `questions.md`. |
| Dependency | Phase 010 hosted client | High | Reuse its client, credential, outbound breaker and offline refusal. Add only read messages in `hosted_client.go`. |
| Dependency | Feature 1 and feature 4 readers for local played keys, Library keys and public lists | High | Call only exported readers, never name their tables in profiles SQL, and keep one reader request per dependency in `plan.md`. |
| Dependency | Phase 007 `PersonFollowButton.svelte` and follow rules | Med | Import it from the same `lib/profiles` module and do not duplicate follow logic. If phase 007 is not built, show a disabled follow state and record the dependency. |
| Risk | The hosted service receives viewer history or returns maker-visible overlap | High | Send only GET reads with the install token and no viewer data. Compute overlap after the answer arrives. Test PR-15 and PR-16. |
| Risk | An unopened part or hidden title appears in the profile answer | High | Build the answer from the published snapshot and local audience rules with field allowlists. Test PR-14 and hidden title cases. |
| Risk | Find people scans too many hosted profiles or large list payloads | Med | Page the directory with `limit` up to 50 and cursor, cap public list items read per profile at 500, use the 8 KiB limit for control answers, and return `next_cursor` for more. |
| Risk | A Kid viewer reaches profile or find routes or sees the tab | High | Return 404 for a Kid viewer in handlers and hide the tab for a Kid. Test the backend and the tab in the browser. |
| Risk | Upstream edits to `routes_public.go`, `structure-graph.ts`, `messages` and snapshots conflict on a newer release | Med | Keep edits additive, prefer new parts in `lib/profiles`, regenerate snapshots instead of merging, and rerun all Go and frontend checks. |
| Risk | The web build fails on a folder path with a space | Med | Build and run browser tests from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
- Who runs the online profiles service, what it keeps and how data is deleted there? Decision: not answered. This phase is blocked until the owner decides or drops phases 010 to 013. Tests use a stand-in service only and no real host is named.
- How does Find people get candidate profiles? Decision: the home server reads a paged public directory through the stand-in service and computes overlap locally from returned public list titles. No history is sent.
- Are maker rows shown on Find people? Decision: yes, because the picture shows them (shared decisions section 7.41). The page builds them from the installed plugins and themes and links each to the maker page of phase 005, as `plan.md` says. They have no Follow button and no verified tick, because a GitHub login is not linked to a person.
- What does "both love" mean? Decision: both people rated the title 8, 9 or 10 on the 1 to 10 personal rating scale. Private notes are never read or sent.
- Does `/profiles/[handle]` read local same-server profiles and hosted published profiles? Decision: yes. A handle that matches a local person with a public profile row uses phase 004 local audience rules. Other handles read the published snapshot through the stand-in service. Both paths apply the same Kid rule and local overlap labels.
<!-- /ANCHOR:questions -->

---

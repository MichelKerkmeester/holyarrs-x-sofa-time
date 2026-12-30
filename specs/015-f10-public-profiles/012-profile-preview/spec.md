---
title: "Feature Specification: Preview before publishing"
description: "A person can see exactly what would leave the server before any profile part is published. Nothing is published without a current preview, hidden rows stay out, imported plays never count as new activity, dates are day-only and delayed a day, and the hosted delete and refresh hooks hold. The phase is blocked until the owner decides who runs an online profiles service or drops this phase."
trigger_phrases:
  - "profile preview"
  - "preview before publishing"
  - "check before it goes public"
  - "phase 12 profile preview"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Preview before publishing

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
| **Phase** | 12 of 15 |
| **Predecessor** | 011-public-lists-screen |
| **Successor** | 013-public-profile-and-find |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the Go profiles tests and structure checks pass, the frontend checks and `profiles` browser project pass, the design system check and skill citation checker pass, and every privacy rule listed in `spec.md` has a passing test. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 12** of the Public profiles and following specification.

**Scope Boundary**: Completes the profile preview and publish path on the home server. It builds the profile parts of the preview payload for phase 010's canonical preview route, stores its hash, gates publish on that hash, enforces hidden titles, day-only delayed dates, no imported plays as new activity and never-sent fields, refreshes a published copy when watch history is turned off through phase 006's hook, marks removed titles for refresh, and fills the preview page and the hide control in the named title page place. It adds no table or migration. The phase is blocked until the owner decides who runs an online profiles service or drops this phase. The spec covers only the home server side and a stand-in service for tests, with no real host named.

**Dependencies**:
- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox` owns `public_copy`, `public_outbox`, `hosted_client.go`, the client credential and the preview, publish and delete routes.
- `specs/015-f10-public-profiles/002-visibility-settings-api` owns `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`, the visibility rules and the owner switch `this_app/public_profiles`.
- `specs/009-f04-watchlist-and-lists/006-lists-and-list-page` for `resolveListDisplay`.
- `specs/015-f10-public-profiles/006-hide-title` owns the hidden title store, routes and first `HideTitleButton.svelte` and title page seam.
- `specs/015-f10-public-profiles/011-public-lists-screen` owns `PreviewLeaves.svelte`, `visibility.svelte.ts`, the preview route page shell and the list preview state.
- `specs/006-f01-watched-history` phases `003-plays-and-hidden-tables`, `004-personal-plays-api` and `005-synced-join-and-dedupe` export own plays with `import_run_id` and hidden state.
- `specs/015-f10-public-profiles/002-visibility-settings-api` adds the `requests.ListsOfPerson` reader in a new file in `requests`, with `PersonList` and `ListKey`, for opened lists in the preview.
- `specs/012-f07-personal-ratings/002-ratings-table-store` owns `requests.RatingsForProfile(ctx, q, userID)` returning `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` with no `note`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` and `007-profile-edit-view-api` export profile settings, favourites, display name and avatar.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases` owns the named `titleActions` place that receives this phase's hide action part.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill` own the design system and skill files updated here.
- `specs/context/decisions/shared-decisions.md` section 3, section 4 and section 5 set the privacy, title page, Kid, scope and migration rules.

**Deliverables**:
- Extension of phase 006 `PreviewPayload` for profile parts, `PreviewHash` and `CanPublish` use for the preview hash and publish gate, and storage in `profiles/publish.go`, `routes_visibility.go`, `store_visibility.go` and `service.go`. No second payload builder or hash function.
- Watch history off refresh through phase 006's hook registry in `mediaservers/store_watch.go` and `routes_watch.go`, and removed title refresh handler in `service.go`.
- Complete `PreviewLeaves.svelte` and preview route page, stale preview message, hidden titles list, and `HideTitleButton.svelte` integration that invalidates the preview through the named `titleActions` place.
- New `app/tests/profiles/public-profile.spec.ts`, updated Go tests that run or extend the existing privacy tests in their owning files (`visibility_test.go`, `follow_test.go`, `publish_test.go`, `public_test.go`) with only new test names in `public_test.go`, regenerated OpenAPI, route table, JSON key snapshot and API route docs.
- Updated design system pages and screenshots for preview and title page, and skill recipe and references. All four phases that need the online service stay blocked until the owner decides.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phase 010 added a hosted client and outbox and phase 011 added the preview shell for lists. There is no builder that turns a person's opened parts into the exact snapshot that would leave the server, and no gate that refuses publish without a current preview. Hidden titles, imported plays, private notes, exact times and never-sent fields could leak if a snapshot were built loosely. Watch history off and a removed Library title can leave stale public data. This phase is blocked until the owner decides who runs an online profiles service or drops this phase. The build covers only the home server side and a stand-in service for tests.

### Purpose
Show the exact snapshot and its hash before any publish, refuse publish without a matching current preview, and keep private and stale data out of every sent part.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/backend/internal/profiles app/backend/internal/core/parts/table_fork.go app/frontend/src/lib/profiles/HideTitleButton.svelte app/frontend/src/lib/profiles/PreviewLeaves.svelte app/frontend/src/routes/settings/profile-visibility/preview 2>&1
ls: app/backend/internal/profiles: No such file or directory
ls: app/backend/internal/core/parts/table_fork.go: No such file or directory
ls: app/frontend/src/lib/profiles/HideTitleButton.svelte: No such file or directory
ls: app/frontend/src/lib/profiles/PreviewLeaves.svelte: No such file or directory
ls: app/frontend/src/routes/settings/profile-visibility/preview: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Blocked note: this phase is blocked until the owner decides who runs an online profiles service or drops this phase. The work below covers only the home server side, a stand-in service in tests and no real host.
- Extend phase 006's `PreviewPayload` for the opened profile, watched, ratings, favourites, lists and title follows parts through the exported readers of features 1, 4, 7 and 8, including `requests.ListsOfPerson` from phase 002 and `requests.RatingsForProfile` from feature 7. Call phase 006's `PreviewHash` for the preview and publish hashes. Save `preview_hash` and `preview_at` in `public_profiles`. Send only parts opened to Everyone while follower-only encryption is deferred. Keep Only me, This server and Followers parts in Stays home.
- Gate `POST /api/v1/my/profile-visibility/publish` with phase 006's `CanPublish` on an existing preview and a matching `preview_hash`. Queue a `public_outbox` publish row only after the gate passes.
- Apply the privacy rules in section 4 to the preview and publish payload: date-only values delayed 24 hours, no imported plays, no hidden titles, no private notes, no never-sent fields, no store address or sign-in name.
- Clear published `watched` data and queue a refresh or delete when watch history is turned off, through phase 006's single hook registry, and handle `EventTitleRemoved` so a removed Library title is marked off server and a refresh is queued.
- Complete the preview page with Leaves your server, Stays your server, hidden titles and never sent sections, a preview view switch, stale preview message, Publish and Delete public copy actions. Extend `HideTitleButton.svelte` so hiding a title turns the stored preview stale locally, and render it from the title route in the named `titleActions` place without editing `TitlePage.svelte`.
- Add Go tests, request hit coverage, browser tests, regenerated snapshots and docs.
- The preview page draws `s-prev`: title "Check before it goes public" ("Check first" on a phone), buttons "Not yet" and "Make public", the card "Leaves your server" with one row per opened part and its audience words ("Name, picture and bio", "1 list", "Favourites"), the card "Stays on your server" with "What you watched", "Totals, scores and {n} lists" and "Library, downloads and requests" / "Can never be shared", and "Your page as others see it" with the views "Everyone", "Followers" and "This server" ("See your page as others do" on a phone). Grouped rows share one audience word.
- For each entry of `copies` with `outdated` true (phase 010), the preview page says `Your public copy is older than your data.` with the button `Publish again`. The button shows the preview of that scope, and `Make public` sends it with its `preview_hash`, so the next send leaves out every list item, favourite, score and play that is gone. Nothing is sent without that press. A list item outside the Library has an empty name and poster, which the page fills with `resolveListDisplay` of `009/lists-and-list-page`.

### Out of Scope
- Choosing, running or paying for an online profiles service - blocked until the owner decides who runs it or drops phases 010 to 013. No real host is named. Tests use a stand-in service only.
- New tables, columns or migrations - `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`, `public_copy` and `public_outbox` are owned by phases 002, 006 and 010.
- Hosted registration, retry, backoff and the outbox worker - owned by phase 010.
- Public list page and preview shell base - owned by phase 011. This phase extends the shell with the full preview sections.
- Public profile read, Find people and local overlap ranking - owned by `specs/015-f10-public-profiles/013-public-profile-and-find`.
- New title page buttons or title page redesign - feature 2 owns `TitlePage.svelte` and its buttons per `specs/context/decisions/shared-decisions.md` section 4. This phase edits only `HideTitleButton.svelte` and the title route's use of the named `titleActions` place from `007-f02-title-page-buttons/002-download-labels-check-releases`.
- Follower-only encryption - deferred. Followers parts stay home and are not sent.
- "Favourites, only for followers you approve" under "Leaves your server", as `s-prev` draws it. Sending follower-only parts needs encryption that HolyArrs does not have, so followers parts are listed under "Stays on your server".

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/profiles/publish.go` | Modify | Extend `PreviewPayload`, call `PreviewHash` and `CanPublish`, hidden and imported filters, day and delay rules |
| `app/backend/internal/profiles/routes_visibility.go` | Modify | Preview, publish, delete copy handlers and validation |
| `app/backend/internal/profiles/store_visibility.go` | Modify | Read preview hash and save it, read hidden titles and part audiences |
| `app/backend/internal/profiles/service.go` | Modify | Publish service, callback registered in phase 006's watch-history-off hook, removed title listener |
| `app/backend/internal/profiles/public_test.go` | Modify | New preview payload, hash, watch off and removed title test names only; run or extend existing privacy tests in their owning files |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Keep preview GET in `ReadRoutes` and publish, delete in write scope |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Route owners for preview, publish, delete and profile screens |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate route fields and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Refresh route snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Refresh JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate API route docs |
| `app/frontend/src/lib/profiles/PreviewLeaves.svelte` | Modify | Keep phase 011 props and add optional `view` and `onview`. Full leaves, stays, hidden and never sent sections |
| `app/frontend/src/lib/profiles/HideTitleButton.svelte` | Modify | Keep phase 006 props and hidden state. Call `markPreviewStale` internally after hide or show |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Preview and publish answer types and calls |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Preview part, leaf and hidden title types |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | Modify | Preview stale state and reload actions |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export the updated parts and types |
| `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` | Modify | Full preview page with view switch, hidden titles and errors |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass `HideTitleButton` into the existing named `titleActions` place |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Add only new preview section, hidden-title list and stale preview words; reuse hide-title keys from phase 006 |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Keep preview page entry and cover the new states |
| `app/tests/profiles/public-profile.spec.ts` | Modify | Add browser tests for preview, hide title and privacy rules |
| `design-system/pages/settings/profile-visibility/preview/README.md` | Modify | Record all preview sections and states |
| `design-system/pages/settings/profile-visibility/preview/screenshots/` | Modify | Capture desktop and phone screenshots |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the hide title control and preview hint |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/` | Modify | Capture desktop and phone screenshots |
| `design-system/pages/pages.json` | Modify | Update preview and title page entries |
| `design-system/pictures.json` | Modify | Register the new screenshots |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Add the preview and hide title recipe |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Add preview hash and stale state rules |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add preview browser test notes |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Modify | Pass the same title snippets as the title page route, because both routes draw the same page |
| `app/frontend/src/lib/profiles/PublicProfilePanel.svelte` | Modify | Turn on "Check and make public" and "Open preview" when the online service address is set |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/my/profile-visibility/preview` returns phase 010's canonical preview answer: `preview_hash`, `preview_at`, `generated_on`, `view` set to `everyone`, `followers` or `this_server`, `leaves_server`, `stays_home` with a reason, `hidden_titles`, `hidden_title_count`, `never_sent`, `part_audiences`, `page_preview` and `copies`. It saves the hash and `preview_at` in `public_profiles`. The same hash is stable for the same input and changes on any input change. | `(go test ./app/backend/internal/profiles -run 'TestPreviewRequiredBeforePublish|TestNeverSentFields' -count=1)` exits 0. |
| REQ-002 | `POST /api/v1/my/profile-visibility/publish` accepts `{"scope":"profile","list_id":0,"preview_hash":"<hex>"}` and answers 202 `{"state":"queued","outbox_id":<int>,"preview_hash":"<hex>"}` only when the hash matches the current preview. A missing preview or a stale hash answers 409 `{"error":"preview first","code":"preview_required"}` and queues nothing. A Kid caller gets 403. The owner switch off answers 404 code `feature_off`. | `(go test ./app/backend/internal/profiles -run 'TestPreviewRequiredBeforePublish|TestKidViewerIsRefused' -count=1)` exits 0. |
| REQ-003 | The preview and publish payload includes only parts with audience `everyone` while follower-only encryption is deferred. Parts at `only_me`, `this_server` or `followers` are listed under `stays_home` with their audience and reason and are not sent. | `(go test ./app/backend/internal/profiles -run 'TestNeverSentFields|TestAudienceMatrix' -count=1)` exits 0. |
| REQ-004 | Watched entries carry a `watched_on` date only in `YYYY-MM-DD` form and only rows at least 24 hours old. No time, time zone or exact timestamp appears in any sent field. | `(go test ./app/backend/internal/profiles -run TestPublicTimestampIsDayAndOneDayDelayed -count=1)` exits 0. |
| REQ-005 | Rows with a non-null `import_run_id` never appear as watched rows or rating rows in the preview or publish payload. Imported plays still count in `totals` (shared decisions section 7.56). | `(go test ./app/backend/internal/profiles -run TestImportedHistoryIsNeverNewPublicItem -count=1)` exits 0. |
| REQ-006 | Hidden titles from `public_profile_hidden_titles` are removed from every preview and publish part. The preview lists the hidden title count and hidden titles separately. Hiding or showing a title changes the preview hash, makes an older hash stale, and the preview page marks it stale locally from phase 006's route answers. | `(go test ./app/backend/internal/profiles -run 'TestPreviewRequiredBeforePublish|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap' -count=1)` exits 0. |
| REQ-007 | Turning watch history off keeps the audience, drops the stored preview and queues a hosted refresh of a published copy through phase 006's single hook registry. Narrowing any part or list audience from `everyone` clears `preview_hash`, deletes the matching `public_copy` row and queues a delete when a copy exists. Own plays stay in the local database and turning history on again allows a new preview. | `(go test ./app/backend/internal/profiles -run 'TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestNarrowingAudienceRemovesHostedCopy' -count=1)` exits 0. |
| REQ-008 | When a Library title is removed (`EventTitleRemoved`), any published copy that contains it marks it off server and queues a refresh. Local hidden rows and keys are kept by `kind`, `tmdb_id` and `ref`. | `(go test ./app/backend/internal/profiles -run TestRemovedTitleMarkedOffServerAndRefreshQueued -count=1)` exits 0. |
| REQ-009 | Privacy rule PR-01 "An update never makes anything public." Test: runs or extends existing `TestUpdateDoesNotPublish` in its owning `publish_test.go` (phase 010), asserts no preview hash change and no outbox row on settings update, profile edit or import paths. Any genuinely new assertion uses a new test name in `public_test.go`. | `(go test ./app/backend/internal/profiles -run TestUpdateDoesNotPublish -count=1)` exits 0. |
| REQ-010 | Privacy rule PR-02 "Others see the day, never the time, and only a day later." Test: runs or extends existing `TestPublicTimestampIsDayAndOneDayDelayed` in `public_test.go` (phase 006), asserts date-only values and the 24 hour delay. | `(go test ./app/backend/internal/profiles -run TestPublicTimestampIsDayAndOneDayDelayed -count=1)` exits 0. |
| REQ-011 | Privacy rule PR-03 "Imported history never appears as new activity." Test: runs or extends existing `TestImportedHistoryIsNeverNewPublicItem` in `public_test.go` (phase 006), asserts no imported play appears as a watched row in past or new public items. | `(go test ./app/backend/internal/profiles -run TestImportedHistoryIsNeverNewPublicItem -count=1)` exits 0. |
| REQ-012 | Privacy rule PR-04 "Switching off deletes the public copy." Test: runs or extends existing `TestGoingPrivateDeletesHostedCopy` in its owning `publish_test.go` (phase 010), asserts a delete outbox row and that local data stays. | `(go test ./app/backend/internal/profiles -run TestGoingPrivateDeletesHostedCopy -count=1)` exits 0. |
| REQ-013 | Privacy rule PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." Test: runs or extends existing `TestKidCannotEnablePublicProfile` and `TestOwnerFeatureSwitchOff` in their owning `visibility_test.go` (phase 002), assert Kid refusal and owner switch off 404 code `feature_off`. | `(go test ./app/backend/internal/profiles -run 'TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff' -count=1)` exits 0. |
| REQ-014 | Privacy rule PR-06 "Private is the normal state, and it isn’t a lesser version." Test: runs or extends existing `TestProfileDefaultsToPrivate` in its owning `visibility_test.go` (phase 002), asserts a new person has no preview payload and no outbox row. | `(go test ./app/backend/internal/profiles -run TestProfileDefaultsToPrivate -count=1)` exits 0. |
| REQ-015 | Privacy rule PR-07 "Nobody can find you, and none of your data leaves your server." Test: runs or extends existing `TestPrivateProfileIsUnsearchableAndUnpublished` in `public_test.go` (phase 004), asserts a private person is absent from lists and find and sends no outbound call. | `(go test ./app/backend/internal/profiles -run TestPrivateProfileIsUnsearchableAndUnpublished -count=1)` exits 0. |
| REQ-016 | Privacy rule PR-08 "Every part starts at Only me." Test: runs or extends existing `TestEveryPartStartsOnlyMe` in its owning `visibility_test.go` (phase 002), asserts every part starts under `stays_home` and nothing is sent. | `(go test ./app/backend/internal/profiles -run TestEveryPartStartsOnlyMe -count=1)` exits 0. |
| REQ-017 | Privacy rule PR-09 "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." Test: runs or extends existing `TestAudienceMatrix` in its owning `visibility_test.go` (phase 002), asserts the preview and publish payload follows each part and list audience. | `(go test ./app/backend/internal/profiles -run TestAudienceMatrix -count=1)` exits 0. |
| REQ-018 | Privacy rule PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." Test: runs or extends existing `TestNeverSentFields` in its owning `publish_test.go` (phase 010), asserts the preview and snapshot JSON have no such keys or values. | `(go test ./app/backend/internal/profiles -run TestNeverSentFields -count=1)` exits 0. |
| REQ-019 | Privacy rule PR-11 "Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside." Test: runs or extends existing `TestPublishUsesOutboundOnly` in its owning `publish_test.go` (phase 010), asserts every hosted call uses `core/outbound`, the stand-in service, and no inbound port. | `(go test ./app/backend/internal/profiles -run TestPublishUsesOutboundOnly -count=1)` exits 0. |
| REQ-020 | Privacy rule PR-17 "You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public." Test: runs or extends existing `TestPreviewRequiredBeforePublish` in its owning `publish_test.go` (phase 010), asserts the preview payload equals the publish snapshot and publish refuses without a current preview. | `(go test ./app/backend/internal/profiles -run TestPreviewRequiredBeforePublish -count=1)` exits 0. |
| REQ-021 | Privacy rule PR-18 "Nothing is public yet after this step." Test: runs or extends existing `TestHandleStepPublishesNothing` in its owning `visibility_test.go` (phase 002), asserts choosing or changing the handle creates no outbox row and sends nothing. | `(go test ./app/backend/internal/profiles -run TestHandleStepPublishesNothing -count=1)` exits 0. |
| REQ-022 | Privacy rule PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." Test: runs or extends existing `TestNoCommentsReactionsOrLikes` in its owning `follow_test.go` (phase 007), asserts no such field exists in the preview or sent JSON and no such control exists on the preview page. | `(go test ./app/backend/internal/profiles -run TestNoCommentsReactionsOrLikes -count=1)` exits 0. |
| REQ-023 | Privacy rule PR-21 "A public profile shows that someone uses HolyArrs. That is why the handle is made up." Test: runs or extends existing `TestSuggestedHandleDoesNotContainRealName` in its owning `visibility_test.go` (phase 002), asserts the preview uses the handle and never the real or sign-in name. | `(go test ./app/backend/internal/profiles -run TestSuggestedHandleDoesNotContainRealName -count=1)` exits 0. |
| REQ-024 | The preview page shows Leaves your server, Stays your server, Hidden titles, Never sent, the view switch and the Publish and Delete public copy buttons. A stale hash shows a plain message and offers Check again. | `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and covers the preview page, stale preview, publish and delete. |
| REQ-025 | The title page hide control keeps phase 006's `HideTitleButton` props `{ kind: string, tmdbId?: string, ref?: string, name?: string }` and its hidden state in `visibility.svelte.ts` through `hiddenTitles` and `isHidden`. It calls `PUT` or `DELETE /api/v1/my/profile-visibility/hidden-titles`, calls `markPreviewStale()` internally after its own request, and adds no required `hidden` prop or required `tmdbId` or `name`. The action is passed from the title route page in the named `titleActions` place, with no edit to `TitlePage.svelte` and no import from `lib/profiles` there. | `(git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte)` prints nothing and `(rg -n "HideTitleButton|titleActions" 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte')` prints at least one line. |
| REQ-036 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-026 | Every new visible word sits in `messages/en/profiles.json` and no new key or value uses a word on the app banned list. | `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`. |
| REQ-027 | The preview page and title page hide control work in light and dark, on desktop and phone, and in right to left layout. The phone audit lists the preview page and keeps the dynamic title route out with a reason. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `(rg -n "/settings/profile-visibility/preview|/title/\\[kind\\]/\\[tmdb\\]" app/tests/whole-app/phone-audit.spec.ts)` prints two lines. |
| REQ-028 | The design system preview and title page docs, screenshots and registries describe the new states. The code skill recipe and references record the preview hash, stale state and browser test rule. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-029 | The Go profiles tests, accounts scope tests, OpenAPI and part tests and structure checks pass, and no new migration or table is created. | `(go test ./app/backend/internal/profiles ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused' -count=1)` exits 0 and `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1)` exits 0 and `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0. |
| REQ-030 | The frontend check, lint, unit tests, build and `profiles` browser project pass. | `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-031 | The phase adds no new migration file and no new table. | `git diff --name-only -- app/backend/internal/core/database/migrations` prints nothing. |
| REQ-032 | Everything this phase adds to the title page shows at both addresses, `/title/{kind}/{tmdb}` and `/library/{id}` (shared decisions section 7.58). The title route page and `LibraryTitlePage.svelte` of `012/score-tile-and-sheet` pass the same snippets. | The browser test of this phase opens one Library title at both addresses and finds the added part on each. |
| REQ-033 | The preview page shows every text and control of `s-prev` on desktop and phone, and the publish button of phase 003 opens it. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes with the case `preview matches the picture`. |
| REQ-034 | For each entry of `copies` with `outdated` true (phase 010), the preview page says `Your public copy is older than your data.` with the button `Publish again`. The button shows the preview of that scope, and `Make public` sends it with its `preview_hash`, so the next send leaves out every list item, favourite, score and play that is gone. Nothing is sent without that press. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes with the case `older copy offers publish again`. |
| REQ-035 | Queued, failed, stale, unset service and delete states read as "Publish States and Words" in `plan.md` says, and the page never claims a page is public before the send arrived. | `public-profile.spec.ts` cases `publish stays sending` and `publish failed shows retry` pass. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `GET /api/v1/my/profile-visibility/preview` answers the exact snapshot that publish sends, with a stable hash and saved `preview_at`.
- **SC-002**: `POST /api/v1/my/profile-visibility/publish` queues a publish only with a current preview hash and answers 409 `preview_required` otherwise.
- **SC-003**: Every privacy rule named in the requirement table has a named passing Go or browser test in this phase.
- **SC-004**: Watch history off queues a refresh of a published copy and removed titles queue a refresh, while local data stays.
- **SC-005**: The preview page and hide title control work on desktop and phone, in light and dark and right to left, and make an old preview stale.
- **SC-006**: The Go checks, structure checks, frontend checks, build, `profiles` browser project, phone audit, design system check, skill citation checker and citation checker pass.
- **SC-007**: The owner has decided who runs an online profiles service or dropped this phase. Until then no real host is named and tests use a stand-in only.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Blocked: the owner must decide who runs an online profiles service or drop this phase | High | Keep all code on the home server side, test with an `httptest` stand-in and name no real host. Record the decision in `questions.md`. |
| Dependency | Phase 010 hosted client, routes and tables | High | Read request and answer fields in `plan.md`, add no second client or credential, and keep all calls through `core/outbound`. |
| Dependency | Feature readers from watched history, lists, ratings and profile | High | Call only their exported readers, never name their tables in profiles SQL, and request any missing field from the owning folder before build. |
| Dependency | Feature 2 title page place | High | Keep the hide action in `lib/profiles`. Pass it in the named `titleActions` place from the title route page and do not edit `TitlePage.svelte`. |
| Risk | A preview hash stays valid after a hide, watch change or list change | High | Compute the hash from the full snapshot inputs, recompute on every preview call, and compare the stored hash on publish. Test stale and changed inputs. |
| Risk | Private notes, exact times, imported rows, hidden titles or never-sent fields reach the payload | High | Build the payload with explicit field allowlists, reject unknown keys in tests, and keep one test per privacy rule. |
| Risk | Watch history off or a removed title leaves stale public data | High | Register one callback in phase 006's `SetWatchHistoryOffHook` registry and add a `Store.OnEvent` listener for `EventTitleRemoved`, then queue an outbox refresh or delete and test both. |
| Risk | Follower-only parts leave the server while encryption is deferred | High | Fail closed. Send only `everyone` parts and list `followers` parts under `stays_home`. |
| Risk | Upstream edits to `service.go`, `routes_visibility.go`, title route page, snapshots and docs conflict on a newer release | Med | Keep edits small, prefer new files in `profiles`, do not edit `TitlePage.svelte`, regenerate snapshots with the project commands, resolve rebase conflicts by hand, and rerun the Go and frontend checks. |
| Risk | The web build fails on a folder path with a space | Med | Build and run browser tests from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
- Who runs the online profiles service, what it keeps and how data is deleted there? Decision: not answered. This phase is blocked until the owner decides or drops phases 010 to 013. Tests use a stand-in service only and no real host is named.
- Are follower-only parts sent to the hosted service? Decision: no while follower-only encryption is deferred. They stay under Stays your server and are not sent. The owner may later add encryption as its own phase.
- How old must a watched row be before it appears? Decision: at least 24 hours old and then shown as a `YYYY-MM-DD` date only, matching PR-02 and `TestPublicTimestampIsDayAndOneDayDelayed`.
- What does `preview_at` check beyond the hash? Decision: the hash must match and `preview_at` must be non-empty. No fixed expiry is added in this phase. If a future phase adds an expiry, it must update `TestPreviewRequiredBeforePublish`.
- Does a removed title delete the public row or mark it off server? Decision: mark it `on_server: false` in the public copy and queue a refresh, as in `TestRemovedTitleMarkedOffServerAndRefreshQueued`. The local key and hidden row stay.
- In which time zone is `watched_on` cut? A hosted page has no known viewer, and shared decisions section 7.46 forbids grouping by UTC day. Decision: the server's own time zone, so the same input always gives the same `preview_hash`.
<!-- /ANCHOR:questions -->

---

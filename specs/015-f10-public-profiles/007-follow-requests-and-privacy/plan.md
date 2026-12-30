---
title: "Implementation Plan: Follow requests, blocks and reports"
description: "Add three person tables in migrations/fork, ten signed-in routes in the profiles module, approval-gated audience reads and block checks in routes_public.go, person delete cleanup, and Svelte screens for follow requests, followers, blocks and reports. All work stays on one server with no online service."
trigger_phrases:
  - "follow requests plan"
  - "phase 7 follow requests plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Follow requests, blocks and reports

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27 backend and Svelte 5 with SvelteKit and TypeScript frontend |
| **Framework** | HolyArrs `internal/profiles` handlers on `net/http`, `net/http.ServeMux` registration and `lib/ui` parts |
| **Storage** | SQLite tables `profile_follows`, `profile_blocks` and `profile_reports` in `migrations/fork/<next>_f10_follows.sql` |
| **Testing** | Go `testing` with `httptest`, Vitest, Playwright profiles project, phone audit, design-system check and skill checks |

### Overview
Create the three person tables in the fork migration series and their store in `store_follows.go`. Add ten routes in `routes_follow.go`, extend `service.go` with follow state, audience resolution and block checks, and update `routes_public.go` so a pending or declined follower sees `this_server` and `everyone` parts but never `followers`, and a blocked pair sees 404. Add an exported `requests.RemoveSharesBetween` in `requests/share_blocks.go` and call it from `BlockPerson` in the same transaction so a block revokes shared lists between both people. The list picker and list sharing of `009/sharing-order-covers` learn about blocks through a callback. Add explicit person delete cleanup in `accounts/store_delete_person.go`, then build `PersonFollowButton.svelte`, `FollowRequests.svelte`, `BlockReportMenu.svelte` and the requests page. Prove it with Go tests, frontend checks, browser tests, snapshot and OpenAPI checks, design-system checks and skill checks.
<!-- /ANCHOR:summary -->

### Screen Owners

Add `/settings/profile-visibility/requests` as `Core` to the screen owner table `app/backend/internal/core/parts/table_screens.go`, because `TestEveryScreenHasAPart` walks every page.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] Phases 002, 004 and 006 exist and no person follow tables or request page exist today

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestAudienceMatrix|TestBlockRemovesSharedListAccess|TestSavedHandleWithOnlyMePartsLooksUnknown|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused|TestDeletePersonClearsProfiles')` prints `ok`
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec, plan, tasks, design-system pages, code skill references)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module service and store with route handlers and shared visibility helpers.

### Key Components
- **`profiles/store_follows.go`**: SQL for `profile_follows`, `profile_blocks` and `profile_reports`. Functions for follow row read and upsert, request list, approve, decline, delete follow, remove follower, block list, block, unblock, report insert and delete cleanup. All SQL stays in this store file or `store_visibility.go`.
- **`profiles/routes_follow.go`**: ten handlers and `followRoutes(m *http.ServeMux)` registration. Each handler resolves the signed-in caller with `webserver.From`, checks the feature switch, checks Kid rules and never accepts a caller id from the request body.
- **`profiles/service.go`**: `FollowState(ctx, q, viewerID, targetID)`, `CanSeePart(ctx, q, viewerID, targetID, part)` with the phase 004 signature unchanged, a new unexported follow-aware helper `audienceAllowsFollow(ctx, q, viewerID, targetID, audience) (bool, error)`, `BlockedEitherWay`, `ApproveRequest`, `DeclineRequest`, `RemoveFollower`, `BlockPerson`, `UnblockPerson`, `ReportPerson` and report reason validation. Audience rule: `only_me` for the owner only, `this_server` for any signed-in non-Kid on the same server including a pending or declined follower, `followers` for the owner or an approved follower, `everyone` for any signed-in non-Kid viewer. Pending and declined are not approved, so they never see `followers` parts. `audienceAllowsFollow` resolves the follow state and calls phase 002's defining pure `AudienceAllows(viewerID, targetID, audience, followState)`. `CanSeePart` keeps its signature and delegates to `audienceAllowsFollow`. This phase adds no second exported `AudienceAllows`.
- **`profiles/routes_public.go`**: `GET /api/v1/profiles/{handle}` returns 404 when the viewer or target blocked the other or when either is a Kid. It adds `user_id` and `follow_state` to the answer for the local signed-in viewer.
- **`profiles/routes.go`**: calls `h.followRoutes(m)` in its route registration function.
- **`accounts/scopes_profiles.go` and `core/parts/table_fork.go`**: route permissions, read scopes and Core part owners for the ten routes. The capped `accounts/scopes.go` and `parts/table.go` are not edited.
- **`accounts/store_delete_person.go`**: explicit deletes for both person columns of all three tables inside `removePersonRow`.
- **Frontend components**: `PersonFollowButton.svelte` on `profiles/[handle]/+page.svelte`, `FollowRequests.svelte` on `settings/profile-visibility/requests/+page.svelte`, and `BlockReportMenu.svelte` on request rows, follower rows and the profile page.
- **State and API**: `visibility.svelte.ts` holds follow state, requests, followers and blocks. `api.ts` calls the ten routes. `types.ts` holds the request and answer shapes. `index.ts` exports the new parts and types.

### Migration and Tables
The migration file is `app/backend/internal/core/database/migrations/fork/<next>_f10_follows.sql`. Use the next free fork number after phases 002 and 006. Do not edit `migrations/main`, `migrations/events` or `testdata/baseline-migrations.txt`.

```sql
CREATE TABLE profile_follows (
    follower_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    state            TEXT NOT NULL CHECK (state IN ('pending','approved','declined')),
    created_at       TEXT NOT NULL,
    decided_at       TEXT,
    PRIMARY KEY (follower_user_id, followed_user_id),
    CHECK (follower_user_id <> followed_user_id)
);
CREATE INDEX profile_follows_target ON profile_follows(followed_user_id, state);
CREATE TABLE profile_blocks (
    blocker_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TEXT NOT NULL,
    PRIMARY KEY (blocker_user_id, blocked_user_id),
    CHECK (blocker_user_id <> blocked_user_id)
);
CREATE TABLE profile_reports (
    id               INTEGER PRIMARY KEY,
    reporter_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason           TEXT NOT NULL CHECK (reason IN ('impersonation','spam','harassment','other')),
    created_at       TEXT NOT NULL,
    resolved_at      TEXT
);
```

No message, comment, reaction or like column exists in any of the three tables. `profile_reports` has no route to read or resolve reports in this phase.

### Routes

| Method | Path | Permission | Scope | Part owner | Kid rule |
|--------|------|------------|-------|------------|----------|
| `POST` | `/api/v1/profiles/{handle}/follow` | `NeedSignedIn` | `write` | `Core` | 403 |
| `DELETE` | `/api/v1/profiles/{handle}/follow` | `NeedSignedIn` | `write` | `Core` | 403 |
| `GET` | `/api/v1/my/profile-visibility/requests` | `NeedSelf` | `read` through `ReadRoutes` | `Core` | 403 |
| `POST` | `/api/v1/my/profile-visibility/requests/{user_id}/approve` | `NeedSelf` | `write` | `Core` | 403 |
| `POST` | `/api/v1/my/profile-visibility/requests/{user_id}/decline` | `NeedSelf` | `write` | `Core` | 403 |
| `DELETE` | `/api/v1/my/profile-visibility/followers/{user_id}` | `NeedSelf` | `write` | `Core` | 403 |
| `GET` | `/api/v1/my/profile-visibility/blocks` | `NeedSelf` | `read` through `ReadRoutes` | `Core` | 403 |
| `PUT` | `/api/v1/my/profile-visibility/blocks/{user_id}` | `NeedSelf` | `write` | `Core` | 403 |
| `DELETE` | `/api/v1/my/profile-visibility/blocks/{user_id}` | `NeedSelf` | `write` | `Core` | 403 |
| `POST` | `/api/v1/profiles/reports` | `NeedSignedIn` | `write` | `Core` | 403 |

All routes return 404 code `feature_off` when the owner feature switch `this_app/public_profiles` is off. Every route has `NeedSignedIn` or `NeedSelf`, never `NeedPublic`. No route accepts a caller id field. All ten routes are added to the closed list in `accounts/plugin_scopes.json`.

### Request and Answer Fields
- `POST /api/v1/profiles/{handle}/follow`: no body. Resolves handle through `public_profiles`. 404 `{"error":"Profile not found","code":"profile_not_found"}` with the same status and body as an unknown handle for unknown, disabled, removed, Kid, blocked either way, or private target with no part open to the caller. 400 when following self. 200 `{"state":"pending"}` on a new request, or `{"state":"approved"}` at once when the target has `approve_followers` off. 200 `{"state":"pending"}` or `{"state":"approved"}` when already present. 409 `{"error":"request declined"}` when the row is `declined`.
- `DELETE /api/v1/profiles/{handle}/follow`: no body. Deletes the caller's `pending` or `approved` row. A `declined` row stays, so a declined person cannot clear it and ask again. 200 `{"state":"none"}` whether or not a row existed. 404 `{"error":"Profile not found","code":"profile_not_found"}` with the same body for unknown, disabled, removed, Kid, blocked or private target.
- `GET /api/v1/my/profile-visibility/requests`: answer 200 `{"requests":[{"user_id":12,"display_name":"pat","handle":"brave-otter-123","avatar_url":"/api/v1/users/12/avatar?v=abc","created_at":"2026-12-29T10:00:00Z"}],"followers":[{"user_id":13,"display_name":"sam","handle":"calm-lark-456","avatar_url":null,"created_at":"2026-12-28T09:00:00Z"}]}`. `requests` lists `pending` rows where the caller is `followed_user_id`. `followers` lists `approved` rows where the caller is `followed_user_id`. Empty arrays, never null. No email and no sign-in name appear when a display name is set. `display_name` falls back to `handle` when empty and never to the sign-in name.
- `POST /api/v1/my/profile-visibility/requests/{user_id}/approve`: sets a pending row to `approved` and `decided_at` now. 404 when no pending request from that person. 200 `{"user_id":12,"state":"approved"}`.
- `POST /api/v1/my/profile-visibility/requests/{user_id}/decline`: sets a pending row to `declined` and `decided_at` now. 404 when no pending request. 200 `{"user_id":12,"state":"declined"}`.
- `DELETE /api/v1/my/profile-visibility/followers/{user_id}`: deletes the row where `followed_user_id` is the caller and `follower_user_id` is `user_id`. 200 `{"user_id":12,"state":"none"}`.
- `GET /api/v1/my/profile-visibility/blocks`: answer 200 `{"blocks":[{"user_id":14,"display_name":"lee","avatar_url":null,"created_at":"2026-12-29T10:00:00Z"}]}`. Empty array, never null.
- `PUT /api/v1/my/profile-visibility/blocks/{user_id}`: blocks a person. 400 for self or bad id. 404 `{"error":"Person not found","code":"person_not_found"}` with the same status and body for an unknown, disabled, removed, Kid or already blocked target, and for a private person who has no follow row with the caller in either direction. Anyone with a follow row in either direction can be blocked, also a private person. Deletes follow rows in both directions and calls `requests.RemoveSharesBetween(tx, callerID, targetID)` in the same transaction, deleting `user_list_people` rows where either person owns the list and the other is a viewer. 200 `{"user_id":14,"blocked":true}`.
- `DELETE /api/v1/my/profile-visibility/blocks/{user_id}`: removes the block. 200 `{"user_id":14,"blocked":false}` whether or not a block existed.
- `POST /api/v1/profiles/reports`: JSON body `{"handle":"brave-otter-123","reason":"spam"}` or `{"user_id":14,"reason":"spam"}`. A `user_id` is accepted for anyone with a follow row in either direction, also a private person. `reason` must be `impersonation`, `spam`, `harassment` or `other`. No message or text field is read or stored. 404 `{"error":"Profile not found","code":"profile_not_found"}` with the same status and body for unknown, disabled, removed, Kid, blocked or private target with no part open to the caller. 400 for self, bad reason or bad JSON. 200 `{"reported":true}`.
- `GET /api/v1/profiles/{handle}` additive fields: `user_id` as `int64` and `follow_state` as `"none"`, `"pending"`, `"approved"` or `"declined"`. Blocked pairs and Kid viewers or targets get 404. Existing opened-part fields stay unchanged.

### Component Names and Message Files
- Components in `app/frontend/src/lib/profiles/`: `PersonFollowButton.svelte`, `FollowRequests.svelte`, `BlockReportMenu.svelte`. Reuse `Avatar`, `Badge`, `Button`, `ask()` of `ask.svelte.ts`, `EmptyState`, `Menu`, `PageHeader`, `SettingsCard`, `LoadError`, `Skeleton` and `Sheet` from `lib/ui`.
- Page routes: `app/frontend/src/routes/settings/profile-visibility/requests/+page.svelte` and updated `app/frontend/src/routes/profiles/[handle]/+page.svelte`. This phase adds the "Followers" row to `routes/settings/profile-visibility/+page.svelte`.
- Messages live in `app/frontend/src/lib/core/i18n/messages/en/profiles.json` under `profiles.follow.*`, `profiles.requests.*`, `profiles.block.*` and `profiles.report.*`. No banned words.
- Test ids: `follow-button`, `follow-state`, `requests-list`, `followers-list`, `request-approve`, `request-decline`, `follower-remove`, `block-report-menu`, `block-action`, `report-action`, `report-reason`.
- No real-time updates and no file or title changes occur on follow actions. This phase makes no message. `015-profile-messages` adds the bell messages and their calls in this code later (shared decisions 16 and 112).

### Going Private and Blocks Inside the Shared Checks

- `DELETE /api/v1/my/profile-visibility` (phase 002) also runs `DELETE FROM profile_follows WHERE follower_user_id = ? OR followed_user_id = ?` in the same transaction. Going private ends every follow in both directions (shared decisions section 7.55). `TestGoingPrivateEndsFollows` proves it.
- The block check stands inside `profiles.PartVisible`, `TitleFollowsVisible` and the directory query of `GET /api/v1/profiles`, so every surface gets it: the old profile view `GET /api/v1/users/{id}/profile`, Calendar, the directory and the handle route. Each of the three older surfaces has its own test.
- `TitleFollowsVisible` now also returns true for a `title_follows` audience of `followers` when the viewer is an approved follower. `TestCalendarShowsNameToApprovedFollower` proves it. The widening keeps the refusals of phase 004 (target Kid, removed, disabled or `private`), also for an approved follower.
- `requests.ListHandlers` gains `Blocked func(ctx context.Context, q database.Querier, userA, userB int64) (bool, error)`, set in `cmd/holyarrs/router.go` to `profiles.BlockedEitherWay`. In `routes_my_lists.go`, `GET /api/v1/my/lists/people` leaves a blocked person out and `PUT /api/v1/my/lists/{id}/sharing` refuses that person with the same answer as an unknown one. `TestBlockedPeopleLeftOutOfSharing` proves both directions.
- A declined or pending row is never an approval.

### Followers Page

The page draws `s-reqs`: the line "{n} people want to follow you" (`tn`), one card per request with picture, name, handle, the line "Followed by {name}" (a person the caller follows who follows the asker) or else "{n} titles in common", and "Decline" and "Accept". Below it "Followers" with a three-dot menu per person, a bottom sheet with the person on a phone: "Remove follower" / "They stop seeing what followers see", "Block" / "They can't find you, and you can't see them", "Report profile" / "For a name, picture or list that breaks the rules". The request rows of the answer carry `followed_by` (string, may be empty) and `titles_in_common` (int, the titles both have watched, from `mediaservers.ProfilePlays`, counted only over parts the asker opened to the caller, after dropping the asker's hidden titles (`HiddenTitleKeys` of phase 006) and every play of the asker that `PublicDay` of phase 006 refuses because it is younger than 24 hours, shared decision 81). `TestTitlesInCommonSkipsHiddenAndYoungPlays` covers one of each. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and `loc` as `time.UTC`, and `title` as nil. It calls the reader once for the caller and once for each waiting request, never for followers.

The follow button reads "Follow", "Requested" or "Following", as `s-pub` and `s-priv` show. The profile page also gets the three-dot menu and, under the header, the counts "{n} Followers" and "{n} Following" of approved rows. The answer of `GET /api/v1/profiles/{handle}` adds `followers:int` and `following:int`. The visibility settings page gets a row "Followers" with the number of waiting requests that opens this page. With `showPeople()` false the button and the page are left out.

### Every Control

| Control | Behaviour and words |
|---|---|
| "Follow" | Sends `POST`. The button is busy, then reads "Requested" or "Following" |
| "Requested" (pending) | Cancels with `DELETE` at once. Toast "Request withdrawn" |
| "Following" | Opens `Sheet` "Unfollow {name}?" with "Unfollow" and "Cancel". Only `followers` parts close |
| Declined | The button reads "Requested" and is disabled, so no press can loop into 409. The person is not told |
| "Accept" | The card moves to Followers without a reload. Toast "{name} now follows you" |
| "Decline" | The card goes. Toast "Declined. {name} isn't told." with "Let them ask again", which calls `DELETE .../followers/{user_id}` and clears the declined row. Without it the person stays declined, and only a block and unblock clears the row |
| "Remove follower" | Sheet "Remove {name}?" / "They stop seeing what followers see. They aren't told." with "Remove" |
| "Block" | Sheet "Block {name}?" / "You stop following each other. Shared lists between you stop. They can't find you, and they aren't told." with "Block" (destructive) and "Cancel". After it, a profile page goes to the Followers page |
| "Report profile" | Sheet "Report {name}", one radio per reason: "Pretends to be someone else" (`impersonation`), "Spam or advertising" (`spam`), "Harassment or abuse" (`harassment`), "Something else" (`other`). "Send report" is disabled until one is chosen. After it: "Your report is saved on this server." with "Block {name}" and "Done". No text field, and no promise that somebody reads it |
| "Blocked" | A third section of the Followers page, shown only when `GET .../blocks` is not empty: picture, name, "Unblock". This is the only way back, because a blocked profile answers 404. "Unblock" acts at once, toast "{name} is unblocked. Following starts again only if one of you asks." |

The block sheet follows Apple Music (blocking a user), which says before the press what stops and that the person is not told. The Blocked section follows SoundCloud (unblocking a user), where every blocked person is listed with the way back beside the name.

A second report by the same person about the same person with the same reason, still unresolved, answers `{"reported":true}` and adds no row (`TestReportOnce`).

When a request or follower is gone before the press (cancelled, or handled in another tab), the 404 reloads the page and the toast reads "That request is gone." The page also reloads on `visibilitychange`. A failed write changes nothing on screen and shows "Couldn't save. Nothing changed."

### Followers Page States and Layout

- Loading: skeleton cards. Load error or no connection: `LoadError` with Try again.
- No request and no follower: `EmptyState` "No followers yet" / "When someone asks to follow you, they show here." With only one of the two sections, the other is left out, and the "{n} people want to follow you" line with it.
- Desktop: requests left, followers right, Blocked under the followers, as `s-reqs`. Phone: one column, "Decline" and "Accept" under the name, the dots menu opens a bottom sheet with the person on top.
- With more than 50 followers the list shows 50 and "Show more" shows the next 50 of the same answer.
- Each dots button is named "Options for {name}". After a card goes, focus moves to the next card, or to the heading.

### Person Delete Cleanup
Add these statements to the delete list in `accounts/store_delete_person.go`:
- `DELETE FROM profile_follows WHERE follower_user_id = ?`
- `DELETE FROM profile_follows WHERE followed_user_id = ?`
- `DELETE FROM profile_blocks WHERE blocker_user_id = ?`
- `DELETE FROM profile_blocks WHERE blocked_user_id = ?`
- `DELETE FROM profile_reports WHERE reporter_user_id = ?`
- `DELETE FROM profile_reports WHERE reported_user_id = ?`

The public profile tables from phase 002 already have cleanup there. No hosted delete exists in this phase because the hosted phases are blocked.

### Upstream Files Edited and Newer Release Conflicts
Upstream files edited: `app/backend/tools/structurecheck/allow.go`, `app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/tests/whole-app/phone-audit.spec.ts`, plus generated `openapi.json`, `route-table.txt`, `json-keys.txt` and `docs/dev/api-routes.md`. Fork files from earlier phases edited: `profiles/routes_follow.go`, `profiles/store_follows.go`, `profiles/service.go`, `profiles/routes_public.go`, `profiles/routes.go`, `profiles/follow_test.go`, `accounts/scopes_profiles.go`, `core/parts/table_fork.go`, `lib/profiles/visibility.svelte.ts`, `api.ts`, `types.ts`, `index.ts`, `routes/settings/profile-visibility/requests/+page.svelte`, `routes/profiles/[handle]/+page.svelte`, `messages/en/profiles.json`, `tests/profiles/following.spec.ts`, and new `requests/share_blocks.go`.

On a newer release, run `fork/repin.sh`. If `allow.go` or `store_delete_person.go` conflicts, keep the new upstream file and append the three table-owner lines or six delete lines again. Regenerate snapshots, OpenAPI and API docs with `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`. Do not hand-merge generated files. Rerun all profile, accounts, discover, structure, OpenAPI, frontend, browser, design-system and skill checks after the repin.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `add`: `POST /api/v1/profiles/{handle}/follow`, `POST /api/v1/profiles/reports`. Why: it sends a follow, a recommendation or a report to another person.
- `delete`: `DELETE /api/v1/profiles/{handle}/follow`, `DELETE /api/v1/my/profile-visibility/followers/{user_id}`, `DELETE /api/v1/my/profile-visibility/blocks/{user_id}`. Why: it takes something away.
- `see`: `GET /api/v1/my/profile-visibility/requests`, `GET /api/v1/my/profile-visibility/blocks`. Why: it only reads.
- `settings`: `POST /api/v1/my/profile-visibility/requests/{user_id}/approve`, `POST /api/v1/my/profile-visibility/requests/{user_id}/decline`, `PUT /api/v1/my/profile-visibility/blocks/{user_id}`. Why: it changes a setting of the person, so Settings is meant here.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/007`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Follow button on a profile: follow, requested, following.
- Requests page with requests and followers: loading, error, empty, filled.
- Block and report menu, block confirmation, report choices and the blocked list.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Apple Music - Approving a follow request - 02.webp`: approve and refuse on each row.
- `context/inspiration/phone/Goodreads - Accepting a friend request - 01.webp`: a compact request row.
- `context/inspiration/phone/Apple Music - Blocking a user - 02.webp`: Unfollow, Block, Remove and Report in one menu.
- `context/inspiration/phone/Apple Music - Blocking a user - 03.webp`: block dialog says what is lost and that nobody is told.
- `context/inspiration/phone/Hypelist - Blocked users - 03.webp`: blocked list with Unblock per person.
- `context/inspiration/phone/Letterboxd - Reporting a user - 03.webp`: report reasons as full sentences.
- `context/inspiration/phone/Plex - Removing a friend - 02.webp`: asks once before removing.
- `context/inspiration/desktop/Twitch - Unfollowing a channel - 03.webp`: unfollow dialog on desktop.
- `context/inspiration/desktop/Spotify - Reporting a playlist - 04.webp`: report choices with one sentence each.
- `context/inspiration/desktop/SoundCloud - Unblocking a user - 01.webp`: blocked people in settings.
- `context/inspiration/phone/Letterboxd - Following & Followers (profile) - 02.webp`: following, followers and blocked as tabs.
- `context/inspiration/phone/Hypelist - Followers - 04.webp`: Follow back on a new follower.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the missing tables and request page and reads the phase 002 to 006 route and table helpers. Implementation adds the migration, tables, store, service, routes, views, delete cleanup, snapshots, frontend components, requests page, tests, design-system pages and code skill updates. Verification runs the profile, accounts, discover, structure, OpenAPI, frontend, browser, design-system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a clone path with no spaces.

- `go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestAudienceMatrix|TestBlockRemovesSharedListAccess|TestSavedHandleWithOnlyMePartsLooksUnknown|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused|TestDeletePersonClearsProfiles'` must print `ok`.
- `go test ./app/backend/internal/profiles -run 'TestBlock|TestBlockRemovesSharedListAccess|TestReport|TestFollowRequestNeedsPublicProfile|TestSavedHandleWithOnlyMePartsLooksUnknown|TestFollowRequestsNeverExposeSignInName'` must print `ok`.
- `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestDeletePerson'` must print `ok`.
- `go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate` must print `ok`.
- `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` must print `ok`.
- `go test -tags structure ./app/backend/tools/structurecheck` must print `ok`.
- `go test ./app/backend/internal/core/database/...` must print `ok`.
- `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run build` must exit 0.
- `npm --prefix app/frontend run e2e -- --project=profiles` must pass `following.spec.ts`.
- `npm --prefix app/frontend run test:e2e:phone-audit` must exit 0.
- `node design-system/scripts/check.mjs` must exit 0.
- From the repository root, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` must exit 0.

Regeneration commands: `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go standard library and existing `internal/profiles`, `internal/accounts`, `internal/discover`, `internal/core/webserver` and `internal/core/database` packages. No new Go package.
- Existing `lib/ui` parts and `lib/core/api.ts`, `lib/core/toasts.svelte.ts` and `lib/core/paths.ts`. No new npm package.
- `specs/015-f10-public-profiles/002-visibility-settings-api`, `specs/015-f10-public-profiles/004-same-server-profiles`, `specs/015-f10-public-profiles/006-hide-title`, `specs/009-f04-watchlist-and-lists/008-sharing-order-covers`, `specs/006-f01-watched-history/002-fork-migration-series`, `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a pending follower can see a `followers` part, a blocked pair still reaches a profile, a Kid reads `/api/v1/profiles*`, or person delete leaves rows behind. Roll back by reverting the phase commit on `sofa-time`. Keep the fork migration file out of the revert only if rows must stay for inspection. Otherwise revert the migration commit and remove the three fork tables in the rollback step. Rerun the structure checks and regenerate snapshots, OpenAPI and API docs after the revert.
<!-- /ANCHOR:rollback -->

---

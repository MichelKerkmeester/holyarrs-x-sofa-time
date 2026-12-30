---
title: "Feature Specification: Phase 15: Messages for profiles"
description: "Follow requests, accepted requests and recommendations are silent today. This phase adds them to the bell, with a switch per kind, read state and removal when the reason is gone."
trigger_phrases:
  - "profile messages"
  - "phase 15 profile messages"
  - "follow request in the bell"
  - "recommendation in the bell"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 15: Messages for profiles

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 15 of 15 |
| **Predecessor** | 014-follow-details |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes. The bell shows the three kinds, no other event makes a message, and a withdrawn request leaves no message behind. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 15** of the Public profiles and following specification. It follows shared decision 112.

**Scope Boundary**: Three kinds of message in the bell: a follow request, an accepted request and a recommended title. Each kind can be switched off. There is no message for a declined request, a block, an unfollow or a removed follower. There is no free text, no email, no phone push and nothing leaves the server. The Alerts that send to Discord, email and other targets are not changed.

**Dependencies**:
- `specs/015-f10-public-profiles/007-follow-requests-and-privacy/` for `profile_follows`, `profile_blocks`, `ApproveRequest`, `DeclineRequest`, `RemoveFollower`, `BlockPerson` and the requests page at `/settings/profile-visibility/requests`.
- `specs/015-f10-public-profiles/009-recommend-title/` for `profile_recommendations` and `SendRecommendations`.
- `specs/015-f10-public-profiles/003-visibility-settings-screen/` for the settings page, `profiles.json` and `showPeople()`.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for `OwnerSwitchOn`, `ShowPeople` and `PartVisible`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup/` for `accounts.ProfileFactsOf`.
- Topic `specs/005-holyarrs-cli/`, which is built first (shared decision 117). Its phase names were not written when this spec was made.

**Deliverables**:
- Fork migration `<next>_f10_messages.sql` with `profile_messages` and `profile_message_settings`.
- Four routes under `/api/v1/my/profile-messages`.
- A bell feed in `routes/(frame)/bell-profile.svelte.ts`.
- The card "Messages in the bell" with three switches on `/settings/profile-visibility`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A follow request waits on a settings page that nobody opens without a reason. The person who asked never learns of the answer, and a recommendation waits on the Following page. The bell of HolyArrs only knows request messages (`approved`, `turned_down`, `ready`, `fixed` in `lib/core/types.ts:355`), and it reads them only for people with the Requests part and the wishlist right (`routes/+layout.svelte:519`).

### Purpose
Tell a person in the bell about a follow request, an accepted request and a recommended title, only for as long as that is still true.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n "kind: 'approved'" app/frontend/src/lib/core/types.ts
355:	kind: 'approved' | 'turned_down' | 'ready' | 'fixed';
$ rg -n 'messagesSQL2 ' app/backend/internal/requests/store_views.go
16:	messagesSQL2        = "SELECT id, created_at, kind, text, ask_id, title_id, read_at, report_id FROM messages WHERE user_id = ? ORDER BY id DESC LIMIT ?"
$ rg -n 'const inboxOn' app/frontend/src/routes/+layout.svelte | cut -c1-140
519:	const inboxOn = $derived(session.s.state === 'signed_in' && allowed('wishlist') && !offPartName(partsNow.answer, '/requests'));
$ rg -n 'profile_messages|profile-messages' app || echo none
none
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Store a message when a follow request is made, when a request is accepted and when a title is recommended, in the same transaction as that action.
- Remove the message when its reason is gone: request withdrawn or answered, block, unfollow, removed follower, going private, person delete.
- Show the three kinds in the bell of every page, with read state on the server.
- Give each kind its own switch on `/settings/profile-visibility`, on by default.
- Say nothing to a Kid, to a person who switched other people off, and to anybody while public profiles are switched off.

### Out of Scope
- A message for a declined request, a block, an unfollow or a removed follower: shared decision 112.
- A message when a follow is approved at once because "Approve each follower" is off: nobody asked for an answer and nobody accepted one.
- Email, Discord, phone push and the Alerts of `internal/alerts`: they are set up by the owner for the Library.
- Rows in the `messages` table of HolyArrs: the bell reads it only with the Requests part on, and upstream has rebuilt it twice (`0021_show_asks.sql:41`, `0025_music_asks.sql:40`).
- Messages for requests that were already waiting when this phase is installed. They stay on the requests page.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f10_messages.sql` | Create | Tables `profile_messages` and `profile_message_settings` |
| `app/backend/internal/profiles/store_messages.go` | Create | All SQL of the two tables, add and drop helpers |
| `app/backend/internal/profiles/routes_messages.go` | Create | Four handlers |
| `app/backend/internal/profiles/messages_test.go` | Create | Tests of this phase |
| `app/backend/internal/profiles/routes.go` | Modify | Register the four routes |
| `app/backend/internal/profiles/service.go` | Modify | Calls in approve, decline, remove follower and block |
| `app/backend/internal/profiles/routes_follow.go` | Modify | Calls in follow and unfollow |
| `app/backend/internal/profiles/store_recommend.go` | Modify | Call for each recommendation row that was inserted |
| `app/backend/internal/profiles/routes_visibility.go` | Modify | Call in the going private transaction |
| `app/backend/tools/structurecheck/allow.go` | Modify | Table owner `profiles` for both tables |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete rows of a removed person |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Cover those deletes |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Permissions and read scopes |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Four routes on the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Core` |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One group per route |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Generated, then summaries and answers |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Generated |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Generated |
| `docs/dev/api-routes.md` | Modify | Generated |
| `app/frontend/src/lib/profiles/messages.ts` | Create | Types and the four API calls |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export them and `MessageSwitches` |
| `app/frontend/src/lib/profiles/MessageSwitches.svelte` | Create | The card with three switches |
| `app/frontend/src/routes/settings/profile-visibility/+page.svelte` | Modify | Show the card |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Keys `profiles.messages.*` |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | New server messages |
| `app/frontend/src/routes/(frame)/bell-profile.svelte.ts` | Create | The bell feed |
| `app/frontend/src/routes/(frame)/bell-profile.test.ts` | Create | Unit tests of the feed |
| `app/frontend/src/routes/(frame)/bell-feeds.svelte.ts` | Modify | Start, stop and forget the feed |
| `app/frontend/src/routes/(frame)/bell-feeds.test.ts` | Modify | Stub the new module |
| `app/tests/profiles/following.spec.ts` | Modify | Browser cases for the bell and the switches |
| `design-system/pages/settings/profile-visibility/README.md` | Modify | The card and its states |
| `design-system/pages/settings/profile-visibility/screenshots/` | Modify | New pictures |
| `design-system/pages/pages.json` | Modify | Add `MessageSwitches.svelte` to the page |
| `design-system/pictures.json` | Modify | New hashes |
| `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md` | Modify | Who never gets a message |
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
| REQ-001 | A new pending follow request gives the asked person one `follow_request` message. Approval gives the asker one `follow_accepted` message. A recommendation row that is inserted gives the receiver one `recommended` message. A repeated follow or send adds none. | `(go test ./app/backend/internal/profiles -run 'TestMessageFollowRequest|TestMessageAccepted|TestMessageRecommended')` prints `ok`. |
| REQ-002 | A declined request, a block, an unfollow, a removed follower, a report and a follow approved at once make no message. | `(go test ./app/backend/internal/profiles -run TestMessageNoneForOtherEvents)` prints `ok`. |
| REQ-003 | A withdrawn or answered request removes the request message. Unfollow and remove follower also remove the accepted message. A block removes every message between both people. Going private removes every message from the person and their own follow messages. A later new request makes a new unread message with a new id. | `(go test ./app/backend/internal/profiles -run 'TestMessageRemoved')` prints `ok`. |
| REQ-004 | A Kid never gets a message, and a sender who became a Kid, was disabled or was removed is not shown. A Kid caller gets 403 `kid_account` on all four routes. | `(go test ./app/backend/internal/profiles -run TestMessageKid)` prints `ok`. |
| REQ-005 | While public profiles are switched off all four routes answer 404 `feature_off`. While the person has "Show other people in HolyArrs" off, nothing is stored and the list is empty. | `(go test ./app/backend/internal/profiles -run 'TestMessageOwnerSwitchOff|TestMessagePeopleSwitchedOff')` prints `ok`. |
| REQ-006 | A person reads, marks and changes only their own messages and switches. No answer holds a sign-in name, an email or free text. | `(go test ./app/backend/internal/profiles -run TestMessageOwnRowsOnly)` prints `ok`. |
| REQ-007 | Person delete clears both tables, in both person columns. | `(go test ./app/backend/internal/accounts -run TestDeletePerson)` prints `ok`. |
| REQ-013 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | Each of the three kinds has a switch, on by default. An off kind stores no new message and hides the old ones. It does not stop the request or the recommendation, and the sender sees no difference. | `(go test ./app/backend/internal/profiles -run TestMessageKindOff)` prints `ok`. |
| REQ-009 | A private person gets no `follow_request`, because nobody can ask. They still get `follow_accepted` for a request they made. | `(go test ./app/backend/internal/profiles -run TestMessagePrivateAccount)` prints `ok`. |
| REQ-010 | A message is unread until the person opens the bell. Read messages do not come back after a reload. A message that is gone on the server leaves the bell at the next read, also a pop-up on screen. | `(npm --prefix app/frontend run test -- bell-profile)` passes. |
| REQ-011 | The bell shows these messages also without the Requests part or the wishlist right, on desktop and phone, light and dark, right to left. | `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and `npm --prefix app/frontend run test:e2e:phone-audit` exits 0. |
| REQ-012 | The four routes have permission, scope, part owner, AI key group, closed plugin entry and a place in the CLI of topic 005. | `(go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys ./app/backend/cmd/holyarrs)` prints `ok` and `rg -l 'my/profile-messages' fork/sk-cli--holyarrs` prints a file. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(go test ./app/backend/internal/profiles -run TestMessage)` prints `ok`.
- **SC-002**: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- **SC-003**: The browser case `request reaches the bell and leaves when withdrawn` passes with two accounts.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phases 007 and 009 | No follow or recommendation to tell about | Start only after both pass. |
| Dependency | Topic 005, built first (decision 117) | The routes have no place in the CLI | T017 adds the place. The name of its check is UNKNOWN. |
| Risk | A message outlives its reason | A person answers a request that is gone | Delete in the same transaction, and filter again at read time against the follow, block and recommendation rows. |
| Risk | SQLite gives a deleted id to a new row | The browser thinks it showed the new message already | `id` is `AUTOINCREMENT`. `TestMessageRemovedThenNewID` proves it. |
| Risk | Somebody asks and withdraws again and again | Repeated pop-ups | Block ends it. No rate limit is added. |
| Risk | Edits to `bell-feeds.svelte.ts` conflict on a newer release | Repin conflict | Only three added calls. The feed stands in its own file. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- With "Approve each follower" off, should the followed person hear of a new follower? Decision for now: no, because decision 112 names only a request, an acceptance and a recommendation.
<!-- /ANCHOR:questions -->

---

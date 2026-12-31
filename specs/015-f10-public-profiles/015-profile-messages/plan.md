---
title: "Implementation Plan: Phase 15: Messages for profiles"
description: "Add two tables, four routes and a second bell feed, and call the message helpers from the follow, recommendation and going private transactions."
trigger_phrases:
  - "profile messages plan"
  - "phase 15 profile messages plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 15: Messages for profiles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend in `internal/profiles`, Svelte 5 and TypeScript frontend |
| **Framework** | HolyArrs `net/http` handlers, the toast and bell code in `lib/core/toasts.svelte.ts` and `lib/alerts` |
| **Storage** | `profile_messages` and `profile_message_settings` in `migrations/fork/<next>_f10_messages.sql` |
| **Testing** | Go tests, Vitest, Playwright `profiles` project, phone audit, design system check |

### Overview
The server stores who, which kind and which title, never a sentence. The browser writes the words from message keys. The bell panel stays as it is: a new feed puts rows into the same `toasts` list that request messages use, and takes them out when the server no longer returns them.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phases 003, 007 and 009 are built: `store_follows.go` and `store_recommend.go` exist.

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/profiles -run TestMessage)` prints `ok`
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
- [ ] Docs updated (spec, plan, tasks, design system page, code skill, CLI skill)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Own table, own feed, existing bell.

### How the bell works today
- Request messages are rows in `messages`, read with `GET /api/v1/messages` (`requests/routes_asks.go:64`) into `inbox` (`lib/core/inbox.svelte.ts`).
- `startBellFeeds` in `routes/(frame)/bell-feeds.svelte.ts` turns each unread one into a pop-up once per browser (`toasts.push`), else a quiet row (`toasts.record`).
- The panel `lib/alerts/AlertsPanel.svelte` lists `toasts.past`, at most 50, in memory. Opening it marks the rows as seen.

This phase copies that and adds read state at panel open and removal. It edits neither `AlertsPanel.svelte` nor `toasts.svelte.ts`.

### Tables

```sql
CREATE TABLE profile_messages (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    from_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind         TEXT NOT NULL CHECK (kind IN ('follow_request','follow_accepted','recommended')),
    title_kind   TEXT NOT NULL DEFAULT '',
    tmdb_id      TEXT NOT NULL DEFAULT '',
    ref          TEXT NOT NULL DEFAULT '',
    created_at   TEXT NOT NULL,
    read_at      TEXT,
    CHECK (user_id <> from_user_id),
    UNIQUE (user_id, from_user_id, kind, title_kind, tmdb_id, ref)
);
CREATE INDEX profile_messages_user ON profile_messages(user_id, id);
CREATE TABLE profile_message_settings (
    user_id         INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    follow_requests INTEGER NOT NULL DEFAULT 1 CHECK (follow_requests IN (0,1)),
    follow_accepted INTEGER NOT NULL DEFAULT 1 CHECK (follow_accepted IN (0,1)),
    recommendations INTEGER NOT NULL DEFAULT 1 CHECK (recommendations IN (0,1)),
    updated_at      TEXT NOT NULL
);
```

A missing settings row means all three are on. `removePersonRow` only disables the user row, so `store_delete_person.go` gets `DELETE FROM profile_messages WHERE user_id = ?`, the same for `from_user_id`, and `DELETE FROM profile_message_settings WHERE user_id = ?`.

### Store helpers (`store_messages.go`)

- `addMessage(ctx, tx, toID, fromID int64, kind string, key messageKey) error`: does nothing when the receiver is a Kid, removed or disabled (`accounts.ProfileFactsOf`), has `show_people` off (`ShowPeople`), has this kind off, or when either blocked the other. Else `INSERT ... ON CONFLICT DO NOTHING`.
- `dropMessages(ctx, tx, toID, fromID int64, kinds ...string) error`.

### When a message is made and removed

All calls run in the transaction of the action. A is the asker or sender, B the other person.

| Action (phase) | Add | Remove |
|---|---|---|
| A asks to follow B, state `pending` (007 follow) | `follow_request` for B | |
| A follows B and it is `approved` at once (007 follow) | nothing | |
| A withdraws or unfollows (007 unfollow) | | `follow_request` of A at B, `follow_accepted` of B at A |
| B approves (007 `ApproveRequest`) | `follow_accepted` for A | `follow_request` of A at B |
| B declines (007 `DeclineRequest`) | nothing | `follow_request` of A at B |
| B removes follower A (007 `RemoveFollower`), also "Let them ask again" | nothing | `follow_request` of A at B, `follow_accepted` of B at A |
| Block (007 `BlockPerson`) | nothing | every message between both, both directions |
| Report (007) | nothing | nothing |
| A recommends to B, row inserted (009 `SendRecommendations`) | `recommended` for B with the title key | |
| A repeats the same send, counted as `skipped` | nothing | |
| A goes private (002 `DELETE /my/profile-visibility`) | | every message from A, and the follow kinds A received |
| Unblock | nothing | |

### Read filter

`GET` returns a row only while its reason still holds, so a missed delete shows nothing:
- `follow_request`: a `pending` row in `profile_follows` from the sender to the caller.
- `follow_accepted`: an `approved` row from the caller to the sender.
- `recommended`: the row in `profile_recommendations` with the same sender, receiver and title key.
- All kinds: no row in `profile_blocks` either way, the kind is on, and the sender is active and not a Kid (`ProfileFactsOf`).

### Routes

| Method and path | Permission | Scope | Part owner | Kid | AI key group |
|---|---|---|---|---|---|
| `GET /api/v1/my/profile-messages` | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 `kid_account` | `see` |
| `POST /api/v1/my/profile-messages/read` | `NeedSelf` | write | `Core` | 403 | `see`, as `POST /api/v1/messages/read` |
| `GET /api/v1/my/profile-messages/settings` | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 | `see` |
| `PUT /api/v1/my/profile-messages/settings` | `NeedSelf` | write | `Core` | 403 | `settings`, it changes a setting of the person |

All four answer 404 `{"error":"Public profiles are switched off","code":"feature_off"}` while the owner switch is off. No route takes a person id. All four are on the closed list in `plugin_scopes.json`.

`GET` answer, newest first, at most 50, `[]` when there is nothing or `show_people` is off:

```json
{"messages":[{"id":7,"kind":"recommended","from":{"handle":"quiet-otter","display_name":"June"},"title":{"kind":"movie","tmdb_id":"603","ref":"","name":"A film"},"created_at":"2026-12-30T10:00:00Z","read_at":null}]}
```

`title` is null for the two follow kinds. `name` comes from the same lookup that `ListRecommendations` of phase 009 uses, and may be empty. `display_name` follows the rule of the screen the message points to: for `follow_request` that of the requests list of phase 007, else empty unless the sender's `profile` part is open to the caller. It is never the sign-in name.

`POST .../read` body `{"up_to":7}` marks the caller's unread rows with `id <= up_to` and answers 204. A missing or negative `up_to` is 400.

`GET` and `PUT .../settings` use `{"follow_requests":true,"follow_accepted":true,"recommendations":true}`. A field left out of `PUT` stays.

### The bell feed (`bell-profile.svelte.ts`)

Exports `startProfileMessages(): () => void` and `forgetProfileMessages()`. `startBellFeeds` calls the first and adds its stop function, and `forgetFeeds` calls the second.

- Does nothing for a Kid (`session.kid`).
- Reads at start and every 60 seconds while the tab is visible (`pollVisible`). The live stream does not run on every page, so there is no live topic.
- A new unread message not yet told in this browser (`holyarrs.bell.told.profiles` in local storage, last 200 ids): `toasts.push(text, 'info', { body, action, href })`. An already told one: `toasts.record(text, 'info', { body, href })`. It keeps the map from message id to toast id.
- A known id that the answer no longer holds: `toasts.dismiss` and `toasts.forget`.
- A 404 answer removes its rows. Any other failure keeps them.
- While `alertsPanel.open` is true and there is an unread message, it sends `read` with the highest id shown.
- Another open tab keeps its badge until its own bell is opened.

### Words (`profiles.messages.*`)

| Case | Text | Second line | Button and target |
|---|---|---|---|
| `follow_request` | "{name} wants to follow you" | "Answer under Followers" | "Followers", `/settings/profile-visibility/requests` |
| `follow_accepted` | "{name} accepted your request" | "You now see what they share with followers" | "Open", `/profiles/{handle}` |
| `recommended` | "{name} recommends {title}" | "It is under Recommended to you" | "Open", `/title/{kind}/{tmdb_id}`, or `/profiles/following` without a TMDB id |
| No title name | "{name} recommends a title" | as above | as above |

`name` is the display name, else the handle, else "Someone on this server".

### The switches (`MessageSwitches.svelte`)

Props: `level: Level`. It loads and saves its own three values with `messages.ts`. It is a `SettingsCard` with the title "Messages in the bell" and three `SettingRow` checkboxes:

| Row | Second line |
|---|---|
| "Follow requests" | "When someone asks to follow you" |
| "Accepted requests" | "When someone accepts your request to follow" |
| "Recommendations" | "When someone recommends a movie or show" |

Under the rows: "Off only stops the message. The request or recommendation still arrives." At level `private` the first row adds "Nobody can ask while your profile is private".

The page shows the card at every level, under the existing switches. It is left out for a Kid, while the owner switch is off and while `showPeople()` is false.

| State | What shows |
|---|---|
| Loading | Skeleton rows |
| Load error or no connection | `LoadError` with Try again |
| Saving | The pressed switch is disabled |
| Failed save | The switch goes back to the server value, toast "Couldn't save. Nothing changed." |

Desktop: a card in the main column. Phone: the same card at full width, one row per switch. Logical CSS only, so right to left works. Each checkbox is named by its row title.

### Test names (`messages_test.go`)

`TestMessageFollowRequest`, `TestMessageAccepted`, `TestMessageRecommended`, `TestMessageNoneForOtherEvents`, `TestMessageRemovedWhenWithdrawn`, `TestMessageRemovedOnAnswer`, `TestMessageRemovedOnBlock`, `TestMessageRemovedOnPrivate`, `TestMessageRemovedThenNewID`, `TestMessageKid`, `TestMessageOwnerSwitchOff`, `TestMessagePeopleSwitchedOff`, `TestMessageOwnRowsOnly`, `TestMessageKindOff`, `TestMessagePrivateAccount`.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/015`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Bell with the three kinds of message: empty, unread, read.
- The three switches on the settings page: on, off, saving, failed. Kid and switch "Show other people" off: nothing shown.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Hypelist - Notifications (2) - 03.webp`: social notices with face, what and when.
- `context/inspiration/phone/Goodreads - Notifications - 05.webp`: accept or decline on the request row.
- `context/inspiration/phone/Plex - Editing notification settings - 02.webp`: switches grouped by kind.
- `context/inspiration/phone/YouTube - Notifications - 02.webp`: grouped by day with an unread dot.
- `context/inspiration/phone/Spotify - Deleting a notification - 03.webp`: Undo after removing one.
- `context/inspiration/desktop/SoundCloud - Notifications - 02.webp`: bell panel with settings and view all.
- `context/inspiration/desktop/Deezer - Notifications - 02.webp`: small panel under the bell.
- `context/inspiration/desktop/Twitch - Updating notification settings - 02.webp`: switches grouped with a sentence each.
- `context/inspiration/desktop/Netflix - Managing notification settings - 06.webp`: toast that confirms a switch.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms phases 007 and 009. Implementation does the backend, then the bell and the switches. Verification runs the Go, frontend, browser and design system checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Go tests use two adults and one Kid, and read the other person's list after each action. Vitest drives the feed with a faked `api.get` and checks push, record, removal and the read call. The browser test uses two accounts on one server.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

No new Go or npm package. Phases 002, 003, 007 and 009 of this topic, `013/profile-tables-cleanup`, and topic 005.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a message reaches a Kid, shows for a blocked pair, or stays after its request was withdrawn. Revert the phase commit but keep the fork migration file, so a database that ran it still matches. The two tables then stay unused. Regenerate the route snapshots, OpenAPI and API doc.
<!-- /ANCHOR:rollback -->

---

---
title: "Implementation Plan: Phase 10: Hosted copy and outbox"
description: "BLOCKED until the owner decides on an online service. Plan only the home server side: two fork tables, an outbound client with exact stand-in messages, preview and publish gates, a retrying outbox worker and local reads of published lists."
trigger_phrases:
  - "hosted copy and outbox plan"
  - "profiles outbound plan"
  - "public list backend plan"
  - "phase 10 hosted copy and outbox plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: Hosted copy and outbox

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend in `app/backend/internal/profiles`, SQLite fork migrations, `core/outbound`, `core/secrets` vault. No frontend change. |
| **Framework** | HolyArrs module layers, `webserver` router, `core/parts` route owner, outbox worker in package main wiring. |
| **Storage** | `public_copy` and `public_outbox` in `migrations/fork/<next>_f10_copy.sql`, owned by `profiles`. |
| **Testing** | Go tests in `profiles`, `accounts`, `core/database` and `cmd/holyarrs`, structure check, `go vet`. A local `httptest` stand-in plays the hosted service. |

### Overview
BLOCKED until the owner decides who runs an online service for public pages, or these phases are dropped. This plan builds only the home server side and owns the exact local route contract and hosted service messages for list and profile scope. A person previews opened lists and profile parts, publishes a matching `preview_hash`, and the server writes a durable outbox row. A worker drains rows through `core/outbound` with stable idempotency keys and retries offline or busy failures. Going private, narrowing an audience, deleting a list or deleting a person queues a delete. Local public list reads return the saved copy with only opened fields, to non-Kid signed-in viewers.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql && echo ok` prints `ok`.
- [ ] `test -f app/backend/internal/profiles/store_visibility.go && test -f app/backend/internal/profiles/routes_visibility.go && echo ok` prints `ok`.
- [ ] `test -f app/backend/internal/core/outbound/outbound.go && test -f app/backend/internal/core/outbound/offline.go && echo ok` prints `ok`.
- [ ] `test -f app/backend/internal/core/secrets/secrets.go && echo ok` prints `ok`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `go test ./app/backend/internal/profiles -run 'TestPublishUsesOutboundOnly|TestPreviewRequiredBeforePublish|TestGoingPrivateDeletesHostedCopy|TestNeverSentFields|TestUpdateDoesNotPublish|TestPublishStaysQueuedWhileOffline|TestDeleteRetriesAfterBusy|TestLargeLibraryPublishesInBatches|TestDeletePersonClearsProfilesAndQueuesHostedDelete'` exits 0.
- [ ] `go test ./app/backend/internal/core/database/... ./app/backend/internal/accounts/...` exits 0.
- [ ] `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck && go vet ./...` exits 0.
- [ ] The spec and this plan state that the phase is blocked until the owner decides who runs the online service, or drops it.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Transactional outbox with outbound client

### Key Components
- **`public_copy` and `public_outbox` migration**: Creates the saved snapshot table and the durable queue at the next free fork number. No file under `migrations/main` changes. `tableOwner` in `structurecheck/allow.go` maps both tables to `profiles`.
- **`profiles/hosted_client.go`**: Reads `HOLYARRS_PROFILES_URL`, with no default and no real host in code, and no other address source. Reads optional `HOLYARRS_PROFILES_ALLOW_LOCAL=1` for tests only. Builds a guarded HTTP client on `outbound.BuiltinDialer(outbound.PublicOnly)` or the local policy when the test flag is set. Adds the configured address with `outbound.AddHolyArrsURL`. Refuses every call when `outbound.Offline()` is on. Calls `op, err := outbound.Begin(ctx, target)` for each attempt and then `op.Finish(outcome)` on the returned operation. Reads the service answer up to 8 KiB. Keeps the registration token encrypted in the vault under `links/profiles_service_installation_token`.
- **`profiles/publish.go`**: Builds the exact snapshot for lists open to `everyone` where the owner's `lists` part is also `everyone`, from `requests.ListsOfPerson` added by phase 002, and accepts the profile scope snapshot from phase 012's extension of `PreviewPayload`. Calls phase 006's `PreviewPayload` and `PreviewHash` for the canonical payload and `preview_hash` and adds no second hash function. Handles `GET preview`, `POST publish`, `DELETE public-copy`, the private switch hook, the audience-narrowing hook, the feature-off hook and person delete tombstone, and gates publish with phase 006's `CanPublish`. Calls `RemoveListState` defined once in `store_copy.go` for the private, feature-off and audience hooks. Runs the outbox worker: it leases one row, sends batches, honors backoff and `Retry-After`, and writes `public_copy` only after the last batch succeeds.
- **`profiles/store_copy.go`**: Owns every SQL statement that names `public_copy` or `public_outbox`. Provides `UpsertCopy`, `CopyOfHandle`, `EnqueueOutbox`, `LeaseOutbox`, `FinishOutbox`, `DeleteCopiesOfPerson`, `QueueDeleteOfPerson`, `DeleteCopyWithDelete`, `ClearPreviewHash` and preview hash updates on `public_profiles` through the existing profiles store. `RemoveListState(ctx, tx, userID, listID)` calls `DeleteListAudienceForUserList` in `store_visibility.go` and deletes `public_copy` rows for that user and list, clears `preview_hash` and `preview_at`, cancels queued publish rows for that list, and queues a hosted delete when a copy or in-flight publish row exists.
- **`profiles/routes_visibility.go`**: Adds the five route handlers and hooks `DELETE /api/v1/my/profile-visibility` to queue deletes. In the existing part and list audience handlers from phase 002, when an audience narrows from `everyone`, it calls `ClearPreviewHash` and `DeleteCopyWithDelete` for the affected scope or lists in the same transaction: removes the matching `public_copy` row and queues a delete outbox row when one existed. Checks Kid and feature switch first, then permission through `accounts/scopes_profiles.go`.
- **Older copy**: When a list item, favourite, score or play disappears after publishing, nothing is sent by itself. The next publish leaves it out. `publish.go` compares each saved `snapshot_json` of the caller with a fresh build. The preview answer carries `copies`, one entry per saved copy of the caller: `{"scope":"list"|"profile","list_id":<int>,"published_at":"<UTC>","outdated":<bool>}`. `outdated` is true when the content of the saved snapshot differs from a fresh build of the same scope, leaving out `generated_on` and `preview_hash`. The preview writes no outbox row for it.
- **`cmd/holyarrs/wiring.go`**: Builds the hosted client with the vault, starts the outbox worker, and injects the drain function into accounts for the delete hook.
- **Hidden title**: this phase adds a call in the hide route of phase 006 (shared decisions sections 6 item 16 and 17). In the same transaction as the hide, `RemovePublishedTitle(ctx, tx, userID, key)` finds every saved copy and every unfinished publish row of that person that holds the title, deletes the copy, cancels the row, queues a hosted delete and clears `preview_hash`. The person previews and publishes again to send the rest. `TestHidingTitleRemovesHostedCopy` proves it.
- **List delete**: phase 002 already calls `profiles.RemoveListState` in the list delete transaction. This phase extends that function to clear `preview_hash` and `preview_at`, delete matching `public_copy` rows with `scope = 'list'` and queue a delete when a copy exists.
- **`accounts/store_delete_person.go` and `accounts/delete_person.go`**: Read the old handle in the same transaction, insert one delete-all tombstone with `user_id` NULL, clear all feature 10 rows for that user, and call the injected drain after the transaction commits.
- **Component names and message files**: This phase adds no screen and no component. No message file changes. All answers are JSON API fields only.

### Data Contract

Exact new tables in `migrations/fork/<next>_f10_copy.sql`:

`public_copy`:

| Column | Type | Rule |
|--------|------|------|
| `id` | INTEGER | PRIMARY KEY |
| `user_id` | INTEGER | NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `scope` | TEXT | NOT NULL CHECK `scope IN ('profile', 'list')` |
| `list_id` | INTEGER | NOT NULL DEFAULT 0 |
| `snapshot_json` | TEXT | NOT NULL CHECK `json_valid(snapshot_json)` |
| `remote_id` | TEXT | NOT NULL DEFAULT `''` |
| `published_at` | TEXT | NOT NULL, UTC time of the last successful publish |
| `updated_at` | TEXT | NOT NULL, UTC time |
| table key | | `UNIQUE (user_id, scope, list_id)` |

`public_outbox`:

| Column | Type | Rule |
|--------|------|------|
| `id` | INTEGER | PRIMARY KEY |
| `user_id` | INTEGER | NULL REFERENCES `users(id)` ON DELETE CASCADE. NULL only for a person delete tombstone |
| `handle` | TEXT | NOT NULL DEFAULT `''`. Required for a delete row, empty for a publish row |
| `op` | TEXT | NOT NULL CHECK `op IN ('publish', 'delete')` |
| `scope` | TEXT | NOT NULL CHECK `scope IN ('profile', 'list')` |
| `list_id` | INTEGER | NOT NULL DEFAULT 0 |
| `payload_json` | TEXT | NOT NULL DEFAULT `'{}'` CHECK `json_valid(payload_json)` |
| `state` | TEXT | NOT NULL DEFAULT `'queued'` CHECK `state IN ('queued', 'sending', 'done', 'failed')` |
| `attempts` | INTEGER | NOT NULL DEFAULT 0 |
| `last_error` | TEXT | NOT NULL DEFAULT `''` |
| `created_at` | TEXT | NOT NULL, UTC time |
| `updated_at` | TEXT | NOT NULL, UTC time |
| table check | | `CHECK ((op = 'publish' AND user_id IS NOT NULL AND handle = '') OR (op = 'delete' AND handle <> ''))` |
| index | | `CREATE INDEX public_outbox_state ON public_outbox(state, id)` |

Snapshot JSON in `public_copy.snapshot_json` for `scope = 'list'`:

```json
{
  "schema_version": 1,
  "handle": "quiet-otter",
  "scope": "list",
  "list_id": 7,
  "preview_hash": "a sha256 hex string",
  "audience": "everyone",
  "kind": "personal",
  "name": "Best of the year",
  "cover_kind": "movie",
  "cover_tmdb_id": "603",
  "cover_ref": "",
  "items": [
    {"kind": "movie", "tmdb_id": "603", "ref": "", "name": "A film", "poster_path": "/poster.jpg", "position": 0}
  ]
}
```

For `scope = 'profile'` with `list_id = 0`, the snapshot JSON carries the same envelope with `parts` in place of list fields. The `parts` object is the exact canonical `leaves_server` payload built by `012-profile-preview`:

```json
{
  "schema_version": 1,
  "handle": "quiet-otter",
  "scope": "profile",
  "list_id": 0,
  "preview_hash": "a sha256 hex string",
  "audience": "everyone",
  "generated_on": "2026-12-28",
  "parts": {
    "profile": {"display_name": "Night Owl", "avatar_etag": "ab12cd34ef56"},
    "watched": [],
    "ratings": [],
    "favourites": [],
    "lists": [],
    "title_follows": [],
    "totals": {"episodes": 0, "movies": 0, "hours": 0}
  }
}
```

`kind` is `watchlist` or `personal`, and a screen names a `watchlist` list with the message key `requests.personalLists.watchlist`, never with the stored name. An item outside the Library has an empty `name` and `poster_path` in `requests.ListsOfPerson`. The snapshot builder leaves them empty and keeps `kind`, `tmdb_id` and `ref`. A page that shows such an item fills them with `resolveListDisplay` of `009/lists-and-list-page`, imported from `#lib/requests/index.ts`, as `011-public-lists-screen` does. An item enters only a day after it was added. `cover_kind`, `cover_tmdb_id` and `cover_ref` of a snapshot are empty strings unless that key is in its `items`, and the preview shows no cover that the snapshot does not carry (shared decision 99).

Only these keys enter the snapshot. It holds no user id, email, sign-in name, server address, library state, download state, request field, hidden title, private note, imported watched row or non-`everyone` part or list. Profile scope parts come from phase 012's extension of phase 006 `PreviewPayload`. Phase 010 owns the envelope, routes, outbox and messages for both scopes. A tombstone row has `payload_json` `{"handle":"quiet-otter","delete_all":true}` and never holds a `user_id`.

Ownership and cleanup:
- `profiles` owns all feature 10 tables. No SQL in `profiles` names `users`, `user_profiles`, `user_avatars`, `profile_settings`, `user_lists`, `user_list_items`, `user_plays` or `user_ratings`. Cross-feature reads use exported functions only.
- Person delete in `accounts/store_delete_person.go` deletes `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`, `public_copy` and `public_outbox` rows for `user_id`. Before those deletes it inserts one `public_outbox` row with `user_id` NULL, `handle` from `public_profiles`, `op = 'delete'`, `scope = 'profile'`, `list_id = 0`, `state = 'queued'` whenever `public_profiles` has a handle and any `public_copy` row exists or any `public_outbox` row with `op = 'publish'` is in `queued`, `sending` or `failed` state for that user. A `sending` or `failed` publish row counts as a possible partial hosted copy. `accounts/delete_person.go` calls the injected `ProfilesDrain` after the transaction commits. The tombstone carries no local person id.

### Routes

All routes check the owner feature switch `this_app/public_profiles` first. Off returns 404 code `feature_off`. Permissions are in `accounts/scopes_profiles.go`, route owners in `core/parts/table_fork.go`, GETs in `ReadRoutes`, and all five routes are in the closed list in `accounts/plugin_scopes.json`. The handlers call `profiles` functions directly.

| Method and path | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `GET /api/v1/my/profile-visibility/preview` | `webserver.NeedSelf` | `read` via `ReadRoutes` | `Core` | Kid caller returns 403 code `kid_account` |
| `POST /api/v1/my/profile-visibility/publish` | `webserver.NeedSelf` | `write` | `Core` | Kid caller returns 403 code `kid_account` |
| `DELETE /api/v1/my/profile-visibility/public-copy` | `webserver.NeedSelf` | `write` | `Core` | Kid caller returns 403 code `kid_account` |
| `GET /api/v1/profiles/{handle}/lists` | `webserver.NeedSignedIn` | `read` via `ReadRoutes` | `Core` | Kid viewer or Kid target returns 404 |
| `GET /api/v1/profiles/{handle}/lists/{list_id}` | `webserver.NeedSignedIn` | `read` via `ReadRoutes` | `Core` | Kid viewer or Kid target returns 404 |

### Request and Answer Fields

All local route contracts in this section are owned here. Phases 011, 012 and 013 copy these exact fields.

`GET /api/v1/my/profile-visibility/preview` query: optional `view` in `everyone`, `followers` or `this_server`, default `everyone`; optional `list_id` integer. With `list_id` the preview covers that one list when it leaves the server for that view. Without it the preview covers the caller's opened parts and every list that leaves the server for that view. A list not owned by the caller or not open to the view returns 404 `not_open`. A list leaves the server only when the owner's `lists` part audience and that list's `public_list_audiences` audience are both `everyone`. The answer is stored with `preview_hash` and `preview_at` on the caller's `public_profiles` row.

```json
{
  "preview_hash": "64 lowercase hex chars",
  "preview_at": "2026-12-29T12:00:00Z",
  "copies": [{"scope": "list", "list_id": 7, "published_at": "2026-12-20T10:00:00Z", "outdated": true}],
  "sends": [{"scope": "profile", "list_id": 0, "op": "publish", "state": "failed"}],
  "generated_on": "2026-12-28",
  "view": "everyone",
  "leaves_server": {
    "profile": {"display_name": "Night Owl", "avatar_etag": "ab12cd34ef56"},
    "watched": [{"kind": "movie", "tmdb_id": "603", "name": "The Matrix", "watched_on": "2026-12-27"}],
    "ratings": [{"kind": "movie", "tmdb_id": "603", "score": 9}],
    "favourites": [{"kind": "movie", "tmdb_id": "603", "name": "The Matrix"}],
    "lists": [{"list_id": 7, "kind": "personal", "name": "Best of the year", "audience": "everyone", "item_count": 24, "items": [{"kind": "movie", "tmdb_id": "603", "ref": "", "name": "A film", "poster_path": "/poster.jpg", "position": 0}]}],
    "title_follows": [{"kind": "show", "tmdb_id": "66732", "name": "Stranger Things"}],
    "totals": {"episodes": 842, "movies": 311, "hours": 0}
  },
  "stays_home": [
    {"scope": "part", "part": "watched", "audience": "only_me", "reason": "audience"},
    {"scope": "list", "list_id": 5, "name": "Private notes", "audience": "followers", "reason": "audience"},
    {"scope": "list", "list_id": 8, "name": "Server only", "audience": "everyone", "reason": "lists_part"}
  ],
  "hidden_titles": [{"kind": "movie", "tmdb_id": "603", "ref": "", "name": "The Matrix", "hidden_at": "2026-12-28"}],
  "hidden_title_count": 1,
  "never_sent": ["library", "downloads", "requests", "server_address", "email", "username"],
  "part_audiences": {"profile": "everyone", "watched": "only_me", "ratings": "only_me", "favourites": "followers", "lists": "only_me", "title_follows": "only_me", "totals": "only_me"},
  "page_preview": {"display_name": "Night Owl", "handle": "nightowl", "avatar_etag": "ab12cd34ef56", "sections": ["profile", "watched", "ratings", "favourites", "lists", "title_follows"]}
}
```

`leaves_server` holds only opened `everyone` lists whose `lists` part is also `everyone` and, when phase 012 adds the payload builder, only parts open to `everyone`. `page_preview` is display only and follows the requested `view`. A list whose `lists` part is not `everyone` goes in `stays_home` with reason `lists_part`. Imported plays never appear as watched rows, and count only in `totals` (shared decisions section 7.56). Private rating notes and hidden titles never appear. Preview never calls the service, never writes `public_copy` and never creates an outbox row.

`sends` lists the caller's outbox rows that are not `done`, the newest per scope and list: `op` `publish` or `delete`, `state` `queued`, `sending` or `failed`. It is not part of `leaves_server` or the hash, and `last_error` is never sent to the browser. Without it a person cannot tell a send that failed from one that arrived.

`POST /api/v1/my/profile-visibility/publish` request:

```json
{"scope": "list", "list_id": 7, "preview_hash": "the preview_hash from preview"}
```

| Field | Type | Rule |
|-------|------|------|
| `scope` | string | `list` or `profile`. Any other value returns 400 `scope_not_supported`. |
| `list_id` | integer | Positive owned list id for `list`; `0` for `profile`. |
| `preview_hash` | string | Must equal the current `preview_hash` and the freshly recomputed hash for that scope. |

Errors: no preview or empty hash returns 409 `{"error":"preview first","code":"preview_required"}`. A changed list, part, audience or hidden title since preview returns 409 `{"error":"preview stale","code":"preview_stale"}`. A list not open to `everyone` with both the `lists` part and list audience returns 404 `not_open`. A missing service address returns 503 `profiles_service_unset`. Success returns 202:

```json
{"state": "queued", "outbox_id": 12, "preview_hash": "64 lowercase hex chars"}
```

Success writes one `public_outbox` row with `op = 'publish'`, `scope`, `list_id`, `payload_json` holding the exact snapshot and `state = 'queued'`. It does not write `public_copy` before the service answers.

`DELETE /api/v1/my/profile-visibility/public-copy` request, optional body:

```json
{"scope": "list", "list_id": 7}
```

Without a body or with `{"all": true}` it deletes every saved copy of the caller. With `scope` and `list_id` it deletes that list or, with `scope = 'profile'` and `list_id = 0`, the profile copy. Success removes the matching `public_copy` rows, writes one `public_outbox` row per deleted copy with `op = 'delete'`, `payload_json` `{"handle":"...","scope":"...","list_id":7}`, `state = 'queued'`, and returns 202 `{"state":"queued","outbox_id":<int>}` with the newest outbox row id. No public copy causes 200 `{"state":"none","outbox_id":0}`.

`GET /api/v1/profiles/{handle}/lists` query: `limit` 1 to 100 default 50, `cursor` opaque over `(published_at DESC, list_id DESC)`. Answer:

```json
{
  "lists": [
    {
      "list_id": 7,
      "kind": "personal",
      "name": "Best of the year",
      "cover_kind": "movie",
      "cover_tmdb_id": "603",
      "cover_ref": "",
      "item_count": 24,
      "published_at": "2026-12-29T12:00:00Z"
    }
  ],
  "next_cursor": ""
}
```

`GET /api/v1/profiles/{handle}/lists/{list_id}` answer:

```json
{
  "list": {
    "handle": "quiet-otter",
    "list_id": 7,
    "kind": "personal",
    "name": "Best of the year",
    "cover_kind": "movie",
    "cover_tmdb_id": "603",
    "cover_ref": "",
    "published_at": "2026-12-29T12:00:00Z",
    "items": [
      {"kind": "movie", "tmdb_id": "603", "ref": "", "name": "A film", "poster_path": "/poster.jpg", "position": 0, "title_id": 12, "on_server": true}
    ]
  }
}
```

Both list reads are for signed-in people of this server, call no service. They are built with this phase, which is blocked as a whole (shared decision 105). They read the owner's lists as they are now through `requests.ListsOfPerson` and never read `public_copy`. A list shows when `profiles.PartVisible(ctx, q, viewer, owner, "lists")` is true, the list audience allows the viewer through `AudienceAllows` with the follow state, and no block exists either way. `published_at` is the list's last change time, or empty when unknown; the cursor orders by `(list_id DESC)`. Hidden titles are left out, and an item shows only a day after it was added (`AddedAt`, shared decisions section 7.81). The three cover fields of both answers are empty strings unless the cover key is one of the items that are left after those two filters (shared decision 99), and the page then shows the first of those items. `title_id` (int or null) and `on_server` (bool) of an item come from `ListKey` and stay on this server: no snapshot and no message carries them. They return the same 404 for an unknown, private, removed, disabled, blocked or Kid owner, a Kid viewer and a list the viewer may not see. `TestLocalListReadsNeedNoService` runs them with `HOLYARRS_PROFILES_URL` empty.

### Exact Messages To The Stand-In Service

The base URL is `HOLYARRS_PROFILES_URL` only, for example a local stand-in origin in tests. No other address source and no default address are used. In production the URL must be HTTPS. `HOLYARRS_PROFILES_ALLOW_LOCAL=1` allows a private literal HTTP stand-in in tests only, as the metadata client does. Every call uses `outbound.Target{Kind: "profiles", Identity: []string{base}}`, calls `op, err := outbound.Begin(ctx, target)`, and finishes the attempt with `op.Finish(outcome)` on the returned operation.

Registration, once when no token exists:

| Part | Value |
|------|-------|
| Request | `POST {base}/profiles/v1/installations` |
| Headers | `Content-Type: application/json`, `Accept: application/json` |
| Request body | `{"schema_version":1}` |
| Good answer | `201 {"schema_version":1,"token":"<20 to 512 chars, no whitespace>"}` |
| Busy answer | `429` with optional `Retry-After` header. Retry after the wait. |
| Transient answer | `408`, `5xx` or transport error. Retry with 30 second to 15 minute backoff. |
| Fault answer | Any other status. Stop and record `last_error`. |

The token is stored with `secrets.Vault.SetSetting(ctx, "links", "profiles_service_installation_token", tok, database.System)` and sent as `Authorization: Bearer <token>` on publish and delete calls.

Publish one batch:

| Part | Value |
|------|-------|
| Request | `PUT {base}/profiles/v1/copies/{handle}/{scope}/{list_id}` |
| Headers | `Authorization: Bearer <token>`, `Content-Type: application/json`, `Idempotency-Key: <hex>`, `X-Batch-Index: <0-based index>`, `X-Batch-Count: <total batches>` |
| Request body for `list` | `{"schema_version":1,"scope":"list","list_id":7,"preview_hash":"<sha256>","audience":"everyone","batch_index":0,"batch_count":1,"rows":[{"kind":"movie","tmdb_id":"603","ref":"","name":"A film","poster_path":"/poster.jpg","position":0},{"kind":"movie","tmdb_id":"604","ref":"","name":"Another film","poster_path":"/other.jpg","position":1}]}` |
| Request body for `profile` | Same envelope with `scope = "profile"`, `list_id = 0`, `batch_count = 1`, `rows = []` and `parts` holding the exact canonical `leaves_server` object from the profile preview. |
| Batch size | At most 200 rows in `rows` per call for `list`. `X-Batch-Count` is `ceil(item_count / 200)`, minimum 1 for an empty list or for `profile`. |
| Idempotency key | `sha256("<op>|<handle>|<scope>|<list_id>|<preview_hash>|<batch_index>|<batch_count>")`, hex, lower case. Same row retry uses the same key. |
| Good intermediate answer | `202 {"schema_version":1,"stored":"batch","batch_index":0,"batch_count":2}` |
| Good final answer | `200 {"schema_version":1,"stored":"complete","remote_id":"<1 to 200 chars>"}` |
| Preview conflict | `409 {"schema_version":1,"error":"revision_changed"}`. Mark `failed` if the preview hash no longer matches. |
| Busy answer | `429` with optional `Retry-After`. Keep state `queued` and set the wait. |
| Transient answer | `408`, `5xx` or transport error. Keep state `queued` and back off. |
| Fault answer | Any other status. Mark `failed`. |

On the final good answer the worker upserts `public_copy` with the snapshot, `remote_id` from the answer, `published_at` and `updated_at` now, and marks the outbox row `done`.

Delete one copy or all copies for a handle:

| Part | Value |
|------|-------|
| Request | `DELETE {base}/profiles/v1/copies/{handle}/{scope}/{list_id}` for one copy, with `list_id = 0` for `scope = profile`. `DELETE {base}/profiles/v1/copies/{handle}` when `delete_all` is true. |
| Headers | `Authorization: Bearer <token>`, `Idempotency-Key: <hex>` |
| Idempotency key | `sha256("delete|<handle>|<scope>|<list_id>")` for one copy or `sha256("delete-all|<handle>")` for a tombstone. |
| Good answer | `204` with no body, or `404` treated as already gone. Mark `done` and delete the tombstone row. |
| Busy answer | `429` with optional `Retry-After`. Keep `queued`. |
| Transient answer | `408`, `5xx` or transport error. Keep `queued` and back off. |
| Fault answer | Any other status. Mark `failed`. |

Outbox worker rules: pick the lowest `id` with `state = 'queued'` and `updated_at` due, set `state = 'sending'`, increment `attempts`. A `sending` row older than 5 minutes counts as abandoned and is picked again with the same key. Backoff starts at 30 seconds and doubles up to 15 minutes, or uses a longer `Retry-After`. A publish batch sequence restarts from batch 0 with the same keys on retry, so the stand-in ignores repeats. `TestPublishUsesOutboundOnly` runs the server with no inbound listener besides the API and checks no profile route is `NeedPublic`.

### Upstream Files and Release Conflict

Upstream files edited: `app/backend/tools/structurecheck/allow.go`, `app/backend/cmd/holyarrs/wiring.go`, `app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/requests/store_lists.go`, `app/backend/internal/requests/routes_my_lists_test.go`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`. Fork files from earlier phases are edited: `profiles/store_visibility.go`, `profiles/routes_visibility.go`, `accounts/scopes_profiles.go`, `core/parts/table_fork.go` and the code skill files.

Conflict rule on a move to a newer release: `fork/repin.sh` rebases `--onto`, aborts and names both-side files, and never pushes. Resolve by keeping upstream lines and re-appending this phase's small additions: two table owner lines, one wiring block, one read/drain hook in delete person, appended test seeds, one plugin closed entry per route and appended permissions and part rows. Never hand-merge the generated files. Regenerate `openapi.json` with `go generate ./app/backend/cmd/holyarrs`, `route-table.txt` and `json-keys.txt` with `go test -tags structure ./app/backend/tools/structurecheck -update`, and `docs/dev/api-routes.md` with `go run ./app/backend/tools/apidoc`. If a newer release adds a `public_copy` table, a `public_outbox` table or one of these five routes, stop and resolve by name before merge. Rerun the database, accounts and structure checks after each repin.

### Data Flow
Preview builds the opened `everyone` list snapshots from `requests.ListsOfPerson` added by phase 002 only when the owner's `lists` part is also `everyone`, accepts profile parts from phase 012's extension of phase 006 `PreviewPayload`, uses phase 006 `PreviewHash`, stores `preview_hash` and `preview_at` and returns the canonical answer with `leaves_server` and `stays_home`. Publish gates with phase 006 `CanPublish`, checks the scope, writes a `public_outbox` publish row and returns 202. The worker leases that row, registers if needed, sends up to 200 rows per batch, or one profile batch, with a stable idempotency key, and writes `public_copy` after the final 200 answer. A private switch, audience narrowing, feature-off switch, list delete or person delete queues delete rows. Person delete writes a handle tombstone in the same transaction when a copy exists or a publish row is `queued`, `sending` or `failed`, clears local rows and drains after commit. List delete calls `RemoveListState` in the same transaction and queues a hosted delete when a copy exists. Local list reads use `requests.ListsOfPerson` only and never read `public_copy`. They check Kid, blocks, the owner's `lists` part, the list audience with the follow state, hidden titles and the delay of a day. No inbound public door exists in the home server.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/profile-visibility/preview`, `GET /api/v1/profiles/{handle}/lists`, `GET /api/v1/profiles/{handle}/lists/{list_id}`. Why: it only reads.
- `settings`: `POST /api/v1/my/profile-visibility/publish`. Why: it changes a setting of the person, so Settings is meant here.
- `delete`: `DELETE /api/v1/my/profile-visibility/public-copy`. Why: it takes something away.
### Mockups

No mockup needed: this phase changes no screen.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the fork migration runner, the profiles visibility base, the outbound package, vault and delete hooks are present. Implementation adds the two tables and owners, the exact hosted client messages, the preview and publish gates, the retry worker, the five routes with permissions and part rows, person delete cleanup and tombstone, the stand-in tests, regenerated docs and the code skill updates. Verification runs the stand-in tests, database and accounts tests, route and structure checks and `go vet`.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `go test ./app/backend/internal/profiles -run 'TestPublishUsesOutboundOnly|TestPreviewRequiredBeforePublish|TestGoingPrivateDeletesHostedCopy|TestNarrowingAudienceRemovesHostedCopy|TestListLeavesOnlyWhenListsPartIsEveryone|TestDeletedListCopyIsGone|TestReusedListIDStartsOnlyMe|TestHidingTitleRemovesHostedCopy|TestNeverSentFields|TestUpdateDoesNotPublish|TestPublishStaysQueuedWhileOffline|TestDeleteRetriesAfterBusy|TestLargeLibraryPublishesInBatches|TestDeletePersonClearsProfilesAndQueuesHostedDelete'` | Exits 0. |
| `go test ./app/backend/internal/profiles -run 'TestPreviewPublishesNothing|TestPreviewMatchesPublishPayload|TestPublicListReadShowsOpenedOnly|TestPublishRegistrationStoresTokenEncrypted|TestOutboxBackoffAndTerminalFailure|TestPersonDeleteAfterPartialPublishQueuesTombstone'` | Exits 0. |
| `go test ./app/backend/internal/requests -run TestListDeleteHookClearsFeature10State` | Exits 0. |
| `go test ./app/backend/internal/core/database/... ./app/backend/internal/accounts/...` | Exits 0. |
| `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` | Exits 0. |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exits 0. |
| `go vet ./...` | Exits 0. |
| `(cd ../.. && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .)` | Exits 0. |

The stand-in is a local `httptest.Server` set through `HOLYARRS_PROFILES_URL` and `HOLYARRS_PROFILES_ALLOW_LOCAL=1`. It records every method, path, header and body and can answer 201 for registration, 202 then 200 for batches, 429 with `Retry-After`, 500 transient, 204 and 404 for delete, and replay a completed batch with the same idempotency key. Offline tests set `HOLYARRS_OFFLINE=on` and assert zero stand-in calls and a queued row. No test opens an inbound public route. After route changes regenerate snapshots and docs with the commands in the architecture section. The full `make test` run is not required by the phase command list, but run `go test ./app/backend/...` or `make test` when the owner unblocks the phase.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go toolchain from `go.mod`. No new Go module.
- Existing `app/backend/internal/core/outbound` package and its address policy and offline check.
- Existing `app/backend/internal/core/secrets` vault `SetSetting` and `Setting`.
- Fork migration runner from `specs/006-f01-watched-history/002-fork-migration-series/`.
- Visibility tables and owner switch from `specs/015-f10-public-profiles/002-visibility-settings-api/`.
- Hidden-title filter and the shared `PreviewPayload`, `PreviewHash` and `CanPublish` helpers from `specs/015-f10-public-profiles/006-hide-title/`.
- List tables and routes from `specs/009-f04-watchlist-and-lists/002-list-tables-store/`, `003-list-crud-api/` and `004-list-items-api/`. List and item reads use `requests.ListsOfPerson` added by `specs/015-f10-public-profiles/002-visibility-settings-api/`.
- Code skill files from `specs/001-holyarrs-code-skill/`.
- BLOCKED: an owner decision on who runs the online service, its address, retention and deletion policy. No real host is named. Without that decision this phase and the next three wait or are dropped.

The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: publish runs without a preview, a non-`everyone` list leaves the server, an update publishes, offline or busy drops a row, a person delete clears local rows without queueing the hosted delete, or `go vet` fails. Revert the single phase commit with `git revert <commit>`. This removes the migration files, hosted client, publish worker, copy store and tests, reverts the wiring block, permission and part rows, person delete statements, delete hook and code skill references, and restores the generated OpenAPI, route table, JSON key snapshot and route docs. No table owned by another feature changes. Local lists, plays and settings stay. Any copy already sent to a stand-in in tests is test-only. Before dropping the phase under the blocked decision, keep the migration absent so no unused table lands in a release.
<!-- /ANCHOR:rollback -->

---

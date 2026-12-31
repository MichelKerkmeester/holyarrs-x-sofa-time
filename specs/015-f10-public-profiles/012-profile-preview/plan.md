---
title: "Implementation Plan: Phase 12: profile-preview"
description: "Build the profile preview payload and hash on the home server, gate publish on that hash, enforce the privacy filters and hooks, and complete the preview page and hide title control against a stand-in hosted service. This phase is blocked until the owner decides who runs an online service or drops it."
trigger_phrases:
  - "profile preview plan"
  - "preview before publishing plan"
  - "check before it goes public plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 12: profile-preview

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend in `app/backend/internal/profiles` and `mediaservers`, TypeScript and Svelte 5 in `app/frontend` |
| **Framework** | Go `net/http` with `webserver` router, SvelteKit with existing parts and `lib/profiles` |
| **Storage** | Existing fork tables from phases 002, 006 and 010. No new table or migration. |
| **Testing** | Go tests with `httptest` stand-in, structure checks, Vitest, Playwright `profiles`, phone audit, design system check, skill citation checker |

### Overview
This phase builds the profile parts of the preview snapshot in `profiles/publish.go` for phase 010's canonical preview route, saves its hash on `public_profiles`, and requires that hash on publish. It registers one callback in phase 006's watch history off hook and adds the removed title listener, then completes `PreviewLeaves.svelte` and the preview page. The phase is blocked until the owner decides who runs an online profiles service or drops this phase. All hosted calls go outbound to a stand-in in tests and no real host is named.

**Upstream files edited in this phase** are `app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`, `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json`, `app/tests/whole-app/phone-audit.spec.ts`, plus design system and skill docs. A conflict on a move to a newer release is solved by keeping the new files, replaying the hook registration and the title route `titleActions` use by hand, regenerating snapshots instead of merging them, and rerunning the Go and frontend checks.
<!-- /ANCHOR:summary -->

### Both Title Addresses

`routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/LibraryTitlePage.svelte` draw the same `TitlePage`. Both pass the `titleActions` and `titleExtras` snippets of this phase. The browser test opens a Library title at each address.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] Owner decision recorded on who runs the online service or that this phase is dropped

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/profiles -count=1)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin HTTP handlers over a store and publish service, with a pure payload builder and a Svelte preview page.

### Key Components

- **Older copy**: For each entry of `copies` with `outdated` true (phase 010), the preview page says `Your public copy is older than your data.` with the button `Publish again`. The button shows the preview of that scope, and `Make public` sends it with its `preview_hash`, so the next send leaves out every list item, favourite, score and play that is gone. Nothing is sent without that press. A list item outside the Library has an empty name and poster, which the page fills with `resolveListDisplay` of `009/lists-and-list-page`. The preview types in `types.ts` gain `copies` and `sends`.
- **`profiles/publish.go`**: extends phase 006's exported `PreviewPayload` for the opened profile parts of phase 010's canonical preview answer and returns the canonical JSON byte slice. It adds no second payload builder. It reads exported readers from features 1, 4, 7 and 8, including `requests.ListsOfPerson` from phase 002 and `requests.RatingsForProfile` from feature 7, filters hidden titles, leaves plays with the reader's `Imported` flag out of the watched rows while counting them in `totals`, drops private notes, turns watched timestamps into `YYYY-MM-DD` dates in the server's own time zone, applies the delay of a day to every value (plays behind `watched` and `totals`, ratings by `updated_at`, favourites by `CreatedAt`, list items by `AddedAt`, shared decisions section 7.81), keeps each list's `kind` and fills names and posters as phase 010 does, and never adds never-sent keys. It calls phase 006's `PreviewHash` for preview and publish hashes and adds no second hash function.
- **`profiles/routes_visibility.go`**: uses the five route handlers from phase 010. `getPreview` accepts optional query `view` in `everyone`, `followers` and `this_server`, default `everyone`, and optional `list_id`. `postPublish` decodes `{"scope":"profile","list_id":0,"preview_hash":"<hex>"}` or the list form, calls phase 006's `CanPublish` to refuse a missing or stale preview hash in the same read transaction, and queues the outbox row with phase 010's 202 answer `{"state":"queued","outbox_id":<int>,"preview_hash":"<hex>"}`. `deletePublicCopy` queues deletes through phase 010 and answers 202 `{"state":"queued","outbox_id":<int>}` or 200 `{"state":"none","outbox_id":0}`. Narrowing a part or list audience from `everyone` goes through the same preview-hash clear and hosted delete cleanup owned by phase 010.
- **`profiles/store_visibility.go`**: reads and updates `public_profiles.preview_hash`, `preview_at` and `updated_at`, reads `public_profile_parts`, `public_list_audiences` and `public_profile_hidden_titles`, and writes `public_outbox` rows through the phase 010 store helpers.
- **`profiles/service.go`**: registers one callback with phase 006's `mediaservers.SetWatchHistoryOffHook` registry. The callback queues a refresh of a published copy through phase 010. It changes no audience. This phase adds no second hook variable and does not edit `mediaservers/store_watch.go` or `routes_watch.go`. `OnEvent(ev)` handles `domain.EventTitleRemoved`, marks the title off server in published snapshots and queues a refresh. The service registers with `Store.OnEvent` at startup without a new wiring file.
- **`mediaservers` hook contract**: phase 006 owns the only hook registry `SetWatchHistoryOffHook` and `runWatchHistoryOffHooks` in `mediaservers/store_watch.go`, called from `routes_watch.go` after the setting commits. This phase uses that registry and adds no variable or edit to the mediaservers files.
- **Watchlist name**: the preview page names a list of kind `watchlist` with `requests.personalLists.watchlist`, never with the stored text.
- **`PreviewLeaves.svelte`**: keeps phase 011 props `{ preview: PreviewAnswer, pending?: boolean, ondelete?: () => void }` and adds only optional `view?: PreviewView` and `onview?: (view: PreviewView) => void` for the new view switch. Keeps the `pending` and `ondelete` behavior. Renders the Leaves your server and Stays your server cards, Hidden titles list, Never sent list and the preview view switch.
- **`HideTitleButton.svelte`**: keeps phase 006 props `{ kind: string, tmdbId?: string, ref?: string, name?: string }` and reads hidden state from `hiddenTitles` and `isHidden` in `visibility.svelte.ts`. Adds only an optional `onchanged?: () => void`. Calls phase 006's `PUT` or `DELETE /api/v1/my/profile-visibility/hidden-titles` and reads phase 006's exact answers, then calls `markPreviewStale()` in `visibility.svelte.ts` internally after its own request and calls `onchanged` when supplied. It does not add a required `hidden` prop, does not make `tmdbId` or `name` required, and does not expect `hidden_count` or `preview_stale` from the route.
- **`TitlePage.svelte` and title route**: `TitlePage.svelte` is owned by feature 2 and is not edited in this phase. `routes/title/[kind]/[tmdb]/+page.svelte` imports `HideTitleButton` from `#lib/profiles/index.ts` and passes it in the named `titleActions` place added by `specs/007-f02-title-page-buttons/002-download-labels-check-releases`.
- **`visibility.svelte.ts` and `api.ts`**: keep phase 011's `PreviewAnswer`, `PreviewList` and API wrappers, extending `previewVisibility(view?)` with the optional view only if needed. Add only `PreviewView`, `PreviewPart`, `PreviewHiddenTitle`, `previewStale` and `markPreviewStale()`.
- **Message file**: `messages/en/profiles.json` gains only the preview keys this phase first shows, including `profiles.preview.leavesYourServer`, `staysYourServer`, `hiddenTitles`, `hiddenCount`, `neverSent`, `neverSentLibrary`, `neverSentDownloads`, `neverSentRequests`, `neverSentAddress`, `neverSentEmail`, `neverSentUsername`, `viewEveryone`, `viewFollowers`, `viewThisServer`, `checkAgain`, `partProfile`, `partWatched`, `partRatings`, `partFavourites`, `partLists`, `partTitleFollows`, `partTotals`, plus any other new preview key not already added by phase 011. It reuses `profiles.hideTitle.*` and the preview shell keys added once by phase 011, including `publish`, `deletePublicCopy`, `queued`, `previewRequired` and `stale`, and does not add them again.

### Publish States and Words

| Case | What the page shows |
|---|---|
| Loading | Skeleton cards, "Make public" disabled |
| Press "Make public" | The button is busy, so one press queues one send. After 202: "Sending. Your page goes public when it arrives." and the button stays disabled while `sends` holds a `queued` or `sending` row |
| `sends` state `failed` | "Couldn't send your page. Nothing new is public." with "Try again", which reads a new preview first |
| Waiting send | The page reads the preview again every 10 seconds while it is open and visible, and on `visibilitychange` |
| 409 `preview_stale` or `preview_required` | A new preview is read and the line "Your data changed. Check it again." shows. Nothing was sent |
| 503 `profiles_service_unset` | "This server has no online profiles service set up." and no publish button |
| Delete public copy | Asks first with `ask()` of `lib/ui/ask.svelte.ts`, then "Deleting your public copy." until the delete row is gone. A failed delete says "Couldn't delete it yet. HolyArrs keeps trying." only while the row is `queued`, and "Couldn't delete your public copy." with "Try again" when `failed` |
| Preview load error or no connection | `LoadError` with Try again. No publish button without a shown preview |

"Not yet" goes back to the settings page and sends nothing. `s-prev` draws Favourites for followers under "Leaves your server". Here they stand under "Stays on your server" with "Only for followers you approve", because follower encryption is deferred and nothing for followers may leave.

### Data Flow
### Data Flow
The preview page calls `GET /api/v1/my/profile-visibility/preview?view=...` on the home server. The server builds the answer from local tables and exported feature readers with phase 006's `PreviewPayload` and `PreviewHash`, saves the hash and returns the canonical answer. Publish sends `{"scope":"profile","list_id":0,"preview_hash":"<hex>"}`. The server gates with phase 006's `CanPublish`, then writes a `public_outbox` publish row. Phase 010's worker sends the snapshot outbound to the stand-in service. The browser never calls the hosted service.

**Tables read or written, owned by earlier phases (not defined here)**

| Table | Column | Type | Use in this phase |
|-------|--------|------|-------------------|
| `public_profiles` | `user_id` | `INTEGER PRIMARY KEY` | Owner person |
| `public_profiles` | `handle` | `TEXT NOT NULL UNIQUE COLLATE NOCASE` | Preview handle and snapshot handle |
| `public_profiles` | `enabled` | `INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1))` | Publish allowed only when enabled |
| `public_profiles` | `preview_hash` | `TEXT NOT NULL DEFAULT ''` | Stored current preview hash |
| `public_profiles` | `preview_at` | `TEXT` | Time the preview was made |
| `public_profiles` | `created_at` | `TEXT NOT NULL` | Row creation |
| `public_profiles` | `updated_at` | `TEXT NOT NULL` | Row update |
| `public_profile_parts` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_profile_parts` | `part` | `TEXT NOT NULL CHECK (part IN ('profile','watched','ratings','favourites','lists','title_follows','totals'))` | Part key |
| `public_profile_parts` | `audience` | `TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone'))` | Sent or stays home |
| `public_profile_parts` | `updated_at` | `TEXT NOT NULL` | Hash input |
| `public_list_audiences` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_list_audiences` | `list_id` | `INTEGER NOT NULL` | Feature 4 list key |
| `public_list_audiences` | `audience` | `TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone'))` | Sent or stays home |
| `public_list_audiences` | `updated_at` | `TEXT NOT NULL` | Hash input |
| `public_profile_hidden_titles` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_profile_hidden_titles` | `kind` | `TEXT NOT NULL CHECK (kind IN ('movie', 'show'))` | Hidden title kind |
| `public_profile_hidden_titles` | `tmdb_id` | `TEXT NOT NULL DEFAULT ''` | Hidden title TMDB id |
| `public_profile_hidden_titles` | `ref` | `TEXT NOT NULL DEFAULT ''` | Hidden title ref key |
| `public_profile_hidden_titles` | `hidden_at` | `TEXT NOT NULL` | Hidden list order |
| `public_copy` | `id` | `INTEGER PRIMARY KEY` | Copy row key |
| `public_copy` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_copy` | `scope` | `TEXT NOT NULL CHECK (scope IN ('profile','list'))` | Profile or list copy |
| `public_copy` | `list_id` | `INTEGER NOT NULL DEFAULT 0` | List key |
| `public_copy` | `snapshot_json` | `TEXT NOT NULL CHECK (json_valid(snapshot_json))` | Mark `on_server` and refresh on removed title |
| `public_copy` | `remote_id` | `TEXT NOT NULL DEFAULT ''` | Hosted id |
| `public_copy` | `published_at` | `TEXT NOT NULL` | UTC time of the last successful publish |
| `public_copy` | `updated_at` | `TEXT NOT NULL` | Last update time |
| `public_outbox` | `id` | `INTEGER PRIMARY KEY` | Queue row key |
| `public_outbox` | `user_id` | `INTEGER NULL REFERENCES users(id) ON DELETE CASCADE` | Owner person. NULL only for a person delete tombstone |
| `public_outbox` | `handle` | `TEXT NOT NULL DEFAULT ''` | Required for a delete row, empty for a publish row |
| `public_outbox` | `op` | `TEXT NOT NULL CHECK (op IN ('publish','delete'))` | Publish or delete |
| `public_outbox` | `scope` | `TEXT NOT NULL CHECK (scope IN ('profile','list'))` | Queue scope |
| `public_outbox` | `list_id` | `INTEGER NOT NULL DEFAULT 0` | List key |
| `public_outbox` | `payload_json` | `TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload_json))` | Queued payload |
| `public_outbox` | `state` | `TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','sending','done','failed'))` | Queue state |
| `public_outbox` | `attempts` | `INTEGER NOT NULL DEFAULT 0` | Retry count |
| `public_outbox` | `last_error` | `TEXT NOT NULL DEFAULT ''` | Last error |
| `public_outbox` | `created_at` | `TEXT NOT NULL` | Queue order |
| `public_outbox` | `updated_at` | `TEXT NOT NULL` | Queue update |
| `public_outbox` | table check | `CHECK ((op = 'publish' AND user_id IS NOT NULL AND handle = '') OR (op = 'delete' AND handle <> ''))` | Tombstone and publish rules |

**Routes changed or consumed by this phase**

| Method and route | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|------------------|----------------|---------------|------------|-------|------------|----------|
| `GET /api/v1/my/profile-visibility/preview` | Query `view` optional `everyone`, `followers`, `this_server`, default `everyone` | `preview_hash`, `preview_at`, `generated_on`, `view`, `leaves_server`, `stays_home`, `hidden_titles`, `hidden_title_count`, `never_sent`, `part_audiences`, `page_preview`, `copies`, `sends` | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 |
| `POST /api/v1/my/profile-visibility/publish` | JSON `{"scope":"profile","list_id":0,"preview_hash":"<hex>"}` or list scope | 202 `{"state":"queued","outbox_id":<int>,"preview_hash":"<hex>"}`, 409 `{"error":"preview first","code":"preview_required"}` or `preview_stale`, 403 Kid, 404 `feature_off` | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility/public-copy` | none or `{"all":true}` or `{"scope":"list","list_id":<int>}` | 202 `{"state":"queued","outbox_id":<int>}` or 200 `{"state":"none","outbox_id":0}` | `NeedSelf` | write | `Core` | 403 |
| `GET /api/v1/my/profile-visibility/hidden-titles` | none | `{"titles":[{"kind":"movie","tmdb_id":"411","ref":"","hidden_at":"..."}]}` (phase 006 exact shape, no `name`) | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 |
| `PUT /api/v1/my/profile-visibility/hidden-titles` | JSON `{"kind":"movie","tmdb_id":"411","ref":""}` | `{"hidden":true,"kind":"movie","tmdb_id":"411","ref":"","hidden_at":"..."}` (phase 006 exact shape) | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility/hidden-titles` | JSON `{"kind":"movie","tmdb_id":"411","ref":""}` | `{"hidden":false,"kind":"movie","tmdb_id":"411","ref":""}` (phase 006 exact shape) | `NeedSelf` | write | `Core` | 403 |

Exact preview answer shapes:

```json
{
  "preview_hash": "64 lowercase hex chars",
  "preview_at": "2026-12-29T12:00:00.000000000Z",
  "generated_on": "2026-12-28",
  "view": "everyone",
  "leaves_server": {
    "profile": {"display_name": "Night Owl", "avatar_etag": "ab12cd34ef56"},
    "watched": [{"kind": "movie", "tmdb_id": "603", "name": "The Matrix", "watched_on": "2026-12-27"}],
    "ratings": [{"kind": "movie", "tmdb_id": "603", "score": 9}],
    "favourites": [{"kind": "movie", "tmdb_id": "603", "name": "The Matrix"}],
    "lists": [{"list_id": 4, "kind": "personal", "name": "Films for a rainy train", "audience": "everyone", "item_count": 14, "items": [{"kind": "movie", "tmdb_id": "603", "ref": "", "name": "A film", "poster_path": "/poster.jpg", "position": 0}]}],
    "title_follows": [{"kind": "show", "tmdb_id": "66732", "name": "Stranger Things"}],
    "totals": {"episodes": 842, "movies": 311, "hours": 0}
  },
  "stays_home": [
    {"scope": "part", "part": "watched", "audience": "only_me", "reason": "audience"},
    {"scope": "list", "list_id": 5, "name": "Private notes", "audience": "followers", "reason": "audience"}
  ],
  "hidden_titles": [{"kind": "movie", "tmdb_id": "603", "ref": "", "name": "The Matrix", "hidden_at": "2026-12-28"}],
  "hidden_title_count": 1,
  "never_sent": ["library", "downloads", "requests", "server_address", "email", "username"],
  "part_audiences": {"profile": "everyone", "watched": "only_me", "ratings": "only_me", "favourites": "followers", "lists": "only_me", "title_follows": "only_me", "totals": "only_me"},
  "page_preview": {"display_name": "Night Owl", "handle": "nightowl", "avatar_etag": "ab12cd34ef56", "sections": ["profile", "watched", "ratings", "favourites", "lists", "title_follows"]}
}
```

`leaves_server` holds only parts with audience `everyone` while follower encryption is deferred. `page_preview` is display only and follows the requested `view`. Imported plays never appear as watched rows and count only in `totals` (shared decisions section 7.56). Private rating notes and hidden titles never appear.

**Exact messages between the home server and the stand-in hosted service**

The base address comes from `HOLYARRS_PROFILES_URL` only. No other address source and no default address are used. Credential is stored encrypted under settings group `links`, key `profiles_service_installation_token`. Phase 010 owns transport and retry and the exact messages below. All calls use `core/outbound` with `Target{Kind: "profiles", Identity: [baseURL]}`, call `op, err := outbound.Begin(ctx, target)` and then `op.Finish(outcome)`, and offline mode refuses them. No real host is named. This phase copies phase 010's paths, headers, batch envelope, idempotency keys and answer shapes.

| Message | Request | Answer |
|---------|---------|--------|
| Register | `POST {base}/profiles/v1/installations` with `Content-Type: application/json`, `Accept: application/json` and body `{"schema_version":1}` | 201 `{"schema_version":1,"token":"<20 to 512 chars, no whitespace>"}` |
| Publish profile batch | `PUT {base}/profiles/v1/copies/{handle}/profile/0` with `Authorization: Bearer <token>`, `Content-Type: application/json`, `Idempotency-Key: sha256("publish|<handle>|profile|0|<preview_hash>|0|1")`, `X-Batch-Index: 0`, `X-Batch-Count: 1`, body `{"schema_version":1,"scope":"profile","list_id":0,"preview_hash":"<sha256>","audience":"everyone","batch_index":0,"batch_count":1,"parts":{"profile":{"display_name":"Night Owl","avatar_etag":"ab12cd34ef56"},"watched":[{"kind":"movie","tmdb_id":"603","name":"The Matrix","watched_on":"2026-12-27"}],"ratings":[{"kind":"movie","tmdb_id":"603","score":9}],"favourites":[{"kind":"movie","tmdb_id":"603","name":"The Matrix"}],"lists":[{"list_id":4,"kind":"personal","name":"Films for a rainy train","audience":"everyone","item_count":14,"items":[{"kind":"movie","tmdb_id":"603","ref":"","name":"A film","poster_path":"/poster.jpg","position":0}]}],"title_follows":[{"kind":"show","tmdb_id":"66732","name":"Stranger Things"}]},"rows":[]}` | 202 `{"schema_version":1,"stored":"batch","batch_index":0,"batch_count":1}` for an intermediate batch, 200 `{"schema_version":1,"stored":"complete","remote_id":"<1 to 200 chars>"}` for the final batch |
| Delete profile | `DELETE {base}/profiles/v1/copies/{handle}/profile/0` with `Authorization: Bearer <token>` and `Idempotency-Key: sha256("delete|<handle>|profile|0")`; or `DELETE {base}/profiles/v1/copies/{handle}` for a delete-all tombstone | 204 empty body or 404 treated as already gone |
| Busy or transient | `429` with optional `Retry-After` or `408`, `5xx`, transport error | Keep queued with the same idempotency key, wait and retry as phase 010 does |
| Fault | Any other status, or `409 {"schema_version":1,"error":"revision_changed"}` | Mark `failed` and record `last_error` |

The `parts` object sent in the profile publish body is byte for byte the canonical payload whose sha256 is `preview_hash`. No field outside the envelope and `parts` shape above is sent.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/012`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Preview page "Check before it goes public". States: loading, error, filled, hidden titles, never sent, preview as another viewer, outdated copy, publishing, service not set.
- Title page and settings panel where this phase changes them.

This phase waits for the online service choice and is not in the rows of `loop.md` yet, so the check above does not look for its mockups. Add the phase to round `feature-10` before it is built, then make and approve them.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Spotify - Preview profile - 03.webp`: a note that this is how others see it.
- `context/inspiration/phone/Spotify - Preview profile - 02.webp`: Preview under the profile menu.
- `context/inspiration/phone/Spotify - Share lyrics - 05.webp`: the exact thing is previewed before it is sent.
- `context/inspiration/phone/Apple Music - Inviting a collaborator - 02.webp`: says what others can do before anything is shared.
- `context/inspiration/desktop/Spotify - Removing from profile - 02.webp`: a menu item takes one thing off the public view.
- `context/inspiration/phone/Spotify - Sharing listening activity - 02.webp`: say plainly who will see what.
- `context/inspiration/phone/Hypelist - Changing sharing settings - 02.webp`: one sentence for private and public.
- `context/inspiration/desktop/Spotify - Creating a promo card - 04.webp`: named steps above a preview.
- `context/inspiration/desktop/Spotify - Profile - 02.webp`: sections marked Only visible to you.
- `context/inspiration/desktop/Spotify - Editing profile - 05.webp`: a saved bar after the action.
- `context/inspiration/desktop/TIDAL - Updating track visibility - 04.webp`: each choice explained in one line.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms prerequisite tables, routes, readers and the stand-in test pattern. Implementation builds the payload, hash, routes, hooks, snapshot updates, preview page, hide control and tests. Verification runs the Go tests, structure checks, OpenAPI and part tests, frontend checks, `profiles` browser project, phone audit, design system check, skill citation checker, citation checker and spec validator.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

- `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused|TestUpdateDoesNotPublish|TestGoingPrivateDeletesHostedCopy|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestProfileDefaultsToPrivate|TestPrivateProfileIsUnsearchableAndUnpublished|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestPublishUsesOutboundOnly|TestHandleStepPublishesNothing|TestNoCommentsReactionsOrLikes|TestSuggestedHandleDoesNotContainRealName' -count=1)` exits 0.
- `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestDeletePerson' -count=1)` exits 0.
- `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1)` exits 0.
- `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0.
- `(npm --prefix app/frontend run check)` exits 0.
- `(npm --prefix app/frontend run lint)` exits 0.
- `(npm --prefix app/frontend run test)` exits 0.
- `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`.
- `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and runs `app/tests/profiles/public-profile.spec.ts` with a mocked stand-in answer.
- `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- `(node design-system/scripts/check.mjs)` exits 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/015-f10-public-profiles/012-profile-preview --strict` prints `RESULT: PASSED`.

The Go tests start an `httptest.Server` stand-in that records every path, header and body. Offline mode and outbound calls are checked against that stand-in. Do not add duplicate Go test functions: run or extend existing privacy tests in their owning files `visibility_test.go`, `follow_test.go`, `publish_test.go` and `public_test.go`, and add only genuinely new test names to `public_test.go`. Browser tests run from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. The full Go sweep uses `make test` with its 25 minute limit per `specs/context/decisions/review-notes.md` lines 7 and 8.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox`: tables `public_copy` and `public_outbox`, hosted client, credential and outbox worker.
- `specs/015-f10-public-profiles/002-visibility-settings-api`: `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`, owner feature switch and scope entries.
- `specs/015-f10-public-profiles/006-hide-title`: hidden titles store, routes and first `HideTitleButton.svelte`.
- `specs/015-f10-public-profiles/011-public-lists-screen`: preview shell and list preview fields.
- `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `004-personal-plays-api` and `005-synced-join-and-dedupe`: exported own plays with `import_run_id` and hidden state.
- `specs/015-f10-public-profiles/002-visibility-settings-api`: `requests.ListsOfPerson` and its `PersonList` and `ListKey` types for lists in the preview.
- `specs/012-f07-personal-ratings/002-ratings-table-store`: `requests.RatingsForProfile(ctx, q, userID)` returning `kind`, `tmdb_id`, `season`, `score`, `imported` and `updated_at` with no `note`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup` and `007-profile-edit-view-api`: profile settings, favourites, display name and avatar readers.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases`: named `titleActions` place for the hide action.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill`: design system and skill files updated here.
- Existing Go packages `core/outbound`, `core/database`, `core/webserver`, `core/parts`, `core/model`, `mediaservers`, `accounts` and existing frontend parts `Button`, `Chip`, `ask()` of `ask.svelte.ts`, `EmptyState`, `LoadError`, `PageHeader`, `SegmentedControl`, `SettingRow`, `SettingsCard`, `Sheet`.

The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a privacy test fails, publish queues without a current preview, watch history off leaves public watched rows, or the owner drops this online phase. Command: revert the one commit for this phase. No migration exists. If an outbox publish or delete row was queued during a failed run, turn the owner switch `this_app/public_profiles` off and clear the queued row through the phase 010 maintenance path. Local plays, ratings, favourites, lists and hidden titles stay.
<!-- /ANCHOR:rollback -->

---

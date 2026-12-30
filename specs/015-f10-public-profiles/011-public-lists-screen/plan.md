---
title: "Implementation Plan: Phase 11: public-lists-screen"
description: "Add the public list page and the preview page shell in the profiles web module, built from the existing preview, publish, delete and public list routes from phase 010 and the list copy route from feature 4. The phase is blocked until the owner decides on an online service and is proved with browser tests against a stand-in service."
trigger_phrases:
  - "public lists screen plan"
  - "public list page plan"
  - "preview shell public lists plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: public-lists-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 for `app/frontend` |
| **Framework** | SvelteKit with existing `lib/ui` parts and `lib/profiles` module |
| **Storage** | None in this phase. Reads phase 010 snapshots through local API routes. |
| **Testing** | `svelte-check`, ESLint, Vitest, Playwright `profiles` project, phone audit, design system check, skill citation checker |

### Overview
This phase adds two Svelte parts in `app/frontend/src/lib/profiles`: `PublicList.svelte` for one opened list and `PreviewLeaves.svelte` for the preview shell. It adds two route pages and wires them to the existing `api.ts`, `types.ts` and `visibility.svelte.ts` store. It also builds `POST /api/v1/my/lists/copy` in the `requests` package that owns the list tables, as shared decisions section 6 item 20 requires, with a small profiles guard helper. The phase is blocked until the owner decides who runs an online profiles service or drops this phase. All tests run against the local home server and mocked or stand-in answers with no real host named.

**Upstream files edited in this phase** are `app/backend/cmd/holyarrs/router.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/frontend/src/structure-graph.ts`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json`, `app/frontend/src/routes/settings/profile-visibility/+page.svelte`, `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` (new), `app/tests/whole-app/phone-audit.spec.ts`, and the design system and skill docs listed in `spec.md`. New backend files are `requests/routes_list_copy.go`, `requests/store_list_copy.go`, `requests/routes_list_copy_test.go`, `accounts/scopes_list_copy.go` and `profiles/public_copy_guard.go`. A move to a newer release resolves a conflict by keeping the new backend and `lib/profiles` files untouched, replaying the small additive route and message edits by hand, then rerunning `go test ./app/backend/internal/requests ./app/backend/internal/accounts`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run test`, `npm --prefix app/frontend run build` and `npm --prefix app/frontend run e2e -- --project=profiles` from the repository root.
<!-- /ANCHOR:summary -->

### Screen Owners

Add `/profiles/[handle]/lists/[list_id]` and `/settings/profile-visibility/preview` as `Core` to the screen owner table `app/backend/internal/core/parts/table_screens.go`, because `TestEveryScreenHasAPart` walks every page.

### Saved Count And The Picture

Migration `<next>_f10_list_saves.sql`: `public_list_saves(owner_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, list_id INTEGER NOT NULL, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, saved_at TEXT NOT NULL, PRIMARY KEY (owner_user_id, list_id, user_id))`. `requests` owns it and exports `ListSaveCounts(ctx, q, ownerID) (map[int64]int, error)`; `profiles` adds `saves` to the two list read answers and to the profile's list rows. The copy transaction inserts with `ON CONFLICT DO NOTHING`. The list delete code removes the rows in the same transaction. The page's "Following {name}" and "Follow" use `PersonFollowButton` of phase 007.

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
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Monolith with thin Svelte route pages, a module-local store and reusable `lib/ui` parts.

### Key Components
- **`PublicList.svelte`** in `app/frontend/src/lib/profiles/`: takes `{ handle: string, listId: number }`. Loads `GET /profiles/{handle}/lists/{list_id}` with no paging query and reads phase 010's `{list:{handle,list_id,name,cover_kind,cover_tmdb_id,cover_ref,published_at,items:[{kind,tmdb_id,ref,name,poster_path,position,title_id,on_server}]}}` answer, plus `kind` on the list. A `watchlist` list shows `requests.personalLists.watchlist`. Items with an empty `name` or `poster_path` are filled with `resolveListDisplay` of `009/lists-and-list-page`, imported from `#lib/requests/index.ts`. Shows the list header, rows and "On your server" from each item's `on_server`. The backdrop is `ListCover` of `007`, which takes the first visible item when the cover fields are empty. The button on a title that is not on the server is `ListDownload.one(item)` of `009/watchlist-ui-and-download`, the same host as on the profile page, so no second copy of the four dialogs is wired here. The page builds the `DownloadTitle` of `009/watchlist-ui-and-download` for it: `{kind, tmdb_id, ref, title_id, name, watched: false, server_state: 'not_on_server'}`, only when `on_server` is false. It offers "Download", "Request" or nothing by the viewer's rights. Save to my lists calls `copyPublicList` from `visibility.svelte.ts`, which calls `copyList` from `api.ts`. `copyList` calls `POST /api/v1/my/lists/copy` built in this phase.
- **`PreviewLeaves.svelte`** in `app/frontend/src/lib/profiles/`: takes `{ preview: PreviewAnswer, pending?: boolean, ondelete?: () => void }` and reads phase 010's canonical preview answer. Splits `leaves_server.lists` into Leaves your server and list entries in `stays_home` into Stays home. Shows audience label, item count and an open list link. Exposes publish and delete actions through the preview page.
- **`visibility.svelte.ts`** in `app/frontend/src/lib/profiles/`: holds `preview` and `publicList` state, `loadPreview`, `publishPreview`, `deletePublicCopy`, `loadPublicList` and `copyPublicList`. Resets on sign out through `onSignedOut` from `#lib/core/session.svelte.ts`.
- **`api.ts`** in `app/frontend/src/lib/profiles/`: adds `previewVisibility(view?)`, `publishVisibility(scope, listId, previewHash)`, `deletePublicCopy(body?)`, `publicList(handle, listId)` and `copyList(sourceHandle, sourceListId)`. Uses `api.get`, `api.post` and `api.del` from `#lib/core/api.ts`.
- **`types.ts`** in `app/frontend/src/lib/profiles/`: adds `Audience`, `PreviewList`, `PreviewAnswer` matching phase 010's canonical fields, `PublishAnswer` `{state, outbox_id, preview_hash}`, `PublicListPage` `{list:{handle,list_id,name,cover_kind,cover_tmdb_id,cover_ref,published_at,items}}`, `PublicListItem` and `CopyListAnswer`.
- **Route pages**: `routes/profiles/[handle]/lists/[list_id]/+page.svelte` reads `page.params.handle` and `Number(page.params.list_id)` and renders `PublicList`. `routes/settings/profile-visibility/preview/+page.svelte` loads the preview and renders `PreviewLeaves` with publish and delete buttons.
- **Design system**: the two new pages get their own folders under `design-system/pages/` with `README.md`, pictures and a `pages.json` entry (shared decision 90).
- **Settings page**: `routes/settings/profile-visibility/+page.svelte` adds a link to `/settings/profile-visibility/preview` and a delete public copy action that asks with `ask()` from `#lib/ui/ask.svelte.ts` (`Confirm.svelte` is the password prompt, shared decision 92).
- **Backend list copy route**: `requests/routes_list_copy.go` and `requests/store_list_copy.go` add `POST /api/v1/my/lists/copy` with `NeedSignedIn`, write scope, `Media` owner and a closed plugin entry. The handler decodes strict JSON `{"source_handle":"<handle>","source_list_id":<int>,"name":"<text>"}` with unknown fields refused. `name` is optional and used only when the source is a Watchlist: the browser sends its translated name, and without it the copy is called `Watchlist`. The handler calls `profiles.ResolvePublicListForCopy` through a callback wired in `cmd/holyarrs/router.go`. That function applies exactly the rule of the `010` list read (lists part, list audience with the follow state, blocks, Kid, removed, hidden titles and the delay of a day) and returns the list kind, name and only the item keys that read would return. The route copies those and answers the same 404 for unknown, private, blocked, removed, disabled and Kid sources. It copies only the list name and those item keys in one transaction, leaves owner, sharing and `import_run_id` empty, filters copied items by the caller's Kid limit, never copies overlap or on-server counts, and answers 201 `{"list_id":<int>,"name":"<text>"}`.
- **Message file**: `app/frontend/src/lib/core/i18n/messages/en/profiles.json` gains keys `profiles.publicList.*`, the preview shell keys it first shows (`profiles.preview.leaves`, `profiles.preview.stays`, `publish`, `deletePublicCopy`, `queued`, `previewRequired`, `stale`), and `profiles.settings.previewLink`, `profiles.settings.deletePublicCopy`, `profiles.settings.deletePublicCopyConfirm`, `profiles.settings.deletePublicCopyDone`. No key or value uses a word on the app banned list. Phase 012 adds only preview keys not already present here.

### List Page States and Words

The page draws `s-plist`: cover backdrop, name, maker picture and name, the chip "Public" or "This server", "{n} titles · saved by {m} people" (`tn`; the second half is left out at 0), "Save to my lists", the follow button of `015/follow-requests-and-privacy`, "{a} on your server, {b} are not", then one row per title with poster, name, "Movie · 2019" or "Show · 2 seasons", and "On your server" or the button.

| Case | What shows |
|---|---|
| Loading | Skeleton header and rows |
| 404 | `EmptyState` "This list isn't here" with Back. The words are the same for unknown, private, blocked and removed |
| Load error or no connection | `LoadError` with Try again |
| Empty list | The header and "No titles yet". No save button |
| Own list | No save and no follow button |
| Save pressed | The button is busy, then reads "Saved" and is disabled for this visit, so a double press makes one copy. Toast "Saved to your lists" with "Open". A failure keeps the button and says "Couldn't save the list." |

Posters load lazily. The server state comes from one read for the whole list, never one request per title. A phone puts the two buttons full width under the header and each row button after the name.

### Data Flow
### Data Flow
The browser calls only local `/api/v1` routes. The two list reads of phase 010 read the live lists through `requests.ListsOfPerson`, never `public_copy`. Preview and publish use the `public_outbox` queue owned by phase 010, which calls the stand-in hosted service outbound through `core/outbound` with the install credential. The browser never calls the hosted service directly.

**Tables read, owned by `specs/015-f10-public-profiles/010-hosted-copy-and-outbox` (not defined here)**

| Table | Column | Type | Use in this phase |
|-------|--------|------|-------------------|
| `public_copy` | `id` | `INTEGER PRIMARY KEY` | Snapshot id, written by publish only |
| `public_copy` | `user_id` | `INTEGER NOT NULL` | Owner person |
| `public_copy` | `scope` | `TEXT NOT NULL CHECK (scope IN ('profile','list'))` | Picks list rows |
| `public_copy` | `list_id` | `INTEGER NOT NULL DEFAULT 0` | List key |
| `public_copy` | `snapshot_json` | `TEXT NOT NULL CHECK (json_valid(snapshot_json))` | List text, items and audience |
| `public_copy` | `remote_id` | `TEXT NOT NULL DEFAULT ''` | Hosted list id in delete calls |
| `public_copy` | `published_at` | `TEXT NOT NULL` | UTC time of the last successful publish |
| `public_copy` | `updated_at` | `TEXT NOT NULL` | UTC time of the last update |
| `public_outbox` | `id` | `INTEGER PRIMARY KEY` | Queue row answer |
| `public_outbox` | `user_id` | `INTEGER NULL REFERENCES users(id) ON DELETE CASCADE` | Owner person. NULL only for a person delete tombstone |
| `public_outbox` | `handle` | `TEXT NOT NULL DEFAULT ''` | Required for a delete row, empty for a publish row |
| `public_outbox` | `op` | `TEXT NOT NULL CHECK (op IN ('publish','delete'))` | Publish or delete |
| `public_outbox` | `scope` | `TEXT NOT NULL CHECK (scope IN ('profile','list'))` | Publish or delete scope |
| `public_outbox` | `list_id` | `INTEGER NOT NULL DEFAULT 0` | List key |
| `public_outbox` | `payload_json` | `TEXT NOT NULL DEFAULT '{}'` | Queued payload |
| `public_outbox` | `state` | `TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','sending','done','failed'))` | Shown as queued or failed |
| `public_outbox` | `attempts` | `INTEGER NOT NULL DEFAULT 0` | Retry count |
| `public_outbox` | `last_error` | `TEXT NOT NULL DEFAULT ''` | Plain failure text |
| `public_outbox` | `created_at` | `TEXT NOT NULL` | Queue order |
| `public_outbox` | `updated_at` | `TEXT NOT NULL` | Queue order |
| `public_outbox` | table check | `CHECK ((op = 'publish' AND user_id IS NOT NULL AND handle = '') OR (op = 'delete' AND handle <> ''))` | Tombstone and publish rules |

**Local routes consumed from phase 010 and feature 4 (not registered here)**

| Method and route | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|------------------|----------------|---------------|------------|-------|------------|----------|
| `GET /api/v1/profiles/{handle}/lists/{list_id}` | Path `handle` and `list_id` only, no paging query | `{"list":{"handle","list_id","name","cover_kind","cover_tmdb_id","cover_ref","published_at","items":[{"kind","tmdb_id","ref","name","poster_path","position","title_id","on_server"}]}}` | `NeedSignedIn` | read via `ReadRoutes` | `Core` | 404 for Kid viewer or Kid target |
| `GET /api/v1/my/profile-visibility/preview` | Query `view` optional `everyone`, `followers`, `this_server` default `everyone`; optional `list_id` | `preview_hash`, `preview_at`, `generated_on`, `view`, `leaves_server`, `stays_home`, `hidden_titles`, `hidden_title_count`, `never_sent`, `part_audiences`, `page_preview`, `copies`, `sends` | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 |
| `POST /api/v1/my/profile-visibility/publish` | JSON `{"scope":"list","list_id":<int>,"preview_hash":"<hex>"}` | 202 `{"state":"queued","outbox_id":<int>,"preview_hash":"<hex>"}` or 409 `preview_required` or `preview_stale` | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility/public-copy` | none or `{"all":true}` or `{"scope":"list","list_id":<int>}` | 202 `{"state":"queued","outbox_id":<int>}` or 200 `{"state":"none","outbox_id":0}` | `NeedSelf` | write | `Core` | 403 |
| `POST /api/v1/my/lists/copy` | JSON `{"source_handle":"<handle>","source_list_id":<int>}` | 201 `{"list_id":<int>,"name":"<text>"}` | `NeedSignedIn` | write | `Media` | Kid filtered items, same 404 for unknown, private, blocked, removed, disabled and Kid source |
| `GET /api/v1/my/lists/{id}` | none | List detail from feature 4, used only after copy | `NeedSignedIn` | read via `ReadRoutes` | `Media` | Kid filtered |

**Exact messages between the home server and the stand-in hosted service**

The base address comes from `HOLYARRS_PROFILES_URL` only. No other address source and no default address are used. The credential is stored encrypted in settings group `links`, key `profiles_service_installation_token`. Phase 010 owns transport and retry and the exact messages below. All calls use `core/outbound` with `Target{Kind: "profiles", Identity: [baseURL]}`, call `op, err := outbound.Begin(ctx, target)` and then `op.Finish(outcome)`, and are refused in offline mode. No real host is named. This phase copies phase 010's paths, headers, batch envelope, idempotency keys and answer shapes.

| Message | Request | Answer |
|---------|---------|--------|
| Register | `POST {base}/profiles/v1/installations` with `Content-Type: application/json`, `Accept: application/json` and body `{"schema_version":1}` | 201 `{"schema_version":1,"token":"<20 to 512 chars, no whitespace>"}` |
| Publish list batch | `PUT {base}/profiles/v1/copies/{handle}/list/{list_id}` with `Authorization: Bearer <token>`, `Content-Type: application/json`, `Idempotency-Key: sha256("publish|<handle>|list|<list_id>|<preview_hash>|<batch_index>|<batch_count>")`, `X-Batch-Index`, `X-Batch-Count`, body `{"schema_version":1,"scope":"list","list_id":4,"preview_hash":"<sha256>","audience":"everyone","batch_index":0,"batch_count":1,"rows":[{"kind":"movie","tmdb_id":"603","ref":"","name":"A film","poster_path":"/poster.jpg","position":0}]}` with at most 200 rows per batch | 202 `{"schema_version":1,"stored":"batch","batch_index":0,"batch_count":1}` for an intermediate batch, 200 `{"schema_version":1,"stored":"complete","remote_id":"<1 to 200 chars>"}` for the final batch |
| Delete list | `DELETE {base}/profiles/v1/copies/{handle}/list/{list_id}` with `Authorization: Bearer <token>` and `Idempotency-Key: sha256("delete|<handle>|list|<list_id>")` | 204 empty body or 404 treated as already gone |
| Busy or transient | `429` with optional `Retry-After` or `408`, `5xx`, transport error | Keep queued with the same idempotency key, wait and retry as phase 010 does |
| Fault | Any other status, or `409 {"schema_version":1,"error":"revision_changed"}` | Mark `failed` and record `last_error` |

Only `audience: "everyone"` list snapshots whose `lists` part is also `everyone` are sent. Lists at `only_me`, `this_server`, `followers` or with a narrower `lists` part stay home while follower encryption is deferred. No snapshot carries a sign-in name, email, server address, library, download, request, import tag or local overlap count.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `add`: `POST /api/v1/my/lists/copy`. Why: marking, rating or list work, which must never fall into Settings.

The path rules of `ai/mcpkeys/groups.go` would give another group for `POST /api/v1/my/lists/copy`. Add one line for each of these to the `overrides` map in that file.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/011`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Public list page. States: loading, not found, filled, titles on and off the server, saving a copy, saved.
- Preview page shell with opened and closed lists, publish and delete public copy, and the two links on the settings page. Show the blocked actions as they look without a service.

This phase waits for the online service choice and is not in the rows of `loop.md` yet, so the check above does not look for its mockups. Add the phase to round `feature-10` before it is built, then make and approve them.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Letterboxd - List detail - 02.webp`: list page with still, maker and description.
- `context/inspiration/phone/YouTube Music - Playlist detail - 03.webp`: cover and name with save and download.
- `context/inspiration/phone/Fable - View list - 02.webp`: count and Public above the rows.
- `context/inspiration/phone/Letterboxd - Cloning a list - 03.webp`: a copy opens as your own list.
- `context/inspiration/phone/Spotify - Making a playlist private - 02.webp`: dialog before something goes private.
- `context/inspiration/desktop/YouTube - Playlist detail - 02.webp`: cover panel left of numbered rows.
- `context/inspiration/desktop/TIDAL - Creating a playlist - 09.webp`: desktop list with cover and table.
- `context/inspiration/desktop/SoundCloud - Revoking access - 02.webp`: remove one or all of what is out.
- `context/inspiration/phone/Spotify - Preview profile - 03.webp`: how others see it, with a way back.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup reads the existing phase 010 and phase 003 files. Implementation adds the types, API wrappers, store actions, two parts, two route pages, settings links, route mapping, messages and browser tests. Verification runs the frontend checks, the `profiles` browser project, the phone audit, the design system check, the skill citation checker, the citation checker and the spec validator.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

- `(npm --prefix app/frontend run check)` exits 0.
- `(npm --prefix app/frontend run lint)` exits 0.
- `(npm --prefix app/frontend run test)` exits 0.
- `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`.
- `(go test ./app/backend/internal/requests -run TestCopyPublicList)` exits 0 for the copy route.
- `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` exits 0.
- `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and runs `app/tests/profiles/public-list.spec.ts`. The spec mocks local API answers and the stand-in list messages, and asserts the page, download, copy, preview, delete and privacy cases.
- `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- `(node design-system/scripts/check.mjs)` exits 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/015-f10-public-profiles/011-public-lists-screen --strict` prints `RESULT: PASSED`.

Browser tests run from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox`: local preview, publish, delete and public list routes plus `public_copy` and `public_outbox`.
- `specs/015-f10-public-profiles/003-visibility-settings-screen`: profiles frontend module base, message file and `profiles` Playwright project.
- `specs/015-f10-public-profiles/004-same-server-profiles`: `/profiles/[handle]` page and `ProfileHeader.svelte`.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api` and `004-list-items-api`: list tables, list item keys and Kid filtering in the `requests` package where this phase builds `POST /api/v1/my/lists/copy`.
- `specs/015-f10-public-profiles/002-visibility-settings-api`: the `requests.ListsOfPerson` reader used to read the source list and its item keys.
- `specs/002-holyarrs-design-system`: `design-system/pages`, `pages.json`, `pictures.json` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill` and `fork/sk-code--holyarrs`: frontend recipe and references updated here.
- Existing `#lib/ui` parts from 1.4.26: `PageHeader`, `Avatar`, `Badge`, `Button`, `Chip`, `ask()` of `ask.svelte.ts`, `EmptyState`, `LoadError`, `PosterCard`, `SettingRow`, `SettingsCard`.
- `ListDownload` from `#lib/requests/index.ts` for Download, and `#lib/core/api.ts`, `#lib/core/paths.ts`, `#lib/core/i18n/i18n.svelte.ts`, `#lib/core/toasts.svelte.ts`.
- Node and npm as used by `app/frontend/package.json`, Go only for the untouched backend checks.

The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the preview page queues a wrong delete, a browser test cannot reach the stand-in list answer, or the owner drops this online phase. Command: revert the one commit for this phase. No table or migration exists to undo. If a hosted delete was queued during a failed run, turn the owner switch `this_app/public_profiles` off and remove the queued `public_outbox` row through the phase 010 maintenance path. Local lists, plays and settings stay untouched.
<!-- /ANCHOR:rollback -->

---

---
title: "Implementation Plan: Phase 2: visibility-settings-api"
description: "Add a new profiles module with four fork tables, eleven visibility routes, private defaults, an owner switch, Kid refusals and person-delete cleanup. Register the module and routes, regenerate snapshots and prove the rules with Go tests."
trigger_phrases:
  - "visibility settings api plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: visibility-settings-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `net/http` `ServeMux` method and path patterns, `database/sql` |
| **Framework** | HolyArrs backend modules, `core/webserver` middleware, `core/parts` owners |
| **Storage** | SQLite `holyarrs.db` fork migration with four tables, settings group `this_app` |
| **Testing** | Go `testing`, route-table and JSON snapshot tests, structure check with `-tags structure` |

### Overview
Create `app/backend/internal/profiles/` with literal routes, handlers, a store over the four owned tables, a service for the owner switch, handle rules and Kid checks, and tests for the full audience matrix. Add the one exported list reader `requests.ListsOfPerson` in a new file in `requests` and fill `Deps.Lists` from it in `wiring.go`. Add the four-table fork migration, the new scope and part files, module registration and person-delete cleanup. Prove it with the profiles, requests, accounts, database, OpenAPI and structure tests and with regenerated snapshots.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/tools/structurecheck/allow.go`: add `"profiles": 12` to `layers` and add the four table names to `tableOwner` under `profiles`.
- `app/backend/tools/structurecheck/structure_test.go`: add `"profiles"` to the `Modules` slice.
- `docs/dev/modules.md`: add the `profiles` row to the module table and add it to the layer 12 row.
- `app/backend/cmd/holyarrs/wiring.go`: add one registration block in `routes` that builds the profiles handlers with `Store`, `Now` and `Lists`, implements `ListCatalog` from `requests.ListsOfPerson`, and calls `Routes(m)` after `a.ModuleRoutes(rt)`.
- `app/backend/cmd/holyarrs/openapi_test.go`: add `"../../internal/profiles"` to `routePackages`.
- `app/backend/internal/accounts/store_delete_person.go`: add four delete lines to the existing statement list in `removePersonRow`.
- `app/backend/internal/accounts/plugin_scopes.json`: add the eleven visibility routes to the closed list.
- `app/backend/internal/mediafiles/routes_profile_view.go`: add the `PartVisible` and `HandleOf` callbacks on `mediafiles.Handlers` and use them in `getProfileView` for every key in place of the `profile_settings` switches.
- `app/backend/cmd/holyarrs/routes.go`: set `a.mf.PartVisible` and `a.mf.HandleOf` to the `profiles` functions after `a.mf` is built.
- `app/backend/internal/requests/routes_my_lists.go` (made by feature 4): call the list-deleted hook inside the delete transaction.
- `app/backend/internal/requests/store_lists_import.go` (made by feature 5): `DeleteListsByImport` calls the same hook for each list it removes.
- `app/backend/internal/requests/import_job.go` (made by feature 5): the Undo runs that delete and the hook in one transaction.
- `app/backend/internal/accounts/delete_person_test.go`: add `TestDeletePersonClearsProfiles`.
- `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt` and `docs/dev/api-routes.md`: generated files, never hand-merged.

All other backend code is new: the migration file, `profiles/{routes.go,routes_visibility.go,store_visibility.go,service.go,types.go,visibility_test.go}`, `requests/{lists_of_person.go,lists_of_person_test.go}`, and `accounts/scopes_profiles.go`. `core/parts/table_fork.go` gets a new `init()`. The edit to `cmd/holyarrs/routes.go` and `mediafiles/routes_profile_view.go` makes the parts decide where the old `profile_settings` switches did. The skill files live in `fork/sk-code--holyarrs/`, outside the HolyArrs source folder, so a move to a newer release never touches them.

On a move to a newer release, `fork/repin.sh` stops and names the edited files above. Keep the upstream blocks as they are. Reapply the one-line module entries, the one wiring block, the one `routePackages` entry and the four delete rows by hand. Then run `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc` and rerun every test. Do not edit `baseline-migrations.txt` because `TestMigrationsUnchanged` walks only `migrations/main` and `migrations/events`.

### Components and Message Files

No frontend component and no English message file change in this phase. The screen and `messages/en/profiles.json` arrive in `../003-visibility-settings-screen/`. The new backend package has no `outbound` import and starts no network call.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/` are complete (shared decisions section 7.78).
- [ ] `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` and `specs/010-f05-import-history/005-confirmed-import-job/` are complete.
- [ ] `specs/006-f01-watched-history/002-fork-migration-series/` is complete and `(go test ./app/backend/internal/core/database/...)` passes.
- [ ] `specs/013-f08-personal-profile/002-profile-tables-cleanup/` and `007-profile-edit-view-api/` are complete and `profile_settings` exists.
- [ ] `specs/009-f04-watchlist-and-lists/003-list-crud-api/` is complete and its list tables exist. This phase adds the `requests.ListsOfPerson` reader in a new file in `requests`.
- [ ] `app/backend/internal/profiles/`, `app/backend/internal/accounts/scopes_profiles.go` and `app/backend/internal/core/parts/table_fork.go` are absent.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/profiles ./app/backend/internal/requests ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` prints `ok` for every package.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] Docs updated (spec/plan/tasks) and the named skill references updated.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered module monolith with store files, literal route tables and generated API snapshots.

### Key Components
- **`requests/lists_of_person.go`**: new file in the package that owns the list tables. Exports `PersonList{ID int64, Kind string, CreatedAt time.Time, Imported bool, Name string, CoverKind string, CoverTMDBID string, CoverRef string, Items []ListKey}` and `ListKey{Kind string, TMDBID string, Ref string, Name string, PosterPath string, Position int}`, and `ListsOfPerson(ctx context.Context, q database.Lister, userID int64) ([]PersonList, error)`. Returns the person's own lists ordered by `sort, id`, with items ordered by `position, id`, non-nil empty slices, no item import ids, and `Name` and `PosterPath` from the live Library title when matched, else empty. `ListKey` also has `AddedAt time.Time` from `user_list_items.added_at`, for the delay of a day, and `TitleID int64` (0 without a Library title) and `OnServer bool` (the matched title has a present file in its main Version, the file rule of `server_state` in `009/watchlist-read-and-state`), for the pages of this server. For the list of kind `watchlist` it leaves out watched titles with `watchedFilter` of `009/watchlist-read-and-state` (`requests/lists_watchlist.go`), with the person as viewer, and deletes nothing. Uses the list tables, that filter and existing exported `mediafiles` readers. Adds no route.
- **`profiles` package layer 12**: owns the four tables and every profile visibility route. `Handlers` holds `Deps{Store *database.Store, Now func() time.Time, Lists ListCatalog}`. `ListCatalog` has `ListsOf(ctx, userID) ([]ListRef, error)` and `Owned(ctx, userID, listID) (ListRef, bool, error)`. `ListRef` has `ID int64`, `Kind string`, `Name string`, `CoverKind string`, `CoverTMDBID string` and `CoverRef string`. `wiring.go` implements `ListCatalog` over `requests.ListsOfPerson`: `ListsOf` maps each `PersonList` to a `ListRef` and `Owned` calls `ListsOfPerson` and finds the id. Tests inject fakes.
- **`routes.go` and `routes_visibility.go`**: `Routes(m *http.ServeMux)` registers eleven literal routes. Handlers decode JSON with `webserver.Decode`, answer with `webserver.WriteJSON` and map errors to `{"error":"...","code":"..."}`.
- **`store_visibility.go`**: all SQL over `public_profiles`, `public_profile_parts`, `public_list_audiences` and `public_profile_hidden_titles`. No statement names `users`, `user_profiles`, `user_avatars`, `user_lists` or `settings`.
- **`service.go`**: reads and writes the owner switch with `database.SettingOr` and `database.PutSetting`, exports `OwnerSwitchOn(ctx, q) (bool, error)` so other modules read the same switch, checks `feature_off`, checks `Kid` from `Caller.MaxRating`, validates and suggests handles, and holds the audience matrix.
- **`types.go`**: part names, audience names, error codes and answer structs.
- **`accounts/scopes_profiles.go`**: package `init` fills `RoutePerms`, `RouteScopes` and `ReadRoutes`.
- **`core/parts/table_fork.go`**: package `init` sets all eleven routes to `Core` in `routeOwners`.
- **`profiles/service.go` part audience check**: exports `ShowPeople(ctx, q, userID) (bool, error)`, `RemoveListState(ctx, q, userID, listID) error`, `PartVisible(ctx, q, viewerID, targetID, part) (bool, error)` and the defining pure helper `AudienceAllows(viewerID, targetID, audience string, followState string) bool`. `PartVisible` uses `AudienceAllows`. The owner sees every part. Any other viewer is refused while the owner switch is off, and when the target is a Kid, removed or at level `private`. Phase 004 `CanSeePart` delegates to `PartVisible`. Phase 007 keeps the `CanSeePart` signature, adds its own unexported `audienceAllowsFollow(ctx, q, viewerID, targetID, audience) (bool, error)` that resolves follow state and calls `AudienceAllows`, and widens only the `followers` case. Phase 007 adds no second exported `AudienceAllows`.
- **`mediafiles/routes_profile_view.go` and `cmd/holyarrs/routes.go`**: `mediafiles.Handlers` gains `PartVisible func(ctx context.Context, q database.Querier, viewerID, targetID int64, part string) (bool, error)` and `HandleOf func(ctx context.Context, q database.Querier, userID int64) (string, error)`. `getProfileView` asks `PartVisible` for every key, in place of the `profile_settings` switches: `profile` for who may read, the name and the picture; `totals` for `totals`; `watched` for `days`; `ratings` for `scores`; `lists` for `shared_lists`; `favourites` for `favourites`; and both `profile` and `favourites` for `cover`. A refused `profile` gives the same not found as an unknown person. When the caller asks for the own id, it passes viewer id `0` to `PartVisible`, so the owner shortcut is not used and the answer is that of an adult on this server who does not follow. The name is the display name, else the handle, never `users.name`. The cover kind and TMDB id still come from `profile_settings`. `cmd/holyarrs/routes.go` sets both callbacks beside the other `a.mf` callbacks. Phase `015/hide-title` adds the hidden titles and the delay of a day to this route (shared decisions section 7.81).
- **`wiring.go`**: builds one `profiles.Handlers` and calls `Routes(m)` after `a.ModuleRoutes(rt)`.

### Data Flow
A request reaches the permission gate, then the scope gate, then the part gate. The handler first checks the feature switch and the Kid rule, then reads or writes through `store_visibility.go` inside `Store.Write` or `Store.WriteCore`. List ownership and names come through `ListCatalog`, which `wiring.go` fills from `requests.ListsOfPerson` added in this phase, never through SQL in `profiles`. Most answers return the whole visibility object built from the four tables, so the screen state stays in one reply.

### Tables

Migration path: `app/backend/internal/core/database/migrations/fork/<next>_f10_profiles.sql`. The number is the next free fork number at build time.

`public_profiles`

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE |
| `handle` | TEXT NOT NULL UNIQUE COLLATE NOCASE. Every row has one: a made-up one until the person picks their own |
| `enabled` | INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)), 1 when level is `server` or `public` |
| `level` | TEXT NOT NULL DEFAULT 'private' CHECK (level IN ('private','server','public')) |
| `approve_followers` | INTEGER NOT NULL DEFAULT 1 CHECK (approve_followers IN (0, 1)) |
| `show_people` | INTEGER NOT NULL DEFAULT 1 CHECK (show_people IN (0, 1)) |
| `bio` | TEXT NOT NULL DEFAULT '' |
| `preview_hash` | TEXT NOT NULL DEFAULT '' |
| `preview_at` | TEXT, nullable |
| `created_at` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |

`public_profile_parts`

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE |
| `part` | TEXT NOT NULL CHECK (part IN ('profile','watched','ratings','favourites','lists','title_follows','totals')) |
| `audience` | TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone')) |
| `updated_at` | TEXT NOT NULL |

Primary key `(user_id, part)`. Index `public_profile_parts_audience ON public_profile_parts(part, audience)`.

`public_list_audiences`

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE |
| `list_id` | INTEGER NOT NULL, no foreign key |
| `audience` | TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone')) |
| `updated_at` | TEXT NOT NULL |

Primary key `(user_id, list_id)`. Ownership of `list_id` is checked through `ListCatalog`, not by SQL over `user_lists`.

`public_profile_hidden_titles`

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie', 'show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `hidden_at` | TEXT NOT NULL |

Primary key `(user_id, kind, tmdb_id, ref)` and `CHECK (tmdb_id <> '' OR ref <> '')`.

A missing `public_profile_parts` row means `only_me`. A missing `public_profiles` row means level `private`.

The same migration file ends with the takeover (shared decisions section 7.54). It runs once, because a fork migration runs once, so it covers every person before anyone opens a page and it can never undo a later choice to go private. It runs after the feature 8 migration that creates `profile_settings`. It takes every active adult (shared decisions section 7.82). The source is `users` with `state = 'active'`, `removed_at = ''` and not a Kid (`NOT (role = 'member' AND max_rating <> '')`), with a `LEFT JOIN profile_settings`. No `profile_settings` row means `show_favourites` and `show_lists` are 1 and the other three are 0.

1. Insert `public_profiles(user_id, handle, level, enabled, created_at, updated_at)` with level `server`, `enabled` 1 and a made-up handle `'viewer-' || lower(hex(randomblob(4)))`.
2. Insert a `this_server` part row for `profile`.
3. Insert a `this_server` part row where the switch is on: `show_favourites` gives `favourites`, `show_lists` gives `lists`, `show_totals` gives `totals` and `show_scores` gives `ratings`. `show_activity` gives no part: it showed others only the days watched, and `watched` also shows titles, so `watched` stays `only_me` until the person opens "What you watched" with an own choice (shared decision 95). So the days on `GET /api/v1/users/{id}/profile` close until then. `TestTakeoverKeepsWatchedClosed` takes over a person with only Viewing activity on and finds `watched` closed to another person and no days on that route.

`title_follows` has no old switch and stays `only_me`. No list audience is written, so people picked on a shared list keep their access through feature 4 and nobody else gains any. The SQL reads `users` and `profile_settings` in the migration only; no Go code in `profiles` names either table.

List audiences: the audience order is `only_me` < `followers` < `this_server` < `everyone`. A list audience may never be wider than the person's `lists` part audience. A wider `PUT` returns 400 code `audience_wider_than_part`. When the `lists` part audience narrows, stored list audiences wider than the new part audience are clamped in the same transaction to the new part audience. Changing any part or list audience clears `public_profiles.preview_hash` and sets `preview_at` to NULL, so an old preview cannot be published. Phase 010 adds the hosted copy delete when a part or list audience narrows from `everyone`.

Levels: `server` allows `only_me`, `this_server` and `followers`. `public` also allows `everyone`. A level write on a person with no row creates it with a made-up handle from `SuggestHandle`, so every shared profile has an address on this server. A write at level `private` other than `only_me` returns 400 code `level_private`. A write of `everyone` at level `server` returns 400 code `public_required`. The `profile` part (name, picture and bio) is always shown once a level is chosen, so it has no picker: `PUT .../level` writes it as `this_server` for `server` and as `everyone` for `public`, and `PUT .../parts/profile` returns 400 `bad_part`. Every other part starts at `only_me`. Moving from `public` to `server` lowers every `everyone` part and list to `this_server`, clears the preview and keeps the handle. Going back to `private` happens only through `DELETE`.

### Routes, Permissions, Scopes, Part Owner and Kid Rule

| Method and path | Who may call | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/my/profile-visibility` | Signed-in person | `NeedSelf` | read via `ReadRoutes` | `Core` | 200 with `can_publish:false`, level `private`, seven parts at `only_me`, no `handle` and no publish fields |
| `GET /api/v1/my/profile-visibility/handle/check` | Signed-in person | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 code `kid_account` |
| `PUT /api/v1/my/profile-visibility/level` | Signed-in person | `NeedSelf` | write | `Core` | 403 code `kid_account` |
| `PUT /api/v1/my/profile-visibility/options` | Signed-in person | `NeedSelf` | write | `Core` | 403 code `kid_account` |
| `GET /api/v1/my/profile-visibility/handle/suggestion` | Signed-in person | `NeedSelf` | read via `ReadRoutes` | `Core` | 403 code `kid_account` |
| `PUT /api/v1/my/profile-visibility/handle` | Signed-in person | `NeedSelf` | write | `Core` | 403 code `kid_account` |
| `PUT /api/v1/my/profile-visibility/parts/{part}` | Signed-in person | `NeedSelf` | write | `Core` | 403 code `kid_account` |
| `PUT /api/v1/my/profile-visibility/lists/{list_id}` | Signed-in person | `NeedSelf` | write | `Core` | 403 code `kid_account` |
| `DELETE /api/v1/my/profile-visibility` | Signed-in person | `NeedSelf` | write | `Core` | 403 code `kid_account` |
| `GET /api/v1/settings/profile-visibility` | Owner only | `NeedOwner` | admin via `RouteScopes` | `Core` | owner only, everyone else 403 from the gate |
| `PUT /api/v1/settings/profile-visibility` | Owner only | `NeedOwner` | admin | `Core` | owner only, everyone else 403 from the gate |

All GET routes have exactly one explicit scope entry. `GET /api/v1/settings/profile-visibility` is in `RouteScopes` as `ScopeAdmin`. The three `/my/profile-visibility` GET routes are in `ReadRoutes`. Mutations use the default write scope. All eleven routes are added to the closed list in `accounts/plugin_scopes.json`, so `TestEveryRouteMappedOrClosedForPlugins` passes.

### Request Fields

- `GET /api/v1/my/profile-visibility` has no body and no query fields.
- `GET /api/v1/my/profile-visibility/handle/suggestion` has no body. It returns a fresh suggestion and stores nothing.
- `PUT /api/v1/my/profile-visibility/handle` body: `{"handle": "nightowl"}`. A leading `@` is trimmed. The handle is lowercased, must be 3 to 32 characters of `a-z`, `0-9` or `-`, and must not start or end with `-`. It must not equal or contain the person's `users.name` or display name when that name is 3 or more characters. The reserved literal segments `following`, `find`, `people`, `recommend` and `reports` are refused with 400 code `bad_handle`, so no handle shadows a literal route under `/api/v1/profiles/`. A taken handle returns 409 code `handle_taken`. A bad handle returns 400 code `bad_handle`. A missing handle returns 400. A handle save changes the handle only. It creates the row at level `private` when there is none, and keeps level and part rows.
- `GET /api/v1/my/profile-visibility/handle/check?handle=nightowl` answers `{"handle":"nightowl","available":true,"code":""}`. A taken or refused handle answers `available:false` with `handle_taken` or `bad_handle`. It stores nothing.
- `PUT /api/v1/my/profile-visibility/level` body: `{"level":"server"}` or `{"level":"public"}`. Any other value, also `private`, returns 400 `bad_level`.
- `PUT /api/v1/my/profile-visibility/options` body: any of `{"approve_followers":true,"show_people":true,"bio":"Mostly westerns."}`. A field left out stays. `bio` is plain text of at most 160 characters, else 400 `bad_bio`. It creates the `public_profiles` row at level `private`, with a made-up handle, when there is none.
- `PUT /api/v1/my/profile-visibility/parts/{part}` body: `{"audience": "only_me"}`. `part` must be one of the six choosable names (`watched`, `ratings`, `favourites`, `lists`, `title_follows`, `totals`) or the answer is 400 code `bad_part`. `audience` must be one of the four audience names or the answer is 400 code `bad_audience`. Any audience other than `only_me` needs level `server` or `public` (else 400 `level_private`). `everyone` needs level `public` (else 400 `public_required`).
- `PUT /api/v1/my/profile-visibility/lists/{list_id}` body: `{"audience": "only_me"}`. The path `list_id` must be an owned list from `Deps.Lists`, else 404. Audience validation and the level rules match the part route. An audience wider than the `lists` part audience returns 400 code `audience_wider_than_part`.
- `DELETE /api/v1/my/profile-visibility` has no body and returns 204. It deletes the person's `public_profile_parts` and `public_list_audiences` rows and resets the `public_profiles` row to level `private`, a new made-up handle, `enabled=0`, empty bio and no preview, keeping `show_people`. Hidden titles stay, so a later share does not show what was hidden. Own plays, lists, scores and favourites stay. Phase 007 adds the end of every follow in both directions to this same transaction.
- `GET /api/v1/settings/profile-visibility` has no body and returns the owner switch.
- `PUT /api/v1/settings/profile-visibility` body: `{"enabled": true}`. `true` stores `on`, `false` stores `off` for settings group `this_app`, key `public_profiles`.

### Answer Fields

`ProfileVisibility` returned by `GET /api/v1/my/profile-visibility` and by successful handle, level, options, part and list writes:

| Field | Type | Rule |
|---|---|---|
| `feature_on` | bool | Always `true` when the route answers, else 404 `feature_off` |
| `can_publish` | bool | `true` for a non-Kid when the owner switch is on, else `false` |
| `enabled` | bool | `true` when the level is `server` or `public` |
| `level` | string | `private`, `server` or `public` |
| `approve_followers` | bool | `true` until the person switches it off |
| `show_people` | bool | `true` until the person switches it off |
| `bio` | string | Saved bio, may be empty |
| `handle` | string | Saved handle, empty when no row exists |
| `parts` | object | Always seven keys `profile`, `watched`, `ratings`, `favourites`, `lists`, `title_follows`, `totals`, each with one audience value |
| `lists` | array | Own lists from `Deps.Lists` with `{list_id, kind, name, audience}`. A screen names a `watchlist` list with the message key `requests.personalLists.watchlist`. Audience comes from `public_list_audiences`, missing row means `only_me`, and never wider than the `lists` part audience |
| `preview_hash` | string | Stored value, empty until a later phase writes a preview |
| `preview_at` | string or null | Stored value, null until a later phase writes a preview |
| `updated_at` | string | Last change time of the profile row, empty when no row exists |

Kid answer from `GET /api/v1/my/profile-visibility`: `{"feature_on":true,"can_publish":false,"enabled":false,"level":"private","show_people":true,"parts":{"profile":"only_me","watched":"only_me","ratings":"only_me","favourites":"only_me","lists":"only_me","title_follows":"only_me","totals":"only_me"}}`. It omits `handle`, `lists`, `preview_hash`, `preview_at` and `updated_at`.

Other answers:
- Suggestion: `{"handle":"nightowl"}`.
- `GET /api/v1/settings/profile-visibility`: `{"enabled": true}` or `{"enabled": false}`. Missing row reads as `true`.
- `PUT /api/v1/settings/profile-visibility`: same body shape as the GET answer.
- Feature off: every `/api/v1/my/profile-visibility*` route returns 404 `{"error":"Public profiles are switched off","code":"feature_off"}`. The owner settings GET and PUT still answer so the owner can switch it on again.
- Kid refusal: 403 `{"error":"Kid accounts cannot have a public profile","code":"kid_account"}`.

### Handle Suggestion and Privacy Rules

`SuggestHandle` uses a fixed list of neutral words in two parts plus two digits, with `crypto/rand`, and retries until it has 3 to 32 characters, is not in `public_profiles`, is not one of the reserved literal segments `following`, `find`, `people`, `recommend` and `reports`, and contains no sign-in name or display name of the person. The raw person fields never enter the suggestion.

Privacy rules kept in this phase, word for word:

| ID | Rule | Test |
|---|---|---|
| PR-05 | "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." | `TestKidCannotEnablePublicProfile`, `TestOwnerFeatureSwitchOff` |
| PR-06 | "Private is the normal state, and it isn’t a lesser version." | `TestProfileDefaultsToPrivate` |
| PR-08 | "Every part starts at Only me." | `TestEveryPartStartsOnlyMe` |
| PR-09 | "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." | `TestAudienceMatrix` |
| PR-18 | "Nothing is public yet after this step." | `TestHandleStepPublishesNothing` |
| PR-21 | "A public profile shows that someone uses HolyArrs. That is why the handle is made up." | `TestSuggestedHandleDoesNotContainRealName` |

PR-01, PR-04, PR-10, PR-13, PR-14 and PR-17 apply to the later hosted and read phases. Their tests arrive with those routes. This phase sends nothing off the server.

### Feature 8 Takeover and Old Switches

The takeover is in the migration (see Tables). No route reads or copies `profile_settings`. The old profile view `getProfileView` in `mediafiles/routes_profile_view.go` calls the injected `PartVisible` callback for every key, as listed under Key Components, so the parts decide there too. Phase 003 replaces the switches in the feature 8 `ProfileEdit.svelte` sheet with one link to `/settings/profile-visibility`, and removes the old save helper and edit-spec cases from the profile settings store and its browser test.

### Delete Cleanup

`removePersonRow` in `app/backend/internal/accounts/store_delete_person.go` adds these statements before the `UPDATE users` line:
- `DELETE FROM public_profiles WHERE user_id = ?`
- `DELETE FROM public_profile_parts WHERE user_id = ?`
- `DELETE FROM public_list_audiences WHERE user_id = ?`
- `DELETE FROM public_profile_hidden_titles WHERE user_id = ?`

The users row stays soft-disabled as it does today. `TestDeletePersonClearsProfiles` creates rows in all four tables, deletes the person, and asserts zero rows in each table while the users row still exists.

List delete cleanup is in this phase, because a list id can be reused. `requests` gets a package hook `SetListDeletedHook(func(ctx context.Context, q database.Execer, userID, listID int64) error)`. Every function there that deletes a `user_lists` row calls it in the same transaction: the delete route in `routes_my_lists.go` and `DeleteListsByImport` in `store_lists_import.go`, which the import Undo calls from `import_job.go`. `wiring.go` sets it to `profiles.RemoveListState`, which deletes the `public_list_audiences` row. Phase 010 extends that function for the hosted copy. `TestReusedListIDStartsOnlyMe` proves it for a deleted list and for a list removed by an import Undo.

### Snapshot Commands

Run from the repository root:
- `go test -tags structure ./app/backend/tools/structurecheck -run 'TestRouteTableUnchanged|TestHeaderAndJSONLiteralsUnchanged' -update`
- `go generate ./app/backend/cmd/holyarrs`
- `go run ./app/backend/tools/apidoc`

After `go generate`, fill the summary, request body and answer descriptions for every new route in `openapi.json` because the generator creates an empty entry that fails until it is described.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/profile-visibility`, `GET /api/v1/my/profile-visibility/handle/suggestion`, `GET /api/v1/my/profile-visibility/handle/check`. Why: it only reads.
- `settings`: `PUT /api/v1/my/profile-visibility/handle`, `PUT /api/v1/my/profile-visibility/level`, `PUT /api/v1/my/profile-visibility/options`, `PUT /api/v1/my/profile-visibility/parts/{part}`, `PUT /api/v1/my/profile-visibility/lists/{list_id}`, `PUT /api/v1/settings/profile-visibility`. Why: it changes a setting of the person, so Settings is meant here.
- `delete`: `DELETE /api/v1/my/profile-visibility`. Why: it takes something away.
- `settings`: `GET /api/v1/settings/profile-visibility`. Why: a settings answer, which HolyArrs keeps in Settings.
### Mockups

No mockup needed: this phase changes no screen.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the fork series and list API are present. Implementation adds the migration, the profiles package, scope and part files, module registration, wiring, delete cleanup, tests, snapshots and skill updates. Verification runs the profiles, accounts, database, OpenAPI and structure tests.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repo root:
- `(go test ./app/backend/internal/profiles -run 'TestProfileDefaultsToPrivate|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestListAudienceNeverWiderThanListsPart|TestReusedListIDStartsOnlyMe|TestLevels|TestHandleCheck|TestPrivateLevelHidesEveryPart|TestGoingPrivateIsNotUndone|TestTakeoverForPersonWhoNeverOpenedThePage|TestProfileSettingsTakenOverNarrower|TestTakeoverKeepsWatchedClosed|TestReservedHandleRejected|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestHandleStepPublishesNothing|TestSuggestedHandleDoesNotContainRealName')` must print `ok` for the profiles package.
- `(go test ./app/backend/internal/requests -run TestListsOfPerson)` must print `ok`.
- `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestDeletePerson')` must print `ok` and includes `TestDeletePersonClearsProfiles`.
- `(go test ./app/backend/internal/mediafiles -run 'TestProfileViewUsesFeature10Parts|TestProfileViewOnlyMeAndPrivate|TestProfileViewOwnIDSeesAsOthers|TestProfileViewNeverShowsSignInName')` must print `ok`.
- `(go test ./app/backend/internal/core/database/...)` must print `ok` with the new fork migration.
- `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes|TestOpenAPIGenerated')` must print `ok`.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok`.
- `(go vet ./...)` must exit 0.

The full Go suite needs `make test` with its 25 minute limit. Run it before a release, not in the per-task loop.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/010-citation-checker-and-final-pass/` and `specs/002-holyarrs-design-system/013-maintenance-release-gate/` (shared decisions section 7.78).
- `specs/009-f04-watchlist-and-lists/009-watchlist-read-and-state/` for the watched filter of the Watchlist.
- `specs/010-f05-import-history/005-confirmed-import-job/` for `DeleteListsByImport` and the Undo.
- `specs/006-f01-watched-history/002-fork-migration-series/` for the fork migration runner and `fork_schema_migrations`.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for the list tables. This phase adds `requests.ListsOfPerson` in `requests/lists_of_person.go` and fills `Deps.Lists` from it in `wiring.go`.
- `specs/013-f08-personal-profile/002-profile-tables-cleanup/` and `007-profile-edit-view-api/` for `profile_settings`, which the takeover statements read.
- `specs/015-f10-public-profiles/001-research-public-profiles/research/research.md` for the checked schema, routes and privacy rules.
- `specs/context/decisions/shared-decisions.md` for the fork series, table ownership, delete cleanup and route rules.
- Go 1.27.5 and existing packages only. No new module dependency.
- The skill updates depend on `specs/001-holyarrs-code-skill/003-backend-references/` and `006-backend-and-shared-recipes/` having created the named files.
- `005/fork-feature-commands`: the HolyArrs CLI is groundwork and is built first (shared decision 117).
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a profile route leaks data to a Kid or to a caller while the feature is off, a route snapshot fails after regeneration, or person delete leaves rows in one of the four tables. Revert the phase commit with `git revert <commit>` and regenerate `route-table.txt`, `openapi.json` and `docs/dev/api-routes.md` from the reverted tree. The fork migration stays applied on existing databases as harmless unused tables. If a development database must be clean, stop HolyArrs and restore the pre-update backup made by the fork migration runner. Own plays, lists, scores and favourites are never touched by this phase or its rollback.
<!-- /ANCHOR:rollback -->

---

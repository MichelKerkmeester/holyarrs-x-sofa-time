# Iteration 2: Missing tables, migrations, API routes, permissions and frontend parts

## Focus
Round 2 of 5: "Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?" The iteration designs the feature-10 schema, fork migration files, API route table entries, permission/scope/part/Kid rules, and frontend module/routes/parts. It also resolves the Calendar privacy tension from iteration 1 (F-4). Ambiguous inputs: exact part names and the UI names for new screens are not fixed by the concept file; chosen names are stated below and deferred alternatives are listed under Edge Cases.

## Actions Taken
1. Read state files (`deep-research-config.json`, `deep-research-strategy.md`, last 50 rows of `deep-research-state.jsonl`, `findings-registry.json` summary fields) and the prior synthesis `research.md`.
2. Read the groundwork rules already harvested in `specs/001-holyarrs-code-skill/.../research/lineages/{backend,frontend,build-test-repin}/research.md` and `specs/002-holyarrs-design-system/.../lineages/holyarrs-inventory/research.md` instead of deriving them again.
3. Re-opened code that the schema and route design depends on: module layer and table-owner maps in `tools/structurecheck/allow.go`; route ownership files under `internal/core/parts/`; held features and feature switches; permission, scope and part-owner tables; person deletion cleanup; Kid identity fields; settings and secret storage; outbound breaker and offline mode; metadata service install credential pattern.
4. Inspected Calendar follower code and frontend `followers_hidden` support to resolve F-4; inspected frontend module layer map, route map, settings section map, phone-audit list, i18n tests and package scripts.
5. Checked the planned table names of features 1, 4, 7 and 8 in their research files so feature 10 requests columns/tables from the owning feature instead of redefining them.

## Findings

### F-1: Where the feature lives: one new backend module and one new frontend module
- Backend module name `profiles`, imported through its root package. Place it at backend layer 12: the layer table has layers up to 11 and jumps to `discover` at 13; 12 is free and lets `profiles` import `accounts` (2), `mediafiles` (3), `mediaservers` (8), `requests` (10) and `plugins` (11), and lets `discover` (13) import `profiles` for the Calendar privacy filter. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:13-39] [SOURCE: fork/holyarrs/docs/dev/modules.md:47-63]
- A new module needs a backend folder, a place in the layer order, a line in `wiring.go`, and, if it has screens, `lib/<module>/` and `app/tests/<module>/`. [SOURCE: fork/holyarrs/docs/dev/modules.md:73-75]
- Backend files: `app/backend/internal/profiles/` with `routes.go`, `routes_visibility.go`, `routes_public.go`, `routes_follow.go`, `routes_recommend.go`, `store_visibility.go`, `store_follows.go`, `store_copy.go`, `store_recommend.go`, `service.go`, `publish.go`, `hosted_client.go`, `types.go`, and `*_test.go`. All SQL stays in `store_*.go` files. Table ownership entries go in `app/backend/tools/structurecheck/allow.go` `tableOwner`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-79] [SOURCE: fork/holyarrs/docs/dev/modules.md:73-75]
- Frontend module `app/frontend/src/lib/profiles/` with `index.ts`, `visibility.svelte.ts`, `api.ts`, `types.ts`, and Svelte components. Add `profiles: 10` to `LAYER` and a `ROUTES` entry mapping `routes/profiles` and `routes/settings/profile-visibility` to `profiles`. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:86-108]
- Route part ownership uses the existing `table_*.go` init pattern, e.g. a new `app/backend/internal/core/parts/table_profiles.go` setting every new route to `Core`. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_themes.go:4-14] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_change_match.go:4]
- New module route packages must be added to `routePackages` in `app/backend/cmd/holyarrs/openapi_test.go`, and every new route must be a string literal registration. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:18-21] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go:12-18]

### F-2: Fork migration numbering and file split
- All feature-10 tables belong in the fork migration series, not `migrations/main`. Feature 1 owns `migrations/fork/` and its bookkeeping table; feature 10 adds the next free fork file at build time (never a fixed number, never a main number). [SOURCE: specs/context/decisions/shared-decisions.md:5-14] [SOURCE: specs/context/decisions/shared-decisions.md:16-28]
- Proposed fork files, one per phase that adds tables:
  - `<next>_f10_profiles.sql`: `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`.
  - `<next>_f10_copy.sql`: `public_copy`, `public_outbox`.
  - `<next>_f10_follows.sql`: `profile_follows`, `profile_blocks`, `profile_reports`.
  - `<next>_f10_recommendations.sql`: `profile_recommendations`.
- Every new migration updates `app/backend/tools/structurecheck/testdata/baseline-migrations.txt` through the structure-check `-update` path; `TestMigrationsUnchanged` protects the snapshot. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:71]

### F-3: Local settings schema: visibility, parts, list audiences and hidden titles
- `public_profiles`: `user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`, `handle TEXT NOT NULL UNIQUE COLLATE NOCASE`, `enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0,1))`, `preview_hash TEXT NOT NULL DEFAULT ''`, `preview_at TEXT`, `created_at TEXT NOT NULL`, `updated_at TEXT NOT NULL`. Handle validation in the handler: 3-32 lowercase ASCII letters, digits or `-`. No row exists for a person until they choose to go public; every person starts private. [INFERENCE: based on feature-10.md:14, PR-06, PR-07 and existing SQLite table style in 0066_user_profiles.sql:3-6]
- `public_profile_parts`: `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `part TEXT NOT NULL CHECK (part IN ('profile','watched','ratings','favourites','lists','title_follows'))`, `audience TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone'))`, `updated_at TEXT NOT NULL`, `PRIMARY KEY (user_id, part)`. Index `public_profile_parts_audience ON public_profile_parts(part, audience)`. Missing rows mean `only_me`, so no migration backfill is needed and every part starts closed. [SOURCE: specs/context/holyarrs/concept/feature-10.md:21-23] [SOURCE: specs/context/holyarrs/concept/feature-10.md:127] [INFERENCE: based on existing PRIMARY KEY style in 0066_user_profiles.sql:3-6]
- `public_list_audiences`: `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `list_id INTEGER NOT NULL`, `audience TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone'))`, `updated_at TEXT NOT NULL`, `PRIMARY KEY (user_id, list_id)`. Feature 4 owns the list tables; feature 10 stores no list name or items, validates ownership through feature 4's service, and requests a stable `user_lists.id` and a cleanup hook from feature 4. [SOURCE: specs/context/decisions/shared-decisions.md:16-28]
- `public_profile_hidden_titles`: `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `kind TEXT NOT NULL CHECK (kind IN ('movie','show'))`, `tmdb_id TEXT NOT NULL DEFAULT ''`, `ref TEXT NOT NULL DEFAULT ''`, `hidden_at TEXT NOT NULL`, `PRIMARY KEY (user_id, kind, tmdb_id, ref)`, `CHECK (tmdb_id <> '' OR ref <> '')`. It uses the same title key shape as feature 1's `user_plays` (`kind`, `tmdb_id`, `ref`). [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:26-45]
- `public_profile_parts.part` values map to owning features: `profile` = handle, display name and avatar; `watched` = feature 1 plays; `ratings` = feature 7 ratings; `favourites` = feature 8 favourites; `lists` = feature 4 lists; `title_follows` = existing title follows used by Calendar. No table defines comments, reactions or like counts. [SOURCE: specs/context/decisions/shared-decisions.md:16-28] [SOURCE: specs/context/holyarrs/concept/feature-10.md:129]

### F-4: Hosted copy and outbound queue schema
- `public_copy`: `id INTEGER PRIMARY KEY`, `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `scope TEXT NOT NULL CHECK (scope IN ('profile','list'))`, `list_id INTEGER NOT NULL DEFAULT 0`, `snapshot_json TEXT NOT NULL CHECK (json_valid(snapshot_json))`, `remote_id TEXT NOT NULL DEFAULT ''`, `published_at TEXT NOT NULL`, `updated_at TEXT NOT NULL`, `UNIQUE (user_id, scope, list_id)`. The snapshot holds only the fields that left the server, so preview and publish compare deterministically. [INFERENCE: based on PR-10, PR-11, PR-17 and `user_views` json_valid style at 0115_user_views.sql:4-9]
- `public_outbox`: `id INTEGER PRIMARY KEY`, `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `op TEXT NOT NULL CHECK (op IN ('publish','delete'))`, `scope TEXT NOT NULL CHECK (scope IN ('profile','list'))`, `list_id INTEGER NOT NULL DEFAULT 0`, `payload_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload_json))`, `state TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','sending','done','failed'))`, `attempts INTEGER NOT NULL DEFAULT 0`, `last_error TEXT NOT NULL DEFAULT ''`, `created_at TEXT NOT NULL`, `updated_at TEXT NOT NULL`; index `public_outbox_state ON public_outbox(state, id)`. Queued deletes survive offline mode and a restart. [INFERENCE: based on PR-04 and `core/outbound` offline behavior at offline.go:12-23]
- Hosted calls use `core/outbound`: `Target{Kind, Identity}` identifies the endpoint without keeping credentials, `Begin(ctx, target)` admits one operation, and `Finish(outcome)` records success or failure. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:52-58] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:126-129] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:235-237]
- Offline mode refuses HolyArrs hosts when `HOLYARRS_OFFLINE` is on; the publisher must treat that as a retryable refusal and leave the outbox row queued, not lose the delete. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/offline.go:12-23]
- Store the new hosted-service install credential like the metadata service credential: encrypted in the settings table through `secrets.Vault.SetSetting`, under group `links` with a new key `profiles_service_installation_token`; never exported or shown. [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted_service.go:22-24] [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted_service.go:170-175] [SOURCE: fork/holyarrs/app/backend/internal/core/secrets/secrets.go:413-416]
- The hosted service is external to the fork; the fork adds no inbound public route. The home server registers and publishes with outbound HTTPS, and its signed-in frontend reads remote profiles through the local API, which fetches the hosted copy outbound. [SOURCE: fork/holyarrs/app/backend/internal/accounts/funnel.go:39-49] [SOURCE: fork/holyarrs/docs/run/outside-hosts.md:16-34] [INFERENCE: based on iteration 1's outbound-only direction]

### F-5: Follow, block, report and recommendation schema
- `profile_follows`: `follower_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `followed_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `state TEXT NOT NULL CHECK (state IN ('pending','approved','declined'))`, `created_at TEXT NOT NULL`, `decided_at TEXT`, `PRIMARY KEY (follower_user_id, followed_user_id)`, `CHECK (follower_user_id <> followed_user_id)`, index `profile_follows_target ON profile_follows(followed_user_id, state)`. [INFERENCE: based on PR-13 and existing follows key style at 0053_follows.sql:4-9]
- `profile_blocks`: `blocker_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `blocked_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `created_at TEXT NOT NULL`, `PRIMARY KEY (blocker_user_id, blocked_user_id)`, `CHECK (blocker_user_id <> blocked_user_id)`.
- `profile_reports`: `id INTEGER PRIMARY KEY`, `reporter_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `reported_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `reason TEXT NOT NULL CHECK (reason IN ('impersonation','spam','harassment','other'))`, `created_at TEXT NOT NULL`, `resolved_at TEXT`. There is no free-text body column, matching the no-comments/no-reactions rule. [SOURCE: specs/context/holyarrs/concept/feature-10.md:129]
- `profile_recommendations`: `id INTEGER PRIMARY KEY`, `from_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `to_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `kind TEXT NOT NULL CHECK (kind IN ('movie','show'))`, `tmdb_id TEXT NOT NULL CHECK (tmdb_id <> '')`, `created_at TEXT NOT NULL`, `seen_at TEXT`, `UNIQUE (from_user_id, to_user_id, kind, tmdb_id)`, index `profile_recommendations_to ON profile_recommendations(to_user_id, created_at DESC)`. No message column. [SOURCE: specs/context/holyarrs/concept/feature-10.md:85-90]

### F-6: Deletion cleanup must delete both directions and keep hosted deletion
- `removePersonRow` loops over explicit `DELETE` statements and then soft-disables the `users` row with an `UPDATE`; it does not delete the `users` row, so `ON DELETE CASCADE` does not fire. Every feature-10 table must be deleted explicitly. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72]
- Add statements for `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`, `public_copy` by `user_id`; for `profile_follows` by both `follower_user_id` and `followed_user_id`; for `profile_blocks` by both `blocker_user_id` and `blocked_user_id`; for `profile_reports` by both `reporter_user_id` and `reported_user_id`; for `profile_recommendations` by both `from_user_id` and `to_user_id`; and for `public_outbox` by `user_id` only after the delete operation is handled. [SOURCE: specs/context/decisions/shared-decisions.md:30-35] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:45-64]
- Person removal must queue or perform the hosted delete for any `public_copy` before removing the outbox rows; otherwise a deleted person's page stays online. Test `TestDeletedPersonRemovesHostedCopy`.

### F-7: Local visibility and profile API routes
All route strings below are new registrations in `profiles` except the two settings routes (also in `profiles`); every one needs an entry in `RoutePerms`, and every GET needs an explicit entry in `ReadRoutes` or `RouteScopes`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:12] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:236-259]

| Route | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `GET /api/v1/my/profile-visibility` | `NeedSelf` | `ReadRoutes` (read) | `Core` | 200 with `can_publish:false`; no handle/publish fields |
| `GET /api/v1/my/profile-visibility/handle/suggestion` | `NeedSelf` | `ReadRoutes` (read) | `Core` | 403 |
| `PUT /api/v1/my/profile-visibility/handle` | `NeedSelf` | write | `Core` | 403 |
| `PUT /api/v1/my/profile-visibility/parts/{part}` | `NeedSelf` | write | `Core` | 403 |
| `PUT /api/v1/my/profile-visibility/lists/{list_id}` | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility` | `NeedSelf` | write | `Core` | 403 |
| `GET /api/v1/settings/profile-visibility` | `NeedOwner` | admin (default) | `Core` | owner only |
| `PUT /api/v1/settings/profile-visibility` | `NeedOwner` | admin (default) | `Core` | owner only |
| `GET /api/v1/my/profile-visibility/preview` | `NeedSelf` | `ReadRoutes` (read) | `Core` | 403 |
| `POST /api/v1/my/profile-visibility/publish` | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility/public-copy` | `NeedSelf` | write | `Core` | 403 |
| `GET /api/v1/profiles` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | profiles list only `profile` opened to this server/everyone; no age data |
| `GET /api/v1/profiles/{handle}` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | opened parts only; title rows filtered by Kid max rating |
| `GET /api/v1/profiles/{handle}/lists` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | opened lists only; title cards filtered by Kid max rating |
| `GET /api/v1/profiles/{handle}/lists/{list_id}` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | opened list only; title cards filtered by Kid max rating |
| `GET /api/v1/profiles/find` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | local overlap computed with viewer's allowed titles only |

- `NeedSelf` is open even to someone who must still turn on two-factor sign-in; `NeedSignedIn` is any signed-in person; `NeedOwner` is the owner only. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:41-49]
- If a GET is missing from both `ReadRoutes` and `RouteScopes`, `RouteScope` fails closed to admin; mutation routes default to write, and routes whose permission is `NeedUsers` or `NeedOwner` default to admin. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:240-258]
- The owner feature switch is stored in the existing settings table under group `this_app`, key `public_profiles` (`"on"`/`"off"`, default `"on"` after release); group names are constrained in SQL, so this avoids a settings-schema change. [SOURCE: fork/holyarrs/app/backend/internal/core/database/settings.go:59-77] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql:4-14]
- Every new route must be listed in `parts/table_profiles.go` or `TestEveryRouteHasAPart` fails. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go:557-578]

### F-8: Follow, request, report and maker routes
| Route | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `POST /api/v1/profiles/{handle}/follow` | `NeedSignedIn` | write | `Core` | 403 |
| `DELETE /api/v1/profiles/{handle}/follow` | `NeedSignedIn` | write | `Core` | 403 |
| `GET /api/v1/my/profile-visibility/requests` | `NeedSelf` | `ReadRoutes` (read) | `Core` | 403 |
| `POST /api/v1/my/profile-visibility/requests/{user_id}/approve` | `NeedSelf` | write | `Core` | 403 |
| `POST /api/v1/my/profile-visibility/requests/{user_id}/decline` | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility/followers/{user_id}` | `NeedSelf` | write | `Core` | 403 |
| `GET /api/v1/my/profile-visibility/blocks` | `NeedSelf` | `ReadRoutes` (read) | `Core` | 403 |
| `PUT /api/v1/my/profile-visibility/blocks/{user_id}` | `NeedSelf` | write | `Core` | 403 |
| `DELETE /api/v1/my/profile-visibility/blocks/{user_id}` | `NeedSelf` | write | `Core` | 403 |
| `POST /api/v1/profiles/reports` | `NeedSignedIn` | write | `Core` | allowed; no title data |
| `GET /api/v1/profiles/following` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | title rows filtered by Kid max rating; unreached episodes hidden |
| `GET /api/v1/profiles/following/lists` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | list title cards filtered by Kid max rating |
| `POST /api/v1/profiles/recommend` | `NeedSignedIn` | write | `Core` | 403 |
| `GET /api/v1/my/recommendations` | `NeedSelf` | `ReadRoutes` (read) | `Core` | 403 |
| `GET /api/v1/makers/{login}` | `NeedSignedIn` | `ReadRoutes` (read) | `Core` | allowed; plugin/theme metadata only |

- Kid identity is `Caller.MaxRating != ""`; Kid accounts are member-role accounts with an age-rating limit. New `/my` and profile handlers must enforce Kid rules themselves because `KidGate` only wraps title routes. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78] [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:91-115]
- The maker route belongs in `plugins` (not `profiles`): it reads plugin manifests and theme files already owned by `plugins`; adding it there avoids a second module touching another module's tables. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:37] [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:97-98]
- An owner switch off must make all profile routes return 404 with code `feature_off`, hide the screens, and queue deletes for existing public copies. Put the check in one middleware/helper used by every handler so tests can cover all routes in one place.

### F-9: Calendar privacy tension F-4 is resolved by gating follower names on `title_follows`
- Current code: `calendarFollows` returns every non-disabled follower's `id`, `name` and avatar; the row carries only `followers`, no hidden count. `GET /api/v1/calendar` is `NeedSignedIn`. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:232-242] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:350-388] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:473]
- Frontend already understands `followers_hidden`: the calendar type has `followers_hidden?: number` and `followerNames` turns hidden people into "and N others", while `FollowWho` says "People the reader may not see are only counted." The backend simply never sets it. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/types-system.ts:98-100] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:381-387] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte:7-10]
- Selected resolution: add `title_follows` to the part enum with default `only_me`. In `calendarFollows`, always show the viewer (`me:true`); show another follower's name/avatar only when their `title_follows` audience is `this_server`, `everyone`, or `followers` and the viewer is an approved follower of that person. Count all other non-disabled followers in `followers_hidden`. Add `FollowersHidden int \`json:"followers_hidden,omitempty"\`` to `calendarRow` and set it in the result loop. [INFERENCE: based on calendar.go:350-388, FollowWho.svelte:7-10 and PR-06/PR-08 in feature-10.md:21-23]
- This deliberately changes existing Calendar display until people open the part: default Calendar answers show "You and N others" instead of names. This satisfies "Private is the normal state" and "Every part starts at Only me"; leaving Calendar untouched is rejected as contradicting those fixed rules. Edit only `discover/calendar.go` (and its tests) upstream; read visibility through the `profiles` module interface. [SOURCE: specs/context/holyarrs/concept/feature-10.md:21-23] [SOURCE: specs/context/holyarrs/concept/feature-10.md:125]
- Test to add: `TestCalendarFollowerHiddenWhenPrivate` in `app/backend/internal/discover`: two signed-in users follow the same title; default shows only self plus `followers_hidden: 1`; after the other opens `title_follows` to `this_server`, their name appears; after switching back to `only_me`, it disappears again.

### F-10: Frontend module, routes, parts and files to edit
- New module `app/frontend/src/lib/profiles/` exports all parts through `index.ts`. State lives in `visibility.svelte.ts` using exported `$state` plus mutators or a `createX()` factory, matching current stores. [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:22-28]
- New routes (all under `src/routes/`):
  - `settings/profile-visibility/+page.svelte` (Phase 1: s-lvl, s-on, s-setp, local s-off; also owner switch card for owner)
  - `settings/profile-visibility/preview/+page.svelte` (Phase 5: s-prev)
  - `settings/profile-visibility/requests/+page.svelte` (Phase 6: s-reqs)
  - `profiles/[handle]/+page.svelte` (Phase 2 local, Phase 5 public/remote: s-pub; follow button is s-priv in Phase 6)
  - `profiles/[handle]/lists/[list_id]/+page.svelte` (Phase 4: s-plist)
  - `profiles/find/+page.svelte` (Phase 5: s-find)
  - `profiles/following/+page.svelte` (Phase 6: s-feed)
  - `profiles/following/lists/+page.svelte` (Phase 6: s-lists)
  - `add-ons/makers/[login]/+page.svelte` (Phase 3: s-plug; mapped to `plugins` in `ROUTES`)
- New Svelte parts in `lib/profiles/`: `VisibilityCard.svelte`, `HandleField.svelte`, `AudiencePicker.svelte`, `PreviewLeaves.svelte`, `ProfileHeader.svelte`, `PersonFollowButton.svelte`, `FollowRequests.svelte`, `FollowingFeed.svelte`, `PeopleOnTitle.svelte`, `FindPeople.svelte`, `PublicList.svelte`, `RecommendSheet.svelte`, `BlockReportMenu.svelte`, `HideTitleButton.svelte`. Reuse existing `lib/ui` parts: `Avatar`, `Badge`, `Button`, `Chip`, `Confirm`, `EmptyState`, `Field`, `FormActions`, `Menu`, `PageHeader`, `PersonCircle`, `PosterCard`, `ProgressBar`, `SegmentedControl`, `SettingRow`, `SettingsCard`, `Sheet`. [SOURCE: specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:256-346]
- No new design tokens: use the existing CSS variables in `src/lib/core/tokens.css`; every value comes from tokens. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:1-5]
- Files to edit on the frontend (minimal upstream edits):
  - `src/structure-graph.ts`: add `profiles: 10` to `LAYER`; add `ROUTES` entries for `routes/profiles` and `routes/settings/profile-visibility` mapped to `profiles`; add maker route under the existing `plugins` pattern.
  - `src/lib/core/settings.ts`: add a `profile` group section row for `/settings/profile-visibility` (need `self`). [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-94]
  - `src/routes/(frame)/nav.ts`: add Following and Find people entries under the `yours` section, linking to `/profiles/following` and `/profiles/find` with `need: null`. [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:97-105]
  - `src/lib/core/i18n/messages/en/profiles.json` (new message file); every `t()` key must exist in English or `i18n.test.ts` fails. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.test.ts:37-42]
  - `app/tests/whole-app/phone-audit.spec.ts`: add new pages to `pages` or `notAudited`; the coverage test fails for new pages missing from both. [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:14-58]
  - `app/frontend/playwright.config.ts`: add a `profiles` project with `testMatch: '**/profiles/**/*.spec.ts'` and new tests under `app/tests/profiles/`. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:40-54]
  - `lib/discover/TitlePage.svelte` route seam: the title page route (`routes/title/[kind]/[tmdb]/+page.svelte`) imports both `discover` and `profiles` and passes `PeopleOnTitle` and `HideTitleButton` as snippet props; `discover` (layer 9) must not import `profiles` (layer 10). [SOURCE: fork/holyarrs/docs/dev/modules.md:65] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33]
- Do not add a file to `lib/core`: `structure.test.ts` caps `lib/core` at 41 code files. Keep new helpers inside `lib/profiles/`. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:4-5]

### F-11: Maker page (Phase 3) needs no new table
- Plugin manifests expose `author` and `developers` GitHub logins; themes expose an optional `github` login. There is no verified GitHub account link in 1.4.22: `sso_links.kind` allows only `oidc` and `forward_auth`, so a blue verified mark needs a new GitHub sign-in flow and should be left out until that exists. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0041_sso_links.sql:2-10] [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:81-84]
- Phase 3 builds `GET /api/v1/makers/{login}` in `plugins` from existing signed plugin and theme data; no migration, no new table, no user association. Reference the concept's "if they made one" as an open follow-up; maker name links to `/add-ons/makers/[login]` only when the login is in the existing lists. [SOURCE: specs/context/holyarrs/concept/feature-10.md:115-122]

### F-12: Names, banned words and message copy
- Backend and frontend banned words include `Monitored`, `Activity`, `Wanted`, `Cutoff`, `Quality Profile`, `Root Folder`, `Download Client`, `Interactive Search`, `Manual Import`, `Grabbed`, `Connections`, `Discover`, `Collections`, `Series`. Do not use any in route names, Go identifiers, message keys or visible copy. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:12-15] [SOURCE: fork/holyarrs/app/frontend/scripts/check-words.mjs:6-9]
- Use "Following", "Find people", "Public profile", "Requests" and "New plays" (not "activity"); message keys use namespace `profiles.*` and avoid the banned words. [SOURCE: fork/holyarrs/app/frontend/scripts/check-words.mjs:2-6] [SOURCE: specs/context/holyarrs/concept/feature-10.md:166]

### F-13: Tests and generated files for every phase
- Backend test commands: `go test ./app/backend/internal/profiles/...`, `go test ./app/backend/internal/discover/...`, `go test ./app/backend/internal/accounts/...`, `go test -tags structure ./app/backend/tools/structurecheck`, `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes|TestOpenAPIGenerated'`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go:561] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go:18] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:124]
- Snapshot updates after a migration or route change: `go test -tags structure ./app/backend/tools/structurecheck -update` for `baseline-migrations.txt` and `route-table.txt`; `go generate ./app/backend/cmd/holyarrs` for `openapi.json`; `go run ./app/backend/tools/apidoc` for `docs/dev/api-routes.md`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:71] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:152] [SOURCE: fork/holyarrs/docs/dev/modules.md:71]
- Frontend commands: `npm --prefix app/frontend run build` before Go/e2e (runs `check-words.mjs` and embeds dist), `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test`, `npm --prefix app/frontend run e2e -- --project=profiles`, and `npm --prefix app/frontend run test:e2e:phone-audit`. [SOURCE: fork/holyarrs/app/frontend/package.json:8-17]
- GET scope gate test: `TestEveryGETHasAnExplicitScope` in `app/backend/internal/accounts/scope_closed_test.go`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go:43]

### F-14: Phase-order changes from iteration 1
- Phase 1 creates four local tables, not just two; Phase 2 includes the Calendar F-4 edit and test; Phase 3 (maker page) uses `plugins` and no table; Phase 4 adds `public_copy`/`public_outbox`; Phase 6 adds follows/blocks/reports; Phase 7 adds recommendations. All 16 concept screens remain in scope, with exact routes listed in F-10. [INFERENCE: based on F-1 through F-13 and the 16 screen slugs in feature-10.md:9-122]

## Questions Answered
- "Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?" — answered with exact table definitions (F-3 to F-5), fork file split (F-2), full route tables with permission/scope/part owner/Kid rule (F-7, F-8), frontend module/routes/parts/edits (F-10) and F-4 Calendar resolution (F-9).

## Questions Remaining
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need? (Round 3 focus)
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release? (Round 4 focus)
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks? (Round 5 focus)

## Recommended Next Focus
Round 3 should map dependencies and the smallest useful version: Feature 1 `user_plays`/import provenance, Feature 4 `user_lists` IDs/sharing, Feature 7 ratings, Feature 8 favourites/profile settings; screen-by-screen data needs; and the open choice list (handle format, part vocabulary, GitHub verification mark, encryption for follower-only data, hosted service ownership, and whether Kids may read public profiles or only have no profile of their own).

## Ruled Out
- Leaving Calendar follower names ungated while calling private the default: rejected because it conflicts with PR-06 and PR-08. [SOURCE: specs/context/holyarrs/concept/feature-10.md:21-23] [SOURCE: specs/context/holyarrs/concept/feature-10.md:125]
- Reusing `user_views` for profile visibility: rejected because `user_views` stores short per-page JSON view picks with a 256-byte limit and arbitrary client-chosen names, not audience rows with unique constraints or server-enforced visibility. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:15-34]
- Adding main-series migration numbers for feature 10: rejected by the shared migration decision. [SOURCE: specs/context/decisions/shared-decisions.md:7-14]

## Dead Ends
- Searching for an existing GitHub verification table or identity link: none exists; `sso_links.kind` allows only `oidc` and `forward_auth`. Blue verified maker mark deferred until a GitHub sign-in flow exists. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0041_sso_links.sql:3]
- Reusing `lib/discover/FollowWho.svelte` for person follows: it renders title followers from Calendar, not person-follow state; only its hidden-count pattern is reused. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte:7-10]

## Edge Cases
- Ambiguous input: part vocabulary and UI copy names are not fixed by the concept file. Selected six parts (`profile`, `watched`, `ratings`, `favourites`, `lists`, `title_follows`); deferred alternative is adding more parts later as new table rows, which is additive. Screen routes selected above; labels deferred to Round 3/5.
- Contradictory evidence: Calendar currently exposes follower names while the concept says private is the normal state. Resolved in F-9 by filtering names and using the existing `followers_hidden` frontend field.
- Missing dependencies: Feature 1's fork migration series and `user_plays` tables do not exist in 1.4.22; Feature 4's list tables and Feature 8's favourites/settings are not built; hosted profiles service does not exist. All are named as dependencies/requests, not assumed.
- Partial success: none in this iteration; all code checks and decisions completed from opened files.

## Sources Consulted
- `specs/context/holyarrs/concept/feature-10.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md`
- `specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md`
- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md`
- `specs/011-f08-personal-profile/001-research-personal-profile/research/research.md`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go`
- `fork/holyarrs/app/backend/internal/core/startup/feature.go`
- `fork/holyarrs/app/backend/internal/core/startup/held_features.go`
- `fork/holyarrs/app/backend/internal/core/parts/table.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_themes.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_change_match.go`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go`
- `fork/holyarrs/app/backend/internal/core/webserver/caller.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go`
- `fork/holyarrs/app/backend/internal/accounts/users.go`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`
- `fork/holyarrs/app/backend/internal/accounts/saved_views.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go`
- `fork/holyarrs/app/backend/internal/core/database/settings.go`
- `fork/holyarrs/app/backend/internal/core/database/rows.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0041_sso_links.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql`
- `fork/holyarrs/app/backend/internal/core/outbound/outbound.go`
- `fork/holyarrs/app/backend/internal/core/outbound/offline.go`
- `fork/holyarrs/app/backend/internal/core/secrets/secrets.go`
- `fork/holyarrs/app/backend/internal/metadata/hosted.go`
- `fork/holyarrs/app/backend/internal/metadata/hosted_service.go`
- `fork/holyarrs/app/backend/internal/discover/calendar.go`
- `fork/holyarrs/app/backend/internal/plugins/manifest.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go`
- `fork/holyarrs/app/frontend/scripts/check-words.mjs`
- `fork/holyarrs/app/frontend/src/structure-graph.ts`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts`
- `fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.test.ts`
- `fork/holyarrs/app/frontend/src/lib/core/tokens.css`
- `fork/holyarrs/app/frontend/src/lib/core/structure.test.ts`
- `fork/holyarrs/app/frontend/src/lib/core/types-system.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte`
- `fork/holyarrs/app/frontend/playwright.config.ts`
- `fork/holyarrs/app/frontend/package.json`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- `fork/holyarrs/docs/dev/modules.md`
- `fork/holyarrs/docs/run/outside-hosts.md`

## Assessment
- New information ratio: 0.89
- Questions addressed: question 2 (tables, columns, migrations, routes, permissions, frontend parts)
- Questions answered: question 2

## Reflection
- What worked and why: reading the exact ownership/permission/route tables and the existing `followers_hidden` frontend field turned the Calendar tension into a small, reversible design that needs one backend edit; the groundwork lineage files supplied exact test, module, scope and banned-word rules without rediscovery.
- What did not work and why: the pre-existing `followers_hidden` field looked like backend support at first, but `calendarFollows` never writes it and no backend file mentions it, so the fix is a new backend field plus logic, not a frontend rewrite.
- What I would do differently: verify feature 4/7/8 exact table names from later iterations before final phase file lists; their research files are still drafts and could rename `user_lists`/`user_ratings`.

## Recommended Next Focus (for reducer)
Round 3: dependencies and the smallest useful version, screen-by-screen data needs, and the open choices listed above. Do not open with `Close F-<n>-<n>`.

# Iteration 2: Missing tables, columns, migrations, API routes, permissions and frontend parts

## Focus
Answer key question 2 and settle the two open choices carried from iteration 1: where profile visibility is stored, and how the favourites table keys titles that are not in the Library. Scope: exact table and column names, types, keys, owner module, migration placement, API routes, permissions, API-key scopes, part owners, Kid rules, and the frontend routes, modules, parts, messages and tests that are missing. Source: HolyArrs 1.4.22 in `fork/holyarrs`, plus the groundwork research in `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{backend,frontend}/research.md`, `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`, feature 1's research packet, and feature 10's research packet.

## Actions Taken
1. Read state: `deep-research-config.json`, `deep-research-state.jsonl` tail, `deep-research-strategy.md`, `findings-registry.json` keys, `iterations/iteration-001.md`, `deltas/iter-001.jsonl`, `research.md`, `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-08.md`, plus the relevant parts of `feature-02.md` and `feature-10.md`.
2. Checked the current schema and route/parts tables: migrations `0054`, `0060`, `0066`, `0115`, `0191`, `0154`; `accounts/store_profiles.go`, `routes_profile.go`, `saved_views.go`, `avatars.go`, `store_delete_person.go`, `scopes.go`, `scope_routes.go`, `kid_max.go`; `mediafiles/kid.go`, `routes.go`; `requests/routes_follows.go`, `store_follows_tmdb.go`, `follows_tmdb.go`; `core/parts/table.go`, `table_screens.go`; `core/startup/parts.go`; `core/webserver/perms.go`; `cmd/holyarrs/openapi_test.go`.
3. Checked structure and test rules: `tools/structurecheck/allow.go`, `modules_test.go`, `testdata/sql-outside-store.txt`, `docs/dev/testing.md`, and the backend and frontend groundwork research.
4. Checked the frontend surface: `lib/accounts/profile.svelte.ts`, `profile.ts`, `index.ts`, `Account.svelte`, `lib/core/settings.ts`, `routes/(frame)/nav.ts`, `routes/+layout.svelte`, `src/structure-graph.ts`, `lib/core/structure.test.ts`, `tests/whole-app/phone-audit.spec.ts`, `playwright.config.ts`, `lib/mediafiles/watched*.ts`, `messages/en/accounts.json`, and the design-system inventory.
5. Checked feature 1's key rule (`user_plays` and `user_unwatched`) and feature 10's expected read-only dependency on feature 8's profile settings.

## Findings

1. **Favourites table, final shape and owner.** Create `favourites` in the fork migration series, owned by `mediafiles`, not `accounts` and not `requests`:
   - `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   - `kind TEXT NOT NULL CHECK (kind IN ('movie','show'))`
   - `tmdb_id TEXT NOT NULL DEFAULT ''`
   - `ref TEXT NOT NULL DEFAULT ''` (for example `tvmaze:82`)
   - `created_at TEXT NOT NULL`
   - `PRIMARY KEY (user_id, kind, tmdb_id, ref)`
   - `CHECK (tmdb_id <> '' OR ref <> '')`
   - index `favourites_title ON favourites(kind, tmdb_id, ref)` and `favourites_user ON favourites(user_id, created_at DESC)`
   [INFERENCE: based on `0054_tmdb_follows.sql:4-10` for the TMDB-key pattern, feature 1's `user_plays` key rule at `specs/004-f01-watched-history/001-research-watched-history/research/research.md:33-45`, and `specs/context/decisions/shared-decisions.md:32` that shows without a TMDB id follow feature 1's answer] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:4-10] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql:12-22] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:33-45]

2. **Why `mediafiles` owns `favourites`.** `TestTableOwnership` rejects any new store file that names a table owned by another package; `accounts` is layer 2 and cannot import `mediafiles` (layer 3), and a favourites list must resolve `titles` rows, read ratings and apply Kid limits. `mediafiles` already owns `titles`, has the `titles_tmdb`, `titles_tvdb`, `titles_tvmaze` and `titles_imdb` expression indexes, and has `KidMax`, `TitleAllowed`, `LookupRating` and `KidAllowed` on its handlers. `accounts` stays the owner of `profile_settings` and `user_covers`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:218-231] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql:36-40] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:33-45] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:155-186] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:188-230] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:44-46]

3. **Profile settings table, final shape.** Create `profile_settings` owned by `accounts`:
   - `user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`
   - `visibility TEXT NOT NULL DEFAULT 'nobody' CHECK (visibility IN ('nobody','members'))`
   - `show_favourites INTEGER NOT NULL DEFAULT 0 CHECK (show_favourites IN (0,1))`
   - `show_shows INTEGER NOT NULL DEFAULT 0 CHECK (show_shows IN (0,1))`
   - `show_totals INTEGER NOT NULL DEFAULT 0 CHECK (show_totals IN (0,1))`
   - `updated_at TEXT NOT NULL DEFAULT ''`
   Defaults mean no other person sees anything until the person turns visibility on. `show_shows` and `show_totals` are stored now for feature 8's later edit screen and feature 10's read, but the first other-person endpoint honours only `show_favourites` (the concept's "See it as others do" shows only favourites and shared lists). [INFERENCE: based on the concept's privacy rules at `specs/context/holyarrs/concept/feature-08.md:69-75` and shared decisions `specs/context/decisions/shared-decisions.md:25-28`] [SOURCE: specs/context/holyarrs/concept/feature-08.md:69-75]

4. **Cover table, final shape.** Create `user_covers` owned by `accounts`, mirroring `user_avatars`: `user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`, `jpeg BLOB NOT NULL`, `etag TEXT NOT NULL`, `updated_at TEXT NOT NULL`. The upload route reuses the avatar decode limits (`avatarMaxUpload = 5 MiB`, `avatarMaxSide = 8000`, `avatarMaxPixels = 25e6`) and stores a server-cropped JPEG; the exact crop ratio is a UI detail left open (16:9 is the default). [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:26-31] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:3-8] [INFERENCE: based on `0098`/`0206` profile style and the concept's cover field at `specs/context/holyarrs/concept/feature-08.md:36-41`]

5. **Open choice settled: visibility lives in a new fork table, not `user_views` and not an upstream column.** `user_views` only accepts names in the closed `viewNames` allowlist, compacts each value to at most 256 bytes, and silently drops unknown names, bad JSON or long values, so a bad visibility write would be a silent no-op with no SQL constraints. Adding columns to upstream `user_profiles` is repin-risky and contradicts the preference for new files over upstream edits. `profile_settings` gives CHECK constraints, one-row reads, and an exported `accounts` function for feature 10 without editing an upstream table. The own profile API becomes additive: `GET /api/v1/my/profile` gains `cover`, `visibility`, `show_favourites`, `show_shows`, `show_totals`; a new `PUT /api/v1/my/profile-settings` writes them. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:20-45] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:57-64] [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:82-107] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:3-6] [SOURCE: specs/context/decisions/shared-decisions.md:37]

6. **Open choice settled: favourites key includes `ref`, and out-of-Library titles stay keyed by kind + TMDB id/ref.** The concept's four-column key `(user_id, kind, tmdb_id, created_at)` cannot store a show that has no TMDB id; feature 1's answer for those shows is `ref` such as `tvmaze:82` and a check that at least one of `tmdb_id` or `ref` is non-empty. `mediafiles` resolves a row to a Library title through `titles.kind` plus `json_extract(source_ids, '$.tmdb')` (or the matching source key), marks `in_library: false` when no non-removed Library title matches, and leaves the row intact when a title leaves the Library. No `title_id` column is stored, so match changes need no extra cleanup in `ForgetMatchTx`. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:33-45] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql:36-40] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:14-24]

7. **Migration file rule and a cross-spec conflict.** All fork tables live under `fork/holyarrs/app/backend/internal/core/database/migrations/fork/`, booked in `fork_schema_migrations`; feature 1 Phase 0 creates `0001_fork_schema.sql` and feature 1 Phase 1 creates `0002_user_plays.sql`. Feature 8 adds one migration named with the next free integer at build time, suggested `NNNN_f08_profile.sql` (do not reserve a number across specs), containing `favourites`, `profile_settings` and `user_covers`. Feature 10's draft names `0001_f10_public_profiles.sql`, which collides with feature 1's `0001_fork_schema.sql`; that draft conflicts with feature 1 and shared decisions, and feature 10 must take the next free number when built. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:24] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:100-101] [SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:140] [SOURCE: specs/context/decisions/shared-decisions.md:7-14]

8. **Favourites API routes, permissions, scopes, part and Kid rules.**
   - `GET /api/v1/my/favourites`: `NeedSignedIn`, scope `read` by listing it in `ReadRoutes`, part owner `Media`, returns `{favourites:[...]}` for the signed-in person; Kid rule: filter each favourite through `KidMax(r)` over kind/rating and hidden parts, and for an out-of-Library title look up the rating; titles above the limit, without a rating, or in a hidden part are omitted without deleting the row.
   - `PUT /api/v1/my/favourites`: `NeedSignedIn`, scope `write` (the default for non-GET), part owner `Media`, body `{kind, tmdb_id?, ref?}`; validates `kind` in `movie|show` and the id (positive number like `tmdbIDOK` or `source:id` ref), checks the Kid limit before insert, inserts `ON CONFLICT DO NOTHING`, returns the new state. Part owner `Media` follows `/my/watched` and `/my/follows`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:305-322] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315-327] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:524-525] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:776] [SOURCE: fork/holyarrs/app/backend/internal/core/startup/parts.go:17-22] [SOURCE: fork/holyarrs/app/backend/internal/requests/follows_tmdb.go:23-26] [SOURCE: fork/holyarrs/app/backend/internal/requests/store_follows_tmdb.go:5-16] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:188-230]
   - `DELETE /api/v1/my/favourites`: `NeedSignedIn`, scope `write`, part owner `Media`, body `{kind, tmdb_id?, ref?}`; deletes only the signed-in person's row; a Kid may always remove their own favourite. [INFERENCE: based on the route pattern and per-person isolation in `accounts/saved_views.go:66-113`]

9. **Other-person profile route: use `/api/v1/users/{id}/profile`, not `/api/v1/people/{id}/profile`.** `/api/v1/people/{id}` is already the TMDB person route (`discover/people.go:22-30`) and the matching frontend screen `/people/[id]` is a TMDB filmography page. The account-id path matches `GET /api/v1/users/{id}/avatar` and the frontend gets the matching screen `/profile/[id]` (own page `/profile`). Route details: `NeedSignedIn`, scope `read` via `ReadRoutes`, part owner `Core`, registered from `mediafiles` (layer 3 can call exported `accounts` functions for name, avatar and settings, and read its own favourites). Kid rule: answer 404 when the viewer is a Kid or the target is a Kid; the concept says a Kid's page is not visible to other members. For other viewers, return 404 when target visibility is `nobody`; when `members`, return only `id`, `name`, `avatar`, `cover`, and favourites when `show_favourites = 1` (further filtered by the viewer's Kid rule). For the target viewing their own id, return 200 with `visible` false/true so "See it as others do" can render the same answer. [SOURCE: fork/holyarrs/app/backend/internal/discover/people.go:22-30] [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:41-45] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:192-194] [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14-23] [SOURCE: specs/context/holyarrs/concept/feature-08.md:36-48] [SOURCE: specs/context/holyarrs/concept/feature-08.md:78-84]

10. **Profile settings, cover and extended profile routes.**
    - `PUT /api/v1/my/profile-settings`: `NeedSignedIn`, scope `write`, part owner `Core`, body `{visibility, show_favourites, show_shows, show_totals}` with exact enum/boolean validation; Kid accounts may not set `visibility` to `members` (400), and the read side still hides a Kid target. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:40-50] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:305-310]
    - `GET /api/v1/my/profile`: existing route, keep `NeedSignedIn` and the `ReadRoutes` entry, add `cover` and the four settings fields; existing fields `display_name`, `username`, `language`, `opens_on` stay and are never renamed. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:16-21] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:312-315]
    - `PUT /api/v1/account/cover` and `DELETE /api/v1/account/cover`: `NeedSelf` (same as avatar upload), scope `write`, part owner `Core`; `GET /api/v1/users/{id}/cover`: `NeedSignedIn`, scope `read` via `ReadRoutes`, part owner `Core`, same public exposure as the existing signed-in avatar read. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:192-194] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:327] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:261-263]

11. **Every person-bearing new table must be added to the manual delete list.** `removePersonRow` deletes rows table by table because the person row is kept as a disabled tombstone; add `DELETE FROM favourites WHERE user_id = ?`, `DELETE FROM profile_settings WHERE user_id = ?` and `DELETE FROM user_covers WHERE user_id = ?` to the slice in `accounts/store_delete_person.go`. That file is already on the shrinking SQL allowlist, so adding statements there does not create a new allowlist entry. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-71] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt:2]

12. **Backend owner and snapshot edits required.** Add table owners `"favourites": "mediafiles"`, `"profile_settings": "accounts"`, `"user_covers": "accounts"` to `tools/structurecheck/allow.go`; add each new route to `accounts/scopes.go` `RoutePerms`, each GET to `accounts/scope_routes.go` `ReadRoutes`, and each route to `core/parts/table.go` `routeOwners`. Register the new handlers from new files (`mediafiles/routes_favourites.go`, `mediafiles/routes_profile_view.go`, `accounts/routes_profile_settings.go`, `accounts/routes_covers.go`) with one-line additions to the existing `Routes` methods. Update generated files and snapshots deliberately: `go test -tags structure ./app/backend/tools/structurecheck -update` for `testdata/route-table.txt` and the migration baseline, `go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated -update` (or `go generate ./app/backend/cmd/holyarrs`) for `openapi.json`, and `go run ./app/backend/tools/apidoc` for `docs/dev/api-routes.md`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-105] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:18-22] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:34-42] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:120-136] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:54-61]

13. **Frontend routes and module files that are missing.** Add thin pages `app/frontend/src/routes/profile/+page.svelte` (own profile) and `app/frontend/src/routes/profile/[id]/+page.svelte` (other person; do not reuse `/people/[id]`). Put components and state in the existing `lib/accounts` module (no new module folder needed): `ProfileView.svelte`, `ProfileEdit.svelte`, `ProfileFavourites.svelte`, `ProfileCover.svelte`, `favourites.svelte.ts`, `favourites.ts`, and `profile-settings.ts`; export them through `lib/accounts/index.ts`. Follow the existing state pattern: an exported `$state` record plus mutators, reset in `onSignedOut`, as `/my/watched` does. Feature 2 consumes the exported favourite state/toggle instead of defining its own. [SOURCE: fork/holyarrs/app/frontend/src/routes/account/+page.ts:4-8] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts:8-61] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/index.ts:39-41] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:8-19] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:24-26]

14. **Frontend navigation, settings and route-registry edits.** Add a Profile row to the `yours` nav section in `routes/(frame)/nav.ts:96-106`; add a Profile tab in the `tabs` builder in `routes/+layout.svelte:361-375` and settle whether the manager's Manage tab is replaced by Profile or the More sheet keeps Manage (the concept says Manage moves into Profile; leave the More/Manage title at line 686 consistent); point the account menu and sidebar footer account links at `/profile` instead of `/account` (`+layout.svelte:421-422`, `:706`); keep `/account` redirecting to `/settings/account`. Allow `/profile` for every signed-in person in `pageAllowed` (`+layout.svelte:456-459`). Map `/profile` and `/profile/[id]` to the `accounts` frontend module in `src/structure-graph.ts:83` and list the new route(s) in `tests/whole-app/phone-audit.spec.ts:13-28` or `notAudited` (`/profile/[id]` needs another person, so list `/profile` for audit and `/profile/[id]` as not audited, like `/people/[id]`). [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:96-106] [SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:361-375] [SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:421-422] [SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:456-459] [SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:686-706] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79-107] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-93] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:13-28] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:30-80]

15. **Reuse existing parts and words, add messages and tests.** Use existing shared parts (`PageHeader`, `Avatar`, `SettingsCard`, `SettingsGroup`, `SettingsTile`, `SegmentedControl`, `Field`, `Button`, `EmptyState`, `PosterCard`/`Shelf`, `Sheet`, `SaveBar`) and existing tokens (`--t-*`, `--s-*`, `--r-card`, `--poster-ratio`, `--shelf-gap`, motion tokens); no new token is required. Add English keys to `lib/core/i18n/messages/en/accounts.json` (the `accounts.profile.*` namespace) for the new screens and words; new visible strings must be translated and page-words must pass. New tests: backend Go tests in `mediafiles` (`favourites_test.go`, `routes_favourites_test.go`, `profile_view_test.go`) and `accounts` (`profile_settings_test.go`, `covers_test.go`); frontend unit tests `lib/accounts/favourites.test.ts`, `profile-settings.test.ts`; Playwright `app/tests/accounts/profile.spec.ts` registered under an existing or new project in `playwright.config.ts:38-48`. Commands from `docs/dev/testing.md`: `go test ./app/backend/...`, `go test -tags structure ./app/backend/tools/structurecheck`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test`, `npm --prefix app/frontend run e2e -- --project=accounts`, `npm --prefix app/frontend run test:e2e:phone-audit`. [SOURCE: specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:249-260] [SOURCE: specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:319-322] [SOURCE: specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:352] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:38-41] [SOURCE: fork/holyarrs/docs/dev/testing.md:31-45] [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:38-48]

## Ruled Out
- Storing visibility in `user_views`: allowlist and 256-byte limit, silent drop, no SQL checks; explains the earlier count cap. Ruled out.
- Adding visibility columns to upstream `user_profiles`: repin risk and contradicts "new files better than edits". Ruled out.
- Putting `favourites` in `accounts` or `requests`: `TestTableOwnership` forbids new store files naming other owners' tables; `accounts` cannot import `mediafiles` for titles/Kid checks, and `requests` would need cross-owner title joins in a new allowlisted file. Ruled out.
- Using the concept's 4-column favourites key without `ref`: conflicts with feature 1's answer for shows without TMDB id and shared decisions line 32. Ruled out.
- Reusing `media_favourites`: Jellyfin/Emby sync keyed by server_id, confirmed in iteration 1. Ruled out.
- Using `GET /api/v1/people/{id}/profile` and the `/people/[id]` screen: collides semantically with the existing TMDB person route and page. Ruled out in favour of `/api/v1/users/{id}/profile` and `/profile/[id]`.

## Dead Ends
- No existing table or endpoint supplies personal favourites or per-person visibility; all must be new. No prior `user_views` name can be extended without editing the allowlist, which is the same as adding a new entry. No existing "shows in progress" grouping source exists; deferred to later round.

## Edge Cases
- Ambiguous input: the concept names `/people/{id}` for other people while `/people/[id]` is a TMDB person page; selected `/api/v1/users/{id}/profile` and `/profile/[id]`, with the old path rejected.
- Contradictory evidence: feature 10's draft migration `0001_f10_public_profiles.sql` collides with feature 1's `0001_fork_schema.sql`; recorded as a cross-spec conflict; feature 8 will take the next free number at build time and feature 10 must be corrected.
- Missing dependencies: feature 1's migration series (`migrations/fork/`, `fork_schema_migrations`) is a hard prerequisite for any feature 8 table; feature 8 cannot build its table phase before feature 1 Phase 0. Feature 4's lists sharing is needed for the "lists you shared with them" part of the other-person screen; not defined here.
- Partial success: not applicable; all target files were found and opened.

## Sources Consulted
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:1-11`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:1-8`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:1-6`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql:1-9`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql:36-40`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql:1-22`
- `fork/holyarrs/app/backend/internal/accounts/store_profiles.go:1-85`
- `fork/holyarrs/app/backend/internal/accounts/routes_profile.go:1-163`
- `fork/holyarrs/app/backend/internal/accounts/saved_views.go:1-114`
- `fork/holyarrs/app/backend/internal/accounts/avatars.go:1-90`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:1-72`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:192-194,305-330,622`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go:1-70,289-295,315,327`
- `fork/holyarrs/app/backend/internal/accounts/kid_max.go:1-40`
- `fork/holyarrs/app/backend/internal/accounts/users.go:1-80`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go:1-70,140-230,355-435`
- `fork/holyarrs/app/backend/internal/mediafiles/routes.go:1-75`
- `fork/holyarrs/app/backend/internal/requests/routes_follows.go:1-38,141-157`
- `fork/holyarrs/app/backend/internal/requests/follows_tmdb.go:1-80`
- `fork/holyarrs/app/backend/internal/requests/store_follows_tmdb.go:1-43`
- `fork/holyarrs/app/backend/internal/requests/ask.go:225-275`
- `fork/holyarrs/app/backend/internal/core/parts/table.go:1-60,300-315,520-530,770-780`
- `fork/holyarrs/app/backend/internal/core/parts/table_screens.go:14`
- `fork/holyarrs/app/backend/internal/core/startup/parts.go:14-30`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go:1-90`
- `fork/holyarrs/app/backend/internal/discover/people.go:1-40`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go:76-105,189-190`
- `fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:150-250`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt:2,151`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:1-140`
- `fork/holyarrs/docs/dev/testing.md:25-60`
- `fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts:1-83`
- `fork/holyarrs/app/frontend/src/lib/accounts/profile.ts:1-30`
- `fork/holyarrs/app/frontend/src/lib/accounts/index.ts:1-101`
- `fork/holyarrs/app/frontend/src/lib/accounts/Account.svelte:1-60,342-351`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts:1-105`
- `fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:1-140`
- `fork/holyarrs/app/frontend/src/routes/+layout.svelte:330-470,660-706`
- `fork/holyarrs/app/frontend/src/structure-graph.ts:1-160`
- `fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:1-120`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:1-110`
- `fork/holyarrs/app/frontend/playwright.config.ts:38-120`
- `specs/context/decisions/shared-decisions.md:1-38`
- `specs/context/holyarrs/concept/feature-08.md:1-109`
- `specs/context/holyarrs/concept/feature-02.md:95-165`
- `specs/context/holyarrs/concept/feature-10.md:1-60,135-200`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:44-61,120-125`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:15-41`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:249-260,319-322,352`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md:24,33-45,100-101`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:140-153`

## Assessment
- New information ratio: 0.93 (10 fully new findings, 5 partially new; +0.10 simplicity bonus for settling both open choices and choosing one table owner model)
- Questions addressed: key question 2
- Questions answered: key question 2

## Questions Answered
- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Questions Remaining
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Reflection
- What worked and why: reading the actual route/scope/parts tables and the table-ownership test together produced one consistent owner choice; checking feature 1's key rule caught the missing `ref` column before it became a phase bug.
- What did not work and why: the concept's suggested `/people/{id}/profile` path and the four-column favourites key both collide with existing code/decisions; both were settled with evidence rather than copied.
- What I would do differently: inspect the SQL allowlist earlier for `store_delete_person.go`, which already permits cross-table cleanup and avoids designing around a non-problem.

## Recommended Next Focus
Round 3: map the six concept screens to the smallest useful version, check which features 2 and 10 need from this contract, and verify the UI data needs (totals, My TV shows grouping, download today, shared lists, cover/crop) against the existing `/my/watched`, downloads and metadata responses.

## SCOPE VIOLATIONS
None.

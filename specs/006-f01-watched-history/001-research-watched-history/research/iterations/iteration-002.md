# Iteration 2: Missing tables, columns, migrations, routes, permissions and frontend parts

## Focus
Round 2 of 5: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

I started from the `user_plays` and `user_unwatched` design already written in `research.md`, checked every hook point it needs in the 1.4.22 code, and named the exact files, tables, routes, permissions, parts and frontend screens that do not exist yet. One earlier proposal was corrected: the history page route moves from `/account/history` to `/settings/watched-history`, because `/account` is only a redirect and all profile pages live under `/settings/*` in the `profile` group.

## Actions Taken
- Read `deep-research-config.json`, the last 50 lines of the state log, strategy, registry and `research.md`.
- Read `feature-01.md` and `shared-decisions.md` again for the feature boundary and migration rule.
- Rechecked database wiring in `migrate.go` and `store.go` for the fork migration series hook.
- Checked the structure-check owners (`allow.go`, `parts/table.go`, `parts/table_screens.go`), permissions and scopes (`accounts/scopes.go`, `scope_routes.go`, `kid_max.go`), and the route registration guard in `mediaservers/routes.go`.
- Checked person removal, re-match cleanup, watch history off, and the frontend route/module/part registries.
- Used the earlier code-skill and design-system lineages for the route, permission, part, test and token rules instead of re-deriving them.

## Findings

1. **Fork series hook points are exact and need new code, not a config flag.** `//go:embed migrations` already embeds a new `migrations/fork/` folder [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:45], and `loadMigrations` works on any `fs.FS` [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:151]. But `Open` only builds `migrations/main` and `migrations/events` [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:180] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:183], plans only those two [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:227] [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:231], and `SchemaVersions` and `migrate_rules_test.go` also hard-code the two names [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:355] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate_rules_test.go:26].
2. **`plan` and `migrate` are hard-wired to `schema_migrations`.** `plan` creates and `version` reads `schema_migrations` [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:197] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:225], and the step insert names `schema_migrations` [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:345]. Reusing them for the fork series would write fork numbers into the upstream table, so Phase 0 needs a same-package `forkmigrate.go` with its own `planFork`/`migrateFork` bookkeeping table `fork_schema_migrations` and its own `NewerDataError` check [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:241], applied on the main database after the main and events steps [SOURCE: fork/holyarrs/app/backend/internal/core/database/store.go:242].
3. **Missing tables: `user_plays` and `user_unwatched` in `migrations/fork/0002_user_plays.sql`.** Proposed exact shape: `user_plays` with `id INTEGER PRIMARY KEY`, `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `kind TEXT NOT NULL CHECK (kind IN ('movie','show'))`, `tmdb_id TEXT NOT NULL DEFAULT ''`, `ref TEXT NOT NULL DEFAULT ''`, `season INTEGER NOT NULL DEFAULT 0`, `episode INTEGER NOT NULL DEFAULT 0`, `title_id INTEGER REFERENCES titles(id) ON DELETE SET NULL`, `watched_at TEXT NOT NULL`, audit columns `created_at`, `created_by`, `updated_at`, `updated_by`, a CHECK that one of `tmdb_id` or `ref` is non-empty, and a CHECK that movies have season 0/episode 0 while shows have `season >= 0` and `episode > 0`. Keys follow existing `INTEGER PRIMARY KEY` ids [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:42] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql:5] and TEXT TMDB ids as in `tmdb_follows` [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:6]. `user_unwatched` uses the same key columns plus `id INTEGER PRIMARY KEY`, `hidden_before TEXT NOT NULL`, audit columns, and `UNIQUE (user_id, kind, tmdb_id, ref, season, episode)` with `title_id` nullable and `ON DELETE SET NULL`. Indexes: `user_plays(user_id, watched_at DESC, id DESC)`, `user_plays(user_id, kind, tmdb_id, ref, season, episode)`, `user_plays(title_id)`, `user_unwatched(user_id, kind, tmdb_id, ref, season, episode)`, `user_unwatched(title_id)`.
4. **Missing backend owners and route tables have fixed files.** New tables must be added to `tableOwner` in `app/backend/tools/structurecheck/allow.go` (mediaservers block starts at line 166) [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:79] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:167]; new routes must be added to `routeOwners` in `core/parts/table.go` as `Media`, beside the existing `GET /api/v1/my/watched` row [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:525]; `mediaservers` is already in `routePackages` [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:22]. Every route needs a permission in `accounts/scopes.go` and every GET needs a scope in `accounts/scope_routes.go` [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:10] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:240].
5. **Missing API routes and their permission, scope and part rows.** Routes to add (all on the signed-in person, no `user_id` input): `POST /api/v1/my/plays`, `PUT /api/v1/my/plays/{id}`, `DELETE /api/v1/my/plays/{id}`, `GET /api/v1/my/plays?month=YYYY-MM&kind=`, `GET /api/v1/my/watched/{kind}/{key}`. All get `RoutePerms[...] = webserver.NeedSignedIn` like `GET /api/v1/my/watched` [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:112]; the two GETs go in `ReadRoutes` [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:315]; POST, PUT and DELETE get the default write scope with no `RouteScopes` row. All get `routeOwners[...] = Media`. The existing mark route stays owner only (`NeedOwner`, admin scope) [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:128] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:73].
6. **Route registration trap: the mediaservers mux is skipped without a vault.** `Handlers.Routes` returns at once when `h.Vault == nil` [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:44], and the existing `/api/v1/my/watched` sits after that guard [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:67]. New personal plays routes must be registered before the guard or in a separate routes function so a password-only install with no linked media server can still record and show own plays.
7. **Kid and permission rule is explicit.** There is no new `Perm`; the routes use `NeedSignedIn`, derive the person from the caller, and accept a Kid's own writes: the age cut is in `accounts.KidMax(r)` [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:14] and the Trakt/Simkl block is `who.Role == "member" && who.MaxRating != ""` [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:39]. The shared decision already records that a Kid may add, correct and remove their own plays; `KidGate` wraps only title routes, so `/my/*` handlers must not skip the caller check.
8. **Person removal will not cascade because the person row is kept.** `removePersonRow` is a hand-written SQL list [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25] ending in an `UPDATE users SET name = ...` [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:69], so `ON DELETE CASCADE` on `user_plays.user_id` never fires. Both new tables need explicit `DELETE FROM ... WHERE user_id = ?` rows in that list. On a title re-match, `ForgetMatchTx` deletes rows for a list of tables keyed by `title_id` [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:18]; new tables must NOT join that delete list, because plays keyed by TMDB/ref must survive; clear `title_id` to NULL and relink instead.
9. **Watch-history off and synced joins.** `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state` [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:44] and leaves `watched_local`; personal tables must be left out too. `WatchedBy` returns early when history is off or `userID == 0` [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:31], so own-play reads must happen before that return. `plex_playbacks` has no season or episode column [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql:10], so only `watch_state`/Trakt/Simkl rows can join by episode key; `watch_state` keeps a count and latest date only.
10. **Missing frontend parts and their registration points.** There is no watched history page: the settings profile group has account, security, appearance, home-explore and my-alerts only [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89], and settings is a thin route folder. Missing pieces: new route `app/frontend/src/routes/settings/watched-history/+page.svelte`; a row in `settings.ts` with `group: 'profile', need: 'self'`; a row in backend `screenOwners` [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:13] (near `/settings/account` at line 55); a mapping in `structure-graph.ts` `ROUTES` [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:79]; a phone-audit entry [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:18]; English message keys under `lib/core/i18n/messages/en/`; a new plays state file in `lib/mediafiles` (e.g. `plays.ts` types plus `plays.svelte.ts` state and mutators) exported from `lib/mediafiles/index.ts`, because the existing store only holds aggregate counts and returns nothing when history is off or unlinked [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:8] [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:20]. The tick uses the existing `EpisodeList` `status`/`action`/`after` snippets [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:34]; the title-page mark button follows the `TitlePage.svelte` sheet pattern (for example `HideSheet` at line 712). Any part used by only one module stays in `lib/mediafiles`, not `lib/ui`, because `ui-usage.test.ts` requires two module users.
11. **Concept screens and phases.** `feature-01.md` has three named screens, each with desktop and phone shots: "Watched history" (`k-hist-d.jpg`, `k-hist-p.jpg`), "Press the dots on an entry" (`k-fix-d.jpg`, `k-fix-p.jpg`) and "Change the date" (`k-date-d.jpg`, `k-date-p.jpg`). The "Feature idea" also names marking on the title page, in Watch and in lists; those are actions, not screens in the concept file. Phase 4 builds the ticks/date sheet mark actions, Phase 5 builds the history page and the dots/remove behaviour; none is left out.
12. **Test commands and snapshot updates are known.** Everyday checks: `go build ./...`, `go vet ./...`, `go test ./...`, `npm --prefix app/frontend run check`, `lint`, `test`, and `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: fork/holyarrs/docs/dev/testing.md:18]. Adding routes or migrations requires the structure snapshot update (`-update` flag [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21]) and `openapi_test.go` `-update` [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:34]. New pages need an e2e project entry and the phone audit.

## Questions Answered
- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Questions Remaining
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out
- Reusing `plan`/`migrate` unchanged for the fork series: both write `schema_migrations`.
- Placing new personal routes behind the mediaservers vault guard.
- Relying on `ON DELETE CASCADE` for person removal: the user row is updated, not deleted.
- Putting the history page at `/account/history`: `/account` is a redirect and profile pages live at `/settings/*`.

## Dead Ends
- Looking for an existing play/hidden table, play route, play store or history page in 1.4.22: none exists.
- Expecting `plex_playbacks` to supply episode keys: it has no season/episode columns.

## Edge Cases
- Ambiguous input: the concept says "under Profile"; I picked `/settings/watched-history` in the `profile` group and superseded the earlier `/account/history` note in `research.md`.
- Contradictory evidence: `research.md` said `/account/history`; the code shows `/account` redirects and profile lives in settings, so the settings path wins.
- Missing dependencies: none.
- Partial success: none.

## Sources Consulted
- `specs/004-f01-watched-history/001-research-watched-history/research/deep-research-config.json`, `deep-research-state.jsonl`, `deep-research-strategy.md`, `findings-registry.json`, `research.md`
- `specs/context/holyarrs/concept/feature-01.md`, `specs/context/decisions/shared-decisions.md`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go`, `store.go`, `migrate_rules_test.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql`, `0054_tmdb_follows.sql`, `0220_watched_local.sql`, `0222_plex_playback.sql`
- `fork/holyarrs/app/backend/internal/mediaservers/routes.go`, `watched_mine.go`, `store_watch.go`, `store_change_match.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`, `scope_routes.go`, `store_delete_person.go`, `kid_max.go`
- `fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go`
- `fork/holyarrs/app/backend/internal/core/parts/table.go`, `table_screens.go`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go`, `snapshot_test.go`, `modules_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go`, `controls_test.go`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts`, `structure-graph.ts`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts`, `watched.ts`, `index.ts`
- `fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- `fork/holyarrs/docs/dev/testing.md`
- earlier lineages: backend/frontend/build-test-repin research files and design-system inventory

## Assessment
- New information ratio: 0.65
- Questions addressed: Question 2.
- Questions answered: Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?

## Reflection
- What worked and why: checking the owner, permission and route tables found exact insertion points and two real traps (hard-wired `schema_migrations`, vault guard) that a schema-only sketch would miss.
- What did not work and why: the migration baseline cannot be verified without running the structure checks; I did not run repository tooling inside the research packet.
- What I would do differently: in round 3, test the vault-guard fix options against how `accounts` routes are wired, and check the cross-feature contract for features 2, 3, 4 and 8.

## Recommended Next Focus
Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

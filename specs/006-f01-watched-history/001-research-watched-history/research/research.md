# Watched history (feature 1) research synthesis

This file is built progressively over five iterations. Iteration 1 checked the existing HolyArrs 1.4.22 code and the concept claims. Later iterations fill in the build phases, screens, risks and newer-release moves.

## What HolyArrs 1.4.22 has today

Source of truth is `fork/holyarrs` at `VERSION` 1.4.22.

- `watched_local` holds one owner mark per movie or episode. It is keyed by `(title_id, season, episode)`, has no `user_id`, no TMDB id, and cascades on title delete. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:3]
- `PUT /api/v1/titles/{id}/watched` is owner only and writes that table. It accepts an RFC 3339 `last_played` in the past. No frontend calls it. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:891] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:34-35]
- `GET /api/v1/my/watched` returns movie ids and counts per show season only. There are no episode numbers, dates or sources. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:15] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt:243]
- `watch_state` holds media server plays per server account and episode, with one latest date and a play count. Trakt and Simkl have their own watch state tables. `plex_playbacks` has playback rows with `started_at` and no season or episode. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:6] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql:10]
- `WatchedBy` returns early when watch history is off, so owner marks vanish from view. It reads `watched_local` only for the owner and merges server, Trakt, Simkl and Kodi plays. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:32]
- `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state` and `simkl_watch_state`, and clears read marks. It leaves `watched_local` alone. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:44]
- `playedSince` looks at every account on every server. Personal hidden marks need a person-scoped check. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:73]
- Only Kodi receives pushed marks. Trakt and Simkl cannot be linked by a Kid because `mayUseTrakt` refuses a member with an age limit. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_push.go:50] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go:39]
- `ForgetMatchTx` deletes watch rows when a title match changes. `removePersonRow` is a hand-written delete list. New tables must be handled in both. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:19] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25]
- Frontend parts exist: shared watched store and passive badge, `EpisodeList` row snippets, adaptive `Sheet`, toast with Undo, and a downloads History page already named History. [SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:15] [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:25] [SOURCE: fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte:1] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/HideSheet.svelte:67] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/downloads.json:621]

All 13 files listed in `feature-01.md` still exist at the same paths. Concept claims hold, with four changed or new details: no fork migration series exists, `watched_local` cascades on delete, movies have separate `tmdb_movie_follows`, and a title match change deletes watch rows.

## Shared tables defined by feature 1

All fork tables live in `app/backend/internal/core/database/migrations/fork/`, booked in `fork_schema_migrations`. No feature may use a main series number. Upstream migration files stay untouched.

### `user_plays`

One row for one play. A rewatch adds another row and keeps the first date.

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK IN ('movie', 'show') |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' (for example `tvmaze:82`) |
| `season` | INTEGER NOT NULL DEFAULT 0 |
| `episode` | INTEGER NOT NULL DEFAULT 0 |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `watched_at` | TEXT NOT NULL, UTC time |
| `import_id` | INTEGER NULL; request from feature 5, set only on imported rows; indexed; no FK until feature 5 creates `import_runs` |
| `created_at`, `created_by`, `updated_at`, `updated_by` | audit columns like other tables |
| key check | CHECK (`tmdb_id` <> '' OR `ref` <> '') |
| shape check | movie has season 0 and episode 0; show has episode > 0 and season >= 0 |

Indexes: `(user_id, watched_at DESC, id DESC)` for the day list; `(user_id, kind, tmdb_id, ref, season, episode)` for key lookups; `(title_id)` for joins and cleanup; `(import_id)` for Undo. `title_id` is filled whenever a Library title matches `kind + tmdb_id`; it is set to NULL when that title leaves the Library and the play row stays. `kind` and `tmdb_id` key the title before it is in the Library. A show without a TMDB id uses `ref` (`source:id`, as `asks.ref` does). User_plays is the base record for features 2, 3, 4, 5, 8, 9 and 10. Feature 5 writes imported plays here and tags each row with an import id for Undo [SOURCE: specs/context/holyarrs/concept/feature-05.md:72,82]; shared-decisions lists import runs as read by features 1, 4 and 7 [SOURCE: specs/context/decisions/shared-decisions.md:23], so Phase 1 creates the nullable `import_id` column and its read path tolerates an undone import. Feature 5 owns `import_runs` and may add the foreign key later.

### `user_unwatched`

One hidden row per person and title key. It hides synced plays up to a time and leaves own plays alone.

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind`, `tmdb_id`, `ref`, `season`, `episode` | same key and checks as `user_plays` |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `hidden_before` | TEXT NOT NULL, UTC time |
| `created_at`, `created_by`, `updated_at`, `updated_by` | audit columns |

Unique key: `(user_id, kind, tmdb_id, ref, season, episode)`. Index `(title_id)`.

### Join rules for synced history

1. Server plays (`watch_state`) join a person through `accountsOf` linked accounts. Trakt and Simkl plays join through their own `user_id` tables. All synced rows join `user_plays` and `user_unwatched` through `title_id`, and only Library titles exist in synced history.
2. A synced row is hidden when a `user_unwatched` row exists for that key with `hidden_before >= synced watched_at`. A later synced play shows again. An own play is never hidden by `user_unwatched`.
3. An own play and a synced play of the same key within 24 hours count once, with the own play winning and its date and source kept.
4. `playedSince` for a personal hidden row checks only that person's linked server accounts and that person's Trakt and Simkl rows, never every account on every server.
5. Personal reads happen before the `WatchHistoryOn` early return. Switching watch history off deletes synced state only, never `user_plays` or `user_unwatched`.
6. Both tables call one helper from `accounts/store_delete_person.go`. On a title match change, `store_change_match.go` clears `title_id` to NULL on personal rows instead of deleting them, then re-links matched titles.

### Decide now, not later

- A Kid may add, correct and remove their own plays and hidden rows. These records are personal and touch no file or server. Routes accept only the signed-in person, never a user id field.
- The page route is `/settings/watched-history` in the `profile` settings group until feature 8 adds a fuller Profile page; `/account` is only a redirect and all profile pages live under `/settings/*` (`fork/holyarrs/app/frontend/src/lib/core/settings.ts:89`).

## How feature 1 connects to the other features

Feature 1 owns the fork migration series and the two personal tables. `shared-decisions.md` gives the dependency map: the fork series is defined by feature 1 first and read by 4, 5, 7, 8 and 10; own plays and hidden plays are defined by feature 1 and read by 2, 3, 4, 5, 8, 9 and 10; import runs are defined by feature 5 and read by 1, 4 and 7 [SOURCE: specs/context/decisions/shared-decisions.md:14,20-23]. A feature that needs a column in another feature's table asks that feature for it [SOURCE: specs/context/decisions/shared-decisions.md:28].

| Feature | Relationship | What it needs from feature 1 | What feature 1 needs from it |
|---|---|---|---|
| 2 Title page | reads plays | `user_plays` and per-episode state with date and source; the labelled button row and mark sheet are built by feature 2. Its smallest version needs no backend mark, only later layers call these routes. [SOURCE: specs/context/holyarrs/concept/feature-02.md:113,143] | nothing |
| 3 Up next | reads plays | episode-level watched state per person and date, because `/my/watched` returns counts per season only. The Watch page is built by feature 3; it gives members ticks from these marks. [SOURCE: specs/context/holyarrs/concept/feature-03.md:55,73] | nothing |
| 4 Lists | reads plays | `user_plays` matched on `kind, tmdb_id, season, episode`; same 24 hour dedupe, hidden rule and own-plays-count-off rule; Lists needs no marks table. [SOURCE: specs/context/holyarrs/concept/feature-04.md:97,100,119,125] | nothing |
| 5 Import | defines `import_runs`; writes `user_plays` | feature 1 carries nullable `import_id` on `user_plays` so feature 5 can delete exactly the imported rows on Undo; imported titles outside the Library use `kind + tmdb_id` or `ref`. [SOURCE: specs/context/holyarrs/concept/feature-05.md:72,82] | feature 1 reads import runs per shared-decisions; the `import_runs` table and its undo transaction are feature 5's. |
| 6 Calendar | none | nothing; feature 1 is not in its reader list. [SOURCE: specs/context/decisions/shared-decisions.md:18-26] | nothing |
| 7 Ratings | indirect | not a direct reader of `user_plays` in shared-decisions, but its finished-season prompt needs per-person watched state and members cannot fix marks until per-person marks exist. Extending `/my/watched` in Phase 3 makes own plays visible to it. [SOURCE: specs/context/holyarrs/concept/feature-07.md:55,74] [SOURCE: specs/context/decisions/shared-decisions.md:21] | nothing |
| 8 Profile | reads plays | totals and My TV shows need own plays even when watch history is off. Its smallest version read `/my/watched`, so Phase 3 adds own plays to that answer. | page placement: feature 1 stays under `/settings/watched-history` until feature 8 adds `/profile`. |
| 9 Viewing activity | reads plays | dated own plays and rewatch rows, since `watch_state` keeps only one latest date and `plex_playbacks` exists only with monitoring on. Its smallest version uses `plex_playbacks` only and can follow. [SOURCE: specs/context/holyarrs/concept/feature-09.md:30,46] | nothing |
| 10 Public profiles | reads plays | its history comparison works on the server from the person's plays; imported history must never appear as new activity, which `import_id` and past `watched_at` support; feature 1 sends nothing out. [SOURCE: specs/context/holyarrs/concept/feature-10.md:95,167] | nothing |

Conflict recorded: feature 8 says with Read watch history off totals and My TV shows have nothing to count [SOURCE: specs/context/holyarrs/concept/feature-08.md:80], while feature 1's join rule 5 keeps own plays readable and shared-decisions makes feature 8 a reader of them. Resolution for the build: own plays count when watch history is off; the empty state applies only when the person has no own plays and no synced history.

Feature 1 needs feature 5 only for the import undo hook. Feature 5's `import_id` is therefore a column request to feature 1, decided here: Phase 1 creates `import_id INTEGER` with an index and no foreign key; feature 5 owns the `import_runs` table and may add the reference later.

## Smallest useful version

The concept defines the smallest useful version as: the per-person plays table keyed by TMDB id, and a tick on the episode rows of shows in the Library for the signed-in person, with today's date and Undo. The date sheet, season ticks, history page and titles outside the Library can follow [SOURCE: specs/context/holyarrs/concept/feature-01.md:37].

Phase cut: Phases 0 to 4 are the smallest useful version. Phases 5 to 7 follow.

- Included: fork migration series (Phase 0), both tables and stores plus owner copy (Phase 1), minimal personal routes for add, Undo delete, episode state and hide (Phase 2), synced merge, dedupe and watch-history-off rule (Phase 3), and the tick on show episode cards with today's date and Undo (Phase 4).
- Excluded until later: date sheet and date edit, season ticks, earlier-episode question, title page mark sheet (Phase 5); Watched history page and all three concept screens (Phase 6); titles outside the Library, `ref` keys for shows without a TMDB id, and owner-copy hardening (Phase 7).
- The tick must edit the primary show surface. In 1.4.22 a Library show with a TMDB id opens `TitlePage`, which renders `SeasonFolds` episode cards, not `EpisodeList`: `/library/[id]` sends movies and shows with a TMDB id to `TitlePage` [SOURCE: fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:66-67,318], `TitlePage` mounts `SeasonFolds` for a show [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:666], and `SeasonFolds` draws each episode in a `Shelf` card [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:96-106]. `EpisodeList`'s `status`/`action`/`after` snippets [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:25-37] only serve `ShowPage` [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte:583], which renders only shows `shared` does not match [SOURCE: fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:319-320]; `ShowSeasons.svelte` is exported but unused in the app [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/index.ts:8]. So Phase 4 edits `SeasonFolds.svelte` and `TitlePage.svelte` for the main path, and `ShowPage.svelte` for the no-TMDB fallback. This corrects the iteration 2 phase plan, which assumed `ShowPage`/`ShowSeasons` slots were the main path.
- Acceptance for the smallest useful version: a signed-in person ticks one episode on a Library show and sees it ticked after reload; Undo removes the own mark; unticking a synced-only play creates a hidden row and does not reappear on the next sync; a second person sees their own state; with Read watch history off the own mark still shows; no date sheet, season tick, history page or outside-Library marking is present yet.

## Screens from the concept file

`feature-01.md` has three screens, each with desktop and phone shots [SOURCE: specs/context/holyarrs/concept/feature-01.md:4-23].

| Screen | Shots | Phase | What the screen needs |
|---|---|---|---|
| Watched history | k-hist-d.jpg, k-hist-p.jpg | Phase 6 | day-grouped entries of movies and episodes with source label (own, Plex, Trakt, Simkl), from `GET /api/v1/my/plays?month=&kind=` with synced rows merged by the join rules; link to title by `kind+tmdb` (or `ref`); month switch; empty states for off switch, unlinked account and no plays; settings row `/settings/watched-history`, `screenOwners` entry, `structure-graph` route map, phone-audit entry, message keys. [SOURCE: specs/context/holyarrs/concept/feature-01.md:4-9] |
| Press the dots on an entry | k-fix-d.jpg, k-fix-p.jpg | Phase 6 | per-entry menu in a `Sheet`/dialog: Change date, Add a rewatch, Remove; own row uses `DELETE /api/v1/my/plays/{id}`; rewatch uses `POST /api/v1/my/plays` to add another row and keep the first; synced row removes by writing `user_unwatched` and the copy says the play stays on Plex/Trakt/Simkl; removing a merged own+synced entry deletes the own play and hides the synced play up to now; toast with Undo. [SOURCE: specs/context/holyarrs/concept/feature-01.md:11-16] [SOURCE: specs/context/holyarrs/concept/feature-01.md:52] |
| Change the date | k-date-d.jpg, k-date-p.jpg | Phase 6 (sheet part built in Phase 5) | sheet with just now, release date and any earlier day; own play updates `watched_at`; on a synced entry saves an own play with the chosen date and hides the synced one up to that time; release date from item `air_date` or metadata `air_day` and disabled when unknown; no future dates; UTC storage. [SOURCE: specs/context/holyarrs/concept/feature-01.md:18-23,52] [SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:16] |

All three screens are built in Phase 6; none is left out. The Feature idea also names marking on the title page, in Watch and in lists [SOURCE: specs/context/holyarrs/concept/feature-01.md:26]. Those are actions on feature 2, feature 3 and feature 4 screens, not screens of this concept file. Feature 1 supplies the API and the shared tick and date parts; the host screens belong to features 2, 3 and 4.

## Open gaps for later iterations

- Verify exact episode-order behaviour and how `titles.source_ids` stores ids for shows, tvmaze, tvdb and local titles.
- Verify cleanup rules (`watched_cleanup`) and whether own marks should count.
- Measure month query cost on a large plays table and choose indexes if needed.
- Verify exact test helper names and commands for the new backend and frontend tests.

## Missing pieces checked in iteration 2

- Fork series: `//go:embed migrations` already embeds `migrations/fork/` (`database/store.go:45`), but `Open` plans only `migrations/main` and `migrations/events` (`store.go:180`, `:183`, `:227`, `:231`, `:242`), and `plan`/`migrate` hard-code `schema_migrations` (`migrate.go:197`, `:225`, `:345`). Phase 0 needs a new `forkmigrate.go` with `fork_schema_migrations` and a `NewerDataError` check (`migrate.go:241`); `SchemaVersions` (`store.go:355`) and `migrate_rules_test.go:26` also list only main and events.
- Route owners: new tables go in `structurecheck/allow.go` `tableOwner` mediaservers block (`allow.go:167`); new routes go in `core/parts/table.go` `routeOwners` as `Media` (`table.go:525`), `accounts/scopes.go` `RoutePerms` as `webserver.NeedSignedIn` (`scopes.go:112`), and GETs go in `accounts/scope_routes.go` `ReadRoutes` (`scope_routes.go:315`). `mediaservers` is already in `routePackages` (`cmd/holyarrs/openapi_test.go:22`).
- Vault guard: `mediaservers.Handlers.Routes` returns at once when `h.Vault == nil` (`mediaservers/routes.go:44`), before `/api/v1/my/watched` (`routes.go:67`). Personal play routes must register before that guard or in their own route function.
- Person removal: `removePersonRow` is a hand-written list (`accounts/store_delete_person.go:25`) ending in an `UPDATE users` (`store_delete_person.go:69`), so `ON DELETE CASCADE` never fires; add explicit deletes for both new tables. Do not add them to `ForgetMatchTx` (`mediaservers/store_change_match.go:18`); clear `title_id` to NULL and relink.
- Frontend registrations for the new page: `settings.ts` profile group (`settings.ts:89`), backend `screenOwners` (`core/parts/table_screens.go:13`), `structure-graph.ts` `ROUTES` (`structure-graph.ts:79`), phone-audit list (`app/tests/whole-app/phone-audit.spec.ts:18`), English message keys, and a new plays state file in `lib/mediafiles` exported from `index.ts`; one-module parts stay in `lib/mediafiles`, not `lib/ui`.
- Existing `watched.ts` returns an empty index when history is off or the person is unlinked (`lib/mediafiles/watched.ts:20`), so personal plays need their own state.

## What can break (iteration 4)

- **Kid accounts.** `Caller.Has` treats `NeedSignedIn` and `NeedSelf` as true for every signed-in caller, so `/my/*` routes with `auth=signed_in` are already open to Kids (`core/webserver/perms.go:77-79`, `accounts/users.go:110-115`). `KidGate` only checks title and album routes, never `/my/*` (`mediafiles/kid.go:382-410`). Every plays route must filter Library titles with `AllowedTitleIDs`/`View.Allows` (`mediafiles/kid.go:365-380`, `metadata/view.go:18-30`), and Kids must not mark non-Library titles whose rating is unknown. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:77-79] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:382-410] [SOURCE: fork/holyarrs/app/backend/internal/metadata/view.go:18-30]
- **Permissions and routes.** The media server `Handlers.Routes` returns at once when `h.Vault == nil` (`mediaservers/routes.go:44-46`), before `/api/v1/my/watched` (`routes.go:68`), so personal plays routes need their own route function. `putWatched` accepts `last_played` up to 5 minutes in the future (`routes_watched_local.go:34-35`); the new date check should use one agreed rule. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes.go:44-46] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go:34-35]
- **Switched-off watch history.** `SetWatchHistory(false)` deletes only `watch_state`, `trakt_watch_state` and `simkl_watch_state` (`store_watch.go:32-57`). `WatchedBy` returns early when off (`watched_mine.go:30-34`), as do `store_watched_when.go:16` and `watch_history.go:83,207`; read own plays before those returns. Watched clean-up returns empty when off and reads only `watch_state` (`watched_cleanup.go:179-182`, `store_watched_cleanup.go:37-40`), so own plays do not count for clean-up in 1.4.22; leave that unchanged. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:32-57] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go:179-182]
- **Deleted people.** `removePersonRow` soft-deletes the user row with an `UPDATE users` (`accounts/store_delete_person.go:25`, `:69`), so the FK cascade on `user_id` never fires; add both new tables to its delete list. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:69]
- **Titles leaving the Library.** Library delete sets `titles.state = 'removed'`, never deletes the row (`library/delete.go:276`; folder delete removes only versions/files, `library/folders.go:692`). `ON DELETE SET NULL` therefore never fires in normal use. Treat `state = 'removed'` as not in the Library, clear or ignore `title_id` for it, and relink on restore or re-add. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/backend/internal/library/folders.go:692]
- **Match changes.** `ForgetMatchTx` deletes watch rows keyed by the old `title_id` (`store_change_match.go:14-23`). Do not add the personal tables to that delete; clear `title_id` and relink by key instead. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go:14-23]
- **Episode order.** Items store source/TMDB numbers in `Numbers.Season/Episode` and release-order numbers in `Numbers.AltSeason/AltEpisode` (`shows/service.go:548`, `metadata/shows.go:92-96`). `EpisodeView.byOrder` swaps display numbers to the chosen order, keeps `TMDBSeason`/`TMDBEpisode`, and marks `OutsideOrder` when no alt number exists (`shows/routes_episodes.go:103-116`). Store TMDB/source numbers in `user_plays`; the UI sends `TMDBSeason`/`TMDBEpisode` (or an item id); decide what an `OutsideOrder` episode tick does. Schema allows `dvd`/`provider_alt` but `ValidOrder` accepts only `aired`/`daily`/`absolute` (`library/show_shared.go:138`). [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:103-116] [SOURCE: fork/holyarrs/app/backend/internal/library/show_shared.go:138]
- **Large libraries.** `watch_state` is keyed by `(media_server_id, account_key, title_id, season, episode)` with only a `title_id` index (`0112_watch_state.sql:5-18`); `trakt_watch_state` and `simkl_watch_state` are keyed by `(user_id, title_id, season, episode)` with only a `title_id` index (`0151_trakt.sql:8-20`, `0195_simkl.sql:23-33`). None indexes `last_watched_at`, so a synced month read scans all watched rows for the person's accounts/users. Filter by account/user prefix and date range in SQL, call `accountsOf` once per request (`watched_mine.go:121-160`), and optionally add `IF NOT EXISTS` fork indexes on the upstream watch tables. Own plays use the fixed-width UTC layout `2006-01-02T15:04:05.000000000Z` (`database/rows.go:15-17`, `:45`), so its `(user_id, watched_at DESC, id DESC)` index fits a range scan. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:5-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/rows.go:45]
- **Moving to a newer HolyArrs release.** `fork/repin.sh` replays our commits and stops on shared-file conflicts (`fork/repin.sh:42-46`); the README says to recheck migration numbers after a repin (`fork/README.md:22-23`). The fork series keeps main numbers free, but the phases still edit the upstream files listed below; keep each edit small and refresh snapshots (`snapshot_test.go:21`). [SOURCE: fork/repin.sh:42-46] [SOURCE: fork/README.md:22-23] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21]
- **Owner copy and `playedSince`.** `watched_local.watched` is 0 or 1 (`0220_watched_local.sql:4-12`), so copy `watched=1` to `user_plays` and `watched=0` to `user_unwatched`. `playedSince` checks every account on every server (`store_watched_local.go:71-77`); Phase 3 must add a person-scoped version. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:4-12] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go:71-77]

## Round 5 recheck

Reopened every cited line in the phases and corrections. The claims hold; two citations were corrected in this file (`routes_watched_local.go:34-35` for the 5-minute rule and `Sheet.svelte:1` for the adaptive sheet). `json_extract(source_ids, '$.tmdb')` is an established upstream pattern (`discover/details.go:95`, `requests/store_follows_tmdb.go:5`; `titles.source_ids` is defined in `0002_domain.sql:54`), so the Phase 1 owner copy follows existing code. Static settings pages live at `routes/settings/<name>/+page.svelte` (for example `routes/settings/account/+page.svelte`), matching the Phase 6 path. `EpisodeView.byOrder` fills `TMDBSeason`/`TMDBEpisode` only when the chosen order remaps the numbers (`shows/routes_episodes.go:103-114`), matching the Phase 4 wording. Full narrative: `research/iterations/iteration-005.md`.

## Proposed build phases

Each phase can be built, tested and committed alone. Phases run in this order. Phases 0 to 4 are the smallest useful version. Everyday commands are from `docs/dev/testing.md`: `go build ./...`, `go vet ./...`, `go test ./...`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test`, and `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: fork/holyarrs/docs/dev/testing.md:23-46]. The e2e command is `npm --prefix app/frontend run e2e -- --project=<name>` [SOURCE: fork/holyarrs/app/frontend/package.json:14]. New Playwright projects are added to `playwright.config.ts`; existing mediafiles specs use their own project names, so there is no `mediafiles` project yet [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:80-94].

### Phase 0: Fork migration series

- Goal: run fork SQL in its own numbered series on `holyarrs.db`, after the main migrations, using the same backup and checks.
- Files: new `app/backend/internal/core/database/forkmigrate.go`, `forkmigrate_test.go`, `migrations/fork/0001_fork_schema.sql`; edit `app/backend/internal/core/database/store.go` (open hook and version display); add a snapshot test in `app/backend/internal/core/database/migrate_rules_test.go`.
- Data and API: new `fork_schema_migrations(version, name, applied_at)` table; no HTTP API change.
- Tests and commands: `go test ./app/backend/internal/core/database/...`; `go test -tags structure ./app/backend/tools/structurecheck`. Acceptance: clean start applies fork files after main; upgrade from main version 0291 applies fork files once; duplicate fork number is refused; a bad statement rolls back the whole fork step.
- Depends on: nothing.
- Newer-release break: small edits in `store.go` if upstream changes database open order; new fork SQL files do not collide with main numbers.

### Phase 1: Plays and hidden-plays tables

- Goal: create both tables, their stores, delete and re-match handling, copy the owner's `watched_local` marks once, and create the `import_id` hook for feature 5.
- Files: `migrations/fork/0002_user_plays.sql`; new `app/backend/internal/mediaservers/store_plays.go` and `store_plays_test.go`; edit `accounts/store_delete_person.go`; edit `mediaservers/store_change_match.go`; add table owners in `app/backend/tools/structurecheck/allow.go`; add delete coverage in `accounts/store_delete_person_test.go` if present.
- Data and API: tables exactly as above, including nullable `import_id` and its index; copy `watched_local` rows for the owner into `user_plays` (`watched=1`) and `user_unwatched` (`watched=0`, `hidden_before` = the mark time) using the `tmdb` key of `titles.source_ids` (`json_extract(source_ids,'$.tmdb')`); keep `watched_local` for Kodi push; no HTTP API yet.
- Tests and commands: `go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...`; `go test -tags structure ./app/backend/tools/structurecheck`. Acceptance: copy runs once and is idempotent; a title that leaves the Library (`titles.state = 'removed'`) clears or hides `title_id` without deleting plays; key and shape checks reject bad rows; person delete removes both tables' rows; match change clears `title_id` and relinks without deleting plays.
- Depends on: Phase 0.
- Newer-release break: upstream changes to `store_change_match.go`, `store_delete_person.go` or `allow.go` table owners; each is a small append, not a rewrite.

### Phase 2: Minimal personal plays API

- Goal: signed-in routes needed by the smallest useful version: add a play, Undo delete, read one title's episode state, and hide/unhide a synced row.
- Files: new `app/backend/internal/mediaservers/routes_plays.go`, `routes_plays_test.go`; new `app/backend/internal/accounts/scope_plays.go` or rows in `accounts/scopes.go` and `accounts/scope_routes.go`; edit `mediaservers/routes.go` (register in a personal route function before the vault guard); part rows in `core/parts/table.go`; update `openapi.json`, `testdata/route-table.txt`, `docs/dev/api-routes.md`; update structure snapshots with the project's `-update` flags.
- Data and API: `POST /api/v1/my/plays` with `kind`, `tmdb_id` or `ref`, a list of episodes or one movie, optional date choice defaulting to now, returning created ids; `DELETE /api/v1/my/plays/{id}`; `GET /api/v1/my/watched/{kind}/{key}` returning episode numbers (TMDB/source numbers plus display numbers), last date, source and hidden state; a hidden route for `user_unwatched`, exact path decided in this phase (for example `PUT /api/v1/my/unwatched` with `hidden_before`). All routes `auth=signed_in`, `part=media`, read or write scope, own user only from the session, no user id parameter; Kids may manage their own rows but every read filters Library titles through `AllowedTitleIDs`/`View.Allows`, and Kids cannot mark non-Library titles. Date validation matches or explicitly replaces the 5-minute skew rule in `routes_watched_local.go:34-35`.
- Tests and commands: `go test ./app/backend/internal/mediaservers/...`; `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestNoHiddenRoutes'`; `go test -tags structure ./app/backend/tools/structurecheck`. Acceptance: person A cannot read, edit or delete person B's play; invalid key, bad episode shape and future date are refused; add then delete removes only that row; hidden row is written for that person's key; a Kid cannot read an over-limit Library title or add a non-Library mark.
- Depends on: Phase 1.
- Newer-release break: upstream route registrations or `accounts/scope_routes.go` conflict; prefer new `routes_plays.go` and a new scope file so edits stay one-line.

### Phase 3: Synced join, dedupe and watch-history-off behaviour

- Goal: merge own plays with server, Trakt and Simkl plays using the join rules above, extend the watched answer, and keep personal records readable when watch history is off.
- Files: new `app/backend/internal/mediaservers/plays_merge.go`, `plays_merge_test.go`; edit `watched_mine.go`, `watched_mine_test.go`, `store_watched_local.go`, `store_watched_when.go`, `watch_history.go`, `routes_plays.go`; small person-scoped query in `store_plays.go`; optional fork migration with `IF NOT EXISTS` indexes on `watch_state(media_server_id, account_key, last_watched_at)`, `trakt_watch_state(user_id, last_watched_at)` and `simkl_watch_state(user_id, last_watched_at)` if the month read is too slow on a large library.
- Data and API: no new table; `GET /api/v1/my/watched` keeps its fields and counts own plays for Library titles even when watch history is off; `GET /api/v1/my/watched/{kind}/{key}` returns merged per-episode rows with date, source and hidden state. Read own plays before the early returns in `WatchedBy` (`watched_mine.go:30-34`), `store_watched_when.go:16` and `watch_history.go:83,207`. Filter synced rows by account/user prefix and date range in SQL (no date index exists on the three watch tables), and resolve episode keys in TMDB/source numbers, mapping display order through `EpisodeView.byOrder`/`TMDBSeason`/`TMDBEpisode` (`routes_episodes.go:103-116`). Add a person-scoped `playedSince`; keep watched clean-up unchanged.
- Tests and commands: `go test ./app/backend/internal/mediaservers/...`. Acceptance: own and synced play of one key within 24 hours count once with own source and date; hidden then later synced play shows again; another person's server play does not undo a hidden mark; Trakt and Simkl join through their own rows; a title leaving the Library (`state = 'removed'`) keeps the own play and hides synced rows; off switch keeps own plays visible; a show whose order maps season/episode differently (`AltSeason`/`AltEpisode`) keeps each mark on its TMDB episode.
- Depends on: Phases 1 and 2.
- Newer-release break: upstream changes to `watched_mine.go` and `store_watched_local.go`; the merge logic lives in new files and calls small hooks in the two old files.

### Phase 4: Tick on Library show episode cards (smallest useful version)

- Goal: tick an episode on the signed-in person's Library show rows with today's date and Undo, using routes from Phases 2 and 3.
- Files: new `app/frontend/src/lib/mediafiles/plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`; new keys in `messages/en/mediafiles.json`; edit `lib/shows/SeasonFolds.svelte` (add a Library flag or title id prop and render `PlayTick` on each card near line 96-106), `lib/discover/TitlePage.svelte` (pass Library state at line 666), `lib/shows/ShowPage.svelte` (use the `EpisodeList` action snippet at line 583 for the no-TMDB fallback); new Vitest specs beside the parts; new Playwright spec `app/tests/mediafiles/plays.spec.ts` and a new project entry in `app/frontend/playwright.config.ts`.
- Data and API: calls Phase 2 routes: `GET /api/v1/my/watched/{kind}/{key}` for state, `POST /api/v1/my/plays` for one episode today, `DELETE /api/v1/my/plays/{id}` for Undo, hidden route for unticking a synced-only play. The tick sends the card's `tmdb_season`/`tmdb_episode` when the view remapped it (`EpisodeView.byOrder`), and an `outside_order` episode keeps TMDB numbers. No season tick, date sheet, title page mark sheet or history page.
- Tests and commands: `npm --prefix app/frontend run check`; `npm --prefix app/frontend run lint`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=plays`. Acceptance: tick survives reload; Undo removes the own mark and returns the row to its prior state; unticking a synced play hides it and it stays hidden after a later sync; another sign-in sees only its own ticks; watch history off still shows own ticks; phone and desktop, light and dark, RTL.
- Depends on: Phases 1, 2 and 3.
- Newer-release break: `TitlePage.svelte`, `SeasonFolds.svelte` and `ShowPage.svelte` are shared edits; keep the tick a new part with a small mount. Feature 2 also edits `TitlePage` and show episode rows.

### Phase 5: Full marking controls and date choices

- Goal: add the non-minimal controls: season ticks, earlier-episode question, title page mark sheet, date sheet, date edit and the month read.
- Files: new `lib/mediafiles/SeasonTick.svelte`, `DateSheet.svelte`, `MarkPlayedSheet.svelte`; edit `lib/shows/SeasonFolds.svelte`, `lib/discover/TitlePage.svelte`, `lib/core/i18n/messages/en/mediafiles.json`; edit `mediaservers/routes_plays.go` and `routes_plays_test.go`; tests beside parts.
- Data and API: add `PUT /api/v1/my/plays/{id}` to change `watched_at`; `GET /api/v1/my/plays?month=&kind=` for one month of own and synced entries; `POST /api/v1/my/plays` gains date choice (just now, release date, earlier day) and a whole-season list; season tick uses one batch request; date validation refuses future times and accepts dates down to the release date.
- Tests and commands: `go test ./app/backend/internal/mediaservers/...`; `npm --prefix app/frontend run check`; `npm --prefix app/frontend run lint`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=plays`. Acceptance: one request marks a season and Undo removes that group; earlier-episode question asks once; release-date choice is disabled when no date is known; date edit moves the own play; month read returns entries ordered by date.
- Depends on: Phases 2, 3 and 4.
- Newer-release break: `TitlePage` and `SeasonFolds` also change in feature 2; keep date sheet and mark sheet as separate new files and small mounts.

### Phase 6: Watched history page (all three concept screens)

- Goal: build all three concept screens at `/settings/watched-history`: day-grouped history with source labels, entry dots sheet, and date sheet.
- Files: new `app/frontend/src/routes/settings/watched-history/+page.svelte`; new `lib/mediafiles/HistoryDay.svelte`, `HistoryEntry.svelte`, `EntryMenu.svelte`; reuse `Sheet.svelte`, `DateSheet.svelte` and toast Undo; add the row in `lib/core/settings.ts` (`group: 'profile', need: 'self'` near line 89-93), backend `core/parts/table_screens.go` `screenOwners` (line 13, near `/settings/account` line 55), `structure-graph.ts` `ROUTES` (line 79), and the phone-audit list; new keys in `messages/en/mediafiles.json`; new Playwright spec `app/tests/mediafiles/watched-history.spec.ts` and project entry in `playwright.config.ts`.
- Data and API: reads `GET /api/v1/my/plays?month=&kind=` with synced rows merged, filtered for Kids by `AllowedTitleIDs`; mutations use Phase 2 and 5 routes; synced remove writes `user_unwatched` and the sheet says the play stays on the server; changing a synced entry's date creates an own play and hides the synced one.
- Tests and commands: `npm --prefix app/frontend run check`; `npm --prefix app/frontend run lint`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=plays`; `npm --prefix app/frontend run test:e2e:phone-audit` if the phone-audit list changed. Acceptance: day grouping with source labels; month switch; empty states for off switch, unlinked account and no plays; dots sheet has Change date, Add a rewatch and Remove; own remove deletes the row with Undo; synced remove hides and explains the play stays; rewatch adds a second row and keeps the first; change date picks just now, release date or earlier day; phone and desktop, light and dark, RTL.
- Depends on: Phases 2, 3 and 5 (uses the tick state from Phase 4).
- Newer-release break: upstream changes to `Sheet.svelte` or route metadata; the page is a new route and new parts.

### Phase 7: Titles outside the Library, ref keys and owner copy hardening

- Goal: mark movies and shows that are not in the Library from metadata title pages, cover shows with no TMDB id using `ref`, and verify copied owner marks.
- Files: new `lib/discover/TargetPlays.svelte` mount in `lib/discover/TitlePage.svelte`; reuse `SeasonFolds.svelte` for non-Library show episodes (it already lists metadata episodes for any show) and the Phase 5 mark sheet for movies; edit `lib/shows/ShowPage.svelte` or its play key path for `ref`; edit `mediaservers/routes_plays.go` to accept `ref`; add tests in `mediaservers/routes_plays_test.go` and `store_plays_test.go`; frontend tests in `lib/discover`.
- Data and API: uses Phase 2 and 5 routes with `kind` and `tmdb_id` or `ref`; release-date fill uses `air_date` from metadata or items; no new table; title page for non-Library titles is the same `TitlePage` rendered by `/title/[kind]/[tmdb]`.
- Tests and commands: `go test ./app/backend/internal/mediaservers/...`; `npm --prefix app/frontend run check`; `npm --prefix app/frontend run lint`; `npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=plays`. Acceptance: non-Library mark survives until the title arrives and then `title_id` links; a show with a `tvmaze` ref works; release-date choice is disabled when no date is known; owner `watched_local` copy is verified once; Kodi push still works for the owner; a Kid cannot mark a non-Library title.
- Depends on: Phases 1, 2, 3, 4 and 5.
- Newer-release break: upstream changes to `TitlePage.svelte` and metadata episode components; both are small mounts around new parts.

## Corrections after review

- The concept table says all three screens are built with none left out. It missed the show progress panel, the filter and counts in `k-hist-d.jpg`; `009-watched-history-page` now holds them.
- The import column is `import_run_id`, not `import_id`, and the release is 1.4.23 with newest main migration 0305 (`shared-decisions.md` sections 6 item 3 and 7 item 75).
- All build specs stand on release 1.4.26, newest main migration 0338 (shared decision 130). This research read 1.4.22, so check every cited file and line again.

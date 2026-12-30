---
title: "Implementation Plan: Watched history page"
description: "Add the /settings/watched-history route, day and entry components, entry menu and date sheet flow, profile settings row, screen owner, route map, phone audit entry and browser tests. Prove it with the frontend checks, the plays browser project, the phone audit, the design system check and the citation check."
trigger_phrases:
  - "watched history page plan"
  - "settings watched history plan"
  - "phase 9 watched history page plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Watched history page

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, SvelteKit 3 and Vite 8 |
| **Framework** | HolyArrs frontend modules `mediafiles`, `core`, `ui` and Settings route tree, plus Go backend `core/parts` screen table |
| **Storage** | None added. Reads and writes `user_plays` and `user_unwatched` through the phase 4 and 7 HTTP routes |
| **Testing** | Vitest, Playwright `plays` project, phone audit, Go `core/parts` tests, design system check and citation check |

### Overview
Add the static page at `/settings/watched-history`, the `HistoryDay`, `HistoryEntry`, `EntryMenu` and `HistoryShowPanel` components with the `history.ts` helpers in `lib/mediafiles`, and the `mediafiles.history.*` message keys. Register the page in `settings.ts`, `table_screens.go`, `structure-graph.ts`, `phone-audit.spec.ts` and `playwright.config.ts`. Add the browser spec, design system page docs with screenshots and the code skill references. Prove it with the frontend check, lint, unit tests, `plays` browser project, phone audit, Go parts tests, design system check and citation check.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/frontend/src/lib/core/settings.ts`: add one profile section row for `/settings/watched-history` near the existing `/settings/account` row.
- `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`: append the `mediafiles.history.*` keys.
- `app/frontend/src/lib/mediafiles/index.ts`: add exports for the four new components, the history entry type, `historyNow`, `loadHistoryMonth`, `loadMonthPlays` and `loadWatchedFlags`.
- `app/backend/internal/core/parts/table_screens.go`: add `"/settings/watched-history": Core` near `"/settings/account"`.
- `app/frontend/src/structure-graph.ts`: add the route to `mediafiles` in `ROUTES`.
- `app/tests/whole-app/phone-audit.spec.ts`: add `/settings/watched-history` to the `pages` array.
- `app/frontend/playwright.config.ts`: add `**/mediafiles/watched-history.spec.ts` to the `plays` project `testMatch` list.

New files are the page route, `HistoryDay.svelte`, `HistoryEntry.svelte`, `EntryMenu.svelte`, `HistoryShowPanel.svelte`, `history.ts`, `history.test.ts`, `app/tests/mediafiles/watched-history.spec.ts`, the design system page README and screenshots. `plays.ts` and `plays.svelte.ts` are fork files from phases 6 and 8. The design system and skill folders are fork files from topics `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill`. On a move to a newer release, `fork/repin.sh` stops on a conflict in the seven upstream files (`fork/repin.sh:42-46`). Reopen the new upstream copy of each file, keep upstream rows and entries, reapply the one row or array item for watched history, append the message keys, then rerun the frontend checks, the `plays` project, the phone audit, the Go parts tests and the design system and citation checks. The page route and the new components are new files and cannot conflict.

### Components and Message Files

New components in `app/frontend/src/lib/mediafiles`:
- `history.ts`: pure helpers `groupByLocalDay(entries, timeZone)`, `dayCounts`, `monthCounts`, `filterKind`, `firstDays(groups, 10)`, `nextEpisode(episodes, watched)` and `seasonTotals(episodes, watched, today)`. Episodes count only when `isAired` is true and the season is above 0.
- `HistoryDay.svelte`: props `{ day: string, today: boolean, counts: { episodes: number, movies: number }, entries: HistoryEntryView[], onchanged: () => void }`. A `<section>` with the heading "Today, 22 Dec" or weekday and date, the counts and the rows.
- `HistoryEntry.svelte`: props `{ entry: HistoryEntryView, poster: string, name: string, onchanged: () => void }`. Poster, name, then "S2 E3" from `display_season` and `display_episode` or "Movie", "watched again" in the accent colour when `rewatch`, "Not on server" when `title_id` is 0, and the source (`mediafiles.history.source.*`): after the code with a middle dot on phone, in its own column on wide screens. The title links to `/library/{title_id}` when above 0, else `/title/{kind}/{tmdb_id}`. `EntryMenu` sits at the logical end.
- `EntryMenu.svelte`: props `{ entry: HistoryEntryView, name: string, poster: string, onchanged: () => void }`. It uses `#lib/ui/Menu.svelte` with `portal`, a dots trigger in `var(--text-muted)` with a `var(--tap)` target and label `mediafiles.history.entryActions` (`ActionMenu` is white glass made for artwork and cannot be seen on a light row), and three `MenuItem`s: Change date (`icon: 'calendar'`), Watched again (`icon: 'replay'`) and Remove from my history (`icon: 'trash'`, `destructive: true`, `sub` "The play stays in {source}" when `synced`). Change date opens `DateSheet.svelte` with `keptDate` and `onrewatch`. It uses `updatePlayDate`, `addPlay`, `hidePlay`, `addRewatch`, `removeWatched`, `restoreWatched`, `removePlay` and `undoCreated` from the barrel. After each write it calls `loadPlays` for the target and `onchanged`.
- `HistoryShowPanel.svelte`: props `{ entry: HistoryEntryView, onchanged: () => void }`. It reads the seasons and episodes from `GET /api/v1/metadata/show/{tmdb_id}` and `.../seasons/{number}`, or `GET /api/v1/titles/{id}/episodes` for a show with only a `ref`, the plays state with `loadPlays`, and for a Library show `GET /api/v1/titles/{id}/episodes` for the server state (an episode is on the server when a slot has a `file_id` and is not `file_missing`) and `GET /api/v1/downloads/view` for rows with that `title_id` (`progress`, and the season from their `episodes`; read `DownloadRow` in `core/types.ts` first). A season shows "Downloading {percent}%" when such a row holds it, else "Not on server" when none of its aired episodes is on the server. Season rows use `SeasonTick`. Episode rows use `PlayTick` with `pressed` and `ontick`, pass `episodes` with air days, and save with `markEpisode` (Undo through `undoCreated`) or `removeWatched` (Undo through `restoreWatched`), so the question about earlier episodes comes here too. "Mark S{s} E{e} watched" calls `markEpisode` for the next episode, after the same question. "Download seasons {from} to {to}" lists the aired seasons with no episode on the server and links to `/library/{title_id}`. The panel shows from the 1100px width upwards, read from `#lib/ui/watch-width.ts`.
- `routes/settings/watched-history/+page.svelte`: reads the viewer's zone from `Intl.DateTimeFormat().resolvedOptions().timeZone`, keeps month and filter in `?month=YYYY-MM&kind=`, calls `loadHistoryMonth(month, tz)` once for both kinds and filters on the client so the three counts stay right. A missing, bad or future `month` in the address means the current month. It draws the head line, the filter (`SegmentedControl` on wide screens, pills on phone), the month switch (arrows on wide screens, a `Menu` of months under the title on phone), the day groups, "Show earlier in {month}", the panel and the empty states. It uses `PageHeader` with Profile as parent. No direct `api` call for a play route.

`HistoryEntryView` is the month entry shape from phase 7: `id?: number`, `kind: 'movie' | 'show'`, `tmdb_id: string`, `ref: string`, `title_id: number`, `name: string`, `year: number`, `season: number`, `episode: number`, `display_season: number`, `display_episode: number`, `episode_name?: string`, `watched_at: string`, `source: 'own' | 'plex' | 'jellyfin' | 'emby' | 'silo' | 'kodi' | 'trakt' | 'simkl'`, `own: boolean`, `synced: boolean`, `rewatch: boolean`, `import_run_id?: number`, `release_date?: string`.

Message file: `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` gets all `mediafiles.history.*` keys. No file under `messages/en/` other than `mediafiles.json` changes. `settings.ts` uses `mediafiles.history.settingsLabel` and `mediafiles.history.settingsAbout` so the settings row stays in the same module message file.

Message keys:

| Key | English text |
|---|---|
| `mediafiles.history.settingsLabel` | `Watched history` |
| `mediafiles.history.settingsAbout` | `Your plays by day, with dates and sources` |
| `mediafiles.history.pageTitle` | `Watched history` |
| `mediafiles.history.summary` | `{episodes} and {movies} in {month} so far` |
| `mediafiles.history.summaryPast` | `{episodes} and {movies} in {month}` |
| `mediafiles.history.episodesOne` | `{n} episode` |
| `mediafiles.history.episodesOther` | `{n} episodes` |
| `mediafiles.history.moviesOne` | `{n} movie` |
| `mediafiles.history.moviesOther` | `{n} movies` |
| `mediafiles.history.all` | `All` |
| `mediafiles.history.shows` | `Shows` |
| `mediafiles.history.movies` | `Movies` |
| `mediafiles.history.today` | `Today, {date}` |
| `mediafiles.history.movie` | `Movie` |
| `mediafiles.history.watchedAgain` | `watched again` |
| `mediafiles.history.notOnServer` | `Not on server` |
| `mediafiles.history.showEarlier` | `Show earlier in {month}` |
| `mediafiles.history.staysIn` | `The play stays in {source}` |
| `mediafiles.history.profile` | `Profile` |
| `mediafiles.history.panel.watched` | `{n} of {total} watched` |
| `mediafiles.history.panel.watchedAired` | `{n} of {total} aired watched` |
| `mediafiles.history.panel.next` | `Next S{season} E{episode}` |
| `mediafiles.history.panel.seasonCount` | `{n} of {total}` |
| `mediafiles.history.panel.season` | `Season {season}` |
| `mediafiles.history.panel.episode` | `Episode {episode}` |
| `mediafiles.history.panel.nextUp` | `Next up` |
| `mediafiles.history.panel.todayShort` | `Today` |
| `mediafiles.history.panel.downloading` | `Downloading {percent}%` |
| `mediafiles.history.panel.mark` | `Mark S{season} E{episode} watched` |
| `mediafiles.history.panel.downloadOne` | `Download season {season}` |
| `mediafiles.history.panel.downloadRange` | `Download seasons {from} to {to}` |
| `mediafiles.history.panel.downloadList` | `Download seasons {list}` |
| `mediafiles.history.previousMonth` | `Previous month` |
| `mediafiles.history.nextMonth` | `Next month` |
| `mediafiles.history.monthLabel` | `{month}` |
| `mediafiles.history.entryActions` | `Actions for {name}` |
| `mediafiles.history.changeDate` | `Change date` |
| `mediafiles.history.addRewatch` | `Watched again` |
| `mediafiles.history.remove` | `Remove from my history` |
| `mediafiles.history.source.own` | `Marked by you` |
| `mediafiles.history.source.plex` | `From Plex` |
| `mediafiles.history.source.jellyfin` | `From Jellyfin` |
| `mediafiles.history.source.emby` | `From Emby` |
| `mediafiles.history.source.silo` | `From Silo` |
| `mediafiles.history.source.kodi` | `From Kodi` |
| `mediafiles.history.source.trakt` | `From Trakt` |
| `mediafiles.history.source.simkl` | `From Simkl` |
| `mediafiles.history.emptyOffTitle` | `Watch history is off` |
| `mediafiles.history.emptyOffBody` | `Plays you mark by hand still show here. History from Plex, Trakt and Simkl is off.` |
| `mediafiles.history.emptyUnlinkedTitle` | `No linked history` |
| `mediafiles.history.emptyUnlinkedBody` | `Link Plex, Trakt or Simkl to bring in their plays, or mark plays by hand.` |
| `mediafiles.history.emptyMonthTitle` | `No plays this month` |
| `mediafiles.history.emptyMonthBody` | `Pick another month or mark a play.` |
| `mediafiles.history.removedOwn` | `{name} removed` |
| `mediafiles.history.removedSynced` | `{name} removed from your history. The play stays in {source}` |
| `mediafiles.history.rewatchAdded` | `{name} added as a rewatch` |
| `mediafiles.history.dateChanged` | `{name} moved to {date}` |
| `mediafiles.history.failed` | `Couldn't change your history` |
| `mediafiles.history.undo` | `Undo` |
| `mediafiles.history.loading` | `Loading your plays…` |
| `mediafiles.history.loadFailed` | `Couldn't load your history` |
| `mediafiles.history.retry` | `Try again` |
| `mediafiles.history.emptyShows` | `No shows in {month}` |
| `mediafiles.history.emptyMovies` | `No movies in {month}` |
| `mediafiles.history.keyFallback` | `{kind} {key}` |
| `mediafiles.history.episode` | `S{season} E{episode}` |

### States

| State | The page shows |
|---|---|
| Loading | The head with the month switch usable, `loading` and row skeletons. No counts yet. |
| Failed or offline | `LoadError` with `loadFailed` and `retry`. The month switch still works. |
| Month with no entries | By this order: `enabled` false gives `emptyOff`, else `linked` false gives `emptyUnlinked`, else `emptyMonth`. |
| Filter with no entries | `emptyShows` or `emptyMovies`, with the three counts still shown |
| Name or poster read failed | `keyFallback` or the entry name, and a placeholder poster. The row and its menu work. |
| Panel reading | Skeleton rows. A failed read hides the panel only. |

A new install has watch history off, so `emptyOff` is what many people see first. It says that marks made by hand still show.

`loadHistoryMonth` keeps a request number and drops an answer that is not the newest. The phone month `Menu` lists twelve months that end at the current month, or six after the chosen month when that is earlier, so older months are reached by picking again. The panel reads at most four seasons at a time.

Screens that shaped the list: pictures `k-hist` and `k-fix` set the layout. The YouTube History flow shows Today above the rows, the Letterboxd Diary flow marks a rewatch on the row, and the Prime Video flow Deleting a watch history says at once what left the list. A toast with Undo does that here, so no notice row is left behind.

### Tables Read by the Routes

No table is created or changed in this phase. The page calls routes that read these columns from tables owned by `specs/006-f01-watched-history/003-plays-and-hidden-tables` and the upstream watch tables:

| Table | Column | Type and rule |
|---|---|---|
| `user_plays` | `id` | INTEGER PRIMARY KEY |
| `user_plays` | `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `user_plays` | `kind` | TEXT NOT NULL CHECK IN (`movie`, `show`) |
| `user_plays` | `tmdb_id` | TEXT NOT NULL DEFAULT `''` |
| `user_plays` | `ref` | TEXT NOT NULL DEFAULT `''` |
| `user_plays` | `season` | INTEGER NOT NULL DEFAULT 0 |
| `user_plays` | `episode` | INTEGER NOT NULL DEFAULT 0 |
| `user_plays` | `title_id` | INTEGER NULL REFERENCES `titles(id)` ON DELETE SET NULL |
| `user_plays` | `watched_at` | TEXT NOT NULL, UTC in `database.TimeLayout` |
| `user_unwatched` | `id`, `user_id`, `kind`, `tmdb_id`, `ref`, `season`, `episode` | same types and checks as `user_plays` |
| `user_unwatched` | `title_id` | INTEGER NULL REFERENCES `titles(id)` ON DELETE SET NULL |
| `user_unwatched` | `hidden_before` | TEXT NOT NULL, UTC in `database.TimeLayout` |
| `watch_state` | `media_server_id`, `account_key`, `title_id`, `kind`, `season`, `episode`, `last_watched_at` | upstream main schema, read by phase 7 month merge |
| `trakt_watch_state` | `user_id`, `title_id`, `kind`, `season`, `episode`, `last_watched_at` | upstream main schema, read by phase 7 month merge |
| `simkl_watch_state` | `user_id`, `title_id`, `kind`, `season`, `episode`, `last_watched_at` | upstream main schema, read by phase 7 month merge |

### Routes, Permissions and Fields

This phase adds no route. It calls the existing personal play routes.

| Method and path | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `GET /api/v1/my/plays?month=YYYY-MM&kind=movie|show` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Own person only. Filters entries with `metadata.View.Allows` and drops non-Library entries for a Kid or a hidden kind (phase 4 access rule). |
| `GET /api/v1/my/watched` | `webserver.NeedSignedIn` | `read` | `parts.Media` | Own person only. Supplies `enabled` and `linked` for the page empty states. |
| `PUT /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own row only. Disallowed Library title or Kid non-Library row answers 404. |
| `POST /api/v1/my/plays` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own rows only. A Kid cannot add a non-Library play or a Library title outside the view. |
| `DELETE /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own row only. Another person or missing id answers 404. |
| `PUT /api/v1/my/unwatched` | `webserver.NeedSignedIn` | `write` | `parts.Media` | Own hidden row only. Disallowed title answers 404. |

`GET /api/v1/my/plays?month=YYYY-MM&kind=movie|show` from phase 7:
- Request query `month` is required `YYYY-MM` in the zone of the optional `tz`. Missing or malformed answers 400, and so does an unknown `tz`. `kind` is optional `movie` or `show`, empty means both, anything else answers 400.
- Answer fields: `month` string, `kind` string, `entries` array sorted by `watched_at` descending then own `id` descending.
- Each entry: `id` int64 omitted for a synced-only row, `kind` string, `tmdb_id` string, `ref` string, `title_id` int64 (`0` when not in the Library), `name` string, `year` int, `season` int, `episode` int, `display_season` int, `display_episode` int, optional `episode_name` string, `watched_at` string in `database.TimeLayout`, `source` string (`own`, `plex`, `jellyfin`, `emby`, `silo`, `kodi`, `trakt` or `simkl`), `own` boolean, `synced` boolean, `rewatch` boolean, optional `import_run_id` int64, optional `release_date` string `YYYY-MM-DD`.

`GET /api/v1/my/watched` from phase 5:
- Answer fields: `enabled` boolean (false when Read watch history is off), `linked` boolean (true when a media server account, Trakt or Simkl is linked), `movies` int64 array, `shows` object keyed by title id then season number.

`PUT /api/v1/my/plays/{id}` from phase 7:
- Request body `watched_at` string RFC 3339 required. A time more than 5 minutes ahead answers 400.
- Answer fields: `id` int64, `watched_at` string in `database.TimeLayout`.

`POST /api/v1/my/plays` from phases 4 and 7:
- Request fields: `kind` string, `tmdb_id` string or `ref` string, `season` int and `episode` int for one episode or a movie (movie `0` and `0`), or `episodes` array of `{season: int, episode: int}` for a batch, optional `watched_at` string RFC 3339 UTC. Send either single `season` and `episode` or `episodes`, not both. No `title_id` field.
- Answer 201 fields: `ids` int64 array with one created play id per row in request order, `title_id` int64 or null, and `watched_at` string in UTC `database.TimeLayout`.

`DELETE /api/v1/my/plays/{id}` from phase 4:
- Request path `id` int64. Answer 204 with no body.

`PUT /api/v1/my/unwatched` from phase 4:
- Request fields: `kind` string, `tmdb_id` string or `ref` string, `season` int, `episode` int, optional `hidden_before` string RFC 3339 UTC (default now UTC).
- Answer 200: `{"saved":true}`.

### Entry Action Rules

"Name" below means the key of the entry: kind, `tmdb_id` or `ref`, season and episode.

| Action | Own-only entry | Synced-only entry | Merged own and synced entry |
|---|---|---|---|
| Change date | `PUT /api/v1/my/plays/{id}` with the chosen time | `POST /api/v1/my/plays` at the chosen time, then `PUT /api/v1/my/unwatched` with `hidden_before` now | `PUT /api/v1/my/plays/{id}`, then `PUT /api/v1/my/unwatched` with `hidden_before` now |
| Watched again | `POST /api/v1/my/plays` now, nothing else | `POST` now. When the synced play is under 24 hours old, first `POST` its time, so both stay listed | `POST` now |
| Remove | `DELETE /api/v1/my/plays/{id}` | `PUT /api/v1/my/unwatched` with `hidden_before` now, toast names the source | `DELETE`, then `PUT /api/v1/my/unwatched` with `hidden_before` now |
| Undo after Remove | `POST` with the old date and `import_run_id` | `PUT /api/v1/my/unwatched` with the old `hidden_before` or `1970-01-01T00:00:00Z` | Both |

Change date uses `DateSheet.svelte` from `008-mark-controls-and-sheets` with `releaseDate` from the entry and `value` from `watched_at`. Before a write that hides, the menu reads the old `hidden_before` of the key from `loadPlays` (`episodes[].hidden_before`), for Undo. Undo of a date change puts the old time back with `updatePlayDate`, or deletes the added play, and writes the old `hidden_before` or `1970-01-01T00:00:00Z`. The menu is busy while it writes, so one action cannot run twice. A `404` on an own id means another tab removed the play: reload, no error. Toasts use `toasts.svelte.ts` with the `mediafiles.history.undo` action.

### Design System, Code Skill and Registration

- `design-system/pages/pages.json` gains one entry with folder `settings/watched-history`, name `Watched history`, code globs for the route and history parts, and screenshot globs for `screenshots/*.png`.
- `design-system/pages/settings/watched-history/README.md` follows the page doc shape and has a picture before the first section. Its sections cover What you can do, Layout, Window width, States, Rules, Change this page and More about this page. `screenshots/` holds the four named PNG files `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`.
- `design-system/planned.json` and `planned.md` update the planned rows for the Watched history screen and the `HistoryDay`, `HistoryEntry` and `EntryMenu` parts. They stay out of `components.json` and `pages.json`.
- `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` records a settings profile page with `need: 'self'` and its `Core` screen owner row.
- `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` records that a settings page keeps its labels in its module message file when the settings map asks for those keys.
- `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` records the `watched-history.spec.ts` browser case inside the `plays` project and the phone audit list step.
- `app/frontend/src/structure-graph.ts` adds `[/^routes\/settings\/watched-history\b/, 'mediafiles']` to `ROUTES`.
- `app/tests/whole-app/phone-audit.spec.ts` adds `/settings/watched-history` to `pages` next to `/settings/account`.
- `app/frontend/playwright.config.ts` makes the `plays` project `testMatch` array hold both `**/mediafiles/plays.spec.ts` and `**/mediafiles/watched-history.spec.ts`.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/frontend/src/lib/mediafiles/DateSheet.svelte && test -f app/backend/internal/mediaservers/routes_plays.go && echo ok` prints `ok`
- [ ] `rg -q 'GET /api/v1/my/plays' app/backend/internal/mediaservers/routes_plays.go && echo ok` prints `ok`

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check)` exits 0
- [ ] `(npm --prefix app/frontend run lint)` exits 0
- [ ] `(npm --prefix app/frontend run test)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Settings page with module parts and one month state

### Key Components
- **`+page.svelte`**: Static route under `routes/settings/watched-history`. Reads `?month=YYYY-MM` or the current local month, calls `loadHistoryMonth` from `plays.svelte.ts`, groups by local day, renders the head, filter, month switch, days, panel and empty states, and reloads on `onchanged`.
- **`HistoryDay.svelte`**: Day section with a local date heading, counts and one row per entry.
- **`HistoryShowPanel.svelte` and `history.ts`**: The show panel and the pure rules behind head, days and panel.
- **`HistoryEntry.svelte`**: Entry row with poster, title link, episode line, source words and `EntryMenu`.
- **`EntryMenu.svelte`**: Menu and date sheet flow for Change date, Watched again and Remove with Undo toasts, using only the exported plays helpers.
- **`plays.ts` and `plays.svelte.ts`**: `plays.ts` adds `loadMonthPlays(month, tz)` and `loadWatchedFlags()` helpers and `HistoryEntryView`. `plays.svelte.ts` adds `historyNow` state with the entries, month, kind, `enabled`, `linked`, loaded and failed fields, `loadHistoryMonth(month, tz)` that calls both helpers, and a reset in `onSignedOut`. The page and menu call these helpers and the phase 6 and 8 play helpers only through `lib/mediafiles/index.ts`. There is no second play client or state file, and no direct `api` call for a play route in the page or menu.
- **`settings.ts`**: Adds the profile section row with `need: 'self'`, so every signed-in person sees the page and Kids can open their own history.
- **`table_screens.go` and `structure-graph.ts`**: Register the screen as `Core` and map the route to `mediafiles`.
- **`phone-audit.spec.ts` and `playwright.config.ts`**: Add the page to the phone audit and the watched history spec to the `plays` project.

### Data Flow
The page mounts and reads the selected month from the address or uses the current local month, and the viewer's zone. It calls `loadHistoryMonth` in `plays.svelte.ts`, which calls `loadMonthPlays(month, tz)` for one request with the merged entries (`source`, `watched_at`, `display_season`, `display_episode`, `own`, `synced` and optional `id` and `release_date`) and `loadWatchedFlags` for the `enabled` and `linked` fields from `GET /api/v1/my/watched`. Entries are grouped by the local date of `watched_at` and sorted as returned by the API. When the month has no entries, the page picks the empty copy from `enabled` and `linked` and still shows own entries when `enabled` is false. Month buttons update `?month=` and reload. The dots button opens `EntryMenu`, which opens `DateSheet` for Change date, calls the exported helpers for the writes in the action table, calls `loadPlays` for the target and `loadHistoryMonth`, then calls `onchanged` so the page reloads. A failed write keeps the sheet open and shows a failure toast. On sign-out `plays.svelte.ts` clears `historyNow` with its other state.
### Plays Without a Date

- The button stands after the last day group. Its text is `mediafiles.history.undated` = `Date unknown ({n})`. It has `aria-expanded` and is closed when the page opens.
- Opening it calls `loadHistoryMonth` with `month=none` and draws the rows with `HistoryDay`, with the head `mediafiles.date.unknown` and its counts. The order is the server order. It shows 50 rows, then `mediafiles.history.undatedMore` = `Show more` for the next 50.
- A row has the same parts and dots menu as a dated row. Change date opens the date sheet on no date. A chosen date moves the row into its month and lowers the count. Its Undo sends `date_unknown: true`.
- Watched again adds a dated play and keeps the row. Remove from my history removes it, and Undo brings it back without a date.
- These rows are not in the month line, not in the counts of the All, Shows and Movies switch and not in the month list on a phone. The switch still filters them.
- While it loads: three skeleton rows. A failed read: the load error of the page with a retry. The same on phone and desktop. A Kid sees only rows the server gives.
- `updatePlay` and `updatePlayDate` take `watchedAt: string | null`, and `null` sends `date_unknown: true`.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 7 month route and phase 8 date sheet exist. Implementation adds messages and the settings row, screen owner, route map, phone audit and project entries, then the three components, the page, the browser spec and the design system and code skill updates. Verification runs the frontend checks, unit tests, `plays` browser project, phone audit, Go parts tests, design system check and citation check.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The page with a month of days: All, Shows and Movies, the month switch, "Show earlier", and the "Date unknown" part. Phone and desktop.
- The entry menu, the date sheet opened from it, and the message with Undo after Remove. Phone and desktop.
- The show progress panel. Desktop.
- Empty month, watch history off, no linked account, loading and load error. Kid when it differs.

Examples to learn from, in this folder:

- `context/inspiration/phone/Letterboxd - Diary - 02.webp`: month headings with the day number beside poster rows
- `context/inspiration/phone/YouTube - Watch history - 02.webp`: rows under Today and Yesterday
- `context/inspiration/phone/Spotify - View recently played - 02.webp`: several plays folded under one day with a count
- `context/inspiration/phone/Spotify - View recently played - 04.webp`: filter chips above a dated history
- `context/inspiration/phone/Plex - Watch history - 02.webp`: counts on top and how long ago on each row
- `context/inspiration/phone/Netflix - Hiding a movie from watch history - 03.webp`: the remove question that names the title
- `context/inspiration/desktop/YouTube - History - 02.webp`: day groups with a cross on each desktop row
- `context/inspiration/desktop/Prime Video - Deleting a watch history - 01.webp`: a season folded into one history row
- `context/inspiration/desktop/Prime Video - Deleting a watch history - 02.webp`: a removed row replaced by a one line notice in place
- `context/inspiration/desktop/Netflix - Viewing activity - 02.webp`: a plain desktop table of date, title and action
- `context/inspiration/desktop/SoundCloud - Deleting history - 03.webp`: one centred sentence for an empty history
- `context/inspiration/phone/YouTube - Pausing watch history - 04.webp`: a bar that says history is off, with one button
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository. Build and run browser tests from a clone on a path without spaces until `app/frontend/scripts/precompress.mjs` and the server words check are repaired, as review notes lines 9 and 10 say.

| Command | Expected output |
|---|---|
| `(npm --prefix app/frontend run check)` | exit 0, no svelte-check error |
| `(npm --prefix app/frontend run lint)` | exit 0, no ESLint error |
| `(npm --prefix app/frontend run test)` | exit 0, all Vitest files pass |
| `(npm --prefix app/frontend run e2e -- --project=plays)` | exit 0, all cases in `plays.spec.ts` and `watched-history.spec.ts` pass |
| `(npm --prefix app/frontend run test:e2e:phone-audit)` | exit 0, every page passes at 360 and 390 wide |
| `(go test ./app/backend/internal/core/parts/...)` | `ok` for the parts package and exit 0 |
| `(node design-system/scripts/check.mjs)` | exit 0 |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | exit 0, citations pass |
| `(node app/frontend/scripts/page-words.mjs)` | `page words: 0 found` |

The browser spec uses `owner`, `signIn` and the API helpers from `app/tests/helpers`. It seeds own and synced entries through the play routes and a routed month answer where needed, then opens `/settings/watched-history`. Cases cover day headings, source labels for `own`, `plex` and `trakt`, Today and day counts in a zone west of UTC, the filter counts, Show earlier, the show panel, previous and next month, the three empty states with routed `enabled` and `linked`, each menu action with intercepted methods and bodies, Undo on remove and rewatch, date sheet release date disabled when unknown, phone width 390, light, dark and right to left. Each test removes the plays it creates through `DELETE /api/v1/my/plays/{id}`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Node.js with the existing frontend dependencies in `app/frontend/package.json`, Chromium installed with `npx --prefix app/frontend playwright install chromium`, Go 1.27.5 for the parts package tests, the design-system scripts from `specs/002-holyarrs-design-system`, and the citation check from `.skilled`. Existing `Sheet.svelte`, `IconButton.svelte`, `PageHeader.svelte`, `EmptyState.svelte`, `toasts.svelte.ts`, `plays.ts` and `plays.svelte.ts` from phases 6 and 8, `DateSheet.svelte` from phase 8 and `format.ts`. No new package is added.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the page shows another person's play, a synced play reappears after Remove, a menu action calls the wrong route or fails to reload the list, the phone audit fails on the page, or the design system and skill checks fail. Revert the phase commit with `git revert <commit>`.

The new route, new components and helpers, browser spec and page docs are removed. The seven upstream files revert to their `sofa-time` ancestor text, and the design system and code skill rows revert with the same commits. This phase has no table or migration, so no database rollback is needed. Test plays created in a development database can be removed through `DELETE /api/v1/my/plays/{id}`. Hidden rows left by tests can be cleared by a later `PUT /api/v1/my/unwatched` with `hidden_before` set to `1970-01-01T00:00:00Z`.
<!-- /ANCHOR:rollback -->

---

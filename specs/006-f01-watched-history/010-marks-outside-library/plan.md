---
title: "Implementation Plan: Marks outside the Library"
description: "Add the TargetPlays part and tests for titles before the Library, extend ref key handling and release date choices, tighten backend ref validation and ref-aware title lookup, and verify the copied owner marks and Kodi push. Prove it with Go tests, frontend checks, the plays browser project, the design system check and the citation check."
trigger_phrases:
  - "marks outside library plan"
  - "target plays plan"
  - "phase 10 marks outside library plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Marks outside the Library

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, SQLite with `modernc.org/sqlite`, TypeScript 6, Svelte 5 runes |
| **Framework** | HolyArrs `mediaservers` backend and `discover`, `mediafiles`, `shows` frontend modules |
| **Storage** | Existing `holyarrs.db` tables `user_plays`, `user_unwatched` and `watched_local`. No new table, column or migration |
| **Testing** | Go `testing`, Vitest, Playwright `plays` project, Svelte check, ESLint, design system check and citation check |

### Overview
Add `TargetPlays.svelte` and `title-page.test.ts` in `lib/discover` for marking a movie or show before it enters the Library, extend the `plays.ts` ref key and release date helpers, and pass the ref key from `ShowPage.svelte` for a Library show without a TMDB id. Add strict `ref` validation in `routes_plays.go`, test the ref lookup and link triggers of phase 3, and test the copied owner marks and Kodi push with a `verifyOwnerCopy` test helper. Add message keys, extend the `plays` browser spec and update the design system and code skill.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/frontend/src/lib/shows/ShowPage.svelte`: pass the `playTarget('show', title.ids)` result as `target` to `PlayTick`, and pass its fields separately to `SeasonTick` as `tmdbId={target.tmdb_id}` and `ref={target.ref}`, so a show without a valid TMDB id uses its `ref` key.
- `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`: append the `mediafiles.target.*` keys.
- `app/frontend/src/lib/mediafiles/plays.ts` and `plays.test.ts` are fork files from phase 6. `routes_plays.go`, `routes_plays_test.go`, `store_plays.go` and `store_plays_test.go` are fork files from phases 3, 4 and 7. `app/tests/mediafiles/plays.spec.ts` is a fork file from phase 6. Upstream does not carry them.

New files are `app/frontend/src/lib/discover/TargetPlays.svelte` and `app/frontend/src/lib/discover/title-page.test.ts`. The design-system and code-skill files are fork files owned by topics `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill`. `TitlePage.svelte` is upstream and is not edited because `specs/context/decisions/shared-decisions.md` section 4 gives every change to it to feature 2. On a move to a newer release, `fork/repin.sh` stops on a conflict in `ShowPage.svelte` or `mediafiles.json` (`fork/repin.sh:42-46`). Reopen the new upstream copy, keep the upstream row and mount code, reapply the one key expression in `ShowPage.svelte` and append the message keys again, then rerun the frontend checks, the `plays` browser project, the Go `mediaservers` tests, the design system check and the citation check. The fork files and new files do not conflict.

### Components and Message Files

New component in `app/frontend/src/lib/discover`:
- `TargetPlays.svelte`: props `{ kind: 'movie' | 'show', tmdb?: string, ids?: Record<string, string> | null, name: string, seasons?: { number: number, episodes?: number }[], releaseDate?: string | null, seasonsOnly?: boolean, onchanged?: () => void }`. With `seasonsOnly` it draws only the list of seasons of a show, one row each with the season name and a `SeasonTick` that gets that season's episodes, and no Mark watched button, no Watched button, no date and no menu. The title page passes it, because it has its own button (`shared-decisions.md` section 7 item 80). The rest of this paragraph is the full form. It calls `loadPlays` for its key. It draws nothing when that answers 404 (a Kid, or a hidden kind). When `ids` has no `tmdb`, it adds the `tmdb` prop to the ids before `playTarget`. While it reads it shows skeleton rows. A failed season read shows `seasonReadFailed` with Try again for that season, and no season at all shows `noSeasons`. It reads at most four seasons at a time and lists specials last. A watched movie, or a show with every aired episode outside specials watched, shows a pressed Watched button with the date, and its menu offers Change date (`DateSheet` with `updatePlayDate`; a synced play gets an own play and is hidden up to now), Watched again (`addRewatch`) and Remove mark (asks first for a show, then `removeWatched`, with Undo through `restoreWatched`, which keeps each date and `import_run_id`). For a movie it shows a Mark watched button that opens `MarkPlayedSheet.svelte` in movie mode. For a show it lists the seasons from `seasons` or fetches `GET /metadata/show/{tmdb}/seasons/{number}` to get each episode `number` and `air_day`, then opens `MarkPlayedSheet.svelte` in season mode with the aired episodes only (`isAired`). The metadata season answer uses `DetailEpisode`, which has `air_day` and no `air_date`. It builds the key with `playTarget(kind, ids)` and never sends a user id. For a release date it uses the passed `releaseDate`, else the first episode `air_day` from the metadata answer. No date leaves the Release date choice disabled. `MarkPlayedSheet.svelte` and `DateSheet.svelte` come from `lib/mediafiles` through its `index.ts`. `TargetPlays.svelte` stays in `lib/discover` so feature 2 imports it from the same module.
- `title-page.test.ts`: reads `TargetPlays.svelte` and `TitlePage.svelte` and renders `TargetPlays` with `svelte/server`. It checks the movie and show controls, the `seasonsOnly` form without a button, the `MarkPlayedSheet` and `DateSheet` use, the key from `playTarget`, the release date prop and the unchanged `TitlePage` `SeasonFolds` call with `tmdb` and `seasons`. It confirms `TitlePage.svelte` carries no import of `TargetPlays` in this phase and remains ready for feature 2's mount.

Modified frontend files:
- `plays.ts` keeps the phase 6 `playTarget`, `targetPath`, `episodeNumbers` and `playBody` exports and the phase 8 helpers. It adds `releaseDateFromEpisode(ep)` returning `ep.air_day || ''`, `hasReleaseDate(episodes)` and `targetKeyOf(kind, ids)`. `targetKeyOf` calls `playTarget(kind, ids)` and returns its `tmdb_id` when non-empty, else its `ref`, so it keeps the valid numeric TMDB rule with the copied-id guard against `tvdb` and `tvmaze`. The ref order stays `tvmaze`, `tvdb`, `imdb`, then `source:id`, and `targetPath` URL-encodes the key.
- `ShowPage.svelte` computes `const target = playTarget('show', title.ids)`. It passes `target={target}` to the `PlayTick` mount from phase 6 and passes `tmdbId={target.tmdb_id}` and `ref={target.ref}` to the `SeasonTick` mount from phase 8, so no-TMDB shows use the ref key and no longer depend on a missing `realTmdb`.
- `messages/en/mediafiles.json` gains the keys in the table below. No other message file changes.

Message keys in `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`:

| Key | English text |
|---|---|
| `mediafiles.target.markWatched` | `Mark watched` |
| `mediafiles.target.markSeason` | `Mark season {season} watched` |
| `mediafiles.target.chooseSeason` | `Choose a season` |
| `mediafiles.target.loadingSeasons` | `Loading seasons…` |
| `mediafiles.target.noSeasons` | `No seasons found` |
| `mediafiles.target.seasonReadFailed` | `Couldn't load the seasons` |
| `mediafiles.target.marked` | `{name} marked watched` |
| `mediafiles.target.markedSeason` | `Season {season} of {name} marked watched` |
| `mediafiles.target.watched` | `Watched {date}` |
| `mediafiles.target.changeDate` | `Change date` |
| `mediafiles.target.watchedAgain` | `Watched again` |
| `mediafiles.target.removeMark` | `Remove mark` |
| `mediafiles.target.rewatchAdded` | `{name} added as a rewatch` |
| `mediafiles.target.undo` | `Undo` |
| `mediafiles.target.failed` | `Couldn't save your mark` |
| `mediafiles.target.kidRefused` | `This title cannot be marked on this account` |

### Tables Read and Verified

No table is created or changed in this phase. Tables and columns used:

| Table | Column | Type and rule | Owner |
|---|---|---|---|
| `user_plays` | `id` | INTEGER PRIMARY KEY | `specs/006-f01-watched-history/003-plays-and-hidden-tables` |
| `user_plays` | `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE | same |
| `user_plays` | `kind` | TEXT NOT NULL CHECK IN (`movie`, `show`) | same |
| `user_plays` | `tmdb_id` | TEXT NOT NULL DEFAULT `''` | same |
| `user_plays` | `ref` | TEXT NOT NULL DEFAULT `''` | same |
| `user_plays` | `season` | INTEGER NOT NULL DEFAULT 0 | same |
| `user_plays` | `episode` | INTEGER NOT NULL DEFAULT 0 | same |
| `user_plays` | `title_id` | INTEGER NULL REFERENCES `titles(id)` ON DELETE SET NULL | same |
| `user_plays` | `watched_at` | TEXT NOT NULL, UTC in `database.TimeLayout` | same |
| `user_plays` | `import_run_id` | INTEGER NULL, no default, no foreign key | same |
| `user_plays` | audit columns | `created_at`, `created_by`, `updated_at`, `updated_by` TEXT NOT NULL | same |
| `user_unwatched` | `id`, `user_id`, `kind`, `tmdb_id`, `ref`, `season`, `episode` | same types and checks as `user_plays` | same |
| `user_unwatched` | `title_id` | INTEGER NULL REFERENCES `titles(id)` ON DELETE SET NULL | same |
| `user_unwatched` | `hidden_before` | TEXT NOT NULL, UTC in `database.TimeLayout` | same |
| `user_unwatched` | audit columns | `created_at`, `created_by`, `updated_at`, `updated_by` TEXT NOT NULL | same |
| `watched_local` | `title_id` | INTEGER NOT NULL REFERENCES `titles(id)` ON DELETE CASCADE | HolyArrs 1.4.26 main schema |
| `watched_local` | `season`, `episode` | INTEGER NOT NULL DEFAULT 0 | same |
| `watched_local` | `watched` | INTEGER NOT NULL CHECK IN (0, 1) | same |
| `watched_local` | `last_watched_at`, `updated_at` | TEXT NOT NULL | same |
| `watched_local` | `pushed_at`, `updated_by` | TEXT, nullable `pushed_at` | same |

The test helper `verifyOwnerCopy(ctx, q)` in `store_plays_test.go` reads the owner's `watched_local` rows joined to `titles` for `kind IN ('movie', 'show')`, builds the key with the same rule as `playTarget`: a numeric `json_extract(source_ids, '$.tmdb')` that is not equal to the `tvdb` or `tvmaze` id, else a ref from the first present id in `tvmaze`, `tvdb`, `imdb` order as `source:id`. It counts matching rows in `user_plays` for `watched = 1` and `user_unwatched` for `watched = 0` with equal key, equal time and matching `title_id` rule (NULL when `titles.state = 'removed'`). It returns a report of expected and found rows. It does not insert, update or delete rows.

### Routes, Permissions and Fields

This phase adds no route. It changes validation and lookup of the existing personal play routes.

| Method and path | Permission | Scope | Part owner | Assurance | Kid rule |
|---|---|---|---|---|---|
| `POST /api/v1/my/plays` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Own person only. Adult may mark a non-Library movie or show with `title_id` NULL. A Kid gets 404 for a non-Library key and for a Library title outside `metadata.View.Allows`. |
| `GET /api/v1/my/watched/{kind}/{key}` | `webserver.NeedSignedIn` | `read` | `parts.Media` | `false` | Own rows only. A `ref` path key resolves a Library title through `source_ids`. A Kid gets 404 for a title outside the view. |
| `PUT /api/v1/my/unwatched` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Own hidden row only. Same key validation and Kid refusal as `POST`. |
| `DELETE /api/v1/my/plays/{id}` | `webserver.NeedSignedIn` | `write` | `parts.Media` | `false` | Unchanged from phase 4. Own row only. |

`POST /api/v1/my/plays` request fields after this phase:
- `kind` string, `movie` or `show`, required.
- `tmdb_id` string. For a movie it is required, unless `ref` names a Library movie. For a show one of `tmdb_id` and `ref` must be set.
- `ref` string. For a `show`, or for a movie that the `ref` finds in the Library. Format `source:id` where `source` is one of `tmdb`, `tvmaze`, `tvdb`, `imdb` and `id` is 1 to 64 letters, digits, underscores or hyphens. `tmdb:<digits>` is moved to `tmdb_id` first. A bad format, unknown source or a movie `ref` outside the Library answers 400.
- `season` and `episode` integers for one episode or a movie (movie `0` and `0`), from phase 4. Send them alone, without `episodes`.
- `episodes` array of `{season: integer, episode: integer}` for a show batch or several episodes, non-empty, `season >= 0`, `episode > 0`, no duplicate key, at most 200 items. Send it alone, not with `season` and `episode`. Omitted or empty for a movie.
- `watched_at` string optional RFC 3339 UTC, default now UTC, more than 5 minutes ahead answers 400.
- `import_run_id` integer optional, as in phase 4: only a run of the signed-in person, else 400.
- Answer 201: `ids` int64 array with one created play id per row in request order, `title_id` int64 or null, and `watched_at` string in UTC `database.TimeLayout`. A non-Library adult mark returns rows with `title_id` NULL.

`GET /api/v1/my/watched/{kind}/{key}` request and answer from phase 5:
- Path `kind` is `movie` or `show`. Path `key` is a TMDB id or URL-encoded `ref`. Bad `kind` or bad key format answers 400.
- Answer fields: `kind` string, `key` string, `in_library` boolean, `title_id` int64 (`0` when not in the Library), `episodes` array. Each episode has `season`, `episode`, optional `tmdb_season`, optional `tmdb_episode`, `watched` boolean, `hidden` boolean, optional `last_watched_at` string, `source` string, `synced` boolean and optional `play_id` int64.

`PUT /api/v1/my/unwatched` request fields after this phase:
- `kind` string, `tmdb_id` string or `ref` string with the same movie and ref rules as `POST`, `season` and `episode` integers with the same shape rule, `hidden_before` string optional RFC 3339 UTC, default now UTC.
- Answer 200: `{"saved":true}`.

### Ref Lookup and Owner Copy Rules

- `resolvePlayTitle`, built in phase 3, splits a `ref` into `source` and `id`, rejects a source outside the allowed four, and queries `titles` with `kind = ? AND state != 'removed'` and `json_extract(source_ids, '$.<source>') = ?`. The source name is chosen from four constant SQL strings, never concatenated from user input.
- When a mark was saved with `title_id` NULL and the title is added later, the phase 3 `AFTER INSERT ON titles` triggers write `title_id` on the rows. No read writes it. A removed title leaves `title_id` NULL and keeps the play.
- A `ref` key from a show with several ids uses the first present id in `tvmaze`, `tvdb`, `imdb` order when TMDB is absent or invalid, matching phase 3 copy and phase 6 `playTarget`. A `tmdb` value equal to `tvdb` or `tvmaze` is invalid.
- The owner copy stays in the fork migration `*_user_plays.sql` from phase 3. `verifyOwnerCopy` and its tests only read and report. `watched_local` is never deleted or updated by this phase, so `localWatches` in `store_watched_local.go` and `PushWatched` in `watched_push.go` keep their existing source for Kodi.
- Kid refusal happens before a write and before a read answer: resolve the title first, apply `metadata.View.Allows(kind, rating)` when a Library title exists, and answer 404 when a Kid calls with no Library title or with a title outside the view. An adult non-Library mark returns 201 with `title_id` NULL.

### Design System and Code Skill Updates

- `design-system/planned.json` adds or updates the `target-plays` part row with `status: "planned"`, `conceptRef: "specs/context/holyarrs/concept/feature-01.md"` and a note about marking before the Library. `planned.md` is regenerated from it.
- `design-system/pages/title/[kind]/[tmdb]/README.md` adds one short sentence in the states or rules prose about marking a title before the Library and the Release date choice when a date is known. Keep the page shape and word limits.
- `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` records the target key rule: valid TMDB id first, else `source:id` in `tvmaze`, `tvdb`, `imdb` order, and the rewatch state rule.
- `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` records the outside-Library cases in `app/tests/mediafiles/plays.spec.ts` and the `plays` project command.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/frontend/src/lib/mediafiles/plays.ts && test -f app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte && test -f app/backend/internal/mediaservers/routes_plays.go && echo ok` prints `ok`
- [ ] `rg -q 'func resolvePlayTitle' app/backend/internal/mediaservers/store_plays.go && echo ok` prints `ok`

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/mediaservers/...)` exits 0
- [ ] `(npm --prefix app/frontend run check)` exits 0
- [ ] `(npm --prefix app/frontend run lint)` exits 0
- [ ] `(npm --prefix app/frontend run test)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module part with thin API handlers and one key resolver

### Key Components
- **`TargetPlays.svelte`**: New discover part for titles outside the Library. It uses `playTarget`, `MarkPlayedSheet.svelte` and `DateSheet.svelte`, shows a movie mark button or a show season list, and keeps its state local.
- **`plays.ts`**: Adds `releaseDateFromEpisode`, `hasReleaseDate` and `targetKeyOf`, and keeps the phase 6 and 8 key and payload helpers. No new API client file.
- **`ShowPage.svelte`**: Uses `playTarget('show', title.ids)` so a no-TMDB show sends `ref` to the play routes.
- **`routes_plays.go`**: Adds `validPlayRef`, `validRefSource` and `checkPlayKey` used by the three write and read handlers. It keeps the phase 4, 5 and 7 handlers and answer shapes.
- **`store_plays.go`**: Not changed. `resolvePlayTitle` already resolves a `ref`, every write saves `title_id` and the triggers link rows when a title is added (phase 3). `verifyOwnerCopy(ctx, q)` is a helper in `store_plays_test.go`, since no app code calls it.
- **Tests**: `title-page.test.ts`, `plays.test.ts`, `plays.spec.ts`, `routes_plays_test.go` and `store_plays_test.go`.

### Data Flow
`TargetPlays` receives a title kind and ids from its host. It calls `playTarget(kind, ids)` to get `{kind, tmdb_id, ref}`. For a movie it opens `MarkPlayedSheet` in movie mode. For a show it reads the season episodes from the existing metadata route and opens `MarkPlayedSheet` in season mode with the episode list. The mark sheet sends `POST /api/v1/my/plays` with `kind`, `tmdb_id` or `ref`, single `season` and `episode` for a movie or one episode, or `episodes` for a season, and `watched_at` from `DateSheet`. The route validates the key, resolves a Library title by `tmdb_id` or `ref`, applies the Kid rule, writes the rows and returns `ids`, `title_id` and `watched_at`. Undo calls `DELETE /api/v1/my/plays/{id}` for each id. On `ShowPage`, the `target` from `playTarget('show', title.ids)` is passed to `PlayTick`, while `SeasonTick` receives `tmdbId={target.tmdb_id}` and `ref={target.ref}`. `verifyOwnerCopy` stays read-only, in the test file.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 3, 4, 6, 7, 8 and 9 files exist and `TitlePage.svelte` is unchanged. Implementation adds the plays key and release date helpers, the backend ref validation and lookup plus owner copy verification, the `TargetPlays` part and test, the `ShowPage` ref mounts, the message keys, the browser cases and the design system and skill updates. Verification runs the Go tests, frontend check, lint, unit tests, `plays` browser project, design system check and citation check.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The target plays part for a movie and for a show outside the Library: not watched, watched with its date, date unknown, the season list, and the menu with Change date, Watched again and Remove mark. Phone and desktop.
- The date sheet with Release date disabled because no date is known. Phone and desktop.
- Loading, failed with Try again, no seasons, and what a Kid sees.

Examples to learn from, in this folder:

- `context/inspiration/phone/IMDb - Marking a movie as watched - 01.webp`: one full width Mark as watched button under the title
- `context/inspiration/phone/IMDb - Marking a movie as watched - 02.webp`: the button turning into Watched with a message
- `context/inspiration/phone/Google TV - Movie detail - 02.webp`: a title that is not owned, with Watched it as a question
- `context/inspiration/phone/Google TV - Movie detail - 04.webp`: the same control once marked, reading Watched
- `context/inspiration/phone/Letterboxd - Marking a film as watched - 02.webp`: watched, like and list together in one sheet
- `context/inspiration/phone/Fable - Editing reading dates - 03.webp`: a date choice with a way out when the day is unknown
- `context/inspiration/desktop/YouTube - Scheduling for later - 03.webp`: a desktop calendar inside a dialog
- `context/inspiration/phone/Google TV - Movie detail - 06.webp`: unaired episodes kept in the list with their date
- `context/inspiration/desktop/HBO Max - Selecting a show season - 03.webp`: a season picker above a desktop row of episodes
- `context/inspiration/phone/Audible - Library - 03.webp`: an empty state that says what to do next
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the root of the repository. Build and run browser tests from a clone on a path without spaces until `app/frontend/scripts/precompress.mjs` and the server words check are repaired, as `specs/context/decisions/review-notes.md` lines 9 and 10 say.

| Command | Expected output |
|---|---|
| `(go test ./app/backend/internal/mediaservers/...)` | `ok` for `mediaservers` and exit 0 |
| `(go test ./app/backend/internal/mediaservers -run 'TestPlayRef|TestVerifyOwnerCopy|TestOwnerCopyKodiPush' -count=1)` | `ok` for `mediaservers` and exit 0 |
| `(npm --prefix app/frontend run check)` | exit 0, no svelte-check error |
| `(npm --prefix app/frontend run lint)` | exit 0, no ESLint error |
| `(npm --prefix app/frontend run test)` | exit 0, all Vitest files pass including `plays.test.ts` and `title-page.test.ts` |
| `(npm --prefix app/frontend run e2e -- --project=plays)` | exit 0, all cases in `plays.spec.ts` and `watched-history.spec.ts` pass |
| `(node design-system/scripts/check.mjs)` | exit 0 |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | exit 0, citations pass |
| `(node app/frontend/scripts/page-words.mjs)` | `page words: 0 found` |

The Go route tests cover a good ref, a bad source, a bad id, a movie ref without TMDB id, an adult non-Library mark with `title_id` NULL, a Kid refused on a non-Library key and on an over-limit ref title, a ref that matches an active Library title, a ref that matches nothing, and a removed Library title. The store tests seed `watched_local` rows for movies, episodes and ref-keyed shows, open the database to run the phase 3 copy, call `verifyOwnerCopy`, check `watched_local` row counts stay equal and call `localWatches` to confirm the Kodi push still sees the marks. The frontend tests cover movie and show `TargetPlays` markup, the season fetch, the release date from metadata `air_day`, an unknown release date disabling the choice, the ref order and the path encoding. The browser spec covers an outside-Library movie mark, a season mark on an outside-Library show, a Library show keyed by ref, release date disabled when unknown and a Kid refusal.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Go 1.27.5 with the existing SQLite driver, Node.js with the existing frontend dependencies, Chromium installed with `npx --prefix app/frontend playwright install chromium`, the design-system scripts from `specs/002-holyarrs-design-system`, and the citation check from `.skilled`. Existing `MarkPlayedSheet.svelte` and `DateSheet.svelte` from phase 8, `PlayTick.svelte` and `plays.ts` from phase 6, `Sheet.svelte`, `Button.svelte`, `toasts.svelte.ts`, `api.ts`, `metadata` routes and `store_watched_local.go` helpers. No new package is added.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: an adult cannot mark a title outside the Library, a ref matches the wrong Library title, a Kid marks a non-Library or over-limit title, owner marks do not match `watched_local`, Kodi loses the marks, or the Go, frontend, browser, design system or skill checks fail. Revert the phase commit with `git revert <commit>`.

The new `TargetPlays.svelte` and `title-page.test.ts` are removed. `ShowPage.svelte`, `plays.ts`, `plays.test.ts`, `messages/en/mediafiles.json`, `routes_plays.go`, `routes_plays_test.go`, `store_plays_test.go`, `app/tests/mediafiles/plays.spec.ts`, the design system rows revert with that commit, and the code skill references revert with the same commits. No table, column or migration belongs to this phase, so no schema rollback is needed and the phase 3 tables and copy remain valid. Outside-Library rows created in a development database can be removed through `DELETE /api/v1/my/plays/{id}`. `watched_local` and Kodi push are untouched by this phase.
<!-- /ANCHOR:rollback -->

---

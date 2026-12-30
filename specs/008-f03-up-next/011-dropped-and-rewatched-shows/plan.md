---
title: "Implementation Plan: Phase 11: dropped-and-rewatched-shows"
description: "Add the table dropped_titles with a bring-back trigger and three routes, a pure rule for watching again in the Up next helper, and the Drop action and Dropped view on the Watch surfaces."
trigger_phrases:
  - "dropped and rewatched shows plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: dropped-and-rewatched-shows

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, SQLite, SvelteKit with Svelte 5 |
| **Framework** | HolyArrs modules `mediaservers`, `library`, `accounts` and the frontend module `mediafiles` |
| **Storage** | New table `dropped_titles` in the fork migration series |
| **Testing** | `go test`, Vitest, Playwright project `watch`, phone audit, structure and design system checks |

### Overview
A drop is one row per person and title key. A trigger on `user_plays` removes it when the person marks the title by hand, so every mark route does it without a change. Up next leaves dropped shows out and uses a pure function in `library` to find the next episode of a show that is watched again. The Watch surfaces get a dots menu, and `/watch/up-next` gets the Dropped section.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls app/backend/internal/mediaservers/store_upnext.go app/backend/internal/mediaservers/plays_merge.go app/backend/internal/library/upnext.go` prints three paths
- [ ] `ls app/backend/internal/core/database/migrations/fork/*_user_plays.sql` prints one path
- [ ] `ls app/frontend/src/lib/mediafiles/watch-tick.ts` prints the path

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(make test)` exits 0
- [ ] The frontend check, lint, test, build, `watch` e2e, phone audit and design system check exit 0
- [ ] Docs updated (spec/plan/tasks) and code skill checks pass
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Store-owned table, pure rule, thin view

### Key Components
- **`<next>_dropped_titles.sql`**: the table, the index and the trigger below.
- **`mediaservers/store_dropped.go`**: the only Go SQL on `dropped_titles`.
- **`mediaservers/routes_dropped.go`**: `func (h *Handlers) droppedRoutes(m)`, called in `routes.go` before the `h.Vault == nil` return, as `playRoutes` is.
- **`library/upnext_again.go`**: `UpNextAgain(plays []UpNextPlay, aired []UpNextAired, today string) (after UpNextPair, again bool)`. No SQL.
- **`lib/mediafiles/DropMenu.svelte`**: props `{ name: string, busy?: boolean, ondrop: () => void }`. A `Menu` from `lib/ui` with `variant="icon"` (the dots), label `watch.drop.menu`, one item `watch.drop.action`.
- **`lib/mediafiles/DroppedShows.svelte`**: props `{ count: number, open: boolean, onback: () => void }`.
- **`lib/mediafiles/dropped.ts`**: `loadDropped()`, `dropTitle(t, undo?)`, `bringBack(t)`, with `DropTarget = { kind: 'movie' | 'show', tmdb_id?: string, ref?: string }`.

### Table `dropped_titles`

```sql
CREATE TABLE dropped_titles (
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind          TEXT NOT NULL CHECK (kind IN ('movie', 'show')),
  tmdb_id       TEXT NOT NULL DEFAULT '',
  ref           TEXT NOT NULL DEFAULT '',
  dropped_at    TEXT NOT NULL,
  import_run_id INTEGER,
  PRIMARY KEY (user_id, kind, tmdb_id, ref),
  CHECK (tmdb_id <> '' OR ref <> '')
);
CREATE INDEX dropped_titles_import_run ON dropped_titles(import_run_id);
CREATE TRIGGER dropped_titles_back_on_mark AFTER INSERT ON user_plays
WHEN NEW.import_run_id IS NULL AND NEW.watched_at <> ''
BEGIN
  DELETE FROM dropped_titles
   WHERE user_id = NEW.user_id AND kind = NEW.kind
     AND ((NEW.tmdb_id <> '' AND tmdb_id = NEW.tmdb_id)
       OR (NEW.ref <> '' AND ref = NEW.ref));
END;
```

`dropped_at` is UTC in `database.TimeLayout`. The key form is that of `006/personal-plays-api`: a non-empty `tmdb_id` wins and `ref` is then empty. There is no `title_id`: shared decision 106 names the columns, and a Library title is matched by its key. Synced plays never touch `user_plays`, so playback on a linked server does not bring a title back. A play without a date does not end a drop (shared decision 123).

`PUT /api/v1/titles/{id}/watched` is how another program reports playback, and `006/synced-join-and-dedupe` makes it write an own play in `routes_watched_local.go`. Only a press in the app ends a drop (shared decision 127). This phase therefore keeps the drop there: in the same transaction as that write it reads the row of the title before the insert and puts it back with `AddDroppedTx` after it. `TestDroppedBackOnMark` covers it.

### Routes

| Method and path | Permission | Scope | Part | AI group |
|---|---|---|---|---|
| `GET /api/v1/my/dropped` | `webserver.NeedSignedIn` | `read` | `Media` | `see`: it only reads |
| `PUT /api/v1/my/dropped/{kind}/{key}` | `webserver.NeedSignedIn` | `write` | `Media` | `add`: list work. Override in `groups.go`, else `/api/v1/my` falls to settings |
| `DELETE /api/v1/my/dropped/{kind}/{key}` | `webserver.NeedSignedIn` | `write` | `Media` | `delete`: it takes the drop away |

- `{kind}` is `movie` or `show`. `{key}` is a TMDB id or a URL-encoded `ref`, as in `GET /api/v1/my/watched/{kind}/{key}`. A bad value answers 400. The person comes from the session only.
- `PUT` body is optional: `{"dropped_at": "...", "import_run_id": 5}`, used by the Undo of Bring back (shared decisions 74 and 77). Without it the time is now. A time later than now plus 5 minutes, or a run that `h.OwnsImportRun` refuses, answers 400. Answer 200: `{"kind", "tmdb_id", "ref", "dropped_at", "import_run_id"?}`. An existing row stays and is answered.
- `DELETE` answers 204 without a body, also when there was no row.
- `GET` answers `{"titles": [...]}`, newest drop first, always an array. Each entry: `kind`, `tmdb_id`, `ref`, `title_id` (number or null), `name`, `year?`, `poster?`, `dropped_at`, `import_run_id?`. Name, year, poster and `title_id` come from the Library through `library.UpNextCards`. A title outside the Library has `name` empty.
- Kid rule: `PUT` and `DELETE` use `resolvePlayTitle` and `playAllowed` of feature 1 and answer 404 when refused. `GET` leaves refused titles out.

### Up next answer
Two new fields. `dropped` (number) is the count of entries `GET /api/v1/my/dropped` would give this person. `shows[].again` (boolean) is true for a rewatch. Dropped shows are left out by matching `tmdb_id`, else `ref`. With `again`, `watched` counts aired episodes up to the newest play, `left` is `total - watched`, `last_watched_at` is the newest play and `next` is the first aired episode after it.

### The rule for watching again
`store_upnext.go` passes every row of `ProfilePlays` for the show (season above 0, not hidden), not only the latest one per episode. A row is `{season, episode, at, replayed}`.

1. Sort by `at`, oldest first. A row without a date sorts first. It counts as watched, is never the newest row and never is the row S of step 3, so a play without a date does not start watching again (shared decision 123). Equal times sort by season and episode, so a mark of many episodes reads in order.
2. The front of a row is the highest season and episode among the rows before it. A row is **behind** when it is at or below its front. A row is a **repeat** when an earlier row has the same episode, or `replayed` is true.
3. Take the longest run of behind rows at the end of the list. Call its first row S.
4. The show is watched again when the run is not empty, holds a repeat, S has a date, and no episode above the front of S had aired on the day of S.
5. Then `next` is the first aired episode after the newest row. When there is none, the show is not in Up next.
6. Otherwise the rule of `../002-up-next-backend/` holds: the first aired episode above the highest watched one.

| Case | Result |
|---|---|
| Finished, then S1E1 ticked again | `again`, next S1E2 |
| Rewatching, a new season airs | stays `again` and runs on into the new season |
| Behind by some episodes, an old one watched again | normal rule |
| Finished, a skipped episode watched for the first time | normal rule, not in Up next |
| Rewatch reaches the last aired episode | not in Up next |
| A new episode, not watched before, is ticked during a rewatch | normal rule |
| Whole show marked Watched again at one time | not in Up next |
| Only one synced row per episode, S1E1 newest with `plays` 2 | `again`, next S1E2 |
| Finished and dropped | not in Up next |
| Finished, then S1E1 marked again without a date | normal rule, not in Up next |

`ProfilePlay.Replayed` comes from `006/synced-join-and-dedupe` (shared decision 124): true when a synced row folded into the entry, from `watch_state` or `trakt_watch_state`, has `plays` of 2 or more. Own rows alone and Simkl rows leave it false.

### For other topics

```go
type DroppedTitle struct {
	Kind, TMDBID, Ref string
	DroppedAt         time.Time
	ImportRunID       *int64
}
func DroppedKeys(ctx context.Context, q database.Lister, userID int64) (map[PlayKey]bool, error) // Season and Episode are zero
func DroppedTitles(ctx context.Context, q database.Lister, userID int64) ([]DroppedTitle, error)
func AddDroppedTx(ctx context.Context, tx *sql.Tx, userID int64, t DroppedTitle) (added bool, err error)
func DeleteDroppedRunTx(ctx context.Context, tx *sql.Tx, userID, runID int64) (int64, error)
```

They stand in `mediaservers`. The import writes its plays with `import_run_id`, so they do not remove the drops it adds.

### Readers of Up next

| Reader | With a rewatch | With a drop |
|---|---|---|
| `GET /api/v1/my/up-next` (002, 008) | `again` rows | left out |
| List (003) and poster grid (004) | label "Watching again", bar shows the place in the rewatch | gone, counts follow |
| Groups, header and `/watch/up-next` (006) | sorts by the newest play, can be the header | gone from both groups and the filters |
| Download, Ask and the bulk banner (007) | a missing next episode counts, also one removed after watching | not counted |
| Own marks (008) | all play rows go to the rule | filtered after the read |
| Tick (009) | adds one more play. `pressed={false}` already holds. No earlier episode is unwatched, so no question | the menu is disabled while a tick runs |
| Movies and header buttons (010, built after this phase) | buttons act on the title as before | the header picks another show, a dropped movie leaves Movies to watch |

A drop never takes away a badge (shared decision 127). `011` keeps its own finished state for that.

Pages that do not read Up next (title page, Calendar, Watchlist, My TV shows) keep their own rules.

### English texts, `messages/en/watch.json`

| Key | English |
|---|---|
| `watch.again` | Watching again |
| `watch.drop.menu` | More for {name} |
| `watch.drop.action` | Drop show |
| `watch.drop.done` | {name} dropped |
| `watch.drop.failed` | Could not drop {name} |
| `watch.dropped.heading` | Dropped ({n}) |
| `watch.dropped.on` | Dropped {date} |
| `watch.dropped.back` | Bring back |
| `watch.dropped.backAria` | Bring back {name} |
| `watch.dropped.backDone` | {name} is back |
| `watch.dropped.backFailed` | Could not bring back {name} |
| `watch.dropped.undoFailed` | Could not undo for {name} |
| `watch.dropped.loadError` | Could not load dropped shows |
| `watch.dropped.unknown` | Unknown title |

Undo is the key `watch.tick.undo` of phase 009. Dates use `date()` of `lib/core/format.ts`.

### Screens and states
- **Menu**: in the list row after the tick, on the poster card at the end of its text line (never inside the link), in the header after the `more` snippet. The same on phone and desktop. The phone poster card keeps it, although it has no tick.
- **Drop**: the row leaves at once and a toast reads `watch.drop.done` with Undo. Focus goes to the next row's name link, or the heading. A failed save puts the row back and shows `watch.drop.failed`. Undo calls `bringBack` and reads Up next again.
- **Header**: when its show is dropped, the header picks the next one by the rule of phase 006.
- **`/watch` link**: `watch.dropped.heading` as a link below the list to `/watch/up-next?dropped=1`, only when `dropped` is above 0. It also stands under the empty states.
- **Dropped section**: at the end of `/watch/up-next`, also when no show is up next. A button with `aria-expanded` folds it. It is closed unless the address has `dropped=1`. It reads `GET /api/v1/my/dropped` when first opened, with three skeleton rows, `LoadError` with retry, and no section when `dropped` is 0. Search and filter do not apply to it.
- **Row**: poster, name (a link to `/library/{title_id}`, else `detailPath`), `watch.dropped.on`, and "Bring back". Outside the Library the client reads name and poster from `GET /api/v1/metadata/{kind}/{tmdb_id}`. A failed read, or a `ref` only, shows `watch.dropped.unknown`.
- **Bring back**: the row leaves, Up next is read again, a toast reads `watch.dropped.backDone` with Undo. Undo sends `PUT` with the old `dropped_at` and `import_run_id`. A failure shows `backFailed` or `undoFailed` and leaves the list true to the server.
- **Kids and rights**: every signed-in person has the action. No role is needed. A Kid sees their own drops only.
- **Offline**: a write fails as above. No queue.

### Upstream Files Edited and Release-Move Conflicts
Upstream: `mediaservers/routes.go`, `mediaservers/routes_watched_local.go`, `accounts/plugin_scopes.json`, `accounts/store_delete_person.go`, `tools/structurecheck/allow.go`, `ai/mcpkeys/groups.go` with `route-groups.txt`, `openapi.json`, `route-table.txt`, `json-keys.txt`, `docs/dev/api-routes.md`, `lib/mediafiles/index.ts`, `server-lines.json`. Keep upstream lines, add ours again, and regenerate the generated files.

### HolyArrs CLI

The three routes work through the general `api` command, because a drop is rare. `GET` and `PUT` run at once and `DELETE` waits for a yes. The routes need their place in `fork/holyarrs-cli/route-places.txt`: the `api <module>` line of their module stands there, and this phase adds it when the module has none. `005/route-places-check` defines the file and `005/fork-feature-commands` the recipe.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks the files of the earlier phases. Implementation does the table, the rule, the routes and Up next first, then the screens. Verification runs the Go, frontend, browser, design system and code skill checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Drop show in the menu of a row, a card and the header, with the message and Undo. Phone and desktop.
- The Dropped section with Bring back, and empty.
- The label "Watching again" on row, card and header. Phone and desktop.

Examples to learn from, in this folder:

- `context/inspiration/phone/Netflix - Removing a show from continue watching - 02.webp`: a card menu that holds Remove From Row
- `context/inspiration/phone/HBO Max - Removing a show from continue watching - 02.webp`: the menu naming the episode above Remove
- `context/inspiration/phone/Apple Books - Removing a book from continue - 01.webp`: a long press menu that removes from Continue
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 04.webp`: a short desktop choice after removing
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 02.webp`: a desktop card that grows with a remove action
- `context/inspiration/phone/Disney+ - Removing from continue watching - 04.webp`: a small Removed confirmation
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 05.webp`: a desktop message with Undo after removing
- `context/inspiration/phone/Disney+ - Removing from continue watching - 03.webp`: a question that says progress stays
- `context/inspiration/phone/Fable - Setting a reading status - 04.webp`: a status sheet with Did Not Finish
- `context/inspiration/phone/HBO Max - Editing downloads - 03.webp`: an empty state that says how things get here
- `context/inspiration/desktop/HBO Max - Removing all items - 04.webp`: a desktop empty state with one button
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Go tests use a temporary database with both migration series. `TestUpNextAgain` holds one case per row of the table above. Vitest covers the request paths, the Undo body and the restore of a row. `app/tests/upnext/watch-dropped.spec.ts` mocks the routes and holds "drop show", "dropped view" and "watching again", at desktop and phone width, with a right to left check.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- The phases named in `spec.md` under Phase Context. `006/fork-migration-series` made `table_fork.go` and the series.
- No new Go module or npm package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a show stays in Up next after a drop, a drop disappears without a mark by hand, finished shows come back in numbers, or a Kid reaches a hidden title. Revert the commits of this phase. Keep the migration file: a build without it refuses a database that already ran it. The table and trigger then stay unused. To remove them, restore the backup the migration run made.
<!-- /ANCHOR:rollback -->

---

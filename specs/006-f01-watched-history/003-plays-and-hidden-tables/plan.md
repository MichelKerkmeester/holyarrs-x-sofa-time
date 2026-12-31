---
title: "Implementation Plan: Phase 3: plays-and-hidden-tables"
description: "Add user_plays and user_unwatched through the next free fork migration <next>_user_plays.sql, with stores, checks, owner mark copy, person delete and match change handling. Prove it with Go tests and the structure check."
trigger_phrases:
  - "plays and hidden tables plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: plays-and-hidden-tables

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, `database/sql`, `modernc.org/sqlite` |
| **Framework** | Go standard library, `internal/mediaservers` and `internal/accounts` |
| **Storage** | SQLite `holyarrs.db` tables `user_plays` and `user_unwatched` |
| **Testing** | Go `testing`, temporary database via `database.Open`, `fstest.MapFS` for the older fork set |

### Overview
Create fork migration `<next>_user_plays.sql` with both tables, checks, indexes, triggers and the one-time copy of owner `watched_local` marks. Add `store_plays.go` with Go types and all SQL for the tables, call its unlink and relink helper from `store_change_match.go`, and add both tables to person delete and the structure check table owners. Prove the result with store, copy, delete and structure tests.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/internal/accounts/store_delete_person.go`: append two DELETE lines to the hand-written list in `removePersonRow`.
- `app/backend/internal/mediaservers/store_change_match.go`: call `clearPersonalTitleLinksTx(ctx, tx, titleID)` in `ForgetMatchTx` before `raiseMatchGen`.
- `app/backend/tools/structurecheck/allow.go`: add `user_plays` and `user_unwatched` under the `mediaservers` table owner block.
- `app/backend/internal/accounts/delete_person_test.go`: add the play rows to the delete test.

New files are `<next>_user_plays.sql`, `store_plays.go` and `store_plays_test.go`. On a move to a newer release, `fork/repin.sh` stops on a conflict in the three upstream code files. Reapply each small append or one-line call, keep upstream code around it, and rerun `go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...` and the structure check. Migration numbers live in `migrations/fork` and never collide with upstream main numbers.

### Components and Message Files

No UI component and no message file changes in this phase. The tables are read by later phases `004-personal-plays-api`, `005-synced-join-and-dedupe`, `006-episode-tick`, `007-dates-and-month-api`, `008-mark-controls-and-sheets`, `009-watched-history-page` and `010-marks-outside-library`.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` prints `ok` for both packages
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered Go monolith with store-owned SQL and module store files.

### Key Components
- **`<next>_user_plays.sql`**: Defines both tables, indexes, checks, title link triggers and the one-time owner copy. It lives in `migrations/fork`.
- **`store_plays.go`**: Owns all SQL and Go types for both tables. It provides key lookup, add, delete, hidden upsert, unlink and relink.
- **`store_change_match.go`**: Calls `clearPersonalTitleLinksTx` so a match change keeps personal rows and clears their `title_id`.
- **`store_delete_person.go`**: Deletes both tables for a person removed with `removePersonRow`.
- **`allow.go`**: Maps both table names to the `mediaservers` owner.

### Data Flow
The user plays fork migration runs once after the fork bookkeeping table exists. Its number is the first free number in `migrations/fork/` at build time. It creates the tables and copies owner marks through SQL. Later phases call `store_plays.go` from routes. A title match change calls `clearPersonalTitleLinksTx`, which sets `title_id` NULL for the changed title and relinks rows to any other current Library title with a matching key. Triggers on `titles` clear stale links on `state='removed'` and on key changes, and link rows when a title has a matching key.

### Table `user_plays`

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK IN ('movie', 'show') |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `season` | INTEGER NOT NULL DEFAULT 0 |
| `episode` | INTEGER NOT NULL DEFAULT 0 |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `watched_at` | TEXT NOT NULL, UTC time in `database.TimeLayout`, or `''` when the day of the play is not known |
| `import_run_id` | INTEGER NULL, no default, no foreign key until feature 5 defines `import_runs` |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL, JSON actor |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL, JSON actor |

Extra checks:
- Key check: `CHECK (tmdb_id <> '' OR ref <> '')`.
- Shape check: `CHECK ((kind = 'movie' AND season = 0 AND episode = 0) OR (kind = 'show' AND season >= 0 AND episode > 0))`.

Indexes:
- `user_plays_day ON user_plays(user_id, watched_at DESC, id DESC)`.
- `user_plays_key ON user_plays(user_id, kind, tmdb_id, ref, season, episode)`.
- `user_plays_title ON user_plays(title_id)`.
- `user_plays_import_run ON user_plays(import_run_id)`.

### Table `user_unwatched`

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK IN ('movie', 'show') |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `season` | INTEGER NOT NULL DEFAULT 0 |
| `episode` | INTEGER NOT NULL DEFAULT 0 |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `hidden_before` | TEXT NOT NULL, UTC time in `database.TimeLayout` |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL, JSON actor |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL, JSON actor |

Extra rules:
- Key check and shape check are the same as `user_plays`.
- Unique key: `UNIQUE (user_id, kind, tmdb_id, ref, season, episode)`.
- Index `user_unwatched_title ON user_unwatched(title_id)`.

### Triggers and Owner Copy

There is no `watch_ms` column on `user_plays`. Watch duration is estimated from Library runtime by feature 9 and marked as an estimate, as `shared-decisions.md` section 6 item 7 says. Import and undo functions for plays are added by feature 5 phase `010/confirmed-import-job` in a new file in `mediaservers`, as `shared-decisions.md` section 6 item 4 says.

Triggers on `titles`. Both add paths use an INSERT (`library/library.go:409`, `shows/add.go:324`), so linking needs an INSERT trigger too.

- `titles_personal_plays_added` and `titles_personal_unwatched_added` run `AFTER INSERT ON titles` and set `title_id` on rows with `title_id IS NULL` whose kind and key match a title that is not `removed`.

After update of `state`, `source_ids` or `kind`, one trigger per table: `titles_personal_plays_changed` and `titles_personal_unwatched_changed`. SQLite does not define the order of two triggers on the same event, so each trigger holds both steps in order:
1. Clear `title_id` on rows of this title when it is `removed` or its key no longer matches the row.
2. Link rows with `title_id IS NULL` to this title when it is not `removed` and the kind and key match.

A row matches a title when the kinds are equal and either `tmdb_id` is not empty and equals the title's valid TMDB id (the copy rule below), or `ref` is not empty and equals `source:id` built from `titles.source_ids`. The triggers, `resolvePlayTitle` and the relink use this one rule. When two non-removed titles match, `resolvePlayTitle` takes the lowest id.

Owner copy in the user plays fork migration:
- Owner is the lowest-numbered user with role `owner`.
- Copy rows from `watched_local` joined to `titles` with `kind IN ('movie', 'show')` and a valid shape. The `WHERE` also drops a row whose `tmdb_id` and `ref` would both be empty. A check failure here would stop HolyArrs from starting.
- The hidden copy ends in `ON CONFLICT (user_id, kind, tmdb_id, ref, season, episode) DO UPDATE SET hidden_before = max(hidden_before, excluded.hidden_before)`. No owner user means no rows.
- Key is `titles.kind`. `tmdb_id` is `json_extract(titles.source_ids, '$.tmdb')` only when it is numeric and does not equal the `tvdb` or `tvmaze` id, else empty. When `tmdb_id` is empty, `ref` comes from the first present id in order `tvmaze`, `tvdb`, `imdb` as `source:id`.
- `title_id` is the title id when `titles.state != 'removed'`, else NULL.
- `watched=1` goes to `user_plays` with `watched_at=watched_local.last_watched_at`.
- `watched=0` goes to `user_unwatched` with `hidden_before=watched_local.last_watched_at`.
- Audit rows use `created_at` and `updated_at` equal to `watched_local.updated_at`, and actor `{"kind":"system"}` in `created_by` and `updated_by`.

### Store Functions in `store_plays.go`

- `PlayKey`: fields `Kind string`, `TMDBID string`, `Ref string`, `Season int`, `Episode int`.
- `OwnPlay`: `ID int64`, `UserID int64`, `PlayKey`, `TitleID *int64`, `WatchedAt time.Time`, `ImportRunID *int64`.
- `HiddenPlay`: `ID int64`, `UserID int64`, `PlayKey`, `TitleID *int64`, `HiddenBefore time.Time`.
- `addOwnPlay(ctx, s, by, p)` inserts one row and returns its id.
- `deleteOwnPlay(ctx, s, userID, id)` deletes by id and user and returns whether a row went.
- `playsForKey(ctx, q, userID, key)` lists own plays by `watched_at DESC, id DESC`, so plays without a date come last: rows with the key, plus rows whose `title_id` is the Library title the key resolves to.
- `hiddenForKey(ctx, q, userID, key)` lists hidden rows for a key.
- `saveHiddenPlay(ctx, s, by, h)` upserts by the unique key and replaces `hidden_before`.
- `resolvePlayTitle(ctx, q, key)` reads the Library title id, state and rating for a key, and reports whether a non-removed title exists. A `ref` of `source:id` matches `titles.source_ids` of the same kind, with one constant SQL string per source (`tmdb`, `tvmaze`, `tvdb`, `imdb`).
- `addOwnPlay` and `saveHiddenPlay` call `resolvePlayTitle` and write `title_id` with the row, as `shared-decisions.md` section 7 item 43 says.
- `clearPersonalTitleLinksTx(ctx, tx, titleID)` clears and relinks personal rows for `ForgetMatchTx`.
- `validatePlayKey(key)` checks kind, key and shape before SQL.

### Plays Without a Date

- Storage: `watched_at = ''`. It is never a made-up day and never 1970. There is no extra column and no extra check.
- `OwnPlay.WatchedAt` is the zero `time.Time` for such a play. `addOwnPlay` writes `''` for a zero time and `database.FormatTime` for every other time.
- Every read selects `NULLIF(watched_at, '')`. `database` refuses to scan `''` into a time (`app/backend/internal/core/database/rows.go:78-80`), and a NULL scans to the zero time.
- Order: `''` sorts before every time as text, so `watched_at DESC, id DESC` puts these plays last. Such a play is never the newest play.

All SQL strings stay in `store_plays.go`. `routes_plays.go` in phase 004 calls these functions and contains no SQL, which the structure check requires.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks the fork migration folder. Implementation adds the migration, store, delete lines, match change call, table owners and tests. Verification runs the mediaservers, accounts, database and structure tests and checks the copied mark counts.

No mockup needed: this phase changes no screen.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repo root:
- `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts/...)` must print `ok` for both packages.
- `(go test ./app/backend/internal/core/database/...)` must print `ok` for the database package.
- `(go test -tags structure ./app/backend/tools/structurecheck)` must print `ok`.
- `(go test ./app/backend/internal/mediaservers -run 'TestUserPlays|TestUserUnwatched|TestOwnerWatchedLocal|TestMatchChange|TestRemovedTitle|TestTitleAdded|TestSaveSetsTitleID' -v)` must print `PASS` for each named test.

The copy test opens a temporary database with only fork file 0001, seeds an owner, titles and `watched_local` marks, closes it, then opens with the default fork set twice. It checks row counts, keys and dates after each open.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/006-f01-watched-history/002-fork-migration-series` for fork migration loading and `fork_schema_migrations`.
- `specs/context/decisions/shared-decisions.md` sections 2, 3 and 5 for table ownership, the `import_run_id` name and the title key rule.
- `specs/006-f01-watched-history/001-research-watched-history/research/research.md` for the checked `watched_local` schema and `ForgetMatchTx`.
- Go toolchain and standard library only. No new module or package.
- `specs/006-f01-watched-history/004-personal-plays-api` and later feature 1 phases read these tables. Feature 5 owns `import_runs` and may add its foreign key later.
- No message files change in this phase.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the user plays fork migration copies wrong rows, a check rejects valid marks, or a match change loses plays. Revert the phase commit with `git revert <commit>`. If a development database already ran the fork migration, stop HolyArrs, run `holyarrs restore --pre-update` with the previous build.
<!-- /ANCHOR:rollback -->

---

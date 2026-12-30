# Tables review

## What I checked

I read AGENTS.md, specs/context/decisions/shared-decisions.md and specs/context/decisions/review-notes.md first. I then read spec.md, plan.md and tasks.md under specs/004-* to specs/013-* for every table definition and every cross-spec read or write. I also scanned the 001 to 003 folders for table names and found none.

I listed every table from its defining phase with every column, type, key, check and default. Then I checked each other spec that names or uses that table for column names, table names, keys, null rules, defaults, import_run_id, kinds, season and episode rules, person deletion, title added or removed rules, and duplicate migration numbers.

Counts:

- Non-research spec, plan and task files scanned: 328.
- Table definition files read: 10 defining plans and specs across topics 004, 007, 008, 010, 011, 012 and 013.
- Tables inventoried: 24, including `fork_schema_migrations`.
- Lines naming one of the reviewed tables outside research folders: 1151.
- Source check: none of the 24 fork table names exists in `fork/holyarrs/app/backend` at 1.4.22.
- Findings: 13. Six blockers and seven majors.

## Table inventory from the defining feature

### Feature 1, topic 004

`fork_schema_migrations` from 004-f01-watched-history/002-fork-migration-series/plan.md:79-83:
- `version` INTEGER PRIMARY KEY
- `name` TEXT NOT NULL
- `applied_at` TEXT NOT NULL

`user_plays` from 004-f01-watched-history/003-plays-and-hidden-tables/plan.md:81-108:
- `id` INTEGER PRIMARY KEY
- `user_id` INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK IN ('movie', 'show')
- `tmdb_id` TEXT NOT NULL DEFAULT ''
- `ref` TEXT NOT NULL DEFAULT ''
- `season` INTEGER NOT NULL DEFAULT 0
- `episode` INTEGER NOT NULL DEFAULT 0
- `title_id` INTEGER REFERENCES `titles(id)` ON DELETE SET NULL
- `watched_at` TEXT NOT NULL, UTC in `database.TimeLayout`
- `import_run_id` INTEGER NULL, no foreign key
- `created_at` TEXT NOT NULL
- `created_by` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `updated_by` TEXT NOT NULL
- Checks: `tmdb_id <> '' OR ref <> ''`; movie requires season 0 and episode 0; show requires season >= 0 and episode > 0.
- Indexes: `user_plays_day (user_id, watched_at DESC, id DESC)`, `user_plays_key (user_id, kind, tmdb_id, ref, season, episode)`, `user_plays_title (title_id)`, `user_plays_import_run (import_run_id)`.

`user_unwatched` from 004-f01-watched-history/003-plays-and-hidden-tables/plan.md:110-131:
- `id` INTEGER PRIMARY KEY
- `user_id` INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK IN ('movie', 'show')
- `tmdb_id` TEXT NOT NULL DEFAULT ''
- `ref` TEXT NOT NULL DEFAULT ''
- `season` INTEGER NOT NULL DEFAULT 0
- `episode` INTEGER NOT NULL DEFAULT 0
- `title_id` INTEGER REFERENCES `titles(id)` ON DELETE SET NULL
- `hidden_before` TEXT NOT NULL, UTC in `database.TimeLayout`
- `created_at` TEXT NOT NULL
- `created_by` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `updated_by` TEXT NOT NULL
- Keys: unique `(user_id, kind, tmdb_id, ref, season, episode)`; same key and shape checks as `user_plays`; index `user_unwatched_title (title_id)`.

### Feature 4, topic 007

`user_lists` from 007-f04-watchlist-and-lists/002-list-tables-store/plan.md:73-91:
- `id` INTEGER PRIMARY KEY
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `name` TEXT NOT NULL CHECK (length(trim(name)) > 0)
- `kind` TEXT NOT NULL CHECK (kind IN ('watchlist','personal'))
- `shared` INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0,1))
- `cover_kind` TEXT NOT NULL DEFAULT '' CHECK (cover_kind IN ('','movie','show'))
- `cover_tmdb_id` TEXT NOT NULL DEFAULT ''
- `cover_ref` TEXT NOT NULL DEFAULT ''
- `sort` INTEGER NOT NULL DEFAULT 0
- `created_at` TEXT NOT NULL
- `created_by` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `updated_by` TEXT NOT NULL
- Check: all cover fields empty, or `cover_kind <> ''` and at least one cover id or ref set.
- Indexes: unique `user_lists_one_watchlist (user_id) WHERE kind = 'watchlist'`, `user_lists_user (user_id, sort, id)`.

`user_list_items` from 007-f04-watchlist-and-lists/002-list-tables-store/plan.md:93-111:
- `id` INTEGER PRIMARY KEY
- `list_id` INTEGER NOT NULL REFERENCES user_lists(id) ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK (kind IN ('movie','show'))
- `tmdb_id` TEXT NOT NULL DEFAULT ''
- `ref` TEXT NOT NULL DEFAULT ''
- `title_id` INTEGER REFERENCES titles(id) ON DELETE SET NULL
- `position` INTEGER NOT NULL
- `added_at` TEXT NOT NULL
- `import_run_id` INTEGER nullable, no foreign key, NULL for rows added by hand
- `created_at` TEXT NOT NULL
- `created_by` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `updated_by` TEXT NOT NULL
- Checks: `tmdb_id <> '' OR ref <> ''`; unique `(list_id, kind, tmdb_id, ref)`.
- Indexes: `user_list_items_order (list_id, position, id)`, `user_list_items_key (kind, tmdb_id, ref)`, `user_list_items_title (title_id)`, partial `user_list_items_import (import_run_id) WHERE import_run_id IS NOT NULL`.

`user_list_people` from 007-f04-watchlist-and-lists/002-list-tables-store/plan.md:113-122:
- `list_id` INTEGER NOT NULL REFERENCES user_lists(id) ON DELETE CASCADE
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `added_at` TEXT NOT NULL
- `added_by` TEXT NOT NULL
- Primary key `(list_id, user_id)`; index `user_list_people_viewer (user_id, list_id)`.

### Feature 5, topic 008

`import_runs` from 008-f05-import-history/004-import-run-ledger/plan.md:67-89:
- `id` INTEGER PRIMARY KEY
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `source` TEXT NOT NULL CHECK (source IN ('simkl', 'trakt', 'sofa_time'))
- `state` TEXT NOT NULL CHECK (state IN ('queued', 'running', 'done', 'failed', 'undone'))
- `with_plays` INTEGER NOT NULL DEFAULT 1
- `with_watchlist` INTEGER NOT NULL DEFAULT 1
- `with_lists` INTEGER NOT NULL DEFAULT 0
- `with_ratings` INTEGER NOT NULL DEFAULT 0
- `upload_path` TEXT NOT NULL DEFAULT ''
- `upload_bytes` INTEGER NOT NULL DEFAULT 0
- `counts` TEXT NOT NULL DEFAULT '{}', JSON text
- `error` TEXT NOT NULL DEFAULT ''
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `started_at` TEXT nullable
- `finished_at` TEXT nullable
- `undone_at` TEXT nullable
- Indexes: `import_runs_user_created (user_id, created_at DESC, id DESC)`, `import_runs_user_state (user_id, state)`.

`import_run_parts` from 008-f05-import-history/004-import-run-ledger/plan.md:91-105:
- `import_id` INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE
- `part` TEXT NOT NULL CHECK (part IN ('plays', 'watchlist', 'lists', 'ratings'))
- `state` TEXT NOT NULL CHECK (state IN ('queued', 'running', 'done', 'failed', 'skipped'))
- `total` INTEGER NOT NULL DEFAULT 0
- `imported` INTEGER NOT NULL DEFAULT 0
- `skipped` INTEGER NOT NULL DEFAULT 0
- `unmatched` INTEGER NOT NULL DEFAULT 0
- `failed` INTEGER NOT NULL DEFAULT 0
- `error` TEXT NOT NULL DEFAULT ''
- `updated_at` TEXT NOT NULL
- Primary key `(import_id, part)`.

`import_matches` from 008-f05-import-history/004-import-run-ledger/plan.md:107-121:
- `id` INTEGER PRIMARY KEY
- `import_id` INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE
- `part` TEXT NOT NULL CHECK (part IN ('plays', 'watchlist', 'lists', 'ratings'))
- `kind` TEXT NOT NULL CHECK (kind IN ('movie', 'show'))
- `source_title` TEXT NOT NULL
- `source_year` INTEGER NOT NULL DEFAULT 0
- `candidates` TEXT NOT NULL DEFAULT '[]', JSON text
- `tmdb_id` INTEGER nullable
- `resolved_at` TEXT nullable
- Unique key `(import_id, part, kind, source_title, source_year)`; index `import_matches_import (import_id, part)`.

### Feature 7, topic 010

`user_ratings` from 010-f07-personal-ratings/002-ratings-table-store/plan.md:79-121:
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK (kind IN ('movie', 'show'))
- `tmdb_id` TEXT NOT NULL CHECK (tmdb_id <> '')
- `season` INTEGER NOT NULL DEFAULT 0 CHECK (season >= 0)
- `score` INTEGER NOT NULL CHECK (score BETWEEN 1 AND 10)
- `note` TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 280)
- `import_id` INTEGER NULL, no foreign key
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- Primary key `(user_id, kind, tmdb_id, season)`; shape check `kind = 'show' OR season = 0`.
- Indexes: `user_ratings_title (kind, tmdb_id)`, `user_ratings_user_history (user_id, created_at)`, partial `user_ratings_import (import_id) WHERE import_id IS NOT NULL`.

### Feature 8, topic 011

`favourites` from 011-f08-personal-profile/002-profile-tables-cleanup/plan.md:70-83:
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK (kind IN ('movie','show'))
- `tmdb_id` TEXT NOT NULL DEFAULT ''
- `ref` TEXT NOT NULL DEFAULT ''
- `created_at` TEXT NOT NULL
- Primary key `(user_id, kind, tmdb_id, ref)`; check `tmdb_id <> '' OR ref <> ''`.
- Indexes: `favourites_title (kind, tmdb_id, ref)`, `favourites_user (user_id, created_at DESC)`.

`profile_settings` from 011-f08-personal-profile/002-profile-tables-cleanup/plan.md:85-92:
- `user_id` INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
- `visibility` TEXT NOT NULL DEFAULT 'nobody' CHECK (visibility IN ('nobody','members'))
- `show_favourites` INTEGER NOT NULL DEFAULT 0 CHECK (show_favourites IN (0,1))
- `updated_at` TEXT NOT NULL DEFAULT ''

`user_covers` from 011-f08-personal-profile/002-profile-tables-cleanup/plan.md:94-101:
- `user_id` INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
- `jpeg` BLOB NOT NULL
- `etag` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

### Feature 9, topic 012

`user_month_summaries` from 012-f09-activity-and-wrapped/006-stored-month-summaries/plan.md:68-90:
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `month` TEXT NOT NULL CHECK (strftime('%Y-%m', month || '-01') IS month)
- `timezone` TEXT NOT NULL
- `plays` INTEGER NOT NULL DEFAULT 0 CHECK (plays >= 0)
- `episodes` INTEGER NOT NULL DEFAULT 0 CHECK (episodes >= 0)
- `movies` INTEGER NOT NULL DEFAULT 0 CHECK (movies >= 0)
- `watch_ms` INTEGER NOT NULL DEFAULT 0 CHECK (watch_ms >= 0)
- `estimated` INTEGER NOT NULL DEFAULT 0 CHECK (estimated IN (0, 1))
- `busiest_date` TEXT NOT NULL DEFAULT ''
- `busiest_plays` INTEGER NOT NULL DEFAULT 0 CHECK (busiest_plays >= 0)
- `top_show_kind` TEXT NOT NULL DEFAULT ''
- `top_show_tmdb_id` TEXT NOT NULL DEFAULT ''
- `top_show_ref` TEXT NOT NULL DEFAULT ''
- `top_show_title` TEXT NOT NULL DEFAULT ''
- `top_show_plays` INTEGER NOT NULL DEFAULT 0 CHECK (top_show_plays >= 0)
- `source` TEXT NOT NULL DEFAULT 'plays' CHECK (source IN ('plays'))
- `created_at` TEXT NOT NULL
- Primary key `(user_id, month)`; index `user_month_summaries_month (month)`.

### Feature 10, topic 013

`public_profiles` from 013-f10-public-profiles/002-visibility-settings-api/plan.md:94-104:
- `user_id` INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
- `handle` TEXT NOT NULL UNIQUE COLLATE NOCASE
- `enabled` INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1))
- `preview_hash` TEXT NOT NULL DEFAULT ''
- `preview_at` TEXT nullable
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

`public_profile_parts` from 013-f10-public-profiles/002-visibility-settings-api/plan.md:106-115:
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `part` TEXT NOT NULL CHECK (part IN ('profile','watched','ratings','favourites','lists','title_follows'))
- `audience` TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone'))
- `updated_at` TEXT NOT NULL
- Primary key `(user_id, part)`; index `public_profile_parts_audience (part, audience)`.

`public_list_audiences` from 013-f10-public-profiles/002-visibility-settings-api/plan.md:117-126:
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `list_id` INTEGER NOT NULL, no foreign key
- `audience` TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone'))
- `updated_at` TEXT NOT NULL
- Primary key `(user_id, list_id)`.

`public_profile_hidden_titles` from 013-f10-public-profiles/002-visibility-settings-api/plan.md:128-138:
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK (kind IN ('movie', 'show'))
- `tmdb_id` TEXT NOT NULL DEFAULT ''
- `ref` TEXT NOT NULL DEFAULT ''
- `hidden_at` TEXT NOT NULL
- Primary key `(user_id, kind, tmdb_id, ref)`; check `tmdb_id <> '' OR ref <> ''`.

`profile_follows` from 013-f10-public-profiles/007-follow-requests-and-privacy/plan.md:75-84:
- `follower_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `followed_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `state` TEXT NOT NULL CHECK (state IN ('pending','approved','declined'))
- `created_at` TEXT NOT NULL
- `decided_at` TEXT nullable
- Primary key `(follower_user_id, followed_user_id)`; check `follower_user_id <> followed_user_id`; index `profile_follows_target (followed_user_id, state)`.

`profile_blocks` from 013-f10-public-profiles/007-follow-requests-and-privacy/plan.md:85-91:
- `blocker_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `blocked_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `created_at` TEXT NOT NULL
- Primary key `(blocker_user_id, blocked_user_id)`; check `blocker_user_id <> blocked_user_id`.

`profile_reports` from 013-f10-public-profiles/007-follow-requests-and-privacy/plan.md:92-99:
- `id` INTEGER PRIMARY KEY
- `reporter_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `reported_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `reason` TEXT NOT NULL CHECK (reason IN ('impersonation','spam','harassment','other'))
- `created_at` TEXT NOT NULL
- `resolved_at` TEXT nullable

`profile_recommendations` from 013-f10-public-profiles/009-recommend-title/plan.md:77-87:
- `id` INTEGER PRIMARY KEY
- `from_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `to_user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `kind` TEXT NOT NULL CHECK (kind IN ('movie', 'show'))
- `tmdb_id` TEXT NOT NULL CHECK (tmdb_id <> '')
- `created_at` TEXT NOT NULL
- `seen_at` TEXT nullable
- Check `from_user_id <> to_user_id`; unique `(from_user_id, to_user_id, kind, tmdb_id)`; index `profile_recommendations_to (to_user_id, created_at DESC)`.

`public_copy` from 013-f10-public-profiles/010-hosted-copy-and-outbox/plan.md:77-89:
- `id` INTEGER PRIMARY KEY
- `user_id` INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `scope` TEXT NOT NULL CHECK (scope IN ('profile', 'list'))
- `list_id` INTEGER NOT NULL DEFAULT 0
- `snapshot_json` TEXT NOT NULL CHECK (json_valid(snapshot_json))
- `remote_id` TEXT NOT NULL DEFAULT ''
- `published_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- Unique key `(user_id, scope, list_id)`.

`public_outbox` from 013-f10-public-profiles/010-hosted-copy-and-outbox/plan.md:91-108:
- `id` INTEGER PRIMARY KEY
- `user_id` INTEGER NULL REFERENCES users(id) ON DELETE CASCADE, NULL only for a person delete tombstone
- `handle` TEXT NOT NULL DEFAULT '', required for delete, empty for publish
- `op` TEXT NOT NULL CHECK (op IN ('publish', 'delete'))
- `scope` TEXT NOT NULL CHECK (scope IN ('profile', 'list'))
- `list_id` INTEGER NOT NULL DEFAULT 0
- `payload_json` TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload_json))
- `state` TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'sending', 'done', 'failed'))
- `attempts` INTEGER NOT NULL DEFAULT 0
- `last_error` TEXT NOT NULL DEFAULT ''
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- Check `(op = 'publish' AND user_id IS NOT NULL AND handle = '') OR (op = 'delete' AND handle <> '')`; index `public_outbox_state (state, id)`.

## Cross-checks done

- Feature 1 tables checked against topics 5, 6, 7, 8, 12 and 13 for column names, import_run_id, season and episode, title_id null rules, title removed and added triggers, owner copy and person delete. Found T-006 and T-010. Title trigger and title_id rules matched.
- Feature 4 tables checked against topics 5, 8, 11 and 13 for columns, unique keys, cover check, shared flag, import_run_id null rule, person delete, list delete and title relink. Found T-007, T-008 and T-013. Person delete statements cover owner, viewer, items, sharing and lists.
- Feature 5 tables checked against topics 1, 4, 7 and 13 for states, defaults, source_year and tmdb_id types and null rules, part rows, source values, cascade delete and person delete. Found T-001, T-002, T-003, T-005, T-011 and T-012. Person delete through import_runs and cascade matched.
- Feature 7 table checked against topics 5, 8 and 13 for key, kinds, season rule, note privacy, import column, person delete and profile reader fields. Found T-005. Key, kind and season checks matched elsewhere.
- Feature 8 tables checked against topics 5, 10 and 13 for columns, keys, null rules, favourites join and cover use, and person delete. No contradiction found. Person delete includes all three tables.
- Feature 9 table checked against topics 8 and 13 for columns, key, month check, write-once rule and person delete. No contradiction found.
- Feature 10 tables checked against own phases and topic 7 for columns, part and audience values, keys, null rules, person delete, list delete and public reads. Found T-009 and T-013. Person delete includes all feature 10 tables including recommendation both directions and follow, block and report both directions.
- Migration filenames checked across all defining phases. Found T-004.
- Topics 1, 2, 3 and 9 contain no table definition or table read/write for the reviewed tables.

## Commands used

```text
find specs -path '*/001-research*' -prune -o \( -name spec.md -o -name plan.md -o -name tasks.md \) -print | wc -l
# 328 non-research spec, plan and task files

grep -rhE "\b(user_plays|user_unwatched|user_lists|user_list_items|user_list_people|user_ratings|favourites|profile_settings|user_covers|import_runs|import_run_parts|import_matches|user_month_summaries|public_profiles|public_profile_parts|public_list_audiences|public_profile_hidden_titles|profile_follows|profile_blocks|profile_reports|profile_recommendations|public_copy|public_outbox)\b" --include='spec.md' --include='plan.md' --include='tasks.md' specs | grep -v '/research/' | wc -l
# 1151 lines mention a reviewed table

(cd fork/holyarrs && rg -l "CREATE TABLE (user_plays|user_unwatched|user_lists|user_list_items|user_list_people|user_ratings|favourites|profile_settings|user_covers|import_runs|import_run_parts|import_matches|user_month_summaries|public_profiles|public_profile_parts|public_list_audiences|public_profile_hidden_titles|profile_follows|profile_blocks|profile_reports|profile_recommendations|public_copy|public_outbox)" app/backend || echo none)
# none

grep -rnE "import_(run_)?id|import_run_id" --include='*.md' specs/004-* specs/005-* specs/006-* specs/007-* specs/008-* specs/009-* specs/010-* specs/011-* specs/012-* specs/013-* | grep -v '/research/'
grep -rnE "CREATE TABLE|### Table|Table \`|Tables Read|Tables Read and Written|Tables and exact columns" --include='plan.md' specs/004-* specs/007-* specs/008-* specs/010-* specs/011-* specs/012-* specs/013-* | grep -v '/research/'
grep -rn "0003_watch_indexes\|0004_user_ratings\|0003_user_lists" --include='spec.md' --include='plan.md' --include='tasks.md' specs/004-* specs/007-* specs/010-* specs/011-*
grep -rnE "user_plays|user_unwatched|user_lists|user_list_items|user_list_people|user_ratings|favourites|profile_settings|user_covers|import_runs|import_run_parts|import_matches|user_month_summaries|public_profiles|public_profile_parts|public_list_audiences|public_profile_hidden_titles|profile_follows|profile_blocks|profile_reports|profile_recommendations|public_copy|public_outbox" --include='spec.md' --include='plan.md' --include='tasks.md' specs | grep -v '/research/'
grep -rnE "removePersonRow|store_delete_person|DELETE FROM" --include='spec.md' --include='plan.md' specs/004-* specs/007-* specs/008-* specs/010-* specs/011-* specs/012-* specs/013-* | grep -v '/research/'
grep -rnE "season|episode" --include='spec.md' --include='plan.md' --include='tasks.md' specs/004-* specs/005-* specs/006-* specs/007-* specs/008-* specs/009-* specs/010-* specs/011-* specs/012-* specs/013-* | grep -v '/research/'

python3 -m json.tool specs/review/tables.json >/dev/null && echo VALID
# VALID
```

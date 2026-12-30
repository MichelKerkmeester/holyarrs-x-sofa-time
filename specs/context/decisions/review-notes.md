# Review notes

Corrections from the review of the research. They win over the research text.

## General

- The structure check `go test ./app/backend/tools/structurecheck` runs with or without `-tags structure`. No file there has that build tag. Use the command from the HolyArrs docs, with the tag.
- The full Go tests need `make test` with its 25 minute limit. Go stops at 10 minutes by itself.
- The HolyArrs web build fails when the folder path has a space in it: `app/frontend/scripts/precompress.mjs` and the `server-words` check read an encoded path. On a path without spaces both pass. Build and test from a clone on such a path until that is repaired.

## 001

- Quotes that were not in the cited file, so check them before use: backend round 2 (`migrate.go:151-183` and `updates/check.go:324-330`), frontend round 4 (`phone-audit.spec.ts:70-74`).
- The skill folder is `fork/sk-code--holyarrs/` in our private folder, beside the HolyArrs source. In the Skilled repository stands only a git-ignored link `.skilled/skills/local-sk-code--holyarrs`, plus the folder name in `SPECKIT_PRIVATE_SKILL_ROOTS`. The Transcriber skill works the same way.
- No recipe per planned feature: the feature specs hold that, and a copy would go out of date. Each feature phase adds to the skill what it teaches.
- One skill, one phase list: scaffold with surface detection first, then backend, frontend and build references, then recipes, checklists, playbook and the citation checker.

## 002

- `transcriber-model` round 4 quotes `CHANGELOG.md:31`, which does not hold that text.
- Counts differ between the two researchers. Count again with a command and write the command beside the number.
- The folder is `design-system/`, inside our fork, so that code and design documentation change in one commit. It edits no upstream file: no change to `package.json` or `docs/dev`. The command is `node design-system/scripts/check.mjs`.
- The phase list was changed after the research: part docs and page docs are split. `phases.json` is right where the research differs.
- One phase list. The planned list for concept parts comes early, because the features need it.

## 003

- The file stands outside the HolyArrs folder, so that a move to a newer release never touches it. Say how each coding tool finds it when it is started inside the repository root, because some tools read only from the git root down.
- Phase 4 of the research builds the skill and the design system. Topics 001 and 002 own that work. Here only the pointers are updated.

## 004

- Every quote was found in its file.

## 005

- Every quote was found in its file.

## 006

- Every quote was found in its file.

## 007

- Citations that failed a check. Open the file before you use the claim:
  - ('iter-001.jsonl', 'app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-11', 'NOT IN FILE', 'CREATE TABLE trakt_watch_state (\n    user_id         INTEGER NOT NULL REFERE

## 008

- Citations that failed a check. Open the file before you use the claim:
  - ('iter-004.jsonl', 'app/backend/internal/requests/routes_my_trakt.go:34-41', 'NOT IN FILE', 'func mayUseTrakt(r *http.Request) bool { who, ok := webserver.From(r.Context()); if !ok ||')

## 012

- Citations that failed a check. Open the file before you use the claim:
  - ('iter-002.jsonl', 'specs/012-f07-personal-ratings/001-research-personal-ratings/research/research.md:46-58', 'NOT IN FILE', 'CREATE TABLE user_ratings (\n    user_id    INTEGER NOT NULL REFERENC
  - ('iter-002.jsonl', 'specs/013-f08-personal-profile/001-research-personal-profile/research/research.md:50', 'NOT IN FILE', '- Visibility setting: a new `user_profiles` column or a new `user_views`
  - ('iter-003.jsonl', 'specs/006-f01-watched-history/001-research-watched-history/research/research.md:135', 'NOT IN FILE', '- Goal: merge own plays with server, Trakt and Simkl plays using the join
  - ('iter-003.jsonl', 'specs/006-f01-watched-history/001-research-watched-history/research/research.md:137', 'NOT IN FILE', '- Data and API: no new table; add episode dates and source fields to the 
  - ('iter-003.jsonl', 'specs/013-f08-personal-profile/001-research-personal-profile/research/research.md:73-78', 'NOT IN FILE', 'CREATE TABLE profile_settings (\n    user_id          INTEGER PRIMARY
  - ('iter-003.jsonl', 'specs/006-f01-watched-history/001-research-watched-history/research/research.md:135', 'NOT IN FILE', '- Goal: merge own plays with server, Trakt and Simkl plays using the join
  - ('iter-003.jsonl', 'specs/013-f08-personal-profile/001-research-personal-profile/research/research.md:100', 'NOT IN FILE', '| `PUT /api/v1/my/profile-settings` | new `accounts/routes_profile_sett
  - ('iter-003.jsonl', 'specs/006-f01-watched-history/001-research-watched-history/research/research.md:45', 'NOT IN FILE', 'Indexes: `(user_id, watched_at DESC, id DESC)` for the day list; `(user_id

## 010

- Citations that failed a check. Open the file before you use the claim:
  - ('iter-004.jsonl', 'specs/010-f05-import-history/001-research-import-history/research/research.md:86-86', 'NOT IN FILE', 'must re-check the person exists, is not disabled and still passes `mayUse
  - ('iter-004.jsonl', 'specs/010-f05-import-history/001-research-import-history/research/research.md:71-71', 'NOT IN FILE', 'nullable `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL
  - ('iter-004.jsonl', 'specs/010-f05-import-history/001-research-import-history/research/research.md:103-103', 'NOT IN FILE', 'use a plain nullable integer without a cross-feature foreign key')
  - ('iter-003.jsonl', 'specs/010-f05-import-history/001-research-import-history/research/research.md:71-71', 'NOT IN FILE', 'nullable `import_id INTEGER REFERENCES import_runs(id) ON DELETE SET NULL
  - ('iter-003.jsonl', 'specs/010-f05-import-history/001-research-import-history/research/research.md:36-36', 'NOT IN FILE', 'Feature 7 owns personal ratings. Feature 5 must import ratings into that 
  - ('iter-003.jsonl', 'specs/014-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md:20-20', 'NOT IN FILE', 'Draft: PK `(user_id, kind, tmdb_id, season)`, `score INTEGER 
  - ('iter-003.jsonl', 'specs/014-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md:94-94', 'NOT IN FILE', "Feature 7's `migrations/fork/<n>_user_ratings.sql` and `accou
  - ('iter-003.jsonl', 'specs/013-f08-personal-profile/001-research-personal-profile/research/research.md:174-174', 'NOT IN FILE', '#

## Pha

- Every quote was found in its file.

## 011

- Every quote was found in its file.

## 013

- `phases.json` was reordered after the research and wins over it. Following, the feed and recommending work between people on ONE server first and need no online service.
- The phases `hosted-copy-and-outbox`, `public-lists-screen`, `profile-preview` and `public-profile-and-find` need an online service that does not exist and that nobody has agreed to run. The owner wants nothing public yet. Say in the scope, the risks and the open questions of each of these four that it is blocked until the owner decides who runs such a service, or that these phases are dropped. Specify only the side of the home server, with a stand-in service for tests, and the exact messages between the two. Name no real host.
- The phase `hide-title` was split off from the old `profile-preview-and-hide`. Its hidden titles apply to profiles on the same server from the start.
- Every phase names the privacy rules (PR ids from the research) that it must keep, word for word, with a test for each.

- Citations that failed a check. Open the file before you use the claim:
  - ('iter-003.jsonl', 'specs/013-f08-personal-profile/001-research-personal-profile/research/research.md:120', 'NOT IN FILE', 'Feature 10 reads `profile_settings` through exported `accounts.ProfileS

## 009

- Every quote was found in its file.

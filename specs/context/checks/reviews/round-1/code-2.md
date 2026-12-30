# Review code-2: claims about code in topics 005 and 009

## What I read

- `AGENTS.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/context/decisions/review-notes.md`
- All 9 `plan.md` files under `specs/005-f02-title-page-buttons/` (phases 001 to 009)
- All 6 `plan.md` files under `specs/009-f06-calendar-download-status/` (phases 001 to 006)
- Both parent `spec.md` files for topics 005 and 009, plus the phase specs where a plan contract contradicted a defining feature
- The cross-feature plans that topic 005 depends on: `004-f01-watched-history` phases 003, 004, 005, 006 and 008; `007-f04-watchlist-and-lists` phases 002, 004, 005 and 009; `011-f08-personal-profile` phases 002 and 004

## What I checked in the source

- All 15 plan files, every phase, for statements about existing files, functions, routes, columns, components, tests and line numbers.
- Frontend files: `TitlePage.svelte` (line count 794 and line ranges), `title-owned.svelte.ts`, `watched.ts`, `watched.svelte.ts`, `save-to-device.ts`, `AddMovieDialog.svelte`, `CalListRows.svelte`, `CalTile.svelte`, `CalWindow.svelte`, `MiniMonth.svelte`, `calendar.ts`, `calendar-scroll.svelte.ts`, `calendar-captions.ts`, `calendar-today.spec.ts`, `TitleHero.svelte`, `TitleRows.svelte`, `title-info.ts`, `TitlePage.svelte` action and blocked state lines, `AppShell.svelte`, `TabBar.svelte`, `topbar-state.test.ts`, `phone-audit.spec.ts`, `playwright.config.ts`, `SeasonFolds.svelte`, `EpisodeList.svelte`, `ReleaseSheet.svelte`, `Icon.svelte`, `Button.svelte`, `Menu.svelte`, message files.
- Backend files: `accounts/scopes.go`, `accounts/scope_routes.go`, `accounts/users.go`, `accounts/scopes_calendar.go`, `accounts/saved_views.go`, `accounts/calendar_link.go`, `core/parts/table.go`, `core/parts/table_screens.go`, `core/webserver/perms.go`, `mediafiles/kid.go`, `mediafiles/types.go`, `library/calendar.go`, `library/library.go`, `library/routes_file_save.go`, `library/routes_folders.go`, `library/delete.go`, `library/versions.go`, `discover/calendar.go`, `discover/calendar_waiting.go`, `discover/calendar_feed.go`, `discover/title_view.go`, `discover/title_routes.go`, `discover/routes.go`, `shows/show_info.go`, `shows/routes_episodes.go`, `shows/routes.go`, `sources/routes_search_title.go`, `sources/feed.go`, `sources/routes_settings.go`, `requests/routes_asks.go`, `metadata/details.go`, `metadata/watch_services.go`, `cmd/holyarrs/openapi.json`, `cmd/holyarrs/words_test.go`, `tools/structurecheck/testdata/json-keys.txt`, `tools/structurecheck/testdata/route-table.txt`, `Makefile`.
- Frontend route and page code: `routes/calendar/+page.svelte`, `routes/(frame)/AppShell.svelte`, `routes/(frame)/TabBar.svelte`, `routes/title/[kind]/[tmdb]/+page.svelte`.
- Cross-feature table and route contracts from the defining plans for themes 004, 007 and 011, opened on both sides before reporting contradictions.

## How much

- 15 of 15 `plan.md` files read in full: 9 in topic 005 and 6 in topic 009.
- 16 findings written: 1 blocker, 8 major, 7 minor.
- Main finding groups:
  - Topic 005 plans contradict feature 1's final play and watched answer fields, route answers, import column name, rewatch support and shared marking parts. This includes building a second tick store, tick component and play client.
  - Topic 005 plans contradict feature 4's nullable `user_list_items.import_run_id`, for-title Kid 404 rule and Watchlist read dependency.
  - Topic 009 plans use the wrong `gate_reason` source function, omit the feed `follows=mine` filter and `key` middleware detail, and conflict with the existing AppShell `:has()` test guard.
  - Minor findings cover wrong file paths and line ranges for `calendar_waiting.go`, `users.go`, `TitlePage.svelte`, `routes_file_save.go`, `save-to-device.ts` and `webserver/perms.go`.
- No test suite was run because this review was read only. Line ranges and symbols were checked by opening the files.

## Commands used

```text
wc -l app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/discover/title-owned.svelte.ts app/frontend/src/lib/discover/calendar.ts app/frontend/src/lib/discover/CalListRows.svelte app/frontend/src/lib/discover/CalTile.svelte app/frontend/src/lib/discover/CalWindow.svelte app/frontend/src/lib/discover/MiniMonth.svelte app/frontend/src/lib/ui/TitleHero.svelte app/frontend/src/routes/calendar/+page.svelte app/frontend/src/routes/(frame)/AppShell.svelte app/frontend/src/lib/shows/SeasonFolds.svelte app/frontend/src/lib/shows/EpisodeList.svelte app/frontend/src/lib/requests/AddMovieDialog.svelte app/tests/whole-app/phone-audit.spec.ts app/frontend/playwright.config.ts docs/discover/calendar.md app/backend/internal/library/calendar.go app/backend/internal/discover/calendar_waiting.go
find app/frontend/src/lib/discover app/frontend/src/lib/shows app/backend/internal/discover -maxdepth 2 -type f
grep -n ... <checked files> (route, permission, scope, part owner, column, message key and component checks)
sed -n ... <checked files> (opened every cited range on both sides)
nl -ba ... <checked files> (printed exact line numbers and quotes)
python3 (line scan for backend route and permission lines)
python3 -m json.tool specs/review/code-2.json
```

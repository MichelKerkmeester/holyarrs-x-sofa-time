---
title: "Implementation Summary: Phase 5: everyday-library"
description: "What phase 5 built, what was checked and what could not be checked."
---

# Implementation Summary: Phase 5: everyday-library

## What was built

Eight short commands for the daily library work, all through the care gate of
phase 003. A repair round fixed 14 defects found by a review on a real
HolyArrs 1.4.26.

| Command | Route | Group | Care |
|---|---|---|---|
| `find <words> [--kind]` | `GET /api/v1/library/search`, `GET /api/v1/search` | see | read at once |
| `library [movies\|shows\|artists]` | `GET /api/v1/titles` with `brief=1` | see | read at once |
| `title <id>` | `GET /api/v1/titles/{id}` | see | read at once |
| `add movie\|show\|artist <id\|name>` | lookup routes, then `POST /api/v1/titles`, `/shows`, `/artists` | add | write at once |
| `ask movie\|show\|artist <id>` | `POST /api/v1/asks` | add | write at once |
| `asks [--state] [--mine]` | `GET /api/v1/asks` | see | read at once |
| `asks approve <id>`, `asks turn-down <id>` | `POST /api/v1/asks/{id}/approve`, `.../turn-down` | approve | plan and yes |
| `search-now <id> [--season n] [--wait]` | `POST /api/v1/titles/{id}/search` | control | write at once |
| `delete <id> [--files] [--never-add] [--season n]` | `POST /api/v1/titles/{id}/delete` | delete | plan and yes |

## How the decisions hold

- **D1**: `add` with a name looks the title up, prints up to 10 choices with
  their ids, sends no write and ends with exit 2. The command never picks a
  title from a name. One match says "Found one match. Run:". Results already
  in the Library are named before the list. Test:
  `TestAdd/add_movie_with_a_name_lists_choices_and_sends_no_write`.
- **D2**: `delete` builds its body with `apply` true. The gate overrides it to
  `apply` false for the preview, so the plan reads what the delete would do.
  Only the yes sends `apply` true. Test:
  `TestDelete/delete_prints_the_plan_and_sends_no_apply_true`.
- **D3**: `asks approve` and `asks turn-down` are group `approve`. The gate
  prints a plan and ends with exit 10 until the same command runs with
  `--yes <id>`. Test: `TestAsks/asks_approve_prints_a_plan_and_decides_nothing`.
- **D4**: The body of an add holds only the fields the person set. A field
  left out stays out, so the server default holds. Test:
  `TestAdd/add_movie_with_flags_sends_only_the_fields_set`.
- **D5**: No command for watched marks or lists was added.
- **D6** (repair R01): An argument is an id only when it starts with a prefix
  the route of that kind takes. Movie takes `tmdb:` and `imdb:`. Show takes
  `tmdb:`, `tvdb:`, `tvmaze:` and `imdb:`. Artist takes `mbid:` and
  `musicbrainz:`. Everything else is a name and is looked up. A name with a
  colon, such as "Mission: Impossible", is looked up as a name. Test:
  `TestAdd/add_movie_with_a_name_that_has_a_colon_looks_it_up`.
- **D7** (repair R07): A flag the kind does not take is refused with exit 2.
  `add movie` takes no `--seasons`. `add artist` takes no `--search`.
  `ask movie` takes no `--seasons`. `--seasons` accepts `all`, `future`,
  `latest`, `pilot`, `none`. `--new-seasons` accepts `all`, `none`. Test:
  `TestAdd/add_movie_with_--seasons_is_refused`.
- **D8** (repair R11): `gateRead`, `gateWrite` and `api` all use one helper
  `gateCheck` in `care.go`. A later change of the gate cannot miss one of
  them. Tests of care, groups, places and paths pass unchanged.

## Output formats after the repair round

Without `--json`, each command prints short texts or tables, not raw JSON:

| Command | Output |
|---|---|
| `add <kind> <id>` | `Added <name> (title <id>).` |
| `add <kind> <name>` | Choices list, or `Found one match. Run:` with one match |
| `ask <kind> <id>` | `Asked for <name>.` or `Someone asked for this already. You are added.` |
| `asks` | Table with id, name, kind, seasons, state, asked by, when |
| `asks approve <id>` | `Approved request <id>.` |
| `asks turn-down <id>` | `Turned down request <id>.` |
| `library` | Table with id, name, kind, year, state |
| `title <id>` | Name, year, kind, folder, state, each version with label, state, pick rules |
| `find <words>` | Two tables: Library hits and outside titles |
| `search-now <id>` | `Searching for <name>.` |
| `delete <id>` | Plan sentence above the plan id, then `Deleted <name>.` after the yes |

With `--json`, every command prints the JSON of the server, unchanged. `find`
prints one object with both answers under `library` and `search`. `add` by
name prints an object with `choices` (id, name, year) and `in_library`.

A year of 0 is left out everywhere. A deleted title shows the `removed` state
so nobody thinks it is still there.

## Files changed

| File | Change |
|---|---|
| `fork/holyarrs-cli/care.go` | Modified. Added `gateCheck` helper. Added `printer` and `planNote` fields to `apiCall`. |
| `fork/holyarrs-cli/cmd_find.go` | Modified. `gateCall` wraps `gateCheck` and `careRun`. `findRead` captures answers through the gate. `cmdFind` collects both answers. |
| `fork/holyarrs-cli/cmd_api.go` | Modified. Uses `gateCheck` twice: path and place checks before connect, full check after loadSpec. |
| `fork/holyarrs-cli/cmd_add.go` | Modified. Id prefixes per kind. Flag allowlists per kind. Season value checks. `lookupChoices` rewritten. |
| `fork/holyarrs-cli/cmd_library.go` | Modified. Printers wired for table and title summary. |
| `fork/holyarrs-cli/cmd_asks.go` | Modified. Printers wired. `contentTypeOf` helper. Empty-list text depends on waiting state. |
| `fork/holyarrs-cli/cmd_search.go` | Modified. Reads title name first. `printSearching` wired. `--wait` in usage. |
| `fork/holyarrs-cli/cmd_delete.go` | Modified. `printDeleted` and `deletePlanNote` wired. |
| `fork/holyarrs-cli/client.go` | Modified. 429 case reads `retry_at` from the JSON body. |
| `fork/holyarrs-cli/plan.go` | Modified. `printPlan` calls `call.planNote`. |
| `fork/holyarrs-cli/main.go` | Modified. Help lists add flags per kind. `--wait` on `search-now` line. |
| `fork/holyarrs-cli/print.go` | New. All printers: `printAdded`, `printAsked`, `printApproved`, `printTurnedDown`, `printAsksList`, `printSearching`, `printDeleted`, `deletePlanNote`, `printLibraryTable`, `printTitleSummary`, `printFindLibrary`, `printFindOutside`, `printChoices`, `choicesJSON`, `yearText`, `nameYear`. |
| `fork/holyarrs-cli/standin_test.go` | Modified. Real shapes for all routes. Real refusal texts. |
| `fork/holyarrs-cli/read_test.go` | Modified. Brief assertion checks `slots`. |
| `fork/holyarrs-cli/add_test.go` | Modified. New tests for id prefixes, flag refusal, season values, one match, JSON choices. |
| `fork/holyarrs-cli/library_test.go` | Modified. New tests for tables, title summary, find, year 0. |
| `fork/holyarrs-cli/asks_delete_test.go` | Modified. New tests for asks table, approve and turn-down texts, search-now text, `--wait`, delete plan sentence. |
| `fork/holyarrs-cli/commandroutes.go` | Modified. Route rows of the new commands. |

## Stand-in answers and their sources

Each stand-in answer comes from the real handler in `app/backend`:

| Stand-in route | Source | Answer shape |
|---|---|---|
| `GET /api/v1/titles/lookup` | `app/backend/internal/discover/title_routes.go`, `lookupTitles` | `{"movies": [...], "attribution": ...}` |
| `GET /api/v1/shows/lookup` | `app/backend/internal/shows/routes_add.go`, `lookupShows` | `{"shows": [...], "source": ...}` |
| `GET /api/v1/artists/lookup` | `app/backend/internal/music/music.go`, `lookupArtists` | `{"artists": [...], "source": "musicbrainz"}` |
| `POST /api/v1/titles` | `app/backend/internal/discover/title_routes.go`, `addTitle` | 201 `{"title": {...}, "job_id": N}`. Body fields: `id`, `library_folder_id`, `pick_rules_id`, `keep_up_to_date`, `release_gate`, `gate_delay_days`, `search_on_add`, `more_versions`, `tags`, `follow`. |
| `POST /api/v1/shows` | `app/backend/internal/shows/routes_add.go`, `addShow` | 201 `{"title": ..., "job_id": ...}`. Body fields include `seasons` (all, future, latest, pilot, none), `new_seasons` (all, none). |
| `POST /api/v1/artists` | `app/backend/internal/music/music.go`, `addArtist` | 201. Body fields include `albums`, `new_albums`. No `search_on_add`. |
| `GET /api/v1/titles?brief=1` | `app/backend/cmd/holyarrs/wire_titles.go`, `listTitles` → `app/backend/internal/mediafiles/titles_brief.go`, `TitleBrief` | `{"titles": [{id, kind, name, artwork, cinema_date, digital_date, physical_date, slots: [{state}]}]}` |
| `GET /api/v1/titles/{id}` | `app/backend/internal/discover/title_routes.go`, `getTitle` → `app/backend/internal/discover/title_view.go`, `TitleView` | `{id, name, kind, year, folder_path, versions: [{label, main, pick_rules_name, folder_path}], slots: [{state, state_label}]}`. Wrong id: 404 `no such Title`. |
| `GET /api/v1/asks` | `app/backend/internal/requests/routes_asks.go`, `listAsks` → `app/backend/internal/requests/views.go`, `View` | `{"asks": [{id, name, kind, season_words, state_label, asked_by: {id, name}, asked_at}], "counts": {...}, "total": n}` |
| `POST /api/v1/asks` | `app/backend/internal/requests/routes_asks.go`, `makeAsk` | 201, or 200 with `joined` or `already`. 429 body: `{"error", "retry_at", "per_week", "kind"}`. Refusal: `this movie is already in the Library; HolyArrs is looking for it` (409, from `app/backend/internal/requests/ask.go`, `InLibraryError`). |
| `POST /api/v1/asks/{id}/approve` | `app/backend/internal/requests/routes_asks.go`, `approveAsk` | 200 with full ask view. Wrong id: 404. |
| `POST /api/v1/asks/{id}/turn-down` | `app/backend/internal/requests/routes_asks.go`, `turnDownAsk` | 200 with full ask view. Wrong id: 404. |
| `POST /api/v1/titles/{id}/search` | `app/backend/internal/sources/routes_search_title.go`, `searchTitle` | 202 `{"job_ids": [...], "imports_again": N}`. No indexer: 409 `No Indexer to search. Add one or turn one on in Settings › Indexers.` Wrong id: 404. |
| `POST /api/v1/titles/{id}/delete` | `app/backend/internal/library/routes_organise.go`, `deleteTitle` → `app/backend/internal/library/delete.go`, `RemovePlan` | `{title_id, name, scope, season, episodes, choice, applied, held, kept, holding_days, delete_at_once, protected, skipped, active_downloads}`. Wrong id: 404 `not found`. |
| `GET /api/v1/library/search` | `app/backend/internal/mediafiles/routes_library_search.go`, `librarySearch` | `{"titles": [...], "albums": [...], "people": [...]}` |
| `GET /api/v1/search` | `app/backend/internal/discover/plain_search.go`, `plainSearch` → `app/backend/internal/discover/routes.go`, `ItemView` | `{"query": {...}, "titles": [...], "more": [{tmdb_id, kind, name, year}]}` |

Real refusal texts, word for word:

| Text | Code | Source |
|---|---|---|
| `no movie Library folder` | 409 | `app/backend/internal/library/library.go`, `ErrNoFolder` |
| `this movie is already in the Library (Title 1)` | 409 | `app/backend/internal/library/library.go`, `AlreadyAddedError.Error()` |
| `no such Title` | 404 | `app/backend/internal/discover/title_routes.go`, `getTitle` |
| `No Indexer to search. Add one or turn one on in Settings › Indexers.` | 409 | `app/backend/internal/sources/routes_search_title.go`, `searchTitle` |
| `this movie is already in the Library; HolyArrs is looking for it` | 409 | `app/backend/internal/requests/ask.go`, `InLibraryError.Error()` |

State labels come from `app/backend/internal/mediafiles/routes_library_summary.go`,
`StateLabels`: `SlotRemoved` is `Removed`, `SlotInLibrary` is `In library`,
`SlotWanted` is `Missing`.

The existing `POST /api/v1/titles` stand-in route accepts both the real shape
(with `id` field, answers `{"title": ..., "job_id": ...}`) and the generic
shape (no `id` field, answers `{"id": 26}`). The care tests of phase 003 post
generic bodies and depend on the generic answer.

## Checks run

All commands run from the repository root. All exit 0 after the repair round.

| Check | Result |
|---|---|
| `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestDelete' -count=1 -v)" && rg -q '^--- PASS: TestDelete' <<<"$out"` | exit 0 |
| `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestAsks' -count=1 -v)" && rg -q '^--- PASS: TestAsks' <<<"$out"` | exit 0 |
| `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestAdd\|TestAsk$' -count=1 -v)" && rg -q '^--- PASS: TestAdd' <<<"$out" && rg -q '^--- PASS: TestAsk \(' <<<"$out"` | exit 0 |
| `out="$(cd fork/holyarrs-cli && go test ./... -run 'TestFind\|TestLibrary\|TestSearchNow' -count=1 -v)" && rg -q '^--- PASS: TestFind' <<<"$out" && rg -q '^--- PASS: TestLibrary' <<<"$out" && rg -q '^--- PASS: TestSearchNow' <<<"$out"` | exit 0 |
| `bash fork/holyarrs-cli/check-release.sh` | exit 0 |
| `(cd fork/holyarrs-cli && go vet ./... && go test ./... -count=1)` | exit 0, `ok holyarrs-cli` |

## What could not be checked

- **T011 manual walkthrough on a real server.** No real HolyArrs server was
  available. The walkthrough was done against the stand-in server in the
  tests. On a real server, try:
  - `holyarrs-cli find <words>` shows two tables: Library hits and outside titles.
  - `holyarrs-cli add movie "Mission: Impossible"` looks up the name, lists
    choices and exits 2. The colon in the name does not make it an id.
  - `holyarrs-cli add movie tmdb:<id>` prints `Added <name> (title <id>).`
  - `holyarrs-cli add movie <id> --seasons all` is refused with exit 2.
  - `holyarrs-cli ask movie tmdb:<id>` prints `Asked for <name>.`
  - `holyarrs-cli asks` prints a table of waiting requests.
  - `holyarrs-cli search-now <id>` prints `Searching for <name>.`
  - `holyarrs-cli search-now <id> --wait` waits for the job to finish.
  - `holyarrs-cli delete <id>` prints a plan sentence and the plan id, then
    exits 10. The title is still there. `holyarrs-cli delete <id> --yes
    <plan-id>` prints `Deleted <name>.`
  - `holyarrs-cli title <id>` shows name, year, kind, folder, state and
    versions. A deleted title shows state `Removed`.
  - `holyarrs-cli library` prints a table with id, name, kind, year, state.
- **The exact output texts on a real server.** The short texts come from the
  fields the real server sends. The stand-in sends the same fields. But only
  a run on a real server confirms the texts read well with real data.

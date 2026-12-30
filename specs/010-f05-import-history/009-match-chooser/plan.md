---
title: "Implementation Plan: Match chooser for ambiguous titles"
description: "Add the name and year lookup, the match list and resolve routes and a chooser page that writes chosen titles once through feature owner functions."
trigger_phrases:
  - "match chooser plan"
  - "resolve import matches plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Match chooser for ambiguous titles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend handlers in package `requests`, Svelte 5 and TypeScript frontend |
| **Framework** | HolyArrs `net/http` mux, SQLite store helpers and SvelteKit page at `/settings/import-history` |
| **Storage** | Existing `import_matches` table from phase 004 and existing feature 1, 4 and 7 tables through their owner functions |
| **Testing** | Go request tests, OpenAPI and structure checks, Vitest, Playwright `import-history`, phone audit, design-system check, code skill citation check |

### Overview
Add `import_matches.go` with the rule `matchByName` and two routes, and store functions in `store_import.go` that list open matches and resolve a source title in one transaction. Change `import_job.go` to call the rule and to keep the pending source rows in the existing `candidates` JSON, and write them only after a choice. Replace the placeholder with `MatchChooser.svelte`, add words and tests, and update page docs and the code skill.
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
- [ ] `go test ./app/backend/internal/requests -run TestImportMatches` exits 0
- [ ] `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` exits 0
- [ ] `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck` exits 0
- [ ] `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=import-history && npm --prefix app/frontend run test:e2e:phone-audit` exits 0
- [ ] `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module service with handler and store split.

### Key Components
- **`matchByName(ctx, lookup, kind, name, year) ([]Candidate, error)`** in `import_matches.go`: searches TMDB with the movie `Search(ctx, name, year)` of `library.Service.Metadata` and `SearchShows` of `library.Service.Shows.Get("tmdb")`, and keeps hits with `IDs["tmdb"]`, an equal name (case-insensitive, `Name` or `OtherNames`) and the same year when the year is known. The job takes one hit as the key. It looks a title up once per run, kind, name and year, and reuses the answer for every episode, score and list entry of that title.
- **`metadata/shows.go` and `metadata/tmdb_tv.go`**: `Show` gains `Countries []string`, filled from `origin_country`.
- **`internal/requests/store_lists_import.go`**: gains `ImportListItems(ctx context.Context, store *database.Store, userID, importID int64, listName string, items []ImportTitleInput) (ImportWriteCounts, error)`, which adds to the list that `ImportLists` of this run used for that name (its own new list, or the list of an earlier import of the same source, shared decision 133), tags the item with this `import_run_id`, and does nothing when there is none. It sets `title_id` at insert as `ImportLists` does (shared decision 43).
- **`internal/requests/import_matches.go`**: `importMatchHandlers` with `listMatches` and `resolveMatch`, input validation, account gate, run ownership check and calls to feature owner functions. It holds no SQL.
- **`internal/requests/store_import.go`**: SQL functions `OpenImportMatches`, `ImportMatchByID`, `ResolveImportTitle` and `InsertPendingRows`. Only this store file names `import_matches`.
- **`internal/requests/import_job.go`**: Calls `matchByName` for an item without a usable key, saves pending rows for an ambiguous title in the match record instead of writing feature rows, and writes clear matches as before.
- **`internal/accounts/scopes_import.go`**: Package `init()` sets `RoutePerms[r] = webserver.NeedSignedIn` for both routes and `ReadRoutes["GET /api/v1/my/import/runs/{id}/matches"] = true`. `internal/accounts/plugin_scopes.json` adds both match routes to the closed list.
- **`internal/core/parts/table_fork.go`**: Package `init()` sets `routeOwners[r] = Core` for both routes, beside the existing import routes.
- **`lib/historyimport/MatchChooser.svelte`**: All open titles on one page. Props are `{ runId: number, onDone: () => void, onBack: () => void }`. It shows the heading, the line `Pick a match, or leave it for later.`, per title the name, the count line and one radio card per candidate, and `Save {n} matches`, top right on desktop and fixed to the bottom on a phone with a back button on top. Save sends one `PUT` per picked title, keeps the unsaved picks after an error and returns to the done step. The label of a show is the country name from `Intl.DisplayNames` and the year, of a movie only the year. The page registers the breadcrumb with `registerPageTopbar`.
- **`lib/historyimport/DoneUndo.svelte`**: Uses the phase 006 props `openMatches?: number` and `onchoose?: () => void`. Phase 009 passes `openMatches` from the open match count and `onchoose`, which moves to `?step=matches&run=<id>` through the phase 006 `stepUrl`. The Choose matches button shows only when `openMatches > 0` and uses test id `import-choose-matches`.
- **`lib/historyimport/historyimport.ts`**: Adds `getMatches(runId: number): Promise<MatchList>`, `chooseMatch(matchId: number, tmdbId: string): Promise<MatchResult>`.
- **`lib/core/i18n/messages/en/historyimport.json`**: Message file. New keys and texts are in the table under Screen Texts. The heading of the phone view and the breadcrumb reuse `historyimport.matches.title`.

### Screen Texts

| Key `historyimport.match.` | English |
|---|---|
| `title` | `Which one did you watch?` |
| `hint` | `Pick a match, or leave it for later.` |
| `episodes.one`, `.other` | `{n} episode`, `{n} episodes` |
| `movie` | `1 movie` |
| `save.one`, `.other` | `Save {n} match`, `Save {n} matches` |
| `empty` | `No titles are waiting for you.` |
| `saved.one`, `.other` | `{n} match saved`, `{n} matches saved` |
| `error` | `Not everything was saved. Your other picks are still here.` |
| `back` | `Back` |
| `runGone` | `That import is gone.` |

Counted lines use `tn`. Each title is a `fieldset` whose legend is its name and count line, with native radios as cards, so no card is picked at first and the arrow keys work. While saving, the button is busy and the cards are locked. A title saved elsewhere in the meantime answers 409: the page reads the list again and keeps the other picks. Candidates that share name, country and year also show their `title` under the label. Telling same-name titles apart by year, country and name follows how Letterboxd (Adding a film to diary) lists look-alike films.

### Routes

| Method and path | Permission | Scope | Part owner | Kid rule | Request fields | Answer fields |
|---|---|---|---|---|---|---|
| `GET /api/v1/my/import/runs/{id}/matches` | `webserver.NeedSignedIn` | read (`ReadRoutes`) | `Core` | Handler calls `mayUseTrakt`: needs `PermAsk`, refuses Kids, restricted accounts and plugins | Path `id` integer run id, no body | 200 JSON `{"run_id": 5, "state": "done", "matches": [{"match_id": 12, "kind": "show", "source_title": "The Office", "source_year": 2005, "parts": ["episodes", "ratings"], "episodes": 6, "candidates": [{"tmdb_id": "2316", "title": "The Office", "year": 2005, "country": "US"}]}]}`. 403 blocked account, 404 missing run or another person's run, 409 watch history off for a Simkl or Trakt run |
| `PUT /api/v1/my/import/matches/{match_id}` | `webserver.NeedSignedIn` | write (default for non-GET) | `Core` | Same `mayUseTrakt` gate | Path `match_id` integer. JSON body capped at 4 KiB: `{"tmdb_id": "2316"}` | 200 JSON `{"match_id": 12, "run_id": 5, "tmdb_id": "2316", "written": true, "rows": {"movies": 0, "episodes": 6, "ratings": 1, "watchlist": 0, "lists": 0}}`. A repeated identical call returns `written: false` and zero rows. 400 unknown candidate or bad body, 403 blocked account, 404 missing match or another person's match, 409 watch history off for a Simkl or Trakt run, a run not in `done` or `failed` state, an undone run or a conflicting repeat choice |

### Data and Tables

This phase adds no table and no column. It reads and updates `import_matches`, owned by `specs/010-f05-import-history/004-import-run-ledger`:

| Column | Type and rule |
|---|---|
| `id` | `INTEGER PRIMARY KEY` |
| `import_id` | `INTEGER NOT NULL REFERENCES import_runs(id) ON DELETE CASCADE` |
| `part` | `TEXT NOT NULL CHECK (part IN ('movies', 'episodes', 'ratings', 'watchlist', 'lists'))` |
| `kind` | `TEXT NOT NULL CHECK (kind IN ('movie', 'show'))` |
| `source_title` | `TEXT NOT NULL` |
| `source_year` | `INTEGER NOT NULL DEFAULT 0` |
| `candidates` | `TEXT NOT NULL DEFAULT '[]'` JSON |
| `tmdb_id` | `INTEGER` nullable |
| `resolved_at` | `TEXT` nullable |
| unique key | `UNIQUE (import_id, part, kind, source_title, source_year)` |

The `candidates` JSON written by this phase has this shape. It also reads a bare array from phase 005 as options with no pending rows.

```json
{
  "options": [
    {"tmdb_id": "2316", "title": "The Office", "year": 2005, "country": "US"}
  ],
  "pending": [
    {"season": 1, "episode": 1, "watched_at": "2026-01-02T03:04:05Z"}
  ]
}
```

Each match row holds only the pending items of its own `part`: plays for `movies` and `episodes`, scores for `ratings`, `[true]` for `watchlist` and list names with positions for `lists`.

A movie play uses season 0 and episode 0. A chosen title writes through these exported functions only (`ImportListItems` for list items): `mediaservers.ImportPlays` added by phase 005 with `import_run_id`, `requests.ImportWatchlistItems` and `requests.ImportLists` added by phase 005 with `import_run_id` (each takes the `*database.Store` as its second argument, as `mediaservers.ImportPlays` does), and `requests.ImportRatings` from phase `012/ratings-table-store` with `import_run_id`. No SQL in this phase names a feature 1, 4 or 7 table.

### Data Flow
The job reads the source, resolves clear titles and writes them as in phase 005. An item without a usable key goes through `matchByName`. For an ambiguous title the job writes one `import_matches` row per part with `candidates` holding `options` and `pending`. On the done step the page calls `getMatches(runId)` and passes `openMatches`, the number of open titles, and `onchoose` to `DoneUndo.svelte`. `onchoose` opens `step=matches&run=<id>`. The person picks and presses Save. The handler holds one lock per run, which Undo of `010/confirmed-import-job` takes too, because two tabs could otherwise write two different choices or write into a run that is being undone. Under the lock it reads the rows and the run state again and validates the candidate. It then calls the owner insert functions with the run id, and only after all of them worked does it mark every open row of that `(import_matches.import_id, kind, source_title, source_year)` resolved and update the part counts, in one transaction. A failed write leaves the title open and answers 500. Pressing Save again is safe, because the owner inserts skip rows that exist. A repeat choice returns `written: false`. An unpicked title is not sent and stays open.

### Upstream Files and Release Moves
This phase edits these upstream files: `app/backend/internal/metadata/shows.go` and `metadata/tmdb_tv.go` (one new field each), `app/backend/internal/accounts/plugin_scopes.json` (add both routes to the closed list) and the three generated files `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt` and `docs/dev/api-routes.md`. All other files are new fork files or edits inside fork modules. On a move to a newer release through `fork/repin.sh`, keep upstream closed rows in `plugin_scopes.json` and add the two match routes to the closed array. A conflict on these generated files is solved by taking the upstream version and regenerating from the code after the rebase:

```text
go generate ./app/backend/cmd/holyarrs
go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged -update
go run ./app/backend/tools/apidoc
```

Then run `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins`, `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart'` and `go test -tags structure ./app/backend/tools/structurecheck`. If upstream changes `mayUseTrakt` in `internal/requests/routes_my_trakt.go` (lines 34-41) or the owner function signatures from phase 005 or feature 7, keep the gate and adapter calls in `import_matches.go` and rerun `TestImportMatches` plus the full suite.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/import/runs/{id}/matches`. Why: it only reads.
- `control`: `PUT /api/v1/my/import/matches/{match_id}`. Why: it runs an import, which the Control group names.

The path rules of `ai/mcpkeys/groups.go` would give another group for `PUT /api/v1/my/import/matches/{match_id}`. Add one line for each of these to the `overrides` map in that file.
### Mockups

Make these before the build, on phone and desktop, light and dark. Use the design system, real parts of HolyArrs and made-up data. Start from the pictures of the concept page. The approved mockup is the picture that counts (shared decisions 41 and 132).

- Done view with the help card and the number of open titles.
- Chooser: open titles with their candidates, a picked one, saving, save failed, a conflict, nothing left open.
- Two titles with the same name told apart by year and country.

Example screens to learn from (examples only, see the topic `spec.md`):

- `context/inspiration/phone/Hypelist - Adding an item to diary - 05.webp`: which version you mean, with year and count.
- `context/inspiration/phone/Letterboxd - Adding a film to diary - 03.webp`: many same names told apart by year and maker.
- `context/inspiration/phone/Letterboxd - Adding four favorite films - 03.webp`: poster, year and maker per candidate.
- `context/inspiration/phone/Goodreads - Searching Goodreads - 02.webp`: the source words above the results.
- `context/inspiration/phone/Goodreads - Editions - 02.webp`: the current pick above the other choices.
- `context/inspiration/phone/Goodreads - Scan books - 03.webp`: a tick circle per found item.
- `context/inspiration/desktop/YouTube - Adding videos to watch later - 05.webp`: candidates in a panel with picture and facts.
- `context/inspiration/desktop/Spotify - Adding songs to a playlist - 02.webp`: one button per candidate row.
- `context/inspiration/desktop/Twitch - Editing Stream Info - 04.webp`: picking one hit under a field.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES
Setup checks the import job, table store and placeholder from earlier phases. Implementation adds the store functions, job change, handlers, routes, permissions, part owners, generated snapshots, chooser screen, messages and tests. Verification runs Go tests, OpenAPI and structure checks, frontend checks, Playwright, phone audit, design-system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY
`go test ./app/backend/internal/requests -run TestImportMatches` must cover list grouping, name lookup with one, two and no hits, choosing each part, an unpicked title, pending rows surviving a deleted Sofa Time temp file, idempotent repeat, conflicting repeat, unknown candidate, run state and owner checks and the Kid, restricted and plugin refusals. `go test ./app/backend/internal/requests/...`, `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins`, `go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart'` and `go test -tags structure ./app/backend/tools/structurecheck` must pass. Run frontend tests and the `import-history` Playwright project from a clone path without spaces. Run `node design-system/scripts/check.mjs` and the code skill citation check.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES
- `specs/010-f05-import-history/004-import-run-ledger`: `import_matches` table, columns and `tableOwner` entry.
- `specs/010-f05-import-history/005-confirmed-import-job`: job writes, run states and the play and list owner functions it adds in the owner packages with `import_run_id`.
- `specs/010-f05-import-history/006-full-guided-page`: page URL steps including `matches`, `DoneUndo.svelte` with `openMatches` and `onchoose`, and the done view where the chooser entry sits.
- `specs/012-f07-personal-ratings/002-ratings-table-store`: exported `ImportRatings` rating insert with `import_run_id`.
- Tools: Go, Node, npm, Vitest, Playwright and the code skill citation checker. No new package.
- Review note: run the structure check as `go test -tags structure ./app/backend/tools/structurecheck` and run the web build and tests from a clone path without spaces.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN
Trigger: a chosen match writes wrong rows, a repeat writes duplicates or an unpicked title gets rows. Revert the commit from this phase on branch `sofa-time`. That removes `import_matches.go` and `MatchChooser.svelte`, restores `import_job.go`, `store_import.go`, routes, registrations, messages and page docs and returns to the placeholder. The code skill files revert with the same commit. No table or migration belongs to this phase. Rows already written by a bad choice carry the run's `import_run_id` and can be removed with Undo of that import from phase 005 or by deleting the run's tagged rows through the owner delete-by-import functions.
<!-- /ANCHOR:rollback -->

---

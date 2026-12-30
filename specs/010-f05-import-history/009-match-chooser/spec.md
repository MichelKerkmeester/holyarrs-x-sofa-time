---
title: "Feature Specification: Match chooser for ambiguous titles"
description: "Look up titles without an id by name and year, let a person pick among several hits and write the choice through the owning feature functions."
trigger_phrases:
  - "match chooser"
  - "choose import matches"
  - "resolve ambiguous import titles"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Match chooser for ambiguous titles

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 9 of 11 |
| **Predecessor** | 008-sofa-time-file-picker |
| **Successor** | 010-optional-download |
| **Handoff Criteria** | Every Verify line in tasks.md passes and an ambiguous imported title can be matched on desktop and phone, while an unpicked one stays open |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: This phase adds the lookup by name and year, the match list and resolve API, the chooser screen and the pending source rows kept until a match is chosen. Table creation belongs to `specs/010-f05-import-history/004-import-run-ledger`. The confirmed job and Undo belong to `specs/010-f05-import-history/005-confirmed-import-job`. Sending missing titles belongs to `010-optional-download`.

**Dependencies**:
- `specs/010-f05-import-history/005-confirmed-import-job` provides the job, run status, Undo and the play and list owner functions it adds in the owner packages with `import_run_id`.
- `specs/010-f05-import-history/006-full-guided-page` provides the page step state and the done view with its placeholder.
- `specs/010-f05-import-history/004-import-run-ledger` owns `import_matches` and its store helpers.
- `specs/012-f07-personal-ratings/002-ratings-table-store` provides the exported `ImportRatings` and `DeleteRatingsByImport` functions with `import_run_id`.

**Deliverables**:
- Backend handlers for `GET /api/v1/my/import/runs/{id}/matches` and `PUT /api/v1/my/import/matches/{match_id}`, with permissions, scope, part owner and Kid rule.
- The rule `matchByName` for titles without a usable id.
- Pending source rows kept in `import_matches.candidates` JSON until a match is chosen.
- `MatchChooser.svelte`, message keys, Vitest tests and Playwright flow for choosing and leaving a title for later.
- Updated design-system page docs, screenshots and the general recipe and references of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
An imported title can fit more than one show or movie, for example a remake with the same name. The import job must not guess and must not write rows for the wrong title. Today the done view only holds a placeholder, and no route lists the ambiguous titles or records the person's choice.

### Purpose
A person sees all ambiguous titles on one page, picks the watched title for the ones they know and saves them in one go. An unpicked title stays open and can be picked later.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/backend/internal/requests/import_matches.go app/frontend/src/lib/historyimport/MatchChooser.svelte 2>&1
ls: app/backend/internal/requests/import_matches.go: No such file or directory
ls: app/frontend/src/lib/historyimport/MatchChooser.svelte: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Look a title up by name and year when it has no usable id (ratings need a TMDB id). The job calls `matchByName`, kept in `import_matches.go`: search TMDB through the movie search and the `tmdb` show source of `library.Service`, keep hits that have a TMDB id, an equal name without regard to case (name or other name) and the same year when the source gives one. One hit counts and is written. More than one hit goes to the chooser. No hit stays `unmatched`.
- Add `GET /api/v1/my/import/runs/{id}/matches` to list the open titles of one owned run with candidates, countries and years, and the number of episodes waiting.
- Add `PUT /api/v1/my/import/matches/{match_id}` to choose a candidate TMDB id, idempotent on a repeat of the same choice. There is no skip request: a title that is not picked stays open.
- Add `Countries` to `metadata.Show`, filled from TMDB `origin_country`, so two shows with the same name can be told apart.
- Add the screen of `i-match-d.jpg` and `i-match-p.jpg`: breadcrumb ending in `Choose matches` (phone title `Choose matches`), `Which one did you watch?`, `Pick a match, or leave it for later.`, all open titles on one page, per title its name, `{n} episodes` or `1 movie`, one radio card per candidate (`United States, 2005` for a show, only the year for a movie) and the button `Save {n} matches`, top right on desktop and fixed to the bottom on a phone.
- Keep pending source rows for ambiguous titles in the existing `import_matches.candidates` JSON so a Sofa Time temporary file is not needed later, and write rows only after a choice resolves the title.
- Add `ImportListItems` to `requests/store_lists_import.go`, which adds a chosen item to the list this run made or filled under that name, because a second `ImportLists` call would make a second list beside it (shared decision 128).
- Update the part counts of the run after a choice.
- Write chosen rows through the exported owner functions added by phase 005 for plays and lists and by feature 7 for ratings, with the run's `import_run_id`, never with SQL in `requests`.
- Add `MatchChooser.svelte`, API helpers, word keys, tests, design-system page docs and screenshots, and code skill updates.
- Extend `DoneUndo.svelte` with the optional props `openMatches` and `onchoose` from phase 006 and show the Choose matches button from the done view. Open the `matches` step as `?step=matches&run=<id>` through the phase 006 step helpers.

### Out of Scope
- Creating the `import_matches`, `import_run_parts` and `import_runs` tables - owned by `specs/010-f05-import-history/004-import-run-ledger`.
- The background job, progress and Undo - owned by `specs/010-f05-import-history/005-confirmed-import-job`.
- Sending missing titles to download or request - owned by `010-optional-download`.
- A button that skips a title for good. The concept page has none.
- Reading Simkl, Trakt or Sofa Time sources again to rebuild pending rows - the job saves the pending rows with the match.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/import_matches.go` | Create | Name and year rule, handlers, validation and owner function calls |
| `app/backend/internal/requests/import_matches_test.go` | Create | Tests for name lookup, list, choose, idempotence and refusals |
| `app/backend/internal/requests/routes_my_import.go` | Modify | Register the two match routes |
| `app/backend/internal/requests/import_job.go` | Modify | Call `matchByName` and save pending source rows of ambiguous titles |
| `app/backend/internal/requests/store_import.go` | Modify | Store functions to list and resolve `import_matches` rows |
| `app/backend/internal/requests/store_lists_import.go` | Modify | Add `ImportListItems` |
| `app/backend/internal/metadata/shows.go` | Modify | Add `Countries` to `Show` |
| `app/backend/internal/metadata/tmdb_tv.go` | Modify | Read `origin_country` |
| `app/backend/internal/accounts/scopes_import.go` | Modify | Add `NeedSignedIn` permissions and the GET read scope |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add both match routes to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add both routes to `routeOwners` as `Core` |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate API contract for the two routes |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate the route docs |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Rebuild with `node scripts/server-words.mjs` |
| `app/frontend/src/lib/historyimport/MatchChooser.svelte` | Create | Chooser page with all open titles and one Save button |
| `app/frontend/src/lib/historyimport/MatchPlaceholder.svelte` | Delete | Remove the placeholder replaced by the real chooser |
| `app/frontend/src/lib/historyimport/historyimport.ts` | Modify | Add match list and resolve helpers and answer types |
| `app/frontend/src/lib/historyimport/index.ts` | Modify | Export `MatchChooser` and match helpers |
| `app/frontend/src/lib/historyimport/DoneUndo.svelte` | Modify | Show the Choose matches button when `openMatches` is above zero and call `onchoose` |
| `app/frontend/src/routes/settings/import-history/+page.svelte` | Modify | Fetch the open match count, pass `openMatches` and `onchoose` to `DoneUndo.svelte`, open the matches step from the done view and hold its URL state |
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | Modify | Add chooser words and error messages |
| `app/frontend/src/lib/historyimport/historyimport.test.ts` | Modify | Test match helper requests, retries and answer mapping |
| `app/tests/import-history/import-history.spec.ts` | Modify | Test choosing matches and leaving one for later |
| `design-system/pages/pages.json` | Modify | Record the Choose matches screen coverage |
| `design-system/pages/settings/import-history/README.md` | Modify | Describe the chooser screen with real pictures |
| `design-system/pages/settings/import-history/screenshots/` | Modify | The four PNG files per page that the design system names |
| `design-system/pictures.json` | Modify | List the new chooser pictures |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the chooser step teaches to the general page recipe |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the matches step route and account guard |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Record the chooser message keys |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the chooser checks |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | List unresolved ambiguous titles for one owned import run as JSON with candidate labels. | `go test ./app/backend/internal/requests -run TestImportMatches` covers a run with two unresolved titles and returns `{run_id, state, matches}` with `match_id`, `kind`, `source_title`, `source_year`, `parts`, `episodes` and `candidates`. |
| REQ-002 | Choosing a candidate TMDB id writes that title's pending rows for every open part of the same source title once through the play, list and rating owner functions with the run's `import_run_id`. | The chosen title's open match rows get `tmdb_id` and `resolved_at` set in one transaction, the owner insert functions are called once per pending row, and the title leaves the list from `GET .../matches`. `go test ./app/backend/internal/requests -run TestImportMatches` exits 0. |
| REQ-003 | A title that is not picked stays open: no row is written for it and no request is sent for it. | Saving one of three titles sends one `PUT`, the other two stay in the next `GET`, and the done view still shows the help card with `2 titles need your help`. `npm --prefix app/frontend run e2e -- --project=import-history` exits 0. |
| REQ-004 | Refuse Kids, restricted accounts and plugins, refuse another person's run or match, and refuse a match choice not in the stored candidate list. | `TestImportMatches` gets 403 for a Kid, a member without `PermAsk` and a plugin, 404 for another person's run or a missing id, 400 for an unknown or malformed TMDB id, and 409 for a run not in `done` or `failed` state or already undone, and for a Simkl or Trakt run while watch history is off. A Sofa Time run is not refused for that switch. |
| REQ-005 | Keep pending source rows in the existing `import_matches.candidates` JSON and write nothing for an ambiguous title during the import job. | `TestImportMatches` runs a fake import with one ambiguous title and one clear title, proves only the clear title writes rows, proves the ambiguous pending episodes and scores survive after a Sofa Time temp file is deleted, and then proves a choice writes them. |
| REQ-006 | Show the chooser as in `i-match-d.jpg` and `i-match-p.jpg`, on desktop and phone and in light, dark and right to left layout. `DoneUndo.svelte` uses its phase 006 props `openMatches` (the number of open titles) and `onchoose`. The page gets the count from the match list and opens `?step=matches&run=<id>` through `stepUrl` and `stepFromUrl`. | The page shows every open title, the count lines, the candidate labels and `Save {n} matches` with the number picked, disabled at zero. `npm --prefix app/frontend run e2e -- --project=import-history && npm --prefix app/frontend run test:e2e:phone-audit` exits 0. |
| REQ-014 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | A title without a usable id is looked up by name and year: one hit is written at once, more than one goes to the chooser, none counts as `unmatched`. | `TestImportMatches` covers one, two and no hits, a wrong year and a different name. |
| REQ-011 | After a choice the part counts of the run go up by the rows written and `unmatched` goes down, and an item of a list lands in the list this run made or filled. | `TestImportMatches` checks the counts and the list. |
| REQ-012 | An owner write that fails leaves the title open, so Save can be pressed again. Two choices for one title at once write one of them only, and Undo at the same time leaves no row of the run behind. | `TestImportMatches` fails one owner fake, then retries, and runs two different `PUT` calls and an Undo in parallel with `-race`. |
| REQ-013 | A title is looked up once per run, kind, name and year. | `TestImportMatches` imports 20 episodes of one show without ids and counts one search. |
| REQ-007 | Make a repeated identical match choice safe and refuse a conflicting second choice. | A second identical `PUT` returns 200 with `written: false` and writes no extra rows. A different choice for the same resolved title returns 409. `TestImportMatches` exits 0. |
| REQ-008 | Update the design-system page docs, page list, pictures and the code skill for the Choose matches screen. | `node design-system/scripts/check.mjs` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0. |
| REQ-009 | Both match routes are listed in the closed array of `accounts/plugin_scopes.json`. | `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `go test ./app/backend/internal/requests -run TestImportMatches` exits 0 for name lookup, list, choose, idempotence and all refusal cases.
- **SC-002**: `go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart' && go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- **SC-003**: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=import-history && npm --prefix app/frontend run test:e2e:phone-audit` exits 0 from a clone path without spaces.
- **SC-004**: `node design-system/scripts/check.mjs` and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exit 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/010-f05-import-history/004-import-run-ledger` owns `import_matches` and its columns | This phase cannot add a column, so pending rows must fit the existing `candidates` JSON | Store `{options, pending}` in the existing `candidates` TEXT column, read old bare arrays too, and cover both shapes in `TestImportMatches`. |
| Dependency | Owner functions added by `specs/010-f05-import-history/005-confirmed-import-job` for plays and lists and by `specs/012-f07-personal-ratings/002-ratings-table-store` for ratings | Rows cannot be written or Undo cannot remove them | Call only those exported owner functions with `import_run_id`, add a fake in `TestImportMatches` and run owner module tests in the full suite. |
| Risk | A second `PUT` writes the same rows again | Duplicate plays, list items or ratings | Resolve every open row for the title with a `WHERE resolved_at IS NULL` update in one transaction, return `written: false` on a repeat, and test idempotence. |
| Risk | A Sofa Time temp file is gone before the person opens the chooser | Chosen title cannot be written | Save pending rows with the match record during the job and test choice after temp file deletion. |
| Risk | A crafted TMDB id resolves a match to the wrong title | Wrong rows written to feature tables | Accept only a TMDB id present in the stored `candidates` options, test unknown and malformed ids, and refuse a conflicting second choice. |
| Risk | Banned words in chooser words or docs | Build fails `check-words` | Use plain words such as Choose matches and run `npm --prefix app/frontend run build`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Where do pending source rows live while a Sofa Time temporary file is deleted? Decision: inside the existing `import_matches.candidates` JSON as `pending`, with candidate labels under `options`, so no column or table is added by this phase.
- Is there a skip? Decision: no. The page says a title can be left for later, so it stays open with `resolved_at` NULL.
- What if the name search fails, for example without a TMDB key? Decision: the item stays `unmatched` and the run goes on.
- Which run states may resolve matches? Decision: `done` and `failed` states may resolve matches, while `queued`, `running` and `undone` answer 409.
- Does one choice resolve several parts for the same source title? Decision: yes. A `PUT` on any open match id resolves every open row of that run with the same `kind`, `source_title` and `source_year`.
- What does a conflicting second choice do? Decision: return 409 and keep the first choice, while an identical repeat returns 200 with `written: false`.
<!-- /ANCHOR:questions -->

---

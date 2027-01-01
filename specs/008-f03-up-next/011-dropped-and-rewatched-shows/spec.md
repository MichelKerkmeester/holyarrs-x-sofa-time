---
title: "Feature Specification: Phase 11: dropped-and-rewatched-shows"
description: "A person cannot take a show they gave up out of Up next, and a finished show never comes back when they watch it again. This phase adds dropping a show, bringing it back and the rule for watching again."
trigger_phrases:
  - "dropped and rewatched shows"
  - "phase 11 dropped and rewatched shows"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 11: dropped-and-rewatched-shows

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 11 of 12 |
| **Predecessor** | 010-watch-tab-and-movies |
| **Successor** | 012-more-watch-views |
| **Handoff Criteria** | A dropped show is gone from Up next, comes back by Bring back or by a mark made by hand, a finished show that is watched again returns, and every Verify line in `tasks.md` passes |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Up next specification.

**Scope Boundary**: The table `dropped_titles`, three routes, the action on the Watch surfaces with Undo, the Dropped view on `/watch/up-next`, the rule for watching again in the Up next answer, and the functions the import needs. No new screen route, so no new screen row. This phase carries out shared decisions 106 and 107.

**Dependencies**:
- `../008-up-next-own-marks/` for the Up next read through `ProfilePlays`.
- `../009-tick-moves-row/` for the row wiring, the focus rules and the key `watch.tick.undo`. It brings phases 003, 004, 006 and 007 with it.
- `../../006-f01-watched-history/004-personal-plays-api/` for `user_plays` writes, `resolvePlayTitle`, `playAllowed` and `OwnsImportRun`.
- `../../006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays` and `ProfilePlay` in `plays_merge.go`. It reads the field `ProfilePlay.Replayed`, which that phase defines (shared decision 124).

**Deliverables**:
- Fork migration `<next>_dropped_titles.sql` with the table, one index and one trigger.
- `GET /api/v1/my/dropped`, `PUT` and `DELETE /api/v1/my/dropped/{kind}/{key}`.
- Up next leaves dropped shows out and applies the rule for watching again.
- `DropMenu.svelte` on list rows, poster cards and the header, a Dropped section on `/watch/up-next`, and Undo.
- `DroppedTitles`, `AddDroppedTx` and `DeleteDroppedRunTx` for topics 010 and 013.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Up next lists every show with a next aired episode, so a show a person gave up stays there for good. A show watched to the end has no episode above the highest watched one, so it never returns when the person starts it again (`../002-up-next-backend/plan.md`, Selection Rules).

### Purpose
Let each person drop a show and bring it back, and show a finished show again while they watch it again.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ rg -n 'dropped_titles|my/dropped|DroppedTitles' app/backend app/frontend/src || echo 'no matches'
no matches
$ rg -n '^ +plays +INTEGER' app/backend/internal/core/database/migrations/main/{0112_watch_state,0151_trakt,0195_simkl}.sql
app/backend/internal/core/database/migrations/main/0112_watch_state.sql:14:    plays           INTEGER NOT NULL DEFAULT 1,
app/backend/internal/core/database/migrations/main/0151_trakt.sql:15:    plays           INTEGER NOT NULL DEFAULT 1,
```

Nothing stores a drop today. The synced tables keep one row per episode, so a second watch on a linked server shows only as a newer date and a `plays` of 2 or more. `simkl_watch_state` has no `plays` column.
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Store a drop per person, kind and title key in `dropped_titles`, for titles in and outside the Library.
- Offer "Drop show" on the list row, the poster card and the header of the Watch surfaces, with Undo.
- List dropped titles in a Dropped section on `/watch/up-next`, each with "Bring back" and Undo.
- Leave dropped shows out of `GET /api/v1/my/up-next`, so they also leave "Haven't watched in a while".
- Bring a title back when the person marks it by a press in the app. Playback on a linked server, playback another program reports through `PUT /api/v1/titles/{id}/watched`, a play without a date and an import do not.
- Export `DroppedKeys` for readers that only need to know what is dropped.
- Show a finished show again while it is watched again, with the label "Watching again".

### Out of Scope
- History, scores, lists, downloads and Keep up to date - a drop changes none of them.
- The Dropped group of My TV shows - `../../013-f08-personal-profile/` draws it with `DroppedTitles`.
- A drop action on the title page - `../../007-f02-title-page-buttons/008-lists-and-favourite-buttons/` builds it with `dropTitle` and `bringBack` (shared decision 127).
- Taking a dropped movie out of "Movies to watch" - `../010-watch-tab-and-movies/` does it and is built after this phase.
- Offering a drop for movies - a movie is never in Up next. The table and the routes take movies, because the Sofa Time export holds dropped movies.
- Reading the Sofa Time files - `../../010-f05-import-history/007-sofa-time-reader/`.
- A picture - the concept page shows no drop and no Dropped view.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_dropped_titles.sql` | Create | Table, index and bring-back trigger |
| `app/backend/internal/mediaservers/store_dropped.go` | Create | All SQL on `dropped_titles` and the functions for other topics |
| `app/backend/internal/mediaservers/routes_dropped.go` | Create | The three handlers |
| `app/backend/internal/mediaservers/routes_dropped_test.go` | Create | Migration, trigger, store and route tests |
| `app/backend/internal/mediaservers/routes.go` | Modify | Call `h.droppedRoutes(m)` |
| `app/backend/internal/mediaservers/store_upnext.go` | Modify | Pass every play, leave dropped shows out, count them |
| `app/backend/internal/mediaservers/store_upnext_test.go` | Modify | Drop and watch again cases |
| `app/backend/internal/library/upnext.go` | Modify | Use the rule, set `again`, read names of Library titles by key |
| `app/backend/internal/library/upnext_again.go` | Create | The rule for watching again |
| `app/backend/internal/library/upnext_again_test.go` | Create | Table tests of the rule |
| `app/backend/internal/accounts/scopes_dropped.go` | Create | Permission and read scope |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Three closed rows |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete the person's drops |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Part owner `Media` |
| `app/backend/tools/structurecheck/allow.go` | Modify | `dropped_titles` belongs to `mediaservers` |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | Override for the `PUT` route |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | Three lines |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Three routes and two new Up next fields |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerated |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerated |
| `docs/dev/api-routes.md` | Modify | Regenerated |
| `app/frontend/src/lib/mediafiles/dropped.ts` | Create | Client calls and types |
| `app/frontend/src/lib/mediafiles/dropped.test.ts` | Create | Path, Undo body and restore helpers |
| `app/frontend/src/lib/mediafiles/DropMenu.svelte` | Create | The dots menu with Drop show |
| `app/frontend/src/lib/mediafiles/DroppedShows.svelte` | Create | The Dropped section |
| `app/frontend/src/lib/mediafiles/UpNextRow.svelte` | Modify | Menu and "Watching again" |
| `app/frontend/src/lib/mediafiles/PosterCell.svelte` | Modify | Menu and "Watching again" |
| `app/frontend/src/lib/mediafiles/UpNextHero.svelte` | Modify | Menu and "Watching again" |
| `app/frontend/src/lib/mediafiles/watch-view.ts` | Modify | Types `again` and `dropped` |
| `app/frontend/src/lib/mediafiles/index.ts` | Modify | Exports |
| `app/frontend/src/routes/watch/+page.svelte` | Modify | Drop, Undo, the Dropped link |
| `app/frontend/src/routes/watch/up-next/+page.svelte` | Modify | Drop, Undo, the Dropped section |
| `app/frontend/src/lib/core/i18n/messages/en/watch.json` | Modify | New keys |
| `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` | Modify | Rebuilt for the new error lines |
| `app/tests/upnext/watch-dropped.spec.ts` | Create | Browser tests |
| `design-system/pages/watch/README.md` | Modify | Menu, Dropped section, label |
| `design-system/pages/watch/screenshots/` | Modify | New pictures |
| `design-system/pictures.json` | Modify | New hashes |
| `sk-code--holyarrs/references/backend-store-sql-and-transactions.md` | Modify | The trigger and the play rows of the rule |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Modify | What these routes teach |
| `fork/holyarrs-cli/route-places.txt` | Modify | The place of the routes |
| `fork/holyarrs-cli/group.go` | Modify | Take over the `groups.go` override of the `PUT` route |
| `sk-cli--holyarrs/references/commands.md` | Modify | The reference for the routes |
| `fork/holyarrs-cli/dropped_test.go` | Create | The three routes through `api` |
| `app/backend/internal/mediaservers/routes_watched_local.go` | Modify | A play reported through this route keeps the drop |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | The fork series creates `dropped_titles` with `user_id`, `kind`, `tmdb_id`, `ref`, `dropped_at` and `import_run_id` as `plan.md` gives them, with one row per person and title. | `(go test ./app/backend/internal/mediaservers -run TestDroppedSchema)` passes. |
| REQ-002 | `GET /api/v1/my/dropped`, `PUT` and `DELETE /api/v1/my/dropped/{kind}/{key}` work on the signed-in person only, with `NeedSignedIn`, part `Media`, read or write scope, and closed to plugins. A second `PUT` keeps the first time. `DELETE` of nothing answers 204. | `(go test ./app/backend/internal/mediaservers -run TestDroppedRoutes && go test ./app/backend/internal/accounts -run TestEveryRouteMappedOrClosedForPlugins)` passes. |
| REQ-003 | A dropped show is not in `shows` of `GET /api/v1/my/up-next`, with watch history on and off. Its plays, scores, list items, files and Keep up to date stay as they were. | `(go test ./app/backend/internal/mediaservers -run TestUpNextDropped)` passes and compares the row counts before and after. |
| REQ-004 | A new own play with a date and without `import_run_id` of the same person and title removes the drop. A synced play, a play without a date, a play with `import_run_id`, a play written by `PUT /api/v1/titles/{id}/watched` and a play of another person do not. | `(go test ./app/backend/internal/mediaservers -run TestDroppedBackOnMark)` passes. |
| REQ-005 | A finished show that is watched again is in `shows` with `again: true`, `next` the first aired episode after the newest play, `watched` the aired episodes up to the newest play and `left` the rest. It leaves after the last aired episode. A person who was behind keeps the normal rule. | `(go test ./app/backend/internal/library -run TestUpNextAgain)` passes every case of the table in `plan.md`. |
| REQ-006 | A Kid can drop and bring back only a title they may see, gets 404 for any other, and sees no other title in the Dropped list. | `(go test ./app/backend/internal/mediaservers -run TestDroppedKid)` passes. |
| REQ-007 | Removing a person deletes their drops and no other row. | `(go test ./app/backend/internal/mediaservers -run TestDroppedPersonRemoved)` passes. |
| REQ-014 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The list row, the poster card and the header have a dots menu with "Drop show", on desktop and phone, for every person. The press removes the show at once, shows a toast with Undo, and puts the row back when the save fails. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "drop show")` passes. |
| REQ-009 | `/watch/up-next` has a folded section "Dropped ({n})" with poster, name, date and "Bring back" with Undo. `/watch` links to it when there is a dropped title, also when Up next is empty. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "dropped view")` passes. |
| REQ-010 | A row of a rewatch reads "Watching again" in the list, on the card and in the header. A tick on it adds one play and moves to the following episode. | `(npm --prefix app/frontend run e2e -- --project=watch --grep "watching again")` passes. |
| REQ-011 | `DroppedKeys`, `DroppedTitles`, `AddDroppedTx` and `DeleteDroppedRunTx` have the form in `plan.md`. An undo of a run deletes only its rows. | `(go test ./app/backend/internal/mediaservers -run TestDroppedImport)` passes. |
| REQ-012 | Words come from `watch.json`, screens work in light, dark, phone, desktop and right to left, focus stays in place, and the design system, the code skill, `openapi.json` and the AI key groups record the change. | `(npm --prefix app/frontend run test && npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs && go test ./app/backend/internal/ai/mcpkeys)` exits 0. |
| REQ-013 | The three routes have a place in `fork/holyarrs-cli/route-places.txt`, with no new short command, the reference and a test (shared decisions 117 and 122). | `bash fork/holyarrs-cli/check-release.sh` exits 0, `(cd fork/holyarrs-cli && go test ./... -run 'TestDropped' -count=1)` prints `ok` and `rg -l 'my/dropped' sk-cli--holyarrs` prints at least one file. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A person drops a show, finds it under Dropped, brings it back and sees it in Up next again.
- **SC-002**: A person who finished a show ticks its first episode again and sees the second one in Up next.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `ProfilePlays` of `006/synced-join-and-dedupe` | Without the play rows there is no rule | Wait for that phase. It gives `Replayed`. |
| Risk | A rewatch of a Simkl account only is not seen | The show does not return | Simkl gives no play count. A tick in the app still works. Named in Open Questions. |
| Risk | A show abandoned in the middle of an old rewatch returns when this ships | An unexpected row | It sorts by its old date into "Haven't watched in a while", and the person can drop it. |
| Risk | An Undo of an untick inserts the play again and ends a drop | A dropped show returns | Only for a show that was dropped and then unticked by hand. Drop it again. Rows that came from an import keep their run id and do not. |
| Risk | A Kid reaches a hidden title by its key | High | Use `playAllowed` of feature 1 and test it. |
| Risk | This phase holds more files than about 25 | Large change to review | Do the backend tasks first. Each half is tested on its own. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the title page also offer Drop show? Yes (shared decision 127). `007/lists-and-favourite-buttons` builds it, so `dropped.ts` is exported from `lib/mediafiles/index.ts`.
- Should a dropped movie leave "Movies to watch"? Yes (shared decision 127). It stands under Dropped and on its lists.
- What does a row of a dropped show say? Name, where you stopped, date, episodes watched and total (shared decision 169). So `GET /api/v1/my/dropped` has to answer `watched`, `total` and `last` with season and episode for a show. `plan.md` and `tasks.md` get this before the build. The line stands on `/watch` itself, which replaces the link of REQ-009.
- When is a show watched again? Decision: the rule in `plan.md`. It needs a finished show at the start and at least one repeated episode, so a skipped episode watched late does not bring a show back.
- What about a rewatch on Simkl only? Decision: not seen, because Simkl sends no play count.
- Does a Watched again of a whole show bring it back? Decision: no. All plays carry one time, so the newest is the last episode.
- Do these two cases fit shared decision 107? Decision: yes. After a whole show mark the newest play is the last episode, so there is no next one. A Simkl rewatch cannot be told apart from a first watch, which is the one thing the data cannot show. Nothing is lost, and a press in the app brings the show back.
<!-- /ANCHOR:questions -->

---

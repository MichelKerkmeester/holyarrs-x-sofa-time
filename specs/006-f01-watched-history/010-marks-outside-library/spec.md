---
title: "Feature Specification: Marks outside the Library"
description: "A person can mark only titles already in the Library, and shows without a TMDB id have no stable play key in the UI. This phase adds the target plays part for titles before they enter the Library, uses ref keys for shows without a TMDB id, and verifies the copied owner marks and the Kodi push."
trigger_phrases:
  - "marks outside library"
  - "target plays title page"
  - "ref key watched mark"
  - "phase 10 marks outside library"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Marks outside the Library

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
| **Phase** | 10 of 10 |
| **Predecessor** | 009-watched-history-page |
| **Successor** | None |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the Go and frontend checks pass, the `plays` browser project passes, and the copied owner marks and Kodi push still work. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Watched history specification.

**Scope Boundary**: Adds the `TargetPlays.svelte` part and its test for titles outside the Library, extends the ref key handling and validation, updates the fallback show page to use ref keys, verifies the copied owner marks and Kodi push, and updates design system and skill docs. It adds no table, no route, no history page change and no `TitlePage.svelte` edit.

**Dependencies**:
- `specs/006-f01-watched-history/003-plays-and-hidden-tables` defines both tables, the owner copy and the `resolvePlayTitle` key rule.
- `specs/006-f01-watched-history/004-personal-plays-api` defines the play routes and the adult non-Library mark rule.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` defines merged title state and the month fields.
- `specs/006-f01-watched-history/006-episode-tick` defines `plays.ts`, `playTarget` and the `ref` order.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets` defines `MarkPlayedSheet.svelte` and `DateSheet.svelte`.
- `specs/006-f01-watched-history/009-watched-history-page` defines the history page that lists outside-Library entries.
- `specs/context/decisions/shared-decisions.md` section 4 gives every change to `TitlePage.svelte` to feature 2, so this phase builds the part and feature 2 mounts it.
- `specs/007-f02-title-page-buttons` owns the title page mount and consumed these parts in its mark watched phase.
- `specs/002-holyarrs-design-system` and `specs/001-holyarrs-code-skill` own the design system and skill files updated here.

**Deliverables**:
- New `app/frontend/src/lib/discover/TargetPlays.svelte` and `app/frontend/src/lib/discover/title-page.test.ts`.
- Ref key helper and release date rule in `plays.ts` with tests in `plays.test.ts`, and `ShowPage.svelte` mounts that use it for no-TMDB shows.
- Ref validation in `routes_plays.go`, tests of the ref-aware title lookup, and a verified owner copy and Kodi push.
- New keys in `messages/en/mediafiles.json`, extended `plays.spec.ts`, updated design system page doc and planned list and skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A person can mark an episode on a Library show only after the title enters the Library. The title page for a movie or show that is not in the Library has no mark control, and a show without a TMDB id relies on a missing TMDB id instead of a stable `ref` key. The routes check the form of a `ref` (phase 4) but not which kind may use one, and the copied owner marks need one check that they still match `watched_local` and still reach Kodi.

### Purpose
Mark movies and shows before they enter the Library through a reusable target plays part, key shows without a TMDB id by `ref`, and verify the owner copy and Kodi push without changing how they work.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/discover/TargetPlays.svelte app/frontend/src/lib/discover/title-page.test.ts app/frontend/src/lib/mediafiles/plays.ts app/backend/internal/mediaservers/routes_plays.go 2>&1; rg -n "ref|tmdb_id" app/backend/internal/core/database/migrations/main/0220_watched_local.sql app/backend/internal/mediaservers/routes_watched_local.go || true
ls: app/backend/internal/mediaservers/routes_plays.go: No such file or directory
ls: app/frontend/src/lib/discover/TargetPlays.svelte: No such file or directory
ls: app/frontend/src/lib/discover/title-page.test.ts: No such file or directory
ls: app/frontend/src/lib/mediafiles/plays.ts: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `TargetPlays.svelte` under `lib/discover`, placed for feature 2 to import, with a mark control for a movie or show outside the Library using `MarkPlayedSheet.svelte` and `DateSheet.svelte` from phase 8, `playTarget` from phase 6 and the personal play routes. It reads the play state itself. A watched title shows as watched with its date and offers Change date, Watched again and Remove mark. A show counts aired episodes only. With `seasonsOnly` the part draws only the list of seasons, each with a `SeasonTick`. The title page uses that form beside its own Mark watched button (`shared-decisions.md` section 7 item 80).
- Add the release date rule to `plays.ts` so Release date comes from metadata `air_day` and is disabled when unknown, and add `title-page.test.ts` for the part contract and key rule.
- Extend `plays.ts` and `plays.test.ts` for `ref` keys in `tvmaze`, `tvdb`, `imdb` order, and update `ShowPage.svelte` mounts to use the ref key for a Library show without a TMDB id.
- Tighten `POST /api/v1/my/plays`, `GET /api/v1/my/watched/{kind}/{key}` and `PUT /api/v1/my/unwatched` ref validation in `routes_plays.go`: a movie requires `tmdb_id` unless its `ref` is a Library movie (so Undo works on a copied owner mark), `tmdb:<digits>` is turned into `tmdb_id` before anything is stored or read, and a bad key answers 400.
- Test the `ref` match of `resolvePlayTitle` and the link triggers that phase 3 built, and add the test helper `verifyOwnerCopy` and tests in `store_plays_test.go` that check copied marks match `watched_local` and that `watched_local` and Kodi push stay intact.
- Add English keys in `messages/en/mediafiles.json`, extend `app/tests/mediafiles/plays.spec.ts` with outside-Library marks, a ref-keyed show, release date disabled when unknown, and a Kid refusal, and update design system page docs, planned list and skill references.

### Out of Scope
- Any edit to `TitlePage.svelte` or title page buttons - feature 2 owns `TitlePage.svelte` per `specs/context/decisions/shared-decisions.md` section 4. This phase builds `TargetPlays.svelte`. Feature 2 mounts it in `specs/007-f02-title-page-buttons`.
- New tables, columns, migrations or owner copy logic - phase `003-plays-and-hidden-tables` owns the tables and the one-time SQL copy. This phase verifies them only.
- New routes - the existing personal play routes gain validation and ref lookup only.
- Kodi write-back changes - `watched_local` and `watched_push.go` stay as they are.
- History page changes - phase `009-watched-history-page` already lists entries. Its metadata fallback covers an empty `name`.
- Movie ref keys - movies require a TMDB id by concept and API rule.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TargetPlays.svelte` | Create | Mark control part for movies and shows before the Library |
| `app/frontend/src/lib/discover/title-page.test.ts` | Create | Unit tests for the target part contract and key rule |
| `app/frontend/src/lib/shows/ShowPage.svelte` | Modify | Pass the play target to PlayTick and pass its `tmdbId` and `ref` fields to SeasonTick for no-TMDB shows |
| `app/frontend/src/lib/mediafiles/plays.ts` | Modify | Add release date choice helper and ref key edge cases |
| `app/frontend/src/lib/mediafiles/plays.test.ts` | Modify | Tests for ref keys, release date and outside-Library target keys |
| `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` | Modify | Add the `mediafiles.target.*` keys |
| `app/backend/internal/mediaservers/routes_plays.go` | Modify | Validate movie and ref keys and keep Kid refusal |
| `app/backend/internal/mediaservers/routes_plays_test.go` | Modify | Route tests for ref keys, movie rule, Kid refusal and ref link |
| `app/backend/internal/mediaservers/store_plays_test.go` | Modify | Tests for ref lookup, owner copy match and Kodi push source |
| `app/tests/mediafiles/plays.spec.ts` | Modify | Browser cases for outside-Library marks and ref keys |
| `design-system/planned.json` | Modify | Add or update the target plays planned entry |
| `design-system/planned.md` | Modify | Regenerate the planned rows |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record marking before the Library and the ref key rule |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Add the target mark key and rewatch state rule |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the outside-Library browser check to the plays project guide |
| `fork/holyarrs-cli/marks_test.go` | Modify | Command line part of this phase |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Command line part of this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `TargetPlays.svelte` renders a Mark watched control for a movie or show outside the Library. It uses `MarkPlayedSheet.svelte` and `DateSheet.svelte`, keys the title through `playTarget(kind, ids)` and sends the chosen date to `POST /api/v1/my/plays`. A show offers its seasons and marks the aired episodes of one season. A watched title shows watched with its date and offers Change date, Watched again and Remove mark with Undo. With `seasonsOnly` it draws the seasons and no Mark watched or Watched button. | `(npm --prefix app/frontend run test -- src/lib/discover/title-page.test.ts)` exits 0 and checks movie and show markup, key selection, the play sheet call, the watched state and an unaired episode left out. |
| REQ-002 | Release date in the date sheet comes from metadata `air_day` on the metadata season answer and is disabled when no date is known. The chosen day is stored in UTC and a future day is refused. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and covers a known release date, an unknown release date and a future day. |
| REQ-003 | `plays.ts` builds `ref` keys for shows without a valid TMDB id in `tvmaze`, `tvdb`, `imdb` order as `source:id`, encodes the key in the route path and exports `targetKeyOf(kind, ids)` using the same `playTarget` rule. A TMDB id counts only when it is numeric and does not equal `tvdb` or `tvmaze`. `ShowPage.svelte` passes the target to `PlayTick` and passes `tmdbId={target.tmdb_id}` and `ref={target.ref}` to `SeasonTick`. | `(npm --prefix app/frontend run test -- src/lib/mediafiles/plays.test.ts)` exits 0 and covers a TMDB id equal to `tvdb` or `tvmaze` falling back to `ref`. `rg -n 'playTarget|tmdbId|ref' app/frontend/src/lib/shows/ShowPage.svelte` prints matches for the PlayTick target and the SeasonTick fields. |
| REQ-004 | `POST /api/v1/my/plays`, `GET /api/v1/my/watched/{kind}/{key}` and `PUT /api/v1/my/unwatched` accept a `ref` only as `source:id` with source `tmdb`, `tvmaze`, `tvdb` or `imdb` and an id of letters, digits, underscore or hyphen. A `tmdb:` ref is stored and read as `tmdb_id`, so one title has one key. A movie requires `tmdb_id`, except a `ref` that matches a Library movie. A malformed key answers 400. | `(go test ./app/backend/internal/mediaservers -run TestPlayRefValidation -count=1)` exits 0 and covers a good ref, a `tmdb:` ref saved as `tmdb_id`, a bad source, a bad id, a movie ref outside the Library (400) and a Library movie ref (201). |
| REQ-005 | `resolvePlayTitle` matches a `ref` against `titles.source_ids` for a non-removed Library title of the same kind. A mark made before the title enters links to its `title_id` when the title is added, through the triggers of phase 3. A removed title keeps the play with `title_id` NULL. | `(go test ./app/backend/internal/mediaservers -run 'TestPlayRefLink|TestPlayRefRemovedTitle' -count=1)` exits 0. |
| REQ-006 | An adult can mark a non-Library movie or show with `title_id` NULL. A Kid cannot mark a non-Library title through `tmdb_id` or `ref` and gets 404. A Kid gets 404 for a ref-keyed Library title outside their age limit. | `(go test ./app/backend/internal/mediaservers -run TestPlayRefKid -count=1)` exits 0 and covers both key types. |
| REQ-007 | `verifyOwnerCopy` and its test confirm every owner `watched_local` mark has one matching row in `user_plays` or `user_unwatched` with the same key, time and `title_id` rule, including ref keys. `watched_local` stays and `localWatches` still finds the owner marks for Kodi push. | `(go test ./app/backend/internal/mediaservers -run 'TestVerifyOwnerCopy|TestOwnerCopyKodiPush' -count=1)` exits 0. |
| REQ-008 | Every new visible word sits in `messages/en/mediafiles.json`, and the phrase `Activity`, `Discover`, `Collections` or `Series` does not appear in a key or value. | `(node app/frontend/scripts/page-words.mjs)` prints `page words: 0 found` and `! rg -n '\b(Activity|Discover|Collections|Series)\b' app/frontend/src/lib/core/i18n/messages/en/mediafiles.json && echo clean` prints `clean`. |
| REQ-009 | The design system planned list and title page README record the target plays part and the design-system check passes. The two code skill references record the key and browser test rule and the citation check of the code skill passes. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-015 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-01 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-01` exits 0. |
| REQ-016 | The command line program and its skill know the changed answers or rules of this phase (shared decisions 117, 122 and 136). | `bash fork/holyarrs-cli/check-release.sh` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | The `plays` Playwright project covers an outside-Library movie mark, a season mark on an outside-Library show, a ref-keyed Library show, release date disabled when unknown, and a Kid refusal. | `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0. |
| REQ-011 | The full frontend check, lint, unit tests and backend mediaservers tests pass. | `(npm --prefix app/frontend run check)` exits 0, `(npm --prefix app/frontend run lint)` exits 0, `(npm --prefix app/frontend run test)` exits 0 and `(go test ./app/backend/internal/mediaservers/...)` exits 0. |
| REQ-012 | The phase edits no `TitlePage.svelte` and creates no table or migration. | `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte` prints nothing and `rg -n 'CREATE TABLE' app/backend/internal/mediaservers` prints nothing. |
| REQ-013 | `TargetPlays.svelte` has a state for every answer: skeleton rows while it reads, `seasonReadFailed` with Try again, `noSeasons`, and nothing at all when the play state answers 404. A show is watched when every aired episode outside specials is watched. Seasons are read at most four at a time. | `title-page.test.ts` covers each state and a show with unwatched specials only. |
| REQ-014 | A watched title whose plays have no date shows watched with `mediafiles.date.unknown`, never a made-up day. A movie marked here raises the signal of phase 6 through `MarkPlayedSheet.svelte`, and `TargetPlays.svelte` reports nothing itself. | `title-page.test.ts` covers a play with `watched_at` `""`, and `! rg -n 'reportFinished' app/frontend/src/lib/discover/TargetPlays.svelte && echo clean` prints `clean`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `TargetPlays.svelte` and `title-page.test.ts` exist, and a movie or show outside the Library marks as the signed-in person with the chosen date.
- **SC-002**: A show without a TMDB id uses a `ref` key in `ShowPage.svelte` and in the API, and a ref-keyed mark links to its Library title once the show enters.
- **SC-003**: A bad ref or a movie without a TMDB id answers 400, and a Kid gets 404 for a non-Library mark or an over-limit ref title.
- **SC-004**: `verifyOwnerCopy` confirms every owner `watched_local` mark has a matching personal row, `watched_local` stays and `localWatches` still returns the marks for Kodi push.
- **SC-005**: The Go tests, frontend checks, `plays` browser project, design system check and citation check exit 0, and `TitlePage.svelte` is unchanged.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/006-f01-watched-history/003-plays-and-hidden-tables` owner copy and tables | High | Verify the existing copy and do not add a second copy or new columns. Run phase 3 tests first. |
| Dependency | `specs/006-f01-watched-history/008-mark-controls-and-sheets` mark sheet and date sheet | High | Consume `MarkPlayedSheet.svelte` and `DateSheet.svelte` as exported parts and do not build a second sheet. |
| Dependency | `specs/007-f02-title-page-buttons` mounts `TargetPlays.svelte` on `TitlePage.svelte` | High | Follow `shared-decisions.md` section 4, keep the part self-contained with props and unit tests, and record the mount dependency for feature 2. |
| Risk | A `ref` key matches the wrong Library show or skips the Kid age limit | High | Match only the named source in `titles.source_ids` with `kind` and `state != 'removed'`, apply `metadata.View.Allows` to the resolved title, and test a named age limit. |
| Risk | Owner copy drifts from `watched_local` or breaks Kodi push after later changes | Medium | Keep `watched_local` untouched, add `verifyOwnerCopy` and a test that checks both tables and `localWatches`. |
| Risk | Upstream edits to `ShowPage.svelte`, `plays.ts`, `routes_plays.go` or generated docs conflict on a newer release | Medium | Keep edits small and confined to one helper or mount, resolve the rebase by hand and rerun the Go and frontend checks. |
| Risk | The web build fails on a folder path with a space | Medium | Build and run browser tests from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How does `TargetPlays.svelte` reach the title page if feature 1 does not edit `TitlePage.svelte`? Decision: feature 1 builds the part and its tests, and feature 2 mounts it in `TitlePage.svelte` in `specs/007-f02-title-page-buttons/006-mark-watched-sheet`, which depends on this phase as `shared-decisions.md` section 4 and section 6 item 26 say. The backend and browser tests in this phase exercise the API and the part directly.
- Which refs are allowed? Decision: only `tmdb`, `tvmaze`, `tvdb` and `imdb` with an id of letters, digits, underscore or hyphen. The first present id in `tvmaze`, `tvdb`, `imdb` order is chosen when TMDB is absent or invalid, matching phase 3 and phase 6. A `tmdb` value equal to `tvdb` or `tvmaze` is not valid.
- May a movie use a ref without a TMDB id? Decision: no. A movie needs `tmdb_id`, because the concept says AddMovie refuses a movie without one. A movie ref that is not a Library movie answers 400 without `tmdb_id`.
- Where does release date come from? Decision: metadata `air_day` from `GET /metadata/show/{tmdb}/seasons/{number}` for an outside-Library show, else the entry `release_date` from the month route. That metadata answer has no `air_date`. No date disables the Release date choice.
- Where does `verifyOwnerCopy` live? Decision: in `store_plays_test.go`. No screen or route calls it, so it is not part of the app.
- Does the owner copy change? Decision: no. Phase 3 owns the copy. Phase 10 adds `verifyOwnerCopy` and tests that prove the copy matches `watched_local` and leaves the Kodi push source intact.
<!-- /ANCHOR:questions -->

---

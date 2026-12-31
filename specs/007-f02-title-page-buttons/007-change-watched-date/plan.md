---
title: "Implementation Plan: Phase 7: Change date, remove mark and rewatch"
description: "Add the menu behind the green Watched button with date change, watched again and removal with Undo, on feature 1's store actions."
trigger_phrases:
  - "change watched date plan"
  - "remove watched mark plan"
  - "title page rewatch plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: change-watched-date

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, JSON message files |
| **Framework** | SvelteKit web app under `app/frontend` |
| **Storage** | No new table. Updates and deletes feature 1 rows through its routes and shared `plays.svelte.ts` cache |
| **Testing** | Vitest beside each part and Playwright project `titlebuttons` |

### Overview
Put a menu (desktop) or sheet (phone) behind the green `Watched` button with `Change date`, `Watched again` and `Remove from watched`, on feature 1's store actions.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/frontend/src/lib/discover/TitleWatchedButton.svelte && test -f app/frontend/src/lib/discover/TitleWatchedSheet.svelte && test -f app/frontend/src/lib/mediafiles/plays.svelte.ts && test -f app/frontend/src/lib/mediafiles/DateSheet.svelte && echo ready` prints `ready`.
- [ ] `rg -q 'PUT /api/v1/my/plays/\{id\}' app/backend/tools/structurecheck/testdata/route-table.txt && test -d specs/006-f01-watched-history/007-dates-and-month-api && test -d specs/006-f01-watched-history/008-mark-controls-and-sheets && echo ready` prints `ready`.
- [ ] `test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && echo ready` prints `ready`.
- [ ] `test ! -e app/frontend/src/lib/mediafiles/my-plays.ts && test ! -e app/frontend/src/lib/mediafiles/title-watched.svelte.ts && echo absent` prints `absent`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=titlebuttons && go test -tags structure ./app/backend/tools/structurecheck && node design-system/scripts/check.mjs) && echo done` prints `done`.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 from the root of the repository.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other: module-local title sheet component over feature 1's shared plays store and mark parts

### Key Components
- **Feature 1 plays store and parts**: Reused from `#lib/mediafiles/index.ts`. `plays.ts` owns route paths, bodies, error mapping and request fields. `plays.svelte.ts` owns the per-title cache and mark, rewatch and Undo actions. `DateSheet.svelte` owns the date choices. Feature 1's `plays.ts`, defined in `006/008-mark-controls-and-sheets`, exports `updatePlay(id, watchedAt)` for `PUT /api/v1/my/plays/{id}`, and its `plays.svelte.ts` store action updates the per-title cache, per shared decisions section 6.36 and feature 1's exports through `index.ts`. This phase calls that exported helper and store action and adds no `my-plays.ts` or `title-watched.svelte.ts` file.
- **`TitleWatchedButton.svelte`**: The green `Watched` button of phase 006, with `Watched {date}` beside it, stands only on a movie with a watched play and on a show with every aired episode watched. A partly watched show keeps `Mark watched`. The date is the latest watched date on the viewer's clock. Uses existing tokens for light, dark and right to left.
- **`TitleWatchedSheet.svelte`**: Pressing it opens a menu on desktop and a sheet on phone (header `Watched {date}`, the title name, close X) with `Change date` and the current date, `Watched again` and `Remove from watched` in red. For a movie the actions take that movie. For a show they take every aired episode outside specials, and the menu says so with `{n} aired episodes`. `Change date` opens feature 1's `DateSheet.svelte` (just now, release date when known, an earlier day, no future date). It moves the latest own play of each episode or movie with `updatePlayDate`. Where the latest watch is a synced one, it adds an own play at the chosen date and hides the synced one with `hidden_before` set to now, so an earlier date takes effect too. With release date each episode gets its own air day. `Watched again` asks for the date with `DateSheet.svelte` and only adds plays through `addRewatch`. Earlier plays stay. A movie uses `addRewatch`. A show sends its episodes in batches with `markSeason`, so 36 episodes are one request and not 36, and uses `addRewatch` only for an episode whose one play is a synced one under 24 hours old (feature 1 then keeps both). Before a date change, keep for each episode the play id and old time, or the added play id and the old `hidden_before` (from `episodes[].hidden_before`), for Undo. This is the rule feature 1's history page uses (`006/watched-history-page`). `Remove from watched` calls `removeWatched`, which deletes all own plays of the movie or episodes and hides synced ones up to now. A show asks first. A toast with `Undo` calls `restoreWatched`, which brings back every play with its date, its `import_run_id` and every old hidden time. It reads `episodes[].plays`, which `006/synced-join-and-dedupe` adds. Each restored play goes back with the `import_run_id` it had, so an undo of the import still removes it (shared decisions sections 7.74 and 7.77). Feature 1 builds that in `restoreWatched`, and this phase adds no field of its own.
- **Menu, question and focus**: the desktop menu is `#lib/ui/Menu.svelte` with `Change date` (`calendar`, the current date as `hint`), `Watched again` (`replay`) and `Remove from watched` (`trash`, `destructive`). Arrow keys, Escape and focus return come from the menu. The phone sheet has the same three rows. The question for a show is a dialog that names the title and the count: `Remove {n} episodes of {name} from watched?` with `Remove` and `Cancel`, focus on `Cancel`. `Change date` passes no `onrewatch` to `DateSheet`, because `Watched again` is its own row. A movie asks no question, since Undo brings it back. A long run goes on if the sheet closes.
- **What shaped this**: `t-magain-d` and `t-magain-p`. From inspiration: a second watch gets its own date and leaves the first one (Goodreads, editing dates read), and removing watched history asks first and says what changes (Netflix, hiding a movie from watch history).
- **`TitlePage.svelte` and `TitleHeroActions.svelte`**: Already host the button from phase 6. This phase passes the current watched answer and source to the button without adding logic to `TitlePage.svelte` and without adding a snippet beyond the three places from phase 002.
- **`discover/index.ts`**: No new export is needed beyond phase 6 exports. If a new helper is added, it is exported here. Feature 1's mediafiles index already exports the used plays parts.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. This phase defines and edits no table. Feature 1 owns `user_plays` and `user_unwatched` in `specs/006-f01-watched-history/003-plays-and-hidden-tables/`. |
| Table columns and types | None. No SQL file is created or opened for edit. Updates change `watched_at` in feature 1's `user_plays`, deletes remove an own row, and hides insert or update `hidden_before` in `user_unwatched` through feature 1 routes. |
| Route methods | No route is added or changed. Calls `PUT /api/v1/my/plays/{id}`, `DELETE /api/v1/my/plays/{id}`, `POST /api/v1/my/plays`, `PUT /api/v1/my/unwatched` and `GET /api/v1/my/watched/{kind}/{key}` through feature 1's plays client. All are owned by feature 1. |
| Request and answer fields | Owned by feature 1: `PUT /api/v1/my/plays/{id}` `{watched_at}` answers `{id, watched_at}`. `DELETE /api/v1/my/plays/{id}` answers 204. `POST /api/v1/my/plays` takes an optional `import_run_id`, which `restoreWatched` sends for an imported play, and answers 201 `{ids, title_id, watched_at}`. `PUT /api/v1/my/unwatched` takes the key, `season`, `episode` and `hidden_before`. |
| Permission | No permission entry is added here. Feature 1 registers all called `/api/v1/my/*` routes with `webserver.NeedSignedIn` (`auth=signed_in`). The existing `PUT /api/v1/titles/{id}/watched` stays `NeedOwner` and is not called. |
| Scope | Read scope for `GET /api/v1/my/watched/{kind}/{key}` and write scope for `POST`, `PUT` and `DELETE` routes through `accounts/scope_routes.go` `ReadRoutes` and `RouteScopes`, owned by feature 1. No scope entry is added here. |
| Part owner | Route owner is `Media` in `app/backend/internal/core/parts/table.go`. Table owner is `mediaservers` in `structurecheck/allow.go`, owned by feature 1. Frontend part owners are `app/frontend/src/lib/discover/` for the button and sheet and `app/frontend/src/lib/mediafiles/` for feature 1's plays client, store and shared parts. This phase owns its files under `specs/007-f02-title-page-buttons/007-change-watched-date/`. |
| Kid rule | Feature 1 owns the rule. `NeedSignedIn` admits Kids. Routes act only on the signed-in person and take no user id field. Every read filters Library titles through `AllowedTitleIDs` and `View.Allows`. Kids may add, correct and remove their own plays for Library titles within their age limit. A Kid cannot mark a non-Library or over-limit title. The edit sheet adds no second Kid rule. |
| Component names | Modified: `TitleWatchedButton.svelte`, `TitleWatchedSheet.svelte`. Reused: `ActionButton.svelte`, `ActionMenu.svelte`, `Menu.svelte`, `Sheet.svelte`, `TitleHeroActions.svelte`, `TitlePage.svelte`, and feature 1's `DateSheet.svelte`, `plays.ts` and `plays.svelte.ts`. |
| Message files | `messages/en/discover.json` only, keys under `discover.titleWatched.*`: `changeDate` `Change date`, `again` `Watched again`, `remove` `Remove from watched`, `airedCount` `{n} aired episodes`, `dateChanged` `Watched date changed`, `againDone` `Marked watched again`, `removed` `Removed from watched`, `removeAsk` `Remove {n} episodes of {name} from watched?`, `savedPart` `Saved {n} of {total}`. Reuse `saving`, `failed`, `undo` and `undoFailed` of phase 006. |

### Data Flow
The button reads feature 1's per-title answer. The menu calls `updatePlayDate`, `addPlay`, `hidePlay`, `addRewatch`, `removeWatched` or `restoreWatched` through `#lib/mediafiles/index.ts`, then `refreshWatched()`.

### Upstream Files and Release Moves
Upstream files edited in this phase: `app/frontend/src/lib/core/i18n/messages/en/discover.json` only. Fork-owned files from phase 6 are `TitleWatchedButton.svelte`, `TitleWatchedSheet.svelte` and `app/tests/discover/title-page-buttons.spec.ts`. Feature 1's `plays.ts`, `plays.svelte.ts`, `DateSheet.svelte` carry the route client, cache, date sheet and rewatch action.

When moving to a newer release, `fork/repin.sh` rebases `sofa-time` and stops on a conflict. Keep upstream message keys and add our keys under `discover.titleWatched.*`. If feature 1 changes the update, delete or hidden route fields, feature 1's `plays.ts` and `plays.svelte.ts` own the mapping, including `updatePlay(id, watchedAt)`, and this phase updates only its props. If upstream changes `TitleWatchedButton` host props in `TitleHeroActions.svelte` or title data in `TitlePage.svelte`, keep the upstream change and pass the existing props through, never adding a snippet beyond the three places `firstScore`, `titleActions` and `titleExtras` from phase 002. No generated backend file is touched in this phase. Rerun `node design-system/scripts/check.mjs`, `npm --prefix app/frontend run check`, `lint`, `test` and the `titlebuttons` project after the move.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms phase 6 files, feature 1 date route and shared date parts. Implementation extends the title sheet edit flow through feature 1's plays store, adds the green button state and edit sheet, adds message keys and browser tests. Verification updates the design system folder and code skill in one task, then runs the checks.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The green Watched button with its date and the menu (desktop) or sheet (phone) with Change date, Watched again and Remove from watched, for a movie and for a show with the episode count.
- The date sheet from Change date and Watched again. Phone and desktop.
- The question before removing a show and the message with Undo after each action. Saving and failed.

Examples to learn from, in this folder:

- `context/inspiration/phone/Apple Books - Editing finished date - 02.webp`: a date sheet over the title page
- `context/inspiration/phone/Goodreads - Editing dates read - 02.webp`: a list of dates with a way to add a repeat
- `context/inspiration/phone/Fable - Editing reading dates - 04.webp`: dated rows with a plus for another time
- `context/inspiration/phone/Apple Books - Changing to year only - 02.webp`: a small menu that switches the kind of date
- `context/inspiration/desktop/YouTube - Scheduling a post - 04.webp`: a desktop calendar opened from a field
- `context/inspiration/desktop/Twitch - Stream schedule - 04.webp`: a month popover beside the toolbar
- `context/inspiration/phone/Apple Books - Marking a book as finished - 04.webp`: the menu of a finished title with edit date in it
- `context/inspiration/phone/Audible - Marking an audiobook as finished - 02.webp`: the same row turned into mark as unfinished
- `context/inspiration/desktop/Prime Video - Deleting a watch history - 02.webp`: a removed row replaced by a notice on desktop
- `context/inspiration/phone/Netflix - Hiding a movie from watch history - 02.webp`: a remove action in the title sheet
- `context/inspiration/phone/Netflix - Hiding a movie from watch history - 03.webp`: the question before history is removed
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run every command from the root of the repository. Build and test from a clone path without spaces because the web build rejects spaces in the path per `specs/context/decisions/review-notes.md`.

| Command | Expected result |
|---|---|
| `(npm --prefix app/frontend run build)` | Exits 0 and runs `check-words.mjs`. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run test)` | Exits 0 with the new button and sheet tests and feature 1's plays tests. |
| `(npm --prefix app/frontend run e2e -- --project=titlebuttons)` | Exits 0 with green state, date change, removal and rewatch checks. |
| `(go test -tags structure ./app/backend/tools/structurecheck)` | Exits 0. It checks file size and the route table. No Go file changes here. |
| `(node design-system/scripts/check.mjs)` | Exits 0 after the title page README, screenshots and `pictures.json` update. |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exits 0. |

No full Go suite is needed for this frontend-only phase. The full Go suite is `make test` with its 25-minute limit because Go stops at 10 minutes by itself, per `specs/context/decisions/review-notes.md`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/007-f02-title-page-buttons/006-mark-watched-sheet/` for `TitleWatchedButton.svelte` and `TitleWatchedSheet.svelte`.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `episodes[].plays` with `import_run_id`.
- `specs/006-f01-watched-history/006-episode-tick/` for feature 1's `plays.ts` and `plays.svelte.ts` exported from `lib/mediafiles/index.ts`.
- `specs/006-f01-watched-history/007-dates-and-month-api/` for `PUT /api/v1/my/plays/{id}` and date validation.
- `specs/006-f01-watched-history/008-mark-controls-and-sheets/` for the shared `DateSheet.svelte`, rewatch rules, and feature 1's `updatePlay(id, watchedAt)` helper and cache updating store action per shared decisions section 6.36.
- `specs/006-f01-watched-history/004-personal-plays-api/` for delete, add and hidden routes, permission, scope, part owner and Kid rule.
- `specs/007-f02-title-page-buttons/005-watched-progress-episode-ticks/` for `refreshWatched()`.
- `specs/002-holyarrs-design-system/` for page docs, screenshots, `pictures.json` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for the general UI part recipe.
- Node, npm, `rg`, Vitest, Playwright and `bash` as the tools that run the Verify lines. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a date change hits the wrong row, a future date is accepted, a synced row is deleted instead of hidden, a rewatch loses an earlier row, or the `titlebuttons` project or file size cap fails. Revert the phase commit or commits in `sofa-time` with `git revert <commit>` and rebuild the web app. No table, route or permission is created by this phase. Feature 1 rows already changed stay in feature 1 tables. A reload drops any stale client state.
<!-- /ANCHOR:rollback -->

---

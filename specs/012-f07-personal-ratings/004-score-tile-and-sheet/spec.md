---
title: "Feature Specification: Your score tile and rating sheet"
description: "HolyArrs shows only scores from other places on a title page and has no place for a person's own score. This phase puts a Your score tile first in the score row, opens a bottom sheet on a phone or a small dialog on desktop, and saves or clears a score out of 10 with an optional note even when no other score exists."
trigger_phrases:
  - "your score tile"
  - "rating sheet"
  - "rate a title"
  - "personal score on title page"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: score-tile-and-sheet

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
| **Phase** | 4 of 6 |
| **Predecessor** | 003-ratings-api |
| **Successor** | 005-still-to-rate |
| **Handoff Criteria** | Your score renders first in the title page facts row and About ratings card through the `firstScore` place from `007/download-labels-check-releases`, saves and clears through the phase 003 API, the ratings Playwright project passes for desktop and phone, `TitlePage.svelte` is not edited in this phase, and the build, check, lint, test, structure, design system and skill contract checks pass. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Personal ratings specification.

**Scope Boundary**: Frontend only for the title page score tile and its sheet. Add the rating API client, shared reactive store, `YourScore` and `RatingSheet` in `lib/requests`, pass a `firstScore` snippet with `YourScore` through the `TitlePage` place from `007/download-labels-check-releases` in the title and library route pages, add message words and tests, register a `ratings` Playwright project, and update the design system title page docs and the code skill in the same commit. Do not edit `TitlePage.svelte`, add backend routes, a Still to rate page, the finished-season prompt or any `user_ratings` schema change.

**Dependencies**:
- `specs/012-f07-personal-ratings/003-ratings-api/` for `GET /api/v1/my/ratings/{kind}/{tmdb_id}`, `PUT` and `DELETE` request and answer shapes.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the `firstScore` place on `TitlePage.svelte`, which is feature 2's phase `007/download-labels-check-releases`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for frontend component, state, message, test and skill update patterns.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page README shape and route picture convention.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `design-system/pictures.json` and the screenshot capture script.
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for `design-system/guides/controls.md`.
- `specs/context/decisions/shared-decisions.md` sections 3 and 4 for light and dark, phone, right-to-left, banned words and layered modules.

**Deliverables**:
- `lib/requests/ratings.ts` rating types, limits and fetch helpers for the phase 003 routes.
- `lib/requests/ratings.svelte.ts` shared reactive rating store keyed by kind and TMDB id, with signed-out no-call behavior and sign-out cleanup.
- `lib/requests/YourScore.svelte` first score tile and trigger, and `lib/requests/RatingSheet.svelte` score and note sheet built on `Sheet`.
- `lib/requests/index.ts` exports for the new components, state and helpers.
- The title and library route pages passing a `firstScore` snippet through the `TitlePage` place. `TitleScores.svelte` is not edited.
- English words in `messages/en/requests.json`.
- `lib/requests/ratings.test.ts` unit tests, `app/tests/requests/ratings.spec.ts` browser tests and a `ratings` project in `app/frontend/playwright.config.ts`.
- Updated title page design system README, title page screenshots, `pictures.json`, `guides/controls.md`, and the general `add-state.md` recipe and references of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
`TitleScores.svelte` renders TMDB and outside scores only and has no personal score slot. `TitlePage.svelte` shows its ratings card only when `allScores.length` is non-zero, so a title with no TMDB or outside score has no place to rate it, and a signed-in person cannot save or clear their own score.

### Purpose
Give every signed-in person a private Your score tile first in the title page score row that opens a small dialog on desktop and a bottom sheet on phone, saves or clears a score from 1 to 10 with an optional note, and keeps the ratings card visible even when no other score exists.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (wc -l app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/discover/TitleScores.svelte && rg -n 'const count|allScores|topScores|TitleScores' app/frontend/src/lib/discover/TitleScores.svelte app/frontend/src/lib/discover/TitlePage.svelte | head -12)
     794 app/frontend/src/lib/discover/TitlePage.svelte
      94 app/frontend/src/lib/discover/TitleScores.svelte
     888 total
app/frontend/src/lib/discover/TitleScores.svelte:21:	const count = $derived(scores.length + (tmdbText ? 1 : 0));
app/frontend/src/lib/discover/TitlePage.svelte:26:	import TitleScores from './TitleScores.svelte';
app/frontend/src/lib/discover/TitlePage.svelte:419:	const countries = $derived((info?.originCountry ?? []).map(countryName));
app/frontend/src/lib/discover/TitlePage.svelte:449:	const topScores = $derived(picked.scores);
app/frontend/src/lib/discover/TitlePage.svelte:455:	const allScores = $derived.by(() => {
app/frontend/src/lib/discover/TitlePage.svelte:634:				{#if topScores.length || topTmdb}<a class="top-scores" href="#ratings" title={t('discover.titlePage.allRatings')}><TitleScores scores={topScores} tmdb={topTmdb} variant="mono" /></a>{/if}
app/frontend/src/lib/discover/TitlePage.svelte:691:					{#if allScores.length}
app/frontend/src/lib/discover/TitlePage.svelte:694:							<div class="atv-scores" ><TitleScores scores={outside} tmdb={rich?.score ?? scoreOf(d.rating)} variant="list" outOf10 /></div>
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `lib/requests/ratings.ts` with `Rating` and `RatingKind` types, `RATING_NOTE_MAX = 280`, `ratingUrl`, `loadTitleRatings`, `saveRating`, `deleteRating` and `ratingAt`.
- Add `lib/requests/ratings.svelte.ts` with `createRatings(client, isSignedIn)` and singleton `ratings`. Cache state by `kind:tmdb`, load on demand, update immediately after save or delete, issue no request when signed out and clear on sign out.
- Add `YourScore.svelte` as an accessible button tile with a `tiles` look for the facts score row and a `list` look for the About ratings card. Without a score it shows an outline heart, `?`, `/10` and `Rate`. With a score it shows a filled heart, the number, `/10` and `You`, in a highlighted box. It loads the title's rows and hosts `RatingSheet`.
- Show the newest saved row of the title on the tile (latest `updated_at`), whether it is season 0 or a season. The visible label stays `You`. The accessible name says the season. A score saved for season 1 therefore shows on the tile.
- Add `RatingSheet.svelte` using `Sheet` with `size="sm"` and `placement="auto"`. It shows `Your score out of 10`, the chosen score with its word such as `8, very good`, ten score buttons (one row on desktop, two rows of five on phone), a `Note` field with a lock and `Only you see it`, the placeholder `Optional, a few words for yourself`, `Save score`, Delete when a row exists, Cancel and error text.
- When a show has a season row or the sheet opens for a season, `RatingSheet` offers a `Score for` choice of `Whole show` and those seasons, so each saved row can be seen, changed and deleted.
- After a save, show a toast with `Score saved. Only you can see it.` (on a phone `Score saved, only for you`) and `Undo`. Undo saves the previous score, note and `import_run_id` again, or deletes the row when it was new.
- Delete has the same Undo. A newer save or delete of one score takes the older Undo away.
- The sheet reads the row again on each open and offers no Save until that read answered. A typed note is not lost by Escape or a press outside without a question.
- Export the new components and helpers from `lib/requests/index.ts`.
- Pass a `firstScore` snippet from `routes/title/[kind]/[tmdb]/+page.svelte` and, for the Library route, from the new `routes/library/[id]/LibraryTitlePage.svelte` through the optional `firstScore` place on `TitlePage` owned by `007/download-labels-check-releases`. Shared decisions section 6 items 24 and 40 fix the place forms: `firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet`. `firstScore` renders first in the score row also when no other score exists. On this page feature 2 calls `firstScore('tiles')` first in the facts score row and `firstScore('list')` first in the About ratings card. The About ratings card shows whenever a signed-in route supplies `firstScore` even when `allScores` is empty. The `#ratings` link anchor wraps only the non-interactive score display so the Your score button never sits inside an anchor. Signed-out output stays unchanged and `TitlePage.svelte` is not edited in this phase.
- Add words to `messages/en/requests.json`.
- Add `lib/requests/ratings.test.ts` unit tests and `app/tests/requests/ratings.spec.ts` browser tests, and add a `ratings` project to `app/frontend/playwright.config.ts`.
- Update the title page design system README, screenshots, `pictures.json`, `guides/controls.md`, the `add-state.md` recipe and the two skill references in the same commit.
- Keep all new files under the 800-line cap and use only tokens and logical CSS properties so light, dark, phone and right-to-left layouts work.

### Out of Scope
- Backend rating routes and store - phase `003-ratings-api` owns them. This phase calls them and adds no SQL or Go file.
- Still to rate list, count, `/profile/ratings` page, profile navigation and the finished-season prompt - phases `005-still-to-rate` and `006-rating-prompt` own them.
- Sharing scores, public averages and notes shown to other people - features 8 and 10 own visibility. Notes stay private.
- The other parts of the title page in the pictures (progress box, `HolyArrs reviews` and outside score tiles, action row, lists button, favourite heart, season rows) - features 2, 3, 4 and 8 own them.
- Choosing a season that has no row yet from the tile - season scores start from the question of `006-rating-prompt` or from Still to rate, as in the pictures.
- A new shared `lib/ui` part - `lib/ui` parts need two module users by `ui-usage.test.ts`. `YourScore` and `RatingSheet` belong in `lib/requests`.
- New backend tables, permissions, scopes or part owners - this phase reuses the four phase 003 routes.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/requests/ratings.ts` | Create | Rating types, limits and fetch helpers |
| `app/frontend/src/lib/requests/ratings.svelte.ts` | Create | Shared reactive rating store and sign-out cleanup |
| `app/frontend/src/lib/requests/YourScore.svelte` | Create | First score tile and sheet trigger |
| `app/frontend/src/lib/requests/RatingSheet.svelte` | Create | Score and note sheet built on `Sheet` |
| `app/frontend/src/lib/requests/index.ts` | Modify | Export new components and helpers |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass the `firstScore` snippet with `YourScore` through the `TitlePage` place |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Create | Holds the `TitlePage` call of the Library route and its snippets, starting with `firstScore` (shared decision 97) |
| `app/frontend/src/routes/library/[id]/+page.svelte` | Modify | Call `LibraryTitlePage` in place of `TitlePage`, so the file of 782 lines stays under 800 |
| `app/frontend/src/lib/core/i18n/messages/en/requests.json` | Modify | Tile, sheet and toast words |
| `app/frontend/src/lib/requests/ratings.test.ts` | Create | Unit tests for fetch helpers, store and signed-out no-call rule |
| `app/tests/requests/ratings.spec.ts` | Create | Browser tests for save, reload, delete, phone sheet and hidden signed-out tile |
| `app/frontend/playwright.config.ts` | Modify | Add the `ratings` project with its spec `testMatch` |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Document the Your score tile, sheet states and rules |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Refreshed title page route pictures showing the tile and sheet state |
| `design-system/pictures.json` | Modify | Updated source and image hashes for the title page pictures |
| `design-system/guides/controls.md` | Modify | Document the score tile button and sheet controls |
| `fork/sk-code--holyarrs/recipes/frontend/add-state.md` | Modify | Add the keyed store with its factory and Undo as a general example |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Modify | Add shared personal rating store and sign-out cleanup pattern |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the `ratings` Playwright project and keyed store test pattern |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `ratings.ts` defines `Rating`, `RatingKind`, `RATING_NOTE_MAX = 280` and fetch helpers that call `GET`, `PUT` and `DELETE` on `/my/ratings/{kind}/{tmdb_id}` with the phase 003 fields. Unit tests cover URL encoding, empty list, save answer and delete query. | `(npm --prefix app/frontend run test -- src/lib/requests/ratings.test.ts)` prints a passed test file for `ratings.test.ts`. |
| REQ-002 | `ratings.svelte.ts` creates a shared store keyed by `kind:tmdb`, loads rows only when signed in, updates rows immediately after save and delete, issues no request when signed out and clears all cached rows on sign out. | `(npm --prefix app/frontend run test -- src/lib/requests/ratings.test.ts)` prints passed tests for signed-in load, save, delete, signed-out no call and sign-out clear. |
| REQ-003 | `YourScore.svelte` renders an accessible button as the first score item in the facts row and the About card. Without a score it shows `?`, `/10` and `Rate` with an outline heart. With a score it shows the newest row's number, `/10` and `You` with a filled heart, also when that row is a season. It opens `RatingSheet` on press. It renders nothing when signed out or when the title has no positive TMDB id, checked locally with `/^[1-9]\d*$/`. | `(npm --prefix app/frontend run e2e -- --project=ratings)` passes the tile tests, among them: save a season 1 row through the API, see it on the tile, reload, edit it and delete it. |
| REQ-004 | `RatingSheet.svelte` uses `Sheet` with `size="sm"` and `placement="auto"`, shows a bottom sheet at phone width and a small centred dialog on desktop, offers score choices 1 to 10 with the word of the chosen score, a season choice when a season row exists, a note of at most 280 characters with `Only you see it`, saves with `PUT`, deletes with `DELETE`, shows errors in the sheet and closes after success. Save is not offered while the current row is unknown, a typed note asks before the sheet is left, and Delete has an Undo. A save shows the privacy toast with `Undo`, and Undo restores the previous row with its `import_run_id` or deletes a new one. | `(npm --prefix app/frontend run e2e -- --project=ratings)` passes the desktop save, phone sheet geometry, reload persistence, Undo of a new and of a changed score and delete tests. |
| REQ-005 | Both route pages pass a `firstScore` snippet with `YourScore` through the optional `firstScore` place on `TitlePage` from `007/download-labels-check-releases` (shared decisions section 6 items 24 and 40). The place renders first in the facts score row with `'tiles'` and in the About ratings card with `'list'`, also when no other score exists, outside the `#ratings` anchor. `YourScore` accepts all four variant values `'chips'`, `'tiles'`, `'list'` and `'mono'`. `TitlePage.svelte` and `TitleScores.svelte` are not edited. | `(npm --prefix app/frontend run check)` exits 0 and the ratings browser test for a title with no other score passes. |
| REQ-006 | New words live only in `messages/en/requests.json`, use real keys with no missing key warnings, contain no banned words, and fit light, dark, desktop, phone and right-to-left layouts without sideways scroll. | `(npm --prefix app/frontend run build && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0 and the `ratings` browser spec checks `noSidewaysScroll` at desktop, phone and `dir="rtl"`. |
| REQ-007 | The Playwright config has a `ratings` project with `testMatch: '**/requests/ratings.spec.ts'`, and `app/tests/requests/ratings.spec.ts` covers signed-out redirect to sign-in, save, reload, delete, phone bottom sheet, desktop dialog, the no-other-score card and a tile press that stays on the page without following the `#ratings` link. | `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0 and prints passed tests. |
| REQ-008 | The same commit updates the design system title page README, title page screenshots, `pictures.json` hashes, `guides/controls.md`, the `add-state.md` recipe and the two skill references. | `(node design-system/scripts/check.mjs) && rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-011 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-07` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | `lib/requests/index.ts` exports `YourScore`, `RatingSheet`, `ratings`, `createRatings`, `ratingUrl`, `tileRating` and the rating types. `lib/requests` imports no higher module and no module uses a new `lib/ui` part. | `(npm --prefix app/frontend run test)` passes `structure.test.ts` and `ui-usage.test.ts`. |
| REQ-010 | `TitlePage.svelte` is not edited in this phase. The route pages pass only the `firstScore` snippet, and `RatingSheet` and `YourScore` keep their own state and markup in `lib/requests`. | `(! rg -q 'YourScore\|RatingSheet' app/frontend/src/lib/discover/TitlePage.svelte && echo clean)` prints `clean`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run build)` exits 0 and prints the built app with no word check failure.
- **SC-002**: `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0.
- **SC-003**: `(npm --prefix app/frontend run test)` exits 0 with `ratings.test.ts` passed.
- **SC-004**: `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0 for save, reload, delete, phone sheet and signed-out checks.
- **SC-005**: `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` prints `ok`.
- **SC-006**: `(node design-system/scripts/check.mjs)` exits 0, and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md` prints nothing on success and exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/012-f07-personal-ratings/003-ratings-api/` | Blocked until the four rating routes accept `GET`, `PUT` and `DELETE` | Build against their exact request and answer fields. Run the phase 003 tests before starting. |
| Dependency | `specs/001-holyarrs-code-skill/007-frontend-recipes/` and `specs/002-holyarrs-design-system/011-page-docs-main/` | Recipe format and title page documentation shape must exist first | Follow their frontend recipe, page README and screenshot conventions. |
| Risk | `TitlePage.svelte` is owned by feature 2 and the `firstScore` place may be missing or render inside the `#ratings` anchor | High | Depend on `007/download-labels-check-releases`, pass only the `firstScore` snippet from the route pages, and test that the Your score button is not inside an anchor and does not follow the `#ratings` link. Make any needed TitlePage change a request to feature 2; do not edit `TitlePage.svelte` here. |
| Risk | Web build fails when the checkout path has a space | Medium | Per review note General, build and test from a clone whose path has no spaces until `precompress.mjs` and server words are repaired. |
| Risk | Upstream edits in the two route pages, `playwright.config.ts` and message files conflict on a newer release | Medium | Keep the route-page snippet passing minimal. Reapply after `fork/repin.sh` and rerun the ratings project, unit tests, `check` and `lint`. |
| Risk | Signed-out browsers call the rating API or show stale data after sign-out | High | Check `session.s.state === 'signed_in'` before every request, guard `YourScore` render, and clear the shared store through `onSignedOut`. Cover both in unit and browser tests. |
| Risk | Design system pictures go stale after the title page changes | Medium | Recapture the title page screenshots from a throwaway app with the capture script, update `pictures.json` hashes and run `node design-system/scripts/check.mjs`. |
| Risk | A new Playwright spec is not picked up by any project | Medium | Add the explicit `ratings` project with `testMatch: '**/requests/ratings.spec.ts'`. Run `npm --prefix app/frontend run e2e -- --project=ratings` in the same phase. |
| Risk | Note length and width overflow on phones or RTL | Medium | Use logical properties, `min-width: 0`, wrapping text, the token spacing grid and tests at 390px width and `dir="rtl"` with `noSidewaysScroll`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which season does the title page tile show and save? Decision: it shows the newest saved row of the title and opens the sheet on that season. Without any row it saves season 0, the whole show or movie. `006-rating-prompt` and `005-still-to-rate` save season rows. `GET /my/ratings/{kind}/{tmdb_id}` returns all rows.
- Is Delete shown when there is no score? Decision: no. Delete (`Delete score`) appears only when a row exists for the selected season. It is not in the pictures and stays so that a score can be removed. Cancel closes without a change.
- What happens when the person clears the note text and saves? Decision: the sheet sends the current note field, so an empty field clears the note. Scores stay from 1 to 10 and Save is disabled until one is picked.
- What does a signed-in person see when the title has no TMDB or outside score? Decision: the route supplies `firstScore`, so the Your score tile is still first in the score row and the About ratings card still renders, because `firstScore` is a score row item and shared decisions section 6 item 40 places it first also when no other score exists.
- What if the title has no TMDB id or the kind is not movie or show? Decision: no Your score tile renders, because the routes are keyed by kind and TMDB id.
- How does the sheet become a bottom sheet on phone and a dialog on desktop? Decision: use `Sheet` with `size="sm"` and `placement="auto"`. `Sheet.svelte` turns `auto` into a bottom sheet below 768px and a centred small dialog above it.
- Where do the words live? Decision: all under `requests.rating` and `requests.ratingSheet` in `requests.json`.
<!-- /ANCHOR:questions -->

---

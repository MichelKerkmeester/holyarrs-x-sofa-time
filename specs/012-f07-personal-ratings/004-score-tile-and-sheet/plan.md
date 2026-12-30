---
title: "Implementation Plan: Your score tile and rating sheet"
description: "Add the rating fetch helpers, shared reactive store, YourScore tile and RatingSheet in lib/requests, pass the tile through the firstScore place on TitlePage from the route pages, and update tests, design system docs and the code skill."
trigger_phrases:
  - "your score tile plan"
  - "rating sheet plan"
  - "title page personal rating plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: score-tile-and-sheet

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5.57.2, SvelteKit 3, TypeScript 6, Node 26 for checks and Playwright 1.64 |
| **Framework** | HolyArrs SvelteKit web app under `app/frontend/src/lib/requests` and `lib/discover`, token-based CSS |
| **Storage** | None new. Reads and writes `user_ratings` through the phase 003 HTTP routes |
| **Testing** | Vitest unit tests, Playwright `ratings` project, `svelte-check`, ESLint, web build, structure check, design system check and skill contract check |

### Overview
Add `ratings.ts` and `ratings.svelte.ts` in `lib/requests` to fetch and hold a person's own title ratings, with no request when signed out and cleanup on sign out. Add `YourScore.svelte` as the first score tile and trigger and `RatingSheet.svelte` on the shared `Sheet`. Pass a `firstScore` snippet from the title and library route pages through the `TitlePage` place from `007/download-labels-check-releases`, without editing `TitlePage.svelte`. Prove the work with Vitest, Playwright, build, check, lint, structure, design system and skill contract checks.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/frontend/src/lib/requests/index.ts`: add exports for `YourScore`, `RatingSheet`, `ratings`, `createRatings`, `ratingUrl` and the rating types.
- `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`: import `YourScore` from `#lib/requests/index.ts` and pass a `firstScore` snippet through the `TitlePage` place defined by `007/download-labels-check-releases` when signed in.
- `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` (new): holds the `TitlePage` call that stands at `+page.svelte` line 318, with props `kind`, `tmdb`, `libraryId` and `backHref`, and passes the same snippet. `+page.svelte` has 782 of 800 lines, so it only imports this component and keeps its `{#key title.id}` around it (shared decision 97). Later phases add their snippets to this component, not to the page.
- Do not edit `app/frontend/src/lib/discover/TitlePage.svelte`; feature 2 owns every change to that file.
- `app/frontend/src/lib/core/i18n/messages/en/requests.json`: add tile, sheet, note and toast keys.
- `app/frontend/playwright.config.ts`: add one `ratings` project row with `testMatch: '**/requests/ratings.spec.ts'` and dependency `setup`.
- `design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png`, `design-system/pictures.json` and `design-system/guides/controls.md`: update the title page screen docs, pictures and control guide.
- `fork/sk-code--holyarrs/recipes/frontend/add-state.md`, `references/frontend/state-and-runes.md` and `references/frontend/testing-and-checks.md`: add what this phase teaches in the same commit.

New files are `requests/ratings.ts`, `requests/ratings.svelte.ts`, `requests/YourScore.svelte`, `requests/RatingSheet.svelte`, `requests/ratings.test.ts` and `app/tests/requests/ratings.spec.ts`. This phase adds no file to the code skill. On a move to a newer release, `fork/repin.sh` stops on conflicts in the two route pages, `index.ts` or `playwright.config.ts`. Reopen the current upstream file, keep its new code, reapply the route-page snippet passing and project row, then run the ratings Playwright project and `npm --prefix app/frontend run check`. The route pages pass content into the named `firstScore` place from `007/download-labels-check-releases`; do not edit `TitlePage.svelte` here. Do not hand-merge `pictures.json` hashes. Recapture the title page pictures with the design system capture script and rerun `node design-system/scripts/check.mjs`. The code skill files sit outside the code of HolyArrs, so a source move never conflicts on them. Refresh their citations if a cited line moves.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `(go test ./app/backend/internal/requests -run 'TestRating' -v)` passes from phase 003.
- [ ] `(rg -q 'firstScore' app/frontend/src/lib/discover/TitlePage.svelte && echo ok)` prints `ok` from `007/download-labels-check-releases`.
- [ ] `(test ! -e app/frontend/src/lib/requests/YourScore.svelte && test ! -e app/frontend/src/lib/requests/RatingSheet.svelte && echo absent)` prints `absent`.
- [ ] The checkout path has no spaces, or work runs in a clone path without spaces, per review note General.
- [ ] Problem statement clear and scope documented.
- [ ] Success criteria measurable.
- [ ] Dependencies identified.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run build)` exits 0.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` prints `ok`.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module-owned Svelte 5 runes with a shared keyed store, shown through the place feature 2 gives on the title page.

The concept pictures decide the layout. Screens of other apps behind the added behaviour: Plex, Editing a review (the same form reopens with the old score and Delete), IMDb, Rating a movie (the own score stands in the row of the other scores), Apple Books, Removing a rating (removal needs a safety net, here Undo in place of a second question).

### Key Components
- **`lib/requests/ratings.ts`**: Pure types, constants, URL builder, row selector and API fetch helpers. It wraps `api` client paths without `/api/v1`, because `lib/core/api.ts` already prefixes that base.
- **`lib/requests/ratings.svelte.ts`**: `createRatings(client, isSignedIn)` factory closing over a `$state` cache keyed by `kind:tmdb`. The singleton `ratings` uses the real `api` client and checks `session.s.state === 'signed_in'`. It registers `onSignedOut` to clear rows.
- **`lib/requests/YourScore.svelte`**: Accessible score tile with a heart, shows the newest saved row or `Rate`, loads its rows when signed in, and hosts `RatingSheet`.
- **`lib/requests/RatingSheet.svelte`**: Score and note form on shared `Sheet` with `size="sm"` and `placement="auto"`. It calls the shared store save and delete functions and shows success or error text.
- **Route pages**: `routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/LibraryTitlePage.svelte` pass a `firstScore` snippet with `YourScore` through the `TitlePage` place from `007/download-labels-check-releases`. `TitlePage.svelte` is not edited in this phase. Under the place contract from `007/download-labels-check-releases` and shared decisions section 6 items 24 and 40, its `firstScore` place renders the tile first in both score rows (`'tiles'` in the facts row, `'list'` in the About card), shows the About ratings card whenever a signed-in route supplies `firstScore` even when `allScores` is empty, and keeps the `#ratings` anchor around only non-interactive score display.
- **Tests and docs**: `ratings.test.ts`, `app/tests/requests/ratings.spec.ts`, the `ratings` Playwright project, the title page design system docs and pictures, and the code skill recipe and references.

### Data Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None added or changed. Uses phase 003 routes backed by `user_ratings`. Does not define any table from `specs/context/decisions/shared-decisions.md`. |
| Table columns and types | None changed. The client reads the phase 003 `Rating` fields `kind`, `tmdb_id`, `season`, `score`, `note`, `created_at` and `updated_at`. |
| Route methods | None new on the server. Calls existing `GET /api/v1/my/ratings/{kind}/{tmdb_id}`, `PUT /api/v1/my/ratings/{kind}/{tmdb_id}` and `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}` through client paths `/my/ratings/{kind}/{tmdb_id}`. |
| Request and answer fields | `GET` answer `{"ratings":[...]}`. `PUT` input `{season: number, score: number, note: string, import_run_id?: number}`, where only Undo sends the id, and answer `{"rating":Rating}`. `DELETE` query `?season=N` and answer `{"deleted":true}`. `Rating` fields match phase 003. The client defaults a missing list to `[]` and rejects an answer without a `rating` for save. |
| Permission | None new. The phase 003 `NeedSignedIn` permission protects the called routes. The frontend sends no request when `session.s.state !== 'signed_in'`. |
| Scope | None new. The phase 003 read and write scopes apply. |
| Part owner | None new. The phase 003 `Media` route owner applies. The new frontend files stay in `lib/requests`, which is layer 8 in `structure-graph.ts` and below `discover` at layer 9. |
| Kid rule | None new. The phase 003 server filters Kids by `KidMax` and `KnownRating`. The client hides the tile for signed-out visitors and does not add a second Kid check. |
| Component names | New: `YourScore`, `RatingSheet`. Modified: `routes/title/[kind]/[tmdb]/+page.svelte`, `routes/library/[id]/+page.svelte`. New: `routes/library/[id]/LibraryTitlePage.svelte`. `TitlePage.svelte` and `TitleScores.svelte` are not edited. Reused: `Sheet`, `Icon`, `Button` from `lib/ui`, `toasts` and `session` from `lib/core`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/requests.json` only. |

### File Contracts in `lib/requests`

`ratings.ts`:
- `export type RatingKind = 'movie' | 'show'`.
- `export interface Rating { kind: RatingKind; tmdb_id: string; season: number; score: number; note: string; import_run_id?: number; created_at: string; updated_at: string }`.
- `export interface RatingInput { season: number; score: number; note: string; import_run_id?: number }`.
- `export const RATING_NOTE_MAX = 280`.
- `export function ratingUrl(kind: RatingKind, tmdb: string): string` returns `/my/ratings/${encodeURIComponent(kind)}/${encodeURIComponent(tmdb)}`.
- `export function ratingAt(rows: Rating[], season: number): Rating | null` returns the row with that season or null.
- `export function tileRating(rows: Rating[]): Rating | null` returns the row with the latest `updated_at`, ties by the higher season, or null.
- `export async function loadTitleRatings(client, kind, tmdb, signal?): Promise<Rating[]>` calls `client.get` on `ratingUrl` and returns `answer.ratings ?? []`.
- `export async function saveRating(client, kind, tmdb, input: RatingInput): Promise<Rating>` calls `client.put` on `ratingUrl` with `input` and returns `answer.rating`.
- `export async function deleteRating(client, kind, tmdb, season: number): Promise<void>` calls `client.del` on `${ratingUrl}?season=${season}`.

`ratings.svelte.ts`:
- `export type TitleRatingState = { rows: Rating[]; loaded: boolean; loading: boolean; busy: boolean; error: string }`.
- `export function createRatings(client, isSignedIn)` returns `state(kind, tmdb)`, `load(kind, tmdb, force?)`, `save(kind, tmdb, season, score, note, importRunId?)`, `remove(kind, tmdb, season)` and `forget()`.
- `state(kind, tmdb)` returns a stable reactive state object from a map keyed by `${kind}:${tmdb}`. `rows` defaults to `[]`.
- Every network method returns before any client call when `isSignedIn()` is false.
- `load` skips when already loaded unless `force` is true, sets `loading`, clears `error` and stores rows on success. A failure sets `error` and leaves `loaded` false. The answer of a read that started before a `save` or `remove` of that title is dropped.
- `save` sets `busy`, calls `saveRating`, replaces the same `(kind, tmdb, season)` row in `rows` and returns the saved row.
- `remove` sets `busy`, calls `deleteRating`, removes the same season row from `rows`.
- `forget` clears the map and resets cached state. The singleton registers `forget` with `onSignedOut` from `session.svelte.ts`.
- `saveWithUndo(kind, tmdb, season, score, note, done?)` loads the title's rows first when they are not loaded (a failed load saves nothing and throws), keeps the previous row of that season, saves, and pushes an `ok` toast with an `Undo` action. Undo saves the previous score, note and `import_run_id` again, or deletes the row when there was none, then calls `done`. A failed Undo pushes a `fail` toast with `requests.ratingSheet.undoFailed`. The toast text is `requests.ratingSheet.savedPhone` below 768px and `requests.ratingSheet.saved` above it.
- `removeWithUndo(kind, tmdb, season, done?)` does the same for Delete: toast `requests.ratingSheet.deleted` with `Undo`, which saves the removed row again with its `import_run_id`. That row gets a new `created_at`, so it moves to the top of the rating history.
- One Undo per score: before a new toast, both functions call `toasts.dismiss` and `toasts.forget` on the last one for that `(kind, tmdb, season)`. An older Undo must not overwrite a newer score, also from the alerts list, which keeps toast actions.
- `export const ratings = createRatings(api, () => session.s.state === 'signed_in')`.

`YourScore.svelte`:
- Props: `kind: RatingKind`, `tmdb: string`, `name?: string`, `variant?: 'chips' | 'tiles' | 'list' | 'mono'` default `'tiles'`. `list` draws a row for the About card. The other three draw the tile.
- Derives `const signed = session.s.state === 'signed_in'` and reads `ratings.state(kind, tmdb)`.
- Calls `ratings.load(kind, tmdb)` in an `$effect` on `kind` and `tmdb`, so a move to another title loads that title, when signed in and when `tmdb` matches the positive-digits check `/^[1-9]\d*$/`.
- While the first load runs, the tile keeps its size, shows the heart and `/10` without `?`, `Rate` or a number, and has `aria-busy`. After a failed load it looks like a title without a score. It stays pressable in both cases, and the sheet tells what is wrong.
- Uses `tileRating(state.rows)` for the shown row. The button has `type="button"` and `data-testid="your-score"`. Without a row it shows the `heart` icon in outline, `?`, `/10` and `t('requests.rating.rate')`. `Icon` draws outlines only, so the filled heart is a CSS rule on the tile (`fill: currentColor` on its `svg`). With a row it shows the filled heart, the score, `/10` and `t('requests.rating.you')`, in a box tinted with the accent token. The accessible name is `outOfTen`, or `outOfTenSeason` for a season row, or `yourScore` without a row.
- Pressing the button opens `RatingSheet` with the same kind and TMDB id, on the season of the shown row or season 0.
- Root element is a `<div class="your-score {variant}">`, because the place of feature 2 is not inside a list. CSS uses tokens, logical properties and `min-width: 0`, and matches the score tiles of feature 2 and the About row.
- Renders nothing when signed out, when `tmdb` is empty, or when `tmdb` fails the component's local positive-digits check `/^[1-9]\d*$/`. It uses its own resource-kind check and no backend helper.

`RatingSheet.svelte`:
- Props: `open?: boolean` with `$bindable`, `kind: RatingKind`, `tmdb: string`, `name?: string`, `season?: number` default 0, `onchanged?: (rating: Rating | null) => void`. It reads the current row from the shared store with `ratingAt`.
- Renders `<Sheet bind:open title={t('requests.ratingSheet.title')} description={name} size="sm" placement="auto" keepTyped>`. With `keepTyped`, a typed note is not lost by Escape, a press outside, the close button or Back: the sheet asks first (`lib/ui/Sheet.svelte`). Cancel closes without asking. Focus returns to the control that opened the sheet, which the native dialog does.
- A header line `t('requests.ratingSheet.pickScore')` (`Your score out of 10`) with `t('requests.ratingSheet.chosen', { n, word })` at its end once a score is chosen. The words are `requests.ratingSheet.word1` to `word10`.
- A `Score for` select with `Whole show` and `Season {n}`, shown only for a show that has a season row or opened on a season. A change loads that row into the form, and unsaved changes of the other row are dropped. The select stops its `input` event, so choosing a season does not count as typing for `keepTyped`.
- Score control is a `<fieldset>` named `pickScore` with ten native radio inputs styled as square buttons, so arrow keys, right-to-left order and screen readers work without own key code. Each input is named `{n}, {word}` (`requests.ratingSheet.chosen`). Each target is at least 44px high on phone. One row of ten on desktop, two rows of five on phone. The fields are in a `<form>`, so Enter saves when a score is chosen.
- Note field is a `<textarea maxlength={RATING_NOTE_MAX}>` with label `t('requests.ratingSheet.note')`, placeholder `t('requests.ratingSheet.notePlaceholder')` and at the end of the label line a lock mark (an inline SVG, `Icon` has none) with `t('requests.ratingSheet.private')`.
- On each open the sheet calls `ratings.load(kind, tmdb, true)`, so it has the current row also when another tab or device changed it. Save stays disabled until that read answered, because a save replaces the note. A failed read shows `requests.ratingSheet.loadFailed` with a `Try again` button (`requests.ratingSheet.retry`) in place of Save. The read fills the form only while the person has not touched it.
- Local state resets on each open with `untrack` from the current row. `score` is 0 when no row exists and Save is disabled until score is between 1 and 10. `busy` disables controls while saving.
- Footer buttons use `Button`: Cancel with `variant="secondary"`, Delete with `variant="destructive"` only when the chosen season has a row, and Save with `variant="primary"` and `busy`.
- Save calls `ratings.saveWithUndo(kind, tmdb, season, score, note)`. On success it calls `onchanged?.(saved)`, clears error and closes. Delete calls `ratings.removeWithUndo(kind, tmdb, season)`. On success it calls `onchanged?.(null)`, clears error and closes. Delete asks no question first, because Undo brings the score and note back. An Undo calls `onchanged` again with the row that now exists.
- Errors show in a `role="alert"` paragraph inside the sheet with `t('requests.ratingSheet.saveFailed')` or `t('requests.ratingSheet.deleteFailed')` plus `message(err)`. The sheet stays open so the person can retry.
- The sheet works in light, dark and right-to-left through tokens, logical properties and inherited `dir`. Phone uses the existing bottom sheet layout from `Sheet`.

### Route Pages and TitlePage Place Contract

- Feature 2 phase `007/download-labels-check-releases` owns the optional places on `TitlePage.svelte` and names where each is drawn, per shared decisions section 6 items 1, 24 and 40. The forms fixed by section 6 are `firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet`. This phase uses only `firstScore`, adds no other place, names `007/download-labels-check-releases` as a dependency, and does not edit `TitlePage.svelte`.
- `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`: import `YourScore` from `#lib/requests/index.ts` and pass a `firstScore` snippet into `TitlePage` when the person is signed in. The snippet receives the score row variant `'chips' | 'tiles' | 'list' | 'mono'` and renders `<YourScore kind={kind === 'show' ? 'show' : 'movie'} tmdb={tmdb} {variant} />`. Feature 2 calls `firstScore('tiles')` in the facts score row and `firstScore('list')` in the About ratings card.
- `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`: the same snippet around the `TitlePage` call moved out of `+page.svelte` line 318. The page passes `title.kind` and `extrasIdOf(title)` as `kind` and `tmdb`.
- The `firstScore` content is an interactive button. By shared decisions section 6 item 40 it comes first in the score row also when no other score exists. The feature 2 place renders it first in both the facts score row and the About ratings card, with `'tiles'` in the facts row and `'list'` in the About card, shows the About ratings card whenever a signed-in route supplies `firstScore` even when `allScores` is empty, and keeps the `#ratings` link anchor at `TitlePage.svelte:634` around only the non-interactive score display. The Your score button must never sit inside that anchor, so a score press does not follow the `#ratings` link. If the built place lacks any of these rules, record a request to feature 2 and do not edit `TitlePage.svelte` here.
- Keep the route-page additions minimal: one import change and one snippet and prop pass per route. For the Library route the snippet stands in `LibraryTitlePage.svelte`, and the page swaps the `TitlePage` call for this component. The signed-in route snippet renders `YourScore`, which renders nothing when signed out, so signed-out output stays unchanged.

### Message Keys

In `app/frontend/src/lib/core/i18n/messages/en/requests.json`:

| Key | English value |
|---|---|
| `requests.rating.yourScore` | `Your score` |
| `requests.rating.rate` | `Rate` |
| `requests.rating.you` | `You` |
| `requests.rating.outOfTen` | `Your score: {score} out of 10` |
| `requests.rating.outOfTenSeason` | `Your score for season {n}: {score} out of 10` |
| `requests.ratingSheet.title` | `Your score` |
| `requests.ratingSheet.pickScore` | `Your score out of 10` |
| `requests.ratingSheet.chosen` | `{n}, {word}` |
| `requests.ratingSheet.word1` | `awful` |
| `requests.ratingSheet.word2` | `very bad` |
| `requests.ratingSheet.word3` | `bad` |
| `requests.ratingSheet.word4` | `poor` |
| `requests.ratingSheet.word5` | `so-so` |
| `requests.ratingSheet.word6` | `fine` |
| `requests.ratingSheet.word7` | `good` |
| `requests.ratingSheet.word8` | `very good` |
| `requests.ratingSheet.word9` | `great` |
| `requests.ratingSheet.word10` | `a masterpiece` |
| `requests.ratingSheet.scoreFor` | `Score for` |
| `requests.ratingSheet.wholeShow` | `Whole show` |
| `requests.ratingSheet.season` | `Season {n}` |
| `requests.ratingSheet.note` | `Note` |
| `requests.ratingSheet.private` | `Only you see it` |
| `requests.ratingSheet.notePlaceholder` | `Optional, a few words for yourself` |
| `requests.ratingSheet.save` | `Save score` |
| `requests.ratingSheet.delete` | `Delete score` |
| `requests.ratingSheet.cancel` | `Cancel` |
| `requests.ratingSheet.saved` | `Score saved. Only you can see it.` |
| `requests.ratingSheet.savedPhone` | `Score saved, only for you` |
| `requests.ratingSheet.undo` | `Undo` |
| `requests.ratingSheet.deleted` | `Score removed` |
| `requests.ratingSheet.saveFailed` | `Could not save your score` |
| `requests.ratingSheet.deleteFailed` | `Could not remove your score` |
| `requests.ratingSheet.loadFailed` | `Could not load your score` |
| `requests.ratingSheet.retry` | `Try again` |
| `requests.ratingSheet.undoFailed` | `Could not undo. Your last change is still saved.` |

New words avoid the banned list in `cmd/holyarrs/words_test.go` and pass `check-words` and the i18n missing-key test.

### Browser Test and Configuration

`playwright.config.ts` adds one project:
- `{ name: 'ratings', testMatch: '**/requests/ratings.spec.ts', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] }`

`app/tests/requests/ratings.spec.ts` uses `owner`, `signIn`, `noSidewaysScroll` and `api` helpers. Tests cover:
- A signed-out visitor who opens a title address lands on `/login` (`routes/+layout.svelte`) and no `/my/ratings/` request is made.
- Signed-in owner opens a title page with no TMDB or outside score, sees the ratings card and Your score tile first with `Rate`, opens the sheet as a small centred dialog on desktop, picks 8, sees `8, very good` and `Only you see it`, writes a note, saves, sees the toast with `Undo` and 8 with `You` in both score rows, reloads and still sees 8.
- Undo after a first save brings back `Rate`. Undo after a change brings back the old score and note.
- A season 1 row saved through the API shows on the tile, survives a reload, and can be changed and deleted in the sheet.
- The Your score tile is not inside an `<a>` element, and pressing it opens the sheet without following the `#ratings` link or changing the location hash.
- A phone context at 390 by 844 sees the sheet on the bottom edge, at full width, with the same save flow and `noSidewaysScroll`.
- Delete clears the score to `Rate`, closes the sheet and survives reload. Undo after Delete brings back score and note.
- With the title read forced to fail, Save is not offered, `Try again` loads the row, and the stored note survives.
- A typed note and Escape asks before the sheet closes. Arrow keys move between the scores.
- Note input refuses more than 280 characters and score buttons offer 1 to 10.
- A right-to-left page attribute keeps the tile and sheet inside the viewport with `noSidewaysScroll`.

`lib/requests/ratings.test.ts` tests in node with Vitest:
- `ratingUrl` encodes kind and TMDB id.
- `loadTitleRatings` returns `[]` for a missing list and maps rows.
- `saveRating` sends `PUT` with `{season, score, note}` and returns `rating`.
- `deleteRating` sends `DELETE` with `?season=N`.
- `ratingAt` selects the matching season and returns null when absent. `tileRating` picks the newest row.
- `saveWithUndo` restores the previous row or deletes a new one. A normal save sends no `import_run_id`. The Undo of an imported row sends its id.
- `removeWithUndo` saves the removed row again. A second save of one key removes the first Undo from the toasts and the alerts list. A read that started before a save does not overwrite it.
- `createRatings` with signed-in fake client loads on demand, skips signed-out calls, updates rows after save and delete, and `forget` clears cache.

### Design System and Code Skill Files

Design system updates, in the same commit as the code skill:
- `design-system/pages/title/[kind]/[tmdb]/README.md`: document the Your score tile and its two states, the sheet with score words, season choice and private note, the toast with Undo, signed-out hiding, and the ratings card with only a personal score.
- `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png`: refresh the title page route pictures after the tile lands and update `pictures.json` source and image hashes with the capture script. Keep the four route picture names from phase 005 capture.
- `design-system/pictures.json`: updated entries for the title page picture group.
- `design-system/guides/controls.md`: add the score tile button control, its open, save and delete actions, keyboard focus and the phone bottom sheet rule.

Code skill updates:
- `recipes/frontend/add-state.md`: add the keyed store as a general example: the factory in `ratings.svelte.ts` that `createRatings` exports, the load before an Undo and the Undo that sends back the whole previous row.
- `references/frontend/state-and-runes.md`: add the shared keyed `$state` cache pattern, the factory dependency injection used by `createRatings`, the `onSignedOut` cleanup and the signed-in check before effects call the API.
- `references/frontend/testing-and-checks.md`: add the explicit `ratings` project `testMatch` rule, the keyed store node test pattern, and the build, check, lint, test, e2e and file cap commands for a title page UI change.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- Title page with the score tile first, without and with a score, movie and show, phone and desktop, and the Library page.
- The score sheet on a phone and the dialog on desktop, empty and filled, with the note and the season choice.
- The toast with Undo after save and delete.
- States: loading, save failed, offline, a title with no other score, a long note and a Kid.

Example screens, what to take from each:

- `context/inspiration/phone/IMDb - Rating a movie - 05.webp`: own score in one row with the public scores.
- `context/inspiration/phone/IMDb - Rating a movie - 03.webp`: ten steps and one large chosen number.
- `context/inspiration/phone/Plex - Rating a show - 03.webp`: score, note, who sees it and Save on one screen.
- `context/inspiration/phone/Plex - Editing a review - 02.webp`: changing and deleting in the same form.
- `context/inspiration/phone/Plex - Rating a show - 08.webp`: the saved score where the button was.
- `context/inspiration/phone/Apple Books - Changing a rating - 02.webp`: a filled sheet with a remove action.
- `context/inspiration/phone/Audible - Removing a recommendation - 05.webp`: a toast with Undo.
- `context/inspiration/desktop/Spotify - Rating a podcast - 04.webp`: a small dialog with Save off until a choice.
- `context/inspiration/desktop/Spotify - Rating a podcast - 05.webp`: the same dialog after a choice.
- `context/inspiration/desktop/Netflix - Rating a show - 05.webp`: the chosen score kept on the button.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the title page `firstScore` place and phase 003 routes. Implementation adds the rating client and store, the tile and sheet, the route-page snippet passing through the TitlePage place, message words, tests and the design system and code skill updates. Verification runs the web build, check, lint, unit tests, ratings browser project, structure file cap, design system check and skill contract check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repo root. Use a checkout path without spaces for the web build and tests, per review note General.

1. `(npm --prefix app/frontend run test -- src/lib/requests/ratings.test.ts)` must pass the unit test file.
2. `(npm --prefix app/frontend run build)` must exit 0. It runs the word check and precompress steps.
3. `(npm --prefix app/frontend run check)` must exit 0 with no Svelte or TypeScript warnings.
4. `(npm --prefix app/frontend run lint)` must exit 0.
5. `(npm --prefix app/frontend run test)` must exit 0 and include structure, ui usage and i18n tests.
6. `(npm --prefix app/frontend run e2e -- --project=ratings)` must exit 0 after the build and setup project.
7. `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` must print `ok`.
8. `(node design-system/scripts/check.mjs)` must exit 0.
9. `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` must print `ok`.

The browser test runs in its own Playwright project with the shared setup dependency so the owner and Library exist. It uses the fake TMDB service from the existing test setup and creates its own temporary member or uses the owner. It checks desktop and phone geometry directly with `boundingBox` and checks page width with `noSidewaysScroll`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/012-f07-personal-ratings/003-ratings-api/` for the four rating routes and their request and answer fields.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the optional `firstScore` place on `TitlePage.svelte`, its `Snippet<['chips' | 'tiles' | 'list' | 'mono']>` form, the About card guard and the anchor rule around the non-interactive scores. Shared decisions section 6 items 24 and 40 fix the place forms.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the `add-state.md` recipe, message and state patterns, and test registration rules.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page README shape and picture folder convention.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for the capture script, four route picture names and `pictures.json` hashes.
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for `design-system/guides/controls.md`.
- Existing `Sheet`, `Button` and `Icon` in `app/frontend/src/lib/ui`, `api` and `message` in `lib/core/api.ts`, `session` and `onSignedOut` in `lib/core/session.svelte.ts`, and `toasts` in `lib/core/toasts.svelte.ts`.
- Existing Playwright helpers `owner`, `signIn`, `noSidewaysScroll` and `api` under `app/tests/helpers/`.
- No new npm package, Go module, backend route, permission, scope, part owner or table in this phase.
- Message files changed: `messages/en/requests.json`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the title page shows the tile when signed out, the tile sits inside the `#ratings` anchor, a save or delete fails to persist across reload, or the sheet overflows on phone or right-to-left. Revert the phase commits. The frontend returns to the upstream score rows, and the phase 003 routes and `user_ratings` rows stay intact, so no data restore is needed. Revert the design system and code skill files in the same change so the docs match the screen. Restart or rebuild the web app to serve the previous static bundle.
<!-- /ANCHOR:rollback -->

---

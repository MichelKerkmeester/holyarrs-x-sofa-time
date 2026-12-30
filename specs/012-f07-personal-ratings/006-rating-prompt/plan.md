---
title: "Implementation Plan: Finished season and movie prompt"
description: "Ask for a score right after the tick through the finished-play signal, and at the next title page visit after playback elsewhere, and remember it per person in user_views under ratings.skipped."
trigger_phrases:
  - "rating prompt plan"
  - "finished season prompt plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: rating-prompt

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5, TypeScript with Svelte 5.57.2 and SvelteKit 3.1.1 |
| **Framework** | HolyArrs Go modules, SvelteKit web app, Vitest 5.0.4 and Playwright 1.64.0 |
| **Storage** | SQLite `holyarrs.db`. Uses the existing `user_views` table from upstream migration `0115_user_views.sql`. Adds no table or column. |
| **Testing** | Go account view tests, structurecheck file cap, Vitest, Playwright `ratings` project, design system check and skill contract check |

### Overview
Add `RatingQuestionHost.svelte` in the app frame. It listens with `onFinishedPlay` of `006/episode-tick` and opens `RatingSheet.svelte` in a question form right after the tick. Add `RatingPrompt.svelte` for the title page, which asks at the next visit only for a finish from playback elsewhere. Both write the key to `user_views` under the new allowed name `ratings.skipped`, which gets its own size cap. Both ask nothing while the person's `ratings.ask` is `off` (shared decision 137).
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `(test -f app/frontend/src/lib/requests/RatingSheet.svelte && test -f app/frontend/src/lib/requests/ratings.ts && echo ok)` prints `ok` from `004-score-tile-and-sheet`.
- [ ] `(rg -n 'GET /api/v1/my/ratings/still' app/backend/internal/requests/routes_ratings.go | wc -l)` prints `1` from `005-still-to-rate`.
- [ ] `(test -f 'design-system/pages/title/[kind]/[tmdb]/README.md' && test -f design-system/guides/controls.md && echo ok)` prints `ok` from `002-holyarrs-design-system/011-page-docs-main`.
- [ ] `(rg -q 'onFinishedPlay' app/frontend/src/lib/mediafiles/index.ts && rg -q 'reportFinished' app/frontend/src/lib/mediafiles/MarkPlayedSheet.svelte && echo ok)` prints `ok` from `006/episode-tick` and `006/mark-controls-and-sheets`.
- [ ] `(rg -q 'from_server' app/backend/internal/requests/ratings.go && echo ok)` prints `ok` from `005-still-to-rate`.
- [ ] `(rg -n 'viewValueMax = 256' app/backend/internal/accounts/saved_views.go | wc -l)` prints `1`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(go test ./app/backend/internal/accounts -run 'View|Rating' -count=1)` exits 0.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` exits 0.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=ratings)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0.
- [ ] `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` prints `ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Svelte question sheet over shared module state, fed by one listener in the app frame and by the title page

### Key Components
- **`RatingQuestionHost.svelte`**: New part in `lib/requests`, mounted in `routes/+layout.svelte` as `{#if session.s.state === 'signed_in'}<RatingQuestionHost />{/if}` beside `<AskHost />` (line 721). It registers `onFinishedPlay` on mount, removes the listener and clears its line on sign-out, and holds the open question. It draws only `RatingSheet`.
- **`rating-question.ts`**: Pure. `toQuestion(play: FinishedPlay)` gives `{ key, kind, tmdb_id, ref, season, name }`, or null without a positive TMDB id. `createQuestionLine()` gives `add(q)` (ignores a key that waits or is open), `take()` and `clear()`. `watchedNow(state, season)` and `unmarked(before, after)` answer whether something watched at open time is gone. It imports `FinishedPlay` from `#lib/mediafiles/index.ts`, a lower layer than `requests`.
- **`RatingPrompt.svelte`**: New part in `lib/requests`. Reads the session, asks for the item of the open title, and opens `RatingSheet` with the `prompt` prop.
- **`RatingSheet.svelte`**: Gains `prompt?: { finished: string; question: string; poster: string }`. The sheet also gains `onclose?: () => void` and `beforeSave?: () => Promise<boolean>`: a false answer saves nothing and closes. With `prompt` it passes `hideTitle`, draws its own header (poster, green check line, question, close `IconButton`, because `Sheet` draws no close button with `hideTitle`, `lib/ui/Sheet.svelte:232`), shows `Skip` in place of Cancel, hides Delete and the link to `/profile/ratings`, and keeps the score, note and `Save score` as they are. `placement="auto"` gives the dialog on desktop and the bottom sheet on phone.
- **`ratings.ts` helpers**: `skipKey(item)`, `cleanSkipRing(keys, next)`, `readSkipKeys(value)`, `loadSkipKeys(client)`, `saveSkipKeys(client, keys)` and `dropSkipKey(keys, key)`, `loadTitleCard(client, kind, tmdb)` (the `ratings`, `name` and `poster` of the title read) and `pickPromptItem(items, kind, tmdb, asked, now)`. Pure helpers have Vitest coverage.
- **`ratings.svelte.ts` state**: Holds the prompt candidate, skip keys, load state and reset on sign-out. Calls `GET /api/v1/my/ratings/still` only when signed in and calls `GET /api/v1/my/views` only when the still answer has `enabled` and `linked`.
- **Route pages**: `routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/LibraryTitlePage.svelte` import `RatingPrompt` from `#lib/requests/index.ts` and pass a `titleExtras` snippet through the `TitlePage` place from `007/download-labels-check-releases` when the title has a positive TMDB id. `TitlePage.svelte` is not edited and holds no prompt state. The place is the plain `Snippet` `titleExtras` fixed by shared decisions section 6 items 24 and 40. Feature 2 phase `007/download-labels-check-releases` renders it once directly after the `TitleHero` block at `TitlePage.svelte:597` and before the owned tabs, side details and season rows.
- **`lib/requests/index.ts`**: Exports `RatingPrompt` and `RatingQuestionHost` so the pages and the frame import them through the module root, as `lib/core/structure.test.ts` requires.
- **`accounts/saved_views.go`**: Adds `"ratings.skipped": true` to `viewNames` and `viewMax = map[string]int{"ratings.skipped": 8192}`. `cleanViewValue` takes the name and uses that cap, else `viewValueMax` (256). Routes stay unchanged.
- **Message file**: New `requests.ratings.prompt*` keys in `messages/en/requests.json`.
- **The switch**: `viewNames` also gets `"ratings.ask": true` (cap 256). `core/views.svelte.ts` adds `'ratings.ask'` to `ViewName`. `lib/accounts/Account.svelte` adds a row `#score-question-me` in the `#preferences-me` card, after `#recommendations-me`, with the `label class="switch"` markup of the New episodes row. It is checked when `views.get('ratings.ask') !== 'off'` and calls `views.set('ratings.ask', on ? 'on' : 'off')`. Keys in `messages/en/accounts.json`: `accounts.account.scoreQuestion` (`Score question`) and `accounts.account.scoreQuestionHint` (`Ask for a score after you finish a movie or season.`).
- **`questionOff(value)`** in `ratings.ts`: true only when `value['ratings.ask']` is `"off"`.

### Data and API Contract

| Contract item | Exact value for this phase |
|---|---|
| Tables | None new. Uses the existing upstream `user_views` table from `app/backend/internal/core/database/migrations/main/0115_user_views.sql`. Scores are read through `005-still-to-rate` and saved through the `003-ratings-api` rating route. |
| Table columns and types | `user_views`: `user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, `name TEXT NOT NULL`, `value TEXT NOT NULL CHECK (json_valid(value))`, primary key `(user_id, name)`. No schema change. The new allowed names are `ratings.ask` (`"on"` or `"off"`, missing means on) and `ratings.skipped`. The `value` of `ratings.skipped` is a compact JSON array such as `["movie:603:0","show:1399:1"]`, at most 8192 bytes. |
| Route methods | None new. Uses existing `GET /api/v1/my/views` and `PUT /api/v1/my/views` registered in `accounts/saved_views.go:42-45`. The next visit reads `GET /api/v1/my/ratings/still` from `005-still-to-rate`. The host reads `GET /api/v1/my/ratings/{kind}/{tmdb_id}`, which `005-still-to-rate` extends with `name` and `poster`, and the watched state through `loadTitle` of `006/episode-tick`. It uses the existing `GET`, `PUT` and `DELETE /api/v1/my/ratings/{kind}/{tmdb_id}` routes from `003-ratings-api` through `RatingSheet.svelte`. |
| Request and answer fields | `GET /api/v1/my/views` answers view names with their values. `PUT /api/v1/my/views` body `{"ratings.skipped":["movie:603:0"]}` saves and `null` clears. Still query: `kind`, `tmdb_id` and `tz`, the viewer's time zone. Still answer and `StillItem` as `005-still-to-rate` defines them (`name`, `poster`, `watched_at`, `imported`, `from_server`, `season`). Title read answer: `ratings`, `name`, `poster`. `FinishedPlay` of `006/episode-tick`: `kind`, `tmdb_id`, `ref`, `season`, `name`. Score body and answer are those of `003-ratings-api`. |
| Permission | No change. `GET` and `PUT /api/v1/my/views` use `webserver.NeedSignedIn` in `accounts/scopes.go:320-321`. The still and score routes use `NeedSignedIn` from `003-ratings-api` and `005-still-to-rate`. Signed-out code makes no call and renders nothing. |
| Scope | No change. `GET /api/v1/my/views` is in `accounts.ReadRoutes` at `accounts/scope_routes.go:317` as read scope. `PUT /api/v1/my/views` resolves to write scope. The still route is read scope from `005-still-to-rate`. Both `/my/views` routes are in the closed list in `accounts/plugin_scopes.json` at lines 533 and 817. |
| Part owner | No change. Both `/api/v1/my/views` routes belong to `Core` in `core/parts/table.go:309-310`. The still route belongs to `Media` from `005-still-to-rate`. |
| Kid rule | No new route and no new title lookup. The server filters still items for a Kid with `KidAllowed` and answers the title read with 404 for a hidden title, so the host asks nothing. The keys are private to the signed-in person. Kids get the same question and the same note rule. Notes stay private. |
| Component names | New: `RatingQuestionHost.svelte`, `rating-question.ts`, `rating-question.test.ts`, `RatingPrompt.svelte`, `rating-prompt.test.ts`. Modified: `RatingSheet.svelte`, `routes/+layout.svelte`, both title route pages, `ratings.ts`, `ratings.svelte.ts`, `index.ts`, `playwright.config.ts`. `TitlePage.svelte` is not edited. Reused: `Sheet`, `Button`, `IconButton`, `Poster`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/requests.json` only. Keys: `requests.ratings.promptDoneSeason` (`You finished season {n}`), `promptDoneMovie` (`You watched this movie`), `promptDoneShow` (`You finished the show`), `promptSoFar` (`How is {name} so far?`), `promptWas` (`How was {name}?`), `promptSkip` (`Skip`), `promptUndone` (`Not saved. The watched mark was removed.`). No banned words. |

### Key and Ring Rules
- Key format is `kind:tmdb_id:season`, for example `movie:603:0` or `show:1399:1`.
- `readSkipKeys(value)` returns the string array under `ratings.skipped`. Anything else becomes an empty array.
- `cleanSkipRing(keys, next)` ignores a key that is already present. Otherwise it appends it and drops keys from the front until `new TextEncoder().encode(JSON.stringify(keys)).length` is at most `SKIP_MAX_BYTES` (8192). The newest key always stays.
- `saveSkipKeys` sends `PUT /api/v1/my/views` with `{"ratings.skipped": keys}` and `keepalive`, so leaving the page at once does not lose it. Right before it, the part reads the keys again and adds to those, so a second tab's keys stay.
- `ratings.svelte.ts` resets keys and item on sign-out with `onSignedOut`.
- The parts read the keys and the switch, and write the keys, with `api.get` and `api.request` in the `requests` module. `ratings.skipped` is not added to `ViewName`.

### After a Tick
1. `PlayTick` or `MarkPlayedSheet` calls `reportFinished` after the server saved the mark. The host turns it into a question with `toQuestion` and adds it to the line. A null is dropped.
2. When no question is open or being prepared, the host takes the next one.
3. It reads `loadTitleCard`. A failed read, also a 404, drops the question. A row with the same season drops it. `name` is the answer's, else the signal's. With neither, it is dropped.
4. It reads the asked keys from `GET /api/v1/my/views`. A failed read, `questionOff` or a stored key drops it.
5. It waits until `document.querySelector('dialog[open]')` finds nothing, checked every 200 ms. The sheet that made the mark is closing at this moment. After 60 seconds the question is dropped and no key is stored.
6. It reads the watched state with `loadTitle` for `{kind, tmdb_id, ref}` and keeps what is watched (the movie, or the episodes of that season). A movie or season no longer watched drops the question.
7. It reads the views again. When the switch is off now, it drops the question and stores nothing. Else it saves the key and opens `RatingSheet` with `prompt`, the season and `beforeSave`. A failed key save still opens it.
8. While the sheet is open, an `$effect` on `episodeStateOf` for the kept rows closes it when one turns unwatched (the Undo of the tick toast updates that cache). The key is then taken out with `dropSkipKey` and saved. The toast stays pressable above the open dialog (`routes/(frame)/ToastList.svelte:77`).
9. `beforeSave` reads `loadTitle` again. When a kept row is unwatched it takes the key out, pushes the `promptUndone` toast and answers false. A failed read answers true, so a score is not lost to a bad network.
10. `onclose` ends the question and the host takes the next one.

| Case | What happens |
|---|---|
| Two ticks before the first question opens | Two questions, one after the other, in tick order |
| The same key twice | Asked once |
| Skip, close, Escape, press outside | No score, key stays, item stays in Still to rate, next question follows |
| Tab closed or app reloaded with a question open or waiting | An open one counts as asked. A waiting one is gone without a key and stands in Still to rate |
| Undo of the tick while open | Closes, nothing saved, key taken out |
| Undo of the tick after Save score | Score stays, with its own Undo |
| Second device | No signal there. Its own tick or visit reads keys and scores first |
| Kid, hidden title | 404 on the title read, nothing asked |
| `show_scores` off or on | No effect |
| `Score question` off | Nothing asked, no key stored. Still to rate and the score tile stay |
| Import running | The import raises nothing. A person's own tick still asks |

### Picker and Question Rules
- Both route pages pass `<RatingPrompt kind={...} tmdb={...} />` in `titleExtras` when the title is a movie or show. `RatingPrompt` renders nothing and makes no request when signed out or when `tmdb` fails `/^[1-9]\d*$/`.
- When signed in it loads `GET /api/v1/my/ratings/still?kind={kind}&tmdb_id={tmdb}&tz={zone}` with the viewer's time zone. If `enabled` or `linked` is false it stops and reads no keys.
- `pickPromptItem` takes the item with the newest `watched_at` (tie: highest season) among the items of that title. It returns null when that item has `from_server` false or is imported only, its key is already asked, or `watched_at` is empty or more than 30 days before `now` (`PROMPT_MAX_AGE_DAYS = 30`). It never falls back to an older one.
- When `questionOff` is true for the views answer, the part asks nothing and stores no key.
- With an item, the part checks that it still shows the same title (the answer can come late) and that `document.querySelector('dialog[open]')` finds nothing. Then it saves the key and opens `RatingSheet` with `prompt` and the item's season. A failed key save still opens it. A failed still read or key read asks nothing and shows no error.
- Two tabs can both show the question. A save in the second replaces the first and has its Undo.
- The sheet gets the question as its `title` and the finished line as its `description`, so a screen reader names the dialog by the question. The drawn header lines are `aria-hidden` to read once. The close button is first in the tab order. Save stays disabled until a score is chosen.
- After Undo of a score saved here, the item is back in Still to rate and is not asked again.

The concept pictures decide the layout. Screens of other apps behind the behaviour: Goodreads, Completing a book (the score is asked right at finishing, with a plain way out) and YouTube, Rating video recommendation (one closable question that never blocks).
- Skip, the close button, Escape and a press outside close the sheet. No score is written.
- Save score calls `saveWithUndo`, closes and refreshes the still list. The score tile shows the new row from the shared store. Its Undo sends the previous `import_run_id` back.

### Upstream Files and Release Conflict
- Upstream files edited by this phase: `app/backend/internal/accounts/saved_views.go`, `app/frontend/src/routes/+layout.svelte`, `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` (ours since `004-score-tile-and-sheet`), `app/frontend/src/lib/core/i18n/messages/en/requests.json`, `app/frontend/playwright.config.ts`, `app/frontend/src/lib/accounts/Account.svelte`, `app/frontend/src/lib/core/views.svelte.ts`, `app/frontend/src/lib/core/i18n/messages/en/accounts.json`.
- `routes/+layout.svelte` conflict on a move: keep the upstream file and add the import and the one `RatingQuestionHost` line again beside `AskHost`. It has 768 of 800 lines.
- Fork-owned files from earlier phases: `RatingPrompt.svelte`, `RatingSheet.svelte`, `ratings.ts`, `ratings.svelte.ts`, `index.ts`, `rating-prompt.test.ts`, `rating-prompt.spec.ts`, `saved_views_ratings_test.go`, and the design system and skill files. `TitlePage.svelte` stays owned by feature 2.
- `Account.svelte` and `views.svelte.ts` conflict on a move: add the one row and the one name again.
- `saved_views.go` conflict on a move: keep the new upstream `viewNames` map and comment, add `"ratings.skipped": true`, `"ratings.ask": true` and the 8192 cap, then rerun `(go test ./app/backend/internal/accounts -run 'View|Rating')`. If upstream gains its own per-name cap, use it for this name.
- Route page conflict on a move: reapply the `RatingPrompt` import and the `titleExtras` snippet passing to `TitlePage` on the new route files. Do not edit `TitlePage.svelte`; feature 2 owns the place. Run `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` and the ratings Playwright project after the change.
- `messages/en/requests.json` conflict: keep upstream keys and append the `requests.ratings.prompt*` keys. `playwright.config.ts` conflict: extend the `ratings` project match array only. Check that upstream has not added a view name `ratings.skipped` or a second prompt for the title page.
- No generated snapshot changes in this phase because no route, permission or table changes.

### Design System and Code Skill
- Update `design-system/pages/title/[kind]/[tmdb]/README.md` for the question form, its Skip and close rules, keyboard behavior and screen reader name.
- Recapture the title page pictures in `design-system/pages/title/[kind]/[tmdb]/screenshots/` with the question open for desktop and phone, light and dark, and update `design-system/pictures.json` hashes and sources.
- Update `design-system/pages/settings/home-explore/README.md` and its four pictures with the switch.
- Update `design-system/guides/controls.md` with the question and Skip control rules.
- Update `fork/sk-code--holyarrs/recipes/frontend/add-state.md` and `references/frontend/testing-and-checks.md`, in the same commit as the design system.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- The question after a movie and after a season, as a dialog on desktop and a sheet on phone.
- The question for a whole ended show at the next visit, on the title page.
- States: no score chosen, score chosen, typed note with the leave question, save failed, and the toast with Undo.
- The `Score question` switch in Settings, Home & Explore, on and off, phone and desktop.

Example screens, what to take from each:

- `context/inspiration/phone/IMDb - Rating a movie (profile) - 02.webp`: the question slides up with ten steps and a cross.
- `context/inspiration/phone/Goodreads - Completing a book - 03.webp`: asking right at the finish with a way out.
- `context/inspiration/phone/Fable - Adding a book review - 04.webp`: one question with Skip below.
- `context/inspiration/phone/Twitch - Rating Twitch - 02.webp`: a small box with a clear Not Now.
- `context/inspiration/phone/Netflix - Watching a show - 08.webp`: asking at the end of an episode without blocking.
- `context/inspiration/phone/Fable - Adding a book review - 12.webp`: own score and note with who can see them.
- `context/inspiration/phone/IMDb - Rating a movie - 03.webp`: large poster, question and ten steps.
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 04.webp`: one short question with a cross.
- `context/inspiration/desktop/Netflix - Removing a show from Continue Watching - 05.webp`: a follow up with an Undo toast.
- `context/inspiration/desktop/Spotify - Rating a podcast - 05.webp`: a centred dialog with art and Save.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the signal, the still route with `from_server`, `RatingSheet`, the `titleExtras` place, the `user_views` allowlist and the design system files. Implementation adds the allowlist entry and tests, the key ring and picker helpers, the question line, the host and its frame mount, `RatingPrompt.svelte`, the question form, messages, unit and e2e specs, and the design system and skill edits. Verification runs the Go, structure cap, frontend, Playwright, design system and skill contract checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. Build and test the web app from a clone whose path has no spaces, because `app/frontend/scripts/precompress.mjs` and the `server-words` check fail on a path with spaces.

| Command | Expected result |
|---|---|
| `(go test ./app/backend/internal/accounts -run 'View|Rating')` | Exits 0. |
| `(go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap)` | Exits 0. |
| `(npm --prefix app/frontend run build)` | Exits 0, including the banned word check. |
| `(npm --prefix app/frontend run check)` | Exits 0. |
| `(npm --prefix app/frontend run lint)` | Exits 0. |
| `(npm --prefix app/frontend run test)` | Exits 0. |
| `(npm --prefix app/frontend run e2e -- --project=ratings)` | Exits 0 and runs the prompt spec with the rating and still specs. |
| `(node design-system/scripts/check.mjs)` | Exits 0. |
| `(rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && echo ok)` | Prints `ok`. |

The full Go suite needs `make test` with its 25 minute limit and is not needed for this phase alone. The structure check uses the `-tags structure` command from the HolyArrs docs.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Feature 1 `006/episode-tick` for `FinishedPlay`, `onFinishedPlay`, `loadTitle` and `episodeStateOf`, and `006/mark-controls-and-sheets` for the signal from `MarkPlayedSheet`.
- Earlier phases in this topic: `specs/012-f07-personal-ratings/004-score-tile-and-sheet/` for `RatingSheet.svelte` and the rating client, and `005-still-to-rate/` for the still route, `StillItem` and shared still state.
- Feature 2 phase `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the optional `titleExtras` place on `TitlePage.svelte`, a plain `Snippet` per shared decisions section 6 items 24 and 40, which is `007/download-labels-check-releases`.
- Feature 1 phase `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `enabled` and `linked` in `WatchedBy` behind the still answer.
- Design system phase `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page README shape, pictures, `pictures.json` and `check.mjs`.
- Code skill phase `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the `add-state.md` recipe.
- Existing frontend modules only: `api`, `session`, `onSignedOut`, `i18n`, `RatingSheet`, `Button` and `Icon`. No new Go module, npm package or SQL file.
- The code skill root and design system capture tools installed by earlier phases.
- Design system phase `specs/002-holyarrs-design-system/012-page-docs-settings/` for the Home & Explore settings page README.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the question cannot be closed, it comes back, it comes after a season mark or an import, it blocks the Undo of a tick, the key ring fails, or the structure cap test fails. Revert the commits of this phase with `git revert <commit>`. No table or column is added or changed. Rows in `user_views` with `name = 'ratings.skipped'` stay and are ignored once the allowlist entry is removed. `PUT /api/v1/my/views` with `{"ratings.skipped":null}` clears one person's keys. Removing the one `RatingQuestionHost` line in `routes/+layout.svelte` switches off the question after a tick without touching the rest. The signal of feature 1 stays and has no listener.
<!-- /ANCHOR:rollback -->

---

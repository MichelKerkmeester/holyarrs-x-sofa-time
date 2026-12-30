---
title: "Implementation Plan: Episode tick on show cards"
description: "Add a small mediafiles plays module with API helpers, a rune state cache and the PlayTick part, mount it on the two Library show card paths, add messages and Playwright tests, and update the design system and code skill in the same change."
trigger_phrases:
  - "episode tick plan"
  - "play tick plan"
  - "phase 6 watched history plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Episode tick on show cards

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript 6, Svelte 5 runes, SvelteKit 3 and Vite 8 |
| **Framework** | HolyArrs frontend modules `lib/mediafiles`, `lib/shows`, `lib/ui` and `lib/core` |
| **Storage** | Browser rune state backed by the personal plays routes in SQLite |
| **Testing** | Vitest 5 with `node` tests and Playwright 1.64 with the new `plays` project |

### Overview
Add `plays.ts` for typed API calls and pure helpers, `plays.svelte.ts` for one shared rune cache per signed-in person, and `PlayTick.svelte` for the button. Mount the part on `SeasonFolds.svelte` for TMDB shows and on the `EpisodeList` action snippet of `ShowPage.svelte` for the no-TMDB fallback, gated by the title state answer `in_library`. Add messages, Vitest tests, a Playwright spec and project, then update the design-system planned list, the two page READMEs and three code skill references in the same commit.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `test -f app/frontend/src/lib/shows/SeasonFolds.svelte && test -f app/frontend/src/lib/shows/ShowPage.svelte && echo ok` prints `ok`
- [ ] `test -f design-system/planned.json && test -f fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=plays)` exits 0 after a build
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module part with rune state

### Key Components
- **`plays.ts`**: New module file with exported types `PlayTarget`, `PlayEpisode`, `EpisodeNumberInput`, `TitlePlays`, `EpisodeState` and `PlayResult`. `PlayEpisode` is `{ season: number, episode: number, air_day?: string, displaySeason?: number, displayEpisode?: number }` with TMDB or source numbers. Pure helpers:
  - `playTarget(kind, ids)` returns `{ kind, tmdb_id, ref }`. It uses a numeric `tmdb` id that does not equal `tvdb` or `tvmaze`, the same rule as `extrasIdOf` in `app/frontend/src/lib/ui/library-art.ts:63`. Otherwise it builds `ref` from the first non-empty id in `tvmaze`, `tvdb`, `imdb` order as `source:id`.
  - `targetPath(target)` returns `/my/watched/${target.kind}/${encodeURIComponent(target.tmdb_id || target.ref)}`.
  - `episodeNumbers(ep: EpisodeNumberInput)` returns `{ season: ep.tmdb_season ?? ep.season, episode: ep.tmdb_episode ?? ep.episode }`. `EpisodeNumberInput` is a local type with `season`, `episode` and optional `tmdb_season`, `tmdb_episode` and `outside_order`, so it accepts `EpisodeView` values without editing `lib/core/types.ts`. An `outside_order` episode has no `tmdb_season`, so it keeps its numbers.
  - `isAired(airDay, today)` returns true when `airDay` is a known `YYYY-MM-DD` day that is not after `today`, the viewer's local day.
  - `playBody(target, season, episode)` returns `{ kind, tmdb_id or ref, season, episode }` for one play, matching the phase 4 request, with `watched_at` only when a date is given and `import_run_id` only when an Undo puts back an imported play. The `episodes` list belongs to phase 7 and is added in phase 8.
  - `mergeEpisode(prev, next)`, `markCreated(prev, id)` and `markRemoved(prev, id)` return a new state without mutating the old one.
  API calls are `loadTitle(target)`, `addPlay(target, season, episode, watchedAt?, importRunId?)`, `removePlay(id)` and `hidePlay(target, season, episode, hiddenBefore)`. A `watchedAt` of `''` makes `addPlay` and `playBody` send `date_unknown: true` and no `watched_at`. `addPlay` reads the first item of the 201 answer `ids`, with `title_id` and `watched_at`. Phase 8 adds `updatePlay(id, watchedAt)` and its cache updating store action once the date edit route from phase 7 exists.
- **`plays.svelte.ts`**: New rune state file with `playsNow = $state<{ byKey: Record<string, TitlePlays> }>({ byKey: {} })`, a pending map so two cards on one show share one GET request (a later mount reads again and shows the cached answer meanwhile), `loadPlays(target)`, `episodeStateOf(target, season, episode)`, `tickEpisode(target, season, episode)`, `untickEpisode(target, season, episode)` and a reset registered with `onSignedOut` from `lib/core/session.svelte.ts`, like `watched.svelte.ts:10-12`. `tickEpisode` calls `addPlay`, updates the cache, calls `toasts.push` with the mark message and an Undo action that calls `removePlay(id)` and updates the cache. `episodeStateOf` finds the answer row whose `tmdb_season ?? season` and `tmdb_episode ?? episode` equal the numbers asked for. `untickEpisode` deletes `play_id` when present, calls `hidePlay` when no own play is left and `synced` is true or no own id exists, reads the title state again, and pushes a toast with Undo. The toast says one play was removed when the episode is still watched. Undo calls `addPlay` with the removed `watched_at` and `import_run_id`, both taken from `episodes[].plays` before the delete, and, when a hide was written, `hidePlay` with the old `hidden_before` or `1970-01-01T00:00:00Z`.
- **`PlayTick.svelte`**: New part with props `{ kind: 'movie' | 'show', target: PlayTarget, season: number, episode: number, displaySeason?: number, displayEpisode?: number, name?: string, pending?: boolean, episodes?: PlayEpisode[], ontick?: (episodes: PlayEpisode[]) => void | boolean | Promise<boolean | void>, pressed?: boolean, readonly?: boolean }`. `pressed`, when given, sets `aria-pressed` in place of the title state. Without `ontick`, it reads `episodeStateOf`, returns nothing when the title answer has `in_library: false` or no state, and calls the internal store tick or untick. With `ontick`, it renders the button without waiting for title state, calls `ontick` with the chosen episodes on press (in this phase the one episode of the tick), and disables the button with `aria-busy` while `pending` is true. With `readonly` true, it shows the pressed or unpressed state from `episodeStateOf` with no press handler and sends no write. Otherwise it renders a `<button type="button">` with `data-testid="play-tick"`, `aria-pressed={state?.watched ?? false}`, a constant `aria-label` (`episodeName` with display season and episode, or `titleName` for a movie), a `title` tooltip of `mark` or `unmark`, and an `<Icon name="check" size={16} />`. While its own write runs it sets `aria-busy` and `aria-disabled` and ignores presses. It does not use `disabled`, which would drop focus. The button uses `var(--surface-1)`, `var(--line)`, `var(--ok)` when pressed, `var(--focus-ring)`, a logical `inset-inline-end` position and `min-height: var(--tap)` on coarse pointers.
- **`SeasonFolds.svelte`**: Adds an import from `../mediafiles/index.ts` and one `PlayTick` per aired episode card (`isAired(c.airDay, today)`; `cards()` now also returns `airDay: e.air_day`) near the still at lines 98-106. The target is `{ kind: 'show', tmdb_id: tmdb, ref: '' }`. The season is `shown` and the episode is the card's `c.key`, since the template iterates `{#each cards(shown) as c (c.key)}` and has no `e` variable. Because the answer gates on `in_library`, the same part stays hidden on a non-Library title page and `TitlePage.svelte` stays untouched.
- **`ShowPage.svelte`**: Adds `PlayTick` and `playTarget` to the existing import from `../mediafiles/index.ts` and mounts `PlayTick` in the `EpisodeList` `action` snippet near line 583 when `isAired(ep.air_day, today)`. The target comes from `playTarget('show', title.ids)`. Numbers come from `episodeNumbers(ep)` for the payload and `ep.season` and `ep.episode` for the label. `episodeNumbers` takes the local `EpisodeNumberInput` type, so `lib/core/types.ts` is not edited. The parent show is in the Library by definition of this page.
- **`mediafiles/index.ts`**: Explicitly exports `PlayTick`, all `plays.ts` helpers and API calls `playTarget`, `targetPath`, `episodeNumbers`, `playBody`, `loadTitle`, `addPlay`, `removePlay`, `hidePlay`, `mergeEpisode`, `markCreated`, `markRemoved` with types `PlayTarget`, `PlayEpisode`, `EpisodeNumberInput`, `TitlePlays`, `EpisodeState` and `PlayResult`, and `isAired`, and explicit re-exports from `./plays.svelte.ts` of `playsNow`, `loadPlays`, `episodeStateOf`, `tickEpisode` and `untickEpisode`. Other modules import only through this barrel.
- **`messages/en/mediafiles.json`**: Adds the keys in the message table below.
- **Design system and code skill**: Updates `design-system/planned.json`, `planned.md` and the two page READMEs, plus the three frontend reference files named in the scope table.

### Data Flow
`PlayTick` calls `loadPlays` for its target once per show. The cache fetches `GET /api/v1/my/watched/{kind}/{key}` and stores `in_library`, `title_id` and `episodes`. A press on an unticked row calls `POST /api/v1/my/plays` with the single `season` and `episode` fields, stores the first id from the returned `ids` array in the cache, and shows a toast with Undo. A press on a ticked row deletes `play_id` when present, hides a synced play with `PUT /api/v1/my/unwatched` when no own play is left, reads the title state again and offers Undo. The API answers with UTC dates and the component shows only the pressed state. On sign-out the cache clears. With watch history off the same GET answer still returns own plays, so the tick stays pressed.

### Tables, Routes, Permissions and Fields

| Area | Value |
|---|---|
| Tables | None. This phase reads and writes `user_plays` and `user_unwatched` only through the API. Both tables belong to `../003-plays-and-hidden-tables/`. |
| New routes | None. The phase calls routes owned by `../004-personal-plays-api/` and `../005-synced-join-and-dedupe/`. |
| Components | New `PlayTick.svelte`. Modified mounts in `SeasonFolds.svelte` and `ShowPage.svelte`. Export in `mediafiles/index.ts`. |
| Message files | `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json` only. |

Route calls used by this phase:

| Method and path | Request fields sent | Answer fields read | Permission and scope | Part owner | Kid rule |
|---|---|---|---|---|---|
| `GET /api/v1/my/watched/{kind}/{key}` | Path `kind` is `show` and `key` is TMDB id or `ref` | `in_library`, `title_id`, `episodes[].season`, `episode`, `tmdb_season`, `tmdb_episode`, `watched`, `source`, `synced`, `hidden`, `last_watched_at`, `play_id`, `plays` | `NeedSignedIn`, scope `read` | `parts.Media` | The server returns 404 for a Library title outside a Kid view and hides non-Library rows from a Kid. The UI renders no tick on 404. |
| `POST /api/v1/my/plays` | `kind: "show"`, `tmdb_id` or `ref`, single `season` and `episode` with TMDB or source numbers, no `watched_at` and no `title_id`. An Undo adds `watched_at` and the `import_run_id` of the removed play | `ids` array of created play ids (first item is the created id), `title_id`, `watched_at` | `NeedSignedIn`, scope `write` | `parts.Media` | The server refuses a Kid non-Library mark or a disallowed Library title. The UI shows the failure toast. |
| `DELETE /api/v1/my/plays/{id}` | Path `id` is the own play id | `204` on success | `NeedSignedIn`, scope `write` | `parts.Media` | Own row only. A row outside the Kid view answers 404. |
| `PUT /api/v1/my/unwatched` | `kind: "show"`, `tmdb_id` or `ref`, `season`, `episode`, `hidden_before` in UTC `database.TimeLayout` | `saved` boolean | `NeedSignedIn`, scope `write` | `parts.Media` | Own hidden row only. A disallowed title answers 404. |

All routes take the person from the session only. No client field sends a `user_id`.

### States and Failures

| State | The card shows |
|---|---|
| Title read running | No tick. The cards do not move when it arrives, because the tick is an overlay. |
| Read failed, offline included | No tick, one `readFailed` toast per title |
| `404`, or `in_library: false` | No tick, no message |
| Write running | Old pressed state, `aria-busy` |
| Write failed | Old pressed state, `failed` or `hideFailed` toast, state read again |
| Undo failed | `failed` toast, state read again |

Toasts use `core/toasts.svelte.ts` with its default time. Undo is the toast action and runs once.

Why a tick on the card and not an entry in a menu: marking is the most frequent action of this feature. The Apple TV flow Marking an episode as watched needs a menu and a second press. The IMDb flow Marking a movie as watched shows the pattern used here: the control itself changes and a short message confirms it.

### Message Keys

`app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`:

| Key | English text |
|---|---|
| `mediafiles.plays.mark` | `Mark watched` |
| `mediafiles.plays.episodeName` | `S{season} E{episode} watched` |
| `mediafiles.plays.unmark` | `Remove watched mark` |
| `mediafiles.plays.titleName` | `{name} watched` |
| `mediafiles.plays.marked` | `{name} marked watched` |
| `mediafiles.plays.markedEpisode` | `S{season} E{episode} marked watched` |
| `mediafiles.plays.removed` | `{name} removed from your watched` |
| `mediafiles.plays.removedEpisode` | `S{season} E{episode} removed from your watched` |
| `mediafiles.plays.syncedHidden` | `{name} removed from your history. The play stays on its server` |
| `mediafiles.plays.syncedHiddenEpisode` | `S{season} E{episode} removed from your history. The play stays on its server` |
| `mediafiles.plays.onePlayRemoved` | `One play of S{season} E{episode} removed` |
| `mediafiles.plays.undo` | `Undo` |
| `mediafiles.plays.failed` | `Couldn't save your mark` |
| `mediafiles.plays.hideFailed` | `Couldn't change your mark` |
| `mediafiles.plays.readFailed` | `Couldn't read your watched marks` |

### Design System and Code Skill Updates

| File | Change |
|---|---|
| `design-system/planned.json` | Add a part with `id: "play-tick"`, `name: "PlayTick"`, `status: "planned"`, `conceptRef: "specs/context/holyarrs/concept/feature-01.md"`, and a note naming the Library episode tick. Keep the planned id out of `components.json` and `pages/pages.json`. |
| `design-system/planned.md` | Regenerate the table from `planned.json` with `node design-system/scripts/build-manifest.mjs --apply` from the repository root. If the script is not present yet, edit the same row by hand. |
| `design-system/pages/library/[id]/README.md` | Add one short sentence in the existing states or rules prose that a Library show card has an episode tick for the signed-in person and that the tick saves an own play for today with Undo. Keep the page shape and word limits. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Add one short sentence in the existing states or rules prose that the episode tick shows only when the show is in the Library. Keep the page shape and word limits. |
| `fork/sk-code--holyarrs/references/frontend/state-and-runes.md` | Record the rune record cache keyed by title, the shared pending request and the `onSignedOut` reset using `lib/mediafiles/plays.svelte.ts` as the example. |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Record the press toggle as a `<button>` with `aria-pressed`, a `--tap` target on coarse pointers, a focus ring and logical `inset-inline-end` placement. |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Record the `plays` Playwright project and the command `npm --prefix app/frontend run e2e -- --project=plays` with `app/tests/mediafiles/plays.spec.ts`. |

### Upstream Files Edited and Release-Move Conflicts

Upstream HolyArrs 1.4.26 files edited by this phase:
- `app/frontend/src/lib/mediafiles/index.ts`
- `app/frontend/src/lib/shows/SeasonFolds.svelte`
- `app/frontend/src/lib/shows/ShowPage.svelte`
- `app/frontend/src/lib/core/i18n/messages/en/mediafiles.json`
- `app/frontend/playwright.config.ts`

New files `plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`, `plays.test.ts` and `app/tests/mediafiles/plays.spec.ts` are ours and do not conflict. The design-system folder and code skill are also ours. `TitlePage.svelte` is upstream and is not edited.

On a move to a newer release, `fork/repin.sh` stops and lists a shared-file conflict when HolyArrs changed one of the five files (`fork/repin.sh:42-46`). Solve it by reopening the new upstream file and reapplying only the small hook: one import line and one prop in `SeasonFolds`, one import and one snippet line in `ShowPage`, the explicit `plays.ts`, `plays.svelte.ts` and `PlayTick` exports in `index.ts`, the new message block at the end of `mediafiles.json`, and one project entry in `playwright.config.ts`. Keep `PlayTick.svelte` and the plays module as new files. If upstream adds a route or a component with a similar name, keep our names and rerun `npm --prefix app/frontend run check`, the `plays` e2e project and the design-system check.
### Signal for a Finished Movie or Season

Shared decision 110. This phase owns `PlayTick`, so it defines the signal here. Topic 012 is the listener. No other phase defines a second signal.

In `plays.ts`, pure:

```ts
export interface FinishedPlay {
	kind: 'movie' | 'show';
	tmdb_id: string;   // '' for a show keyed by ref
	ref: string;       // '' for a TMDB title
	season: number;    // 0 for a movie, else the TMDB or source season
	name: string;      // the `name` prop of the tick, '' when not given
}
export function finishesSeason(season: number, episode: number, episodes: PlayEpisode[],
	watched: (e: PlayEpisode) => boolean, today: string): boolean;
export function loadSeasonEpisodes(target: PlayTarget, season: number, titleId: number | null): Promise<PlayEpisode[]>;
```

In `plays.svelte.ts`:

```ts
export function onFinishedPlay(listener: (play: FinishedPlay) => void): () => void; // answers the remove function
export function reportFinished(play: FinishedPlay): void; // calls every listener once
```

All five names are exported from `lib/mediafiles/index.ts`. A listener is used, not a prop, because the question is not a parent of the tick: it stands beside the page, and ticks stand in many parts.

`finishesSeason` is true only when all of these hold:
- `season` is 1 or more. Specials never signal.
- `episode` is the highest episode number in `episodes`.
- Every episode in `episodes` is aired (`isAired`). An episode without an air day counts as still to come.
- `watched` is true for every episode in `episodes`.

When `PlayTick` raises it:

| Press | Signal |
|---|---|
| Movie ticked | After the 201 answer |
| Last episode of a season ticked and `finishesSeason` is true | After the 201 answer, with the state that holds the new play |
| Any other episode, also one that completes the season as a gap | None |
| A whole show as one row (`kind` `show`, `episode` 0) | None |
| Untick, Undo, a failed write, `readonly` | None |
| With `ontick` | `ontick` answers `true` (or a promise of `true`) after it saved. `PlayTick` then applies the rows above. `false` or nothing gives no signal |

The signal comes for every person, with or without a linked account. It never comes from an import or from playback on a server, because neither passes through a tick. A listener must accept that the person may press Undo right after it.

`loadSeasonEpisodes` reads `GET /api/v1/metadata/show/{tmdb_id}/seasons/{number}` for a show with a TMDB id, else `GET /api/v1/titles/{title_id}/episodes` filtered to the season. A `ref` show without a `titleId` gives an empty list. A failed read gives an empty list, so there is no signal and the mark stays. `PlayTick` calls it only when it got no `episodes` prop, and only for a season above 0.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the Library show files and the design-system and skill folders exist. Implementation adds the plays module and part, mounts both card paths, adds messages, adds Vitest and Playwright tests and the `plays` project, then updates the design system and code skill. Verification runs check, lint, test, build and e2e, the design-system driver and the citation check.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Library show, season shelf of episode cards: unticked, ticked, ticked from a linked server, not aired (no tick), saving, failed. Phone and desktop.
- The episode list of a show without a TMDB id, with its ticks. Phone and desktop.
- The message with Undo after a tick and after an untick. Phone and desktop.
- A read-only tick, and what a Kid sees on a Library title.

Examples to learn from, in this folder:

- `context/inspiration/phone/Spotify - Marking an episode as finished - 03.webp`: the short finished note and the green tick right after marking
- `context/inspiration/phone/Apple TV - Marking an episode as watched - 01.webp`: Mark as Watched as one plain row on an episode card
- `context/inspiration/desktop/Deezer - Marking as played - 03.webp`: a small played word under the date of a finished row
- `context/inspiration/phone/Spotify - Hiding a song in this playlist - 02.webp`: one short line with Undo after taking something back
- `context/inspiration/desktop/Netflix - Removing an item from my list - 03.webp`: where Undo sits in a desktop message
- `context/inspiration/phone/Netflix - Show detail - 10.webp`: a progress line on the picture beside an icon at the row end
- `context/inspiration/phone/Disney+ - Episodes - 02.webp`: one season as a plain list with one action per row
- `context/inspiration/desktop/Disney+ - Series detail (2) - 01.webp`: seasons in a line above a row of episode cards
- `context/inspiration/desktop/Netflix - Show detail (2) - 05.webp`: numbered desktop rows with room for one state mark
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a clone path without spaces, as review note 001 requires for web builds.

| Command | Expected output |
|---|---|
| `(npm --prefix app/frontend run check)` | No output after the two svelte-check passes and exit 0 |
| `(npm --prefix app/frontend run lint)` | No output and exit 0 |
| `(npm --prefix app/frontend run test)` | Vitest summary with all files passed and exit 0, including `plays.test.ts` |
| `(npm --prefix app/frontend run build)` | Finished build and exit 0 |
| `(npm --prefix app/frontend run e2e -- --project=plays)` | Playwright list shows every test passed and exit 0 |
| `(node design-system/scripts/check.mjs)` | Design check success line and exit 0 |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | exit 0 |

The Playwright spec uses the existing `owner`, `signIn` and fake metadata fixtures from `app/tests/helpers` and `app/tests/mediafiles/library-bulk.spec.ts`. It creates a Library show with episodes through the API, opens `/library/<id>`, and waits for the season cards. Cases cover a tick with today's date, reload, Undo, a second person in a second browser context, watch history off with an own tick, a synced-only hidden row through a routed title state answer, phone width 390, dark mode and `dir="rtl"`. Each test removes the plays it creates through the API.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Node.js with the existing frontend dependencies in `app/frontend/package.json`, Chromium installed once with `npx --prefix app/frontend playwright install chromium`, the design-system scripts from `specs/002-holyarrs-design-system/`, the citation check of the code skill, and the three frontend reference files from `specs/001-holyarrs-code-skill/`. No new package is added.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the tick shows the wrong state, hides a synced play that a later read brings back, breaks a Library show page, or fails check, lint, test or the `plays` e2e project. Revert the phase commit or commits with `git revert <commit>`.

The new files `plays.ts`, `plays.svelte.ts`, `PlayTick.svelte`, `plays.test.ts` and `plays.spec.ts` are deleted. The five upstream edits revert to their 1.4.26 text. The design-system and code skill edits revert with the same commits. No table or migration changes in this phase. Test plays created in a running database can be removed with `DELETE /api/v1/my/plays/{id}` or by reverting the test data. No server play is changed by the tick.
<!-- /ANCHOR:rollback -->

---

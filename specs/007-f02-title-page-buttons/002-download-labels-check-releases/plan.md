---
title: "Implementation Plan: Labelled Download and visible Check releases"
description: "Extract the title hero action row into its own component, add missing-season and release word helpers, label the owned show and unowned movie Download actions, and move Check releases beside Trailer."
trigger_phrases:
  - "download labels check releases plan"
  - "title hero action row plan"
  - "missing seasons label implementation"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: download-labels-check-releases

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 in SvelteKit |
| **Framework** | SvelteKit frontend, existing HolyArrs API |
| **Storage** | None. This phase defines no table and writes no database row directly |
| **Testing** | Vitest for helpers and SSR component tests, Playwright for the `titlebuttons` project |

### Overview
Extract the hero `actions` snippet from `TitlePage.svelte:565-596` and its `askCopyButton` snippet at lines 599 to 603 and `ask4kButton` snippet at lines 604 to 609 into `TitleHeroActions.svelte` so future phases edit the action row without growing the page past the line cap. Add three optional Snippet props to `TitlePage.svelte`: `firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet`, with exact render points, as the only title page places later features fill from route pages. Add `title-download-words.ts`, `TitleDownloadButton.svelte` and one `downloadSeasons` method in `title-owned.svelte.ts` to name missing seasons and call the existing season keep and search routes. Prove the labels, route calls, Check releases placement, member Request and the three snippet places with Vitest and Playwright.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `001/citation-checker-and-final-pass`, `002/maintenance-release-gate` and `005/fork-feature-commands` are done.
- [ ] `wc -l app/frontend/src/lib/discover/TitlePage.svelte` prints `794 app/frontend/src/lib/discover/TitlePage.svelte` before editing.
- [ ] `rg -n 'checkItem|notOwnedMenu|addToLibrary|showOwnedWords' app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/discover/title-library-words.ts` shows the current More item, Add to library labels and show words.
- [ ] `ls 'design-system/pages/title/[kind]/[tmdb]/README.md'` prints the title page README path from the design-system dependency.
- [ ] `ls sk-code--holyarrs/references/recipes` prints the recipes folder from the code skill dependency.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `npm --prefix app/frontend run build`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run e2e -- --project=titlebuttons` exit 0 from the repository root.
- [ ] `(cd app/frontend && node scripts/page-words.mjs)` exits 0.
- [ ] `go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0 from the repository root.
- [ ] Docs updated in this phase: `design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/guides/controls.md`, `design-system/pictures.json` and `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Component composition.

### Key Components
- **`TitleHeroActions.svelte`**: New component that owns the hero action row moved from `TitlePage.svelte:565-596` and the `askCopyButton` snippet at lines 599 to 603 and `ask4kButton` snippet at lines 604 to 609. It renders the owned show `TitleDownloadButton`, the owned non-show action, Watch links, held-better pill, info menu, member Ask actions, allow-again action, Follow button and the unowned More menu. It also takes optional `titleActions?: Snippet` and renders it once at the end of the action row after the existing controls. It receives `d: TitleDetails`, `own: ReturnType<typeof createOwnedTitle>`, `manage: boolean`, `mayAsk: boolean`, `ownedOn`, `upgrade`, `askers`, `titleMenu`, `allowing`, `getMissing`, `oneButton`, `askable`, `kept`, `complete`, `showCopyLines`, `movieLines`, `fourKMovies`, `mayHide`, `notOwnedMenu` and callbacks for open add movie, open add show, open check releases, open ask movie, open ask show, allow again and open title info menu. No new route or table.
- **`title-download-words.ts`**: Pure helpers. `missingSeasons(show: ShowInfo): number[]` returns ascending regular seasons with `number > 0`, `dropped !== true` and `aired > in_library + downloading`, so a season whose missing episodes are all on their way is not named. `missingSeasonLabel(seasons: number[], t): string` returns nothing for an empty list, `Download season {n}` for one season, `Download seasons {from} to {to}` for one contiguous run of two or more seasons, and `Download seasons {list}` for separated runs. `movieDownloadKey(movie: Pick<LookupMovie, 'digital_date' | 'physical_date'>, now?: number): 'download' | 'downloadWhenReleased'` returns `download` when either date parses and is at or before `now`, else `downloadWhenReleased`. It is not used when `upgrade` is true: that action keeps today's `Better copy` words.
- **`TitleDownloadButton.svelte`**: Owned show primary button. It takes `show: ShowInfo`, `manage: boolean`, `ownState: { kind: string, label: string, reason?: string, guarded?: boolean }`, `busy: boolean` and `ondownload: (seasons: number[]) => void`. It also takes `title: string` (the fallback words) and `onfallback: () => void` (today's click). When `manage` is true, `ownState.kind` is not `failed` and `missingSeasonLabel` is not empty, it shows the missing-season label with the download icon and calls `ondownload(missingSeasons(show))`. The parent passes it nothing to download for a never-add title (`manage && !d.neverAdd`). In every other case it renders today's button from `TitlePage.svelte:567` unchanged, including the `Get missing`, `Retry` and `Search now` captions. It uses `ActionButton` with `primary` and `class="title-download"` so the words are visible, and keeps `data-testid="hero-library"`, which `shows.spec.ts`, `app.spec.ts`, `organise.spec.ts` and `music.spec.ts` use.
- **`title-owned.svelte.ts`**: Add `async function downloadSeasons(numbers: number[])`. For each season in ascending order it calls `api.put('/titles/{id}/seasons/{n}', { keep_up_to_date: true })` and then `api.post('/titles/{id}/search', { season: n })`, sets `busyAction = 'download-seasons'` (add that value to the union) and returns at once when it is already set. After the last season it pushes `discover.titleOwned.searchingFor` with body `discover.titlePage.seasonsKept` and `href` `/library/{id}`. When every answer says there is nothing to search, it pushes the `emptySearchKey` words instead, as `ownRun` does. On the first failure it stops, pushes `discover.titleOwned.couldntSearch` with body `discover.titlePage.seasonFailed` (the season number and the server message), and sends nothing for later seasons. It reloads with `loadOwned(o.id)` in both cases. There is no Undo: the season stays kept up to date and the person turns that off on the season in the Library. Return it on the store object.
- **`TitlePage.svelte`**: Keeps `CheckReleasesSheet`, `AddMovieDialog`, `AddShowDialog`, `AskMovieDialog` and `AskShowDialog`. Passes a `checkReleases` callback that sets `checkOpen = true` for a movie and opens `addShow.open(show, { choose: true })` for a show. Removes `checkItem` from `notOwnedMenu`, leaving only the optional separator and `hideItem`. Adds `oncheckreleases` to `TitleHeroActions`. Adds optional Snippet props `firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet`, each rendered only when supplied, and keeps the page at 800 lines or less. `firstScore` renders first in both score areas with argument `'tiles'` in the facts score row at `TitlePage.svelte:629-636` and `'list'` in the About ratings card at `TitlePage.svelte:691-696`, before TMDB and outside scores and also when no other score exists. The facts score row renders `firstScore` outside the `<a class="top-scores" href="#ratings">` anchor at `TitlePage.svelte:634`, and the anchor wraps only the non-interactive `TitleScores` display. The About ratings card renders when `allScores.length > 0 || firstScore`, so a signed-in route that supplies `firstScore` shows the card even when `allScores` is empty. `titleActions` passes to `TitleHeroActions.svelte` and renders once at the end of the hero action row after the existing controls. `titleExtras` renders once directly after the `TitleHero` block at `TitlePage.svelte:597` and before the owned tabs, side details and season rows. A missing prop leaves the current output unchanged. Later features pass content into these props from `routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/+page.svelte`; `lib/discover` imports nothing from a later module.
- **Hero facts and score tiles**: `title-facts.ts` builds the facts line from `TitleDetails` and the rich info (`countryName`, `statusWord`, network). The hero facts line of a show reads year, country, status, network and `{n} seasons, {m} episodes` (aired regular episodes, worded `{m} aired episodes` when more are still to come), and that of a movie reads year, run time and `In cinemas` while it is in cinemas only. Genres show as chips and the tagline stays. On phone the facts may take two lines. A movie's phone facts line ends with its IMDb score. The score row draws tiles: the `firstScore` content (feature 7 puts the `Rate` tile there), then a `HolyArrs reviews` tile with a ring from the score of the existing ratings and reviews answer, linking to that shelf, or a dashed `No reviews yet` tile when it has none, then the outside ratings such as IMDb and Rotten Tomatoes.
- **Action row and `TitleHero.svelte`**: The action row reads Download, Check releases, Trailer, a divider, then the watched, lists and favourite controls of phases 006 and 008 and `titleActions`. A movie that is not out yet puts Mark watched, lists and favourite on a row of their own under Download, Check releases and Trailer. `TitleHero.svelte` draws Trailer after the actions today, so it gets an optional `afterTrailer` Snippet for the part after the divider. The divider shows only when that part has content. Remove the `trailerFirst` prop, the `lead` Trailer button and the `.ui-act.primary.lead` rule from `TitleHero.svelte`.
- **Phone order (at 767px and narrower)**: as in `t-show-p` and `t-movie-p`: facts, score tiles (one row that scrolls sideways, never wrapping), the progress card or release card of later phases, then one row with Mark watched, lists and the heart, then one row with Check releases and Trailer at equal width. Phase 009 puts Download in a bottom bar; until then Download is a full-width button above those two rows. The divider is hidden on phone. The DOM order stays Download, Check releases, Trailer, watched, lists, favourite, so keyboard and screen reader order matches the desktop; move the rows with CSS `order` only where the picture differs, and only between whole rows.
- **Keyboard and screen reader**: every button is a native button reached with Tab in DOM order. A busy button has `aria-busy="true"`, stays focusable and ignores presses. The visible words are the accessible name, except that a Download season button adds the title name (`Download seasons 4 to 6 of {name}`, key `discover.titlePage.downloadSeasonsOf`).
- **Loading and errors**: the row renders when the title details are there. Check releases shows as soon as `manage` is true and the lookup movie or show is in the details; the add dialogs already wait for folders and Pick rules and offer retry (`choicesFailed`). Offline, a press fails with the toasts above and nothing changes.
- **What shaped this**: the concept pictures `t-show-d`, `t-show-p`, `t-movie-d` and `t-movie-p`. From inspiration: a season download that says how much it covers before it starts (Disney+, downloading a series), taken here as a button label that names the seasons, with no extra question.
- **Moved tests**: `leaving-badge-place.test.ts` looks for `<TitleInfoMenu titleId=` in `TitlePage.svelte`, and `app/tests/discover/check-releases.spec.ts` opens Check releases from More actions. Both change with the move: the unit test reads `TitleHeroActions.svelte` for the shared title page, and the e2e spec presses the visible button.
- **Message file `app/frontend/src/lib/core/i18n/messages/en/discover.json`**: Add `discover.titlePage.download` `Download`, `discover.titlePage.downloadWhenReleased` `Download when released`, `discover.titlePage.downloadSeason` `Download season {n}`, `discover.titlePage.downloadSeasonsRange` `Download seasons {from} to {to}` and `discover.titlePage.downloadSeasonsList` `Download seasons {list}`, `discover.titlePage.seasonsKept` `New episodes of these seasons are downloaded too.` and `discover.titlePage.seasonFailed` `Season {n}: {why}`. `{list}` joins the numbers with commas and `and` before the last, built with `Intl.ListFormat` in the app's language. Reuse `discover.titleOwned.checkReleases` `Check releases` for the visible action and `discover.titleOwned.searchingFor` and `discover.titleOwned.couldntSearch` for toasts.
- **`index.ts`**: Export `TitleHeroActions`, `TitleDownloadButton`, `missingSeasons`, `missingSeasonLabel` and `movieDownloadKey`.

### Data and Route Contract
New tables and columns: None. This phase reads existing `TitleView.show.seasons` (`SeasonSummary[]`) from `GET /api/v1/titles/{id}` and existing `LookupMovie` dates from `GET /api/v1/metadata/movie/{tmdb_id}`. No migration, no table, no route, no permission entry, no scope entry and no part owner entry is added.

| Route method and path | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|
| `PUT /api/v1/titles/{id}/seasons/{number}` | `keep_up_to_date: true` boolean. Optional `other_names` not sent here. | `SeasonSummary`: `number`, `name`, `keep_up_to_date`, `episodes`, `aired`, `in_library`, `missing`, `not_out_yet` and other season counts | `PermManageLibrary` at `app/backend/internal/accounts/scopes.go:386` | `write` by non-GET default in `scope_routes.go:250-260` | `shows` at `app/backend/internal/core/parts/table.go:717` | Kid lacks `manage_library`, so the gate answers 403. `KidGate` answers 404 above the Kid limit for `/titles/{id}` routes at `mediafiles/kid.go:381-384` |
| `POST /api/v1/titles/{id}/search` | `season: number` integer. For release listing `choose: false`. Optional `version_id`, `slot_id`, `item_id`, `words` not sent by this phase | HTTP 202 `{ "job_ids": number[], "imports_again": number }` | `PermManageLibrary` at `scopes.go:442` | `write` | `ByTitle` at `parts/table.go:621` | Kid lacks `manage_library`, so 403. `KidGate` 404 above limit |
| `GET /api/v1/titles/{id}` | None | `TitleView`, including `show.seasons: SeasonSummary[]` | `NeedSignedIn` at `scopes.go:203` | `read`, listed in `ReadRoutes` at `scope_routes.go:326` | `ByTitle` at `parts/table.go:614` | `KidGate` answers 404 for a title above the Kid limit |
| `GET /api/v1/titles/{id}/releases?season={n}` | Query `season`, `limit`, `offset` used by the existing release sheet | `ReleasePage` with `releases`, `total`, `limit`, `offset`, `running_job_ids`, `sources`, `rules_changed`, `last_search` | `PermManageLibrary` at `scopes.go:444` | `read`, listed in `ReadRoutes` at `scope_routes.go:327` | `ByTitle` at `parts/table.go:622` | Kid lacks `manage_library`, so 403. `KidGate` 404 above limit |

### Message Files
- `app/frontend/src/lib/core/i18n/messages/en/discover.json` is the only message file changed. Other languages are generated from this file by the existing language pack scripts. No other JSON message file is changed.

### Upstream Files and Newer Release Move
Upstream files edited in this phase: `app/frontend/src/lib/discover/TitlePage.svelte`, `app/frontend/src/lib/discover/title-owned.svelte.ts`, `app/frontend/src/lib/discover/index.ts`, `app/frontend/src/lib/core/i18n/messages/en/discover.json`, `app/frontend/src/lib/discover/choose-release-button.test.ts`, `app/frontend/src/lib/mediafiles/leaving-badge-place.test.ts`, `app/frontend/src/lib/ui/TitleHero.svelte`, `app/tests/discover/check-releases.spec.ts` and `app/frontend/playwright.config.ts`. New files are ours: `TitleHeroActions.svelte`, `TitleDownloadButton.svelte`, `title-download-words.ts`, their tests, the e2e spec and the design-system and skill docs.

On a move to a newer release, `fork/repin.sh` rebases `sofa-time` and stops on any conflict. Solve a conflict in each edited upstream file by taking the new release file as the base and reapplying the small fork change on top. For `TitlePage.svelte`, move the new release's actions snippet and ask helper snippets into `TitleHeroActions.svelte`, re-add the `TitlePage` props including `firstScore`, `titleActions` and `titleExtras` with their exact snippet signatures, render points, About card guard and `#ratings` anchor rule, and remove the check item from `notOwnedMenu` again, then check `wc -l` stays at 800 or less. For `discover.json`, keep the release keys and re-add our keys. For `TitleHero.svelte`, re-add `afterTrailer` and check that the newer release has no other caller of `trailerFirst` before removing it again. For `title-owned.svelte.ts`, re-add `downloadSeasons`. For `index.ts`, re-add the exports. For `playwright.config.ts`, add the `titlebuttons` project to the new project list. For `choose-release-button.test.ts`, apply the updated Check releases assertions if the release still has that test. Run all phase checks again after the rebase.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- Show title page, owned: facts line, score tiles with and without reviews, the action row with Download naming the missing seasons, and with nothing missing. Phone and desktop.
- Movie title page, not owned: Download, Download when released and Check releases, and a movie not out yet. Phone and desktop.
- Member and Kid views, the busy and failed Download states, and the page while loading.

Examples to learn from, in this folder:

- `context/inspiration/phone/Google TV - Movie detail - 04.webp`: one main button, a download button and a row of small actions
- `context/inspiration/phone/HBO Max - Movie detail - 03.webp`: two full width buttons that show both states at once
- `context/inspiration/phone/Hulu - Movie detail (2) - 02.webp`: labelled actions under the main button
- `context/inspiration/phone/Apple TV - Movie detail (Home) - 02.webp`: a title not out yet keeps its place and says when
- `context/inspiration/phone/IMDb - Movie detail - 05.webp`: scores as tiles above cast
- `context/inspiration/desktop/Disney+ - Movie detail - 01.webp`: Play, Trailer and add in one desktop row
- `context/inspiration/desktop/HBO Max - Movie detail - 02.webp`: full width art with title, facts and actions on desktop
- `context/inspiration/phone/Prime Video - TV series detail - 02.webp`: a download button that names the season it gets
- `context/inspiration/phone/HBO Max - Show detail - 06.webp`: the order of resume, secondary actions and episodes
- `context/inspiration/desktop/Prime Video - TV shows detail - 02.webp`: one desktop row of actions under the title
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run commands from the root of the repository. Use a checkout path without spaces, because `app/frontend/scripts/precompress.mjs` and `server-words` read an encoded path and fail on a path with a space. The commands are:

- `npm --prefix app/frontend run build`, which also runs `check-words.mjs` and `precompress.mjs`.
- `npm --prefix app/frontend run check`.
- `npm --prefix app/frontend run lint`.
- `npm --prefix app/frontend run test`.
- `npm --prefix app/frontend run e2e -- --project=titlebuttons`.
- `npm --prefix app/frontend run e2e -- --project=checkreleases`.
- `npm --prefix app/frontend run e2e -- --project=checkreleases-phone`.
- `(cd app/frontend && node scripts/page-words.mjs)`.
- `go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap`, using the `structure` tag as the HolyArrs docs require.
- `node design-system/scripts/check.mjs`.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` from the root of the repository.

Full Go tests are not needed because this phase changes no Go file. When a later related change does touch Go, use `make test` with its 25 minute limit instead of a bare `go test ./...`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate` are done (shared decisions section 7.78).
- `005/fork-feature-commands` is done (shared decision 117).
- Node and npm from the existing HolyArrs frontend workspace.
- Existing Playwright setup and the `setup` project in `app/frontend/playwright.config.ts`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the frontend recipe format.
- `specs/002-holyarrs-design-system/` pages `005-capture-screenshots`, `010-icons-guides-front-pages` and `011-page-docs-main` for page docs, pictures and controls guide.
- No new npm package, Go package, database table or route.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the extracted hero row changes an existing button state, a missing-season label is wrong, Check releases opens the wrong dialog, or a member sees a manager action. Revert the phase commit on `sofa-time` with `git revert <commit>`. The phase has no migration and no server state, so revert removes the new files and restores `TitlePage.svelte`, the message file, the test and Playwright config. Re-run the frontend build, tests and structure check on the reverted tree.
<!-- /ANCHOR:rollback -->

---

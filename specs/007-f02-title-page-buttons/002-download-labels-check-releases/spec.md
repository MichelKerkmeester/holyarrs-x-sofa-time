---
title: "Feature Specification: Labelled Download and visible Check releases"
description: "Name the missing seasons on the owned show Download button, label unowned movie actions Download or Download when released, and show Check releases beside Trailer for managers while members keep Request."
trigger_phrases:
  - "title page download label"
  - "download missing seasons"
  - "check releases beside trailer"
  - "download when released"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 2: download-labels-check-releases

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
| **Phase** | 2 of 11 |
| **Predecessor** | 001-research-title-page-buttons |
| **Successor** | 003-movie-download-add-sheet |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the frontend build and tests exit 0, and `node design-system/scripts/check.mjs` exits 0 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 2** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Change only the frontend title page hero actions and their words. Move the hero actions snippet out of `TitlePage.svelte` into `TitleHeroActions.svelte`. Add the missing-season show Download label, the unowned movie Download label and the visible Check releases action. Keep member Request and the existing owned states unchanged. Do not add tables, routes, permissions, scopes, part owners or server code.

**Dependencies**:
- `001/citation-checker-and-final-pass` and `002/maintenance-release-gate`, which every first build phase waits for (shared decisions section 7.78).
- `005/fork-feature-commands`, because the command line program is groundwork too (shared decision 117).
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the frontend component recipe and the rule that the code skill changes with the screen, in the same commit.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page README shape.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for the title page pictures and `pictures.json`.
- `specs/002-holyarrs-design-system/010-icons-guides-front-pages/` for `design-system/guides/controls.md`.
- The feature 1, 4 and 8 tables and routes are not used by this phase. Feature 2 defines no table.

**Deliverables**:
- `TitleHeroActions.svelte` with the extracted hero actions row and its ask helper snippets, leaving `TitlePage.svelte` under the 800-line cap.
- Optional `firstScore`, `titleActions` and `titleExtras` Snippet props on `TitlePage.svelte` with their exact types and render points, as the only extra places later features fill from their route pages.
- `title-download-words.ts` with missing season and movie release word helpers.
- `TitleDownloadButton.svelte` for the owned show Download label and the per-season requests.
- Visible Check releases for unowned movies and shows beside Trailer, removed from More.
- Updated `discover.json` words, unit tests, Playwright project `titlebuttons`, design-system title page docs and pictures, and the general UI part recipe of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The show title page button says `In library`, `N of M episodes` or `Not downloaded yet` and never names the seasons that are missing. An unowned movie shows a round plus button with only a hover caption `Add to library`, and Check releases sits inside the More menu for owners and admins while members already see Request.

### Purpose
Make the hero row say in words what each click does: Download the named missing seasons for an owned show, Download or Download when released for an unowned movie, and a visible Check releases action beside Trailer for managers, with member Request in the same slot.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ wc -l app/frontend/src/lib/discover/TitlePage.svelte
     794 app/frontend/src/lib/discover/TitlePage.svelte
$ rg -n 'snippet actions|hero-library|checkItem|notOwnedMenu|addToLibrary|showOwnedWords' app/frontend/src/lib/discover/TitlePage.svelte app/frontend/src/lib/discover/title-library-words.ts
app/frontend/src/lib/discover/title-library-words.ts:120:export function showOwnedWords(sh: ShowInfo): { kind: 'have' | 'missing'; label: string } {
app/frontend/src/lib/discover/TitlePage.svelte:303:	const checkItem = $derived.by((): MenuItem | null => {
app/frontend/src/lib/discover/TitlePage.svelte:310:	const notOwnedMenu = $derived<MenuItem[]>([...(checkItem ? [checkItem] : []), ...(checkItem && mayHide ? [{ kind: 'separator' as const }] : []), ...(mayHide ? [hideItem] : [])]);
app/frontend/src/lib/discover/TitlePage.svelte:565:			{#snippet actions()}
app/frontend/src/lib/discover/TitlePage.svelte:567:					<ActionButton icon={getMissing ? 'search' : ownState.kind === 'have' ? 'check' : ownState.kind === 'failed' ? 'refresh' : ownState.kind === 'downloading' ? 'download' : 'search'} label={ownState.label} caption={getMissing ? t('discover.titlePage.getMissing') : ownState.kind === 'failed' && manage ? t('discover.titlePage.retry') : ownState.kind === 'missing' && manage && !ownState.guarded ? t('discover.titlePage.searchNow') : ownState.label} primary={ownState.kind !== 'have' || getMissing} onclick={() => (manage && (getMissing || ownState.kind === 'failed' || (ownState.kind === 'missing' && !ownState.guarded)) ? own.ownRun('search') : own.setTab('library'))} data-testid="hero-library" />
app/frontend/src/lib/discover/TitlePage.svelte:580:						<ActionButton icon="plus" label={upgrade ? t('discover.titlePage.getBetterCopyOf', { name: d.name }) : t('discover.titlePage.addToTheLibrary', { name: d.name })} caption={upgrade ? t('discover.titlePage.betterCopy') : t('discover.titlePage.addToLibrary')} onclick={() => addMovie?.open(d.movie as LookupMovie, { upgrade })} />
app/frontend/src/lib/discover/TitlePage.svelte:582:						<ActionButton icon="plus" label={upgrade ? t('discover.titlePage.getBetterCopyOf', { name: d.name }) : t('discover.titlePage.addToTheLibrary', { name: d.name })} caption={upgrade ? t('discover.titlePage.betterCopy') : t('discover.titlePage.addToLibrary')} onclick={() => addShow?.open(d.show as LookupShow, { upgrade })} />
app/frontend/src/lib/discover/TitlePage.svelte:595:				{#if !owned && notOwnedMenu.length}<ActionMenu label={t('discover.titlePage.moreActions')} caption={t('discover.titlePage.more')} icon="more" items={notOwnedMenu} />{/if}
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Extract the hero `actions` snippet from `TitlePage.svelte:565-596` and its `askCopyButton` snippet at lines 599 to 603 and `ask4kButton` snippet at lines 604 to 609 into `TitleHeroActions.svelte`, with the same props and behavior.
- Add three optional Snippet props to `TitlePage.svelte` with these exact signatures: `firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet`. `firstScore` renders first in both score areas, with argument `'tiles'` in the facts score row and `'list'` in the About ratings card, before TMDB and outside scores and also when no other score exists. The facts score row renders `firstScore` outside the `<a class="top-scores" href="#ratings">` anchor at `TitlePage.svelte:634`, so the anchor wraps only the non-interactive score display and a press on the score does not follow `#ratings`. The About ratings card renders when `allScores.length > 0 || firstScore`, so a signed-in route that supplies `firstScore` shows the card even when `allScores` is empty. `titleActions` renders once at the end of the title hero action row after the existing action controls, through `TitleHeroActions.svelte`. `titleExtras` renders once directly after the `TitleHero` block at `TitlePage.svelte:597` and before the owned tabs, side details and season rows. Each place renders only when supplied, and a missing prop leaves the current output unchanged. Later features pass content from `routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/+page.svelte`, so `lib/discover` imports nothing from a later module.
- Add `title-download-words.ts` helpers that derive missing seasons from `ShowInfo.seasons` and pick Download or Download when released from `LookupMovie` dates.
- Add `TitleDownloadButton.svelte` and a `downloadSeasons` method in `title-owned.svelte.ts` so an owned show Download names the missing seasons and runs `PUT /titles/{id}/seasons/{n}` then `POST /titles/{id}/search` for each.
- Label the unowned movie manager action Download or Download when released and keep opening `AddMovieDialog`.
- Show Check releases as a visible secondary pill beside Trailer for unowned movies and shows when the person has `manage_library`, and remove it from More.
- The hero facts line of a show reads year, country, status, network and `{n} seasons, {m} episodes` (aired regular episodes, worded `{m} aired episodes` when more are still to come), and that of a movie reads year, run time and `In cinemas` while it is in cinemas only. Genres show as chips and the tagline stays. On phone the facts may take two lines. A movie's phone facts line ends with its IMDb score.
- The score row draws tiles: the `firstScore` content (feature 7 puts the `Rate` tile there), then a `HolyArrs reviews` tile with a ring from the score of the existing ratings and reviews answer, linking to that shelf, or a dashed `No reviews yet` tile when it has none, then the outside ratings such as IMDb and Rotten Tomatoes.
- The action row reads Download, Check releases, Trailer, a divider, then the watched, lists and favourite controls of phases 006 and 008 and `titleActions`. A movie that is not out yet puts Mark watched, lists and favourite on a row of their own under Download, Check releases and Trailer. `TitleHero.svelte` draws Trailer after the actions today, so it gets an optional `afterTrailer` Snippet for the part after the divider. The divider shows only when that part has content.
- `leaving-badge-place.test.ts` looks for `<TitleInfoMenu titleId=` in `TitlePage.svelte`, and `app/tests/discover/check-releases.spec.ts` opens Check releases from More actions. Both change with the move: the unit test reads `TitleHeroActions.svelte` for the shared title page, and the e2e spec presses the visible button.
- Keep member Request in the same first action slot. When no season is missing, the owned show button keeps today's words, icon and click for every state.
- The hero row order is Download, Check releases, Trailer. `TitlePage.svelte` passes `trailerFirst` today, which draws Trailer first and as the primary button for a manager on an unowned title. Remove that prop, and remove `trailerFirst` with its `lead` button from `TitleHero.svelte`, since no other caller passes it.
- The Download button (owned show, unowned movie, unowned show) is filled with the accent, as the pictures show: `background: var(--accent-fill)`, `color: var(--text-on-red)`, hover `--accent-fill-hover`, through a `title-download` class on `ActionButton`. Every other button in the row is not filled.

### Out of Scope
- Movie five-state CTA, one-tap add sheet with Quality, Start looking and Undo, and Save to device - owned by `../003-movie-download-add-sheet/`.
- Season cards, dots menu and episode rows - owned by `../004-season-cards-episode-rows/`.
- Watched progress, Mark watched, episode ticks, lists button and favourite heart - owned by later phases and topics.
- Owned title `Search now` and `Choose a release` wording - kept in More in this phase.
- Backend code, tables, routes, permissions, scopes, part owners and generated API files - none change in this phase.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Create | Extract the hero actions row and ask helper snippets from `TitlePage.svelte`. |
| `app/frontend/src/lib/discover/TitleDownloadButton.svelte` | Create | Owned show Download button with missing-season label and per-season requests. |
| `app/frontend/src/lib/discover/title-download-words.ts` | Create | Missing-season list, season range words and movie release word helpers. |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Use `TitleHeroActions`, remove `checkItem` from `notOwnedMenu`, pass callbacks, add the optional `firstScore`, `titleActions` and `titleExtras` snippet props and keep under 800 lines. |
| `app/frontend/src/lib/discover/title-owned.svelte.ts` | Modify | Add `downloadSeasons(numbers)` that turns on keep and starts each season search, then reloads. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `TitleHeroActions`, `TitleDownloadButton` and the new title download helpers and types. |
| `app/frontend/src/lib/discover/TitleDownloadButton.test.ts` | Create | Unit and SSR tests for the owned show Download states and click requests. |
| `app/frontend/src/lib/discover/title-download-words.test.ts` | Create | Unit tests for missing seasons, range words and movie release words. |
| `app/frontend/src/lib/discover/TitleHeroActions.test.ts` | Create | SSR tests for Download, Download when released, visible Check releases and member Request. |
| `app/frontend/src/lib/discover/choose-release-button.test.ts` | Modify | Move its Check releases assertions from More to the visible hero action. |
| `app/frontend/src/lib/mediafiles/leaving-badge-place.test.ts` | Modify | Look for the title menu in `TitleHeroActions.svelte`. |
| `app/tests/discover/check-releases.spec.ts` | Modify | Open Check releases with the visible button. |
| `app/frontend/src/lib/ui/TitleHero.svelte` | Modify | Add the optional `afterTrailer` place and remove `trailerFirst`. |
| `app/frontend/src/lib/discover/title-facts.ts` | Create | Words for the hero facts line. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Add Download, Download when released and missing-season label keys. |
| `app/tests/discover/title-page-buttons.spec.ts` | Create | Playwright checks for the show Download label, movie label, Check releases and member Request. |
| `app/frontend/playwright.config.ts` | Modify | Register the `titlebuttons` Playwright project. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Document the new hero labels, Check releases placement and member Request. |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Recapture the four title page pictures for light, dark, desktop and phone. |
| `design-system/pictures.json` | Modify | Update source and image hashes for the recaptured title page pictures. |
| `design-system/guides/controls.md` | Modify | Record the labelled Download and Check releases button rules. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the title action row, label and title button patterns to the general UI part recipe. |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Note the `titlebuttons` project, `page-words.mjs` and structure check commands. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `TitleHeroActions.svelte` renders the extracted hero action row, the ask copy and 4K snippets, and `TitlePage.svelte` passes the same props and callbacks with no behavior change. | `wc -l app/frontend/src/lib/discover/TitlePage.svelte` prints 800 or less. `npm --prefix app/frontend run test -- src/lib/discover/TitleHeroActions.test.ts` exits 0. |
| REQ-002 | `missingSeasons(show)` returns sorted regular seasons where `number > 0`, `dropped` is not true and `aired > in_library`. The label is `Download season 6` for one season, `Download seasons 4 to 6` for one contiguous run of two or more seasons, and `Download seasons 1, 2 and 4` for separated runs. | `npm --prefix app/frontend run test -- src/lib/discover/title-download-words.test.ts` exits 0 and covers one, contiguous two, contiguous three, separated and specials-only cases. |
| REQ-003 | The owned show primary button uses `TitleDownloadButton`. When `owned.show` has missing seasons, the title is not never-add, no episode has failed and the person has `manage_library`, the label uses `missingSeasons` (also while another season is downloading) and a click calls `PUT /api/v1/titles/{id}/seasons/{n}` with `{"keep_up_to_date": true}` then `POST /api/v1/titles/{id}/search` with `{"season": n}` for each missing season in ascending order. The button is busy while requests run and reloads the title record. A failed call stops the run, names that season in the toast and leaves the earlier seasons started. It keeps `data-testid="hero-library"`. | `npm --prefix app/frontend run test -- src/lib/discover/TitleDownloadButton.test.ts` exits 0. The test asserts both calls, their order and the bodies for a three-season case. |
| REQ-004 | For an unowned movie, the manager action uses the caption `Download` when the movie has a digital or physical date at or before now and `Download when released` when it has no digital or physical date or the earliest one is in the future. The click still opens `AddMovieDialog` with `{ upgrade }`. When `upgrade` is true (a media server copy can be bettered), the action keeps today's `Better copy` words and the full dialog, for movies and shows. | `npm --prefix app/frontend run test -- src/lib/discover/title-download-words.test.ts` exits 0 and covers no dates, past digital date, future physical date and past physical date. |
| REQ-005 | For an unowned movie or show that is not never-add, a manager sees a visible secondary `Check releases` pill beside Trailer when `manage_library` is held. Movie opens `CheckReleasesSheet`, show opens `AddShowDialog` in choose mode. Check releases is not in `notOwnedMenu`. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0 and checks the visible button, the missing More entry and both dialog opens. `rg -n 'discover.titleOwned.checkReleases' app/frontend/src/lib/discover/TitlePage.svelte` prints no line in `notOwnedMenu`. |
| REQ-006 | Members without `manage_library` keep Request in the same first action slot for unowned movies and shows, and no Download or Check releases action appears for them. With no missing season, owned downloading, failed and complete states keep their current words and icons. A failed show keeps `Retry` even with missing seasons. | `npm --prefix app/frontend run test -- src/lib/discover/TitleHeroActions.test.ts` exits 0 and `npm --prefix app/frontend run e2e -- --project=titlebuttons` exits 0. |
| REQ-014 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Every new label lives in `app/frontend/src/lib/core/i18n/messages/en/discover.json` with no banned words, and all controls use logical CSS properties, existing tokens, visible focus and touch targets. | `npm --prefix app/frontend run build` exits 0, `(cd app/frontend && node scripts/page-words.mjs)` exits 0, and `npm --prefix app/frontend run lint` exits 0. |
| REQ-008 | The title page design-system README, pictures, `pictures.json`, controls guide and the general UI part recipe of the code skill are updated in the same change as the screen and rule change. | `node design-system/scripts/check.mjs` exits 0 and `rg -n 'Download season' 'design-system/pages/title/[kind]/[tmdb]/README.md' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` prints matching lines in both files. |
| REQ-009 | The structure check keeps every Svelte, TS and Go file within the 800-line cap and the citation check passes. | `go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap` exits 0 from the repository root. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 from the root of the repository. |
| REQ-011 | The hero facts line of a show reads year, country, status, network and `{n} seasons, {m} episodes` (aired regular episodes, worded `{m} aired episodes` when more are still to come), and that of a movie reads year, run time and `In cinemas` while it is in cinemas only. Genres show as chips and the tagline stays. On phone the facts may take two lines. A movie's phone facts line ends with its IMDb score. The score row draws tiles: the `firstScore` content (feature 7 puts the `Rate` tile there), then a `HolyArrs reviews` tile with a ring from the score of the existing ratings and reviews answer, linking to that shelf, or a dashed `No reviews yet` tile when it has none, then the outside ratings such as IMDb and Rotten Tomatoes. | `npm --prefix app/frontend run e2e -- --project=titlebuttons` checks the facts line, the genre chips and the score tiles of a show and of a movie with no reviews. |
| REQ-012 | The action row reads Download, Check releases, Trailer, a divider, then the watched, lists and favourite controls of phases 006 and 008 and `titleActions`. A movie that is not out yet puts Mark watched, lists and favourite on a row of their own under Download, Check releases and Trailer. `TitleHero.svelte` draws Trailer after the actions today, so it gets an optional `afterTrailer` Snippet for the part after the divider. The divider shows only when that part has content. | The e2e spec checks the order Download, Check releases, Trailer for a manager. |
| REQ-013 | `leaving-badge-place.test.ts` looks for `<TitleInfoMenu titleId=` in `TitlePage.svelte`, and `app/tests/discover/check-releases.spec.ts` opens Check releases from More actions. Both change with the move: the unit test reads `TitleHeroActions.svelte` for the shared title page, and the e2e spec presses the visible button. | `npm --prefix app/frontend run test` exits 0, and `npm --prefix app/frontend run e2e -- --project=checkreleases` and `--project=checkreleases-phone` exit 0. |
| REQ-010 | `TitlePage.svelte` accepts `firstScore?: Snippet<['chips' \| 'tiles' \| 'list' \| 'mono']>`, `titleActions?: Snippet` and `titleExtras?: Snippet`. `firstScore` renders first in the facts score row with `'tiles'`, outside the `#ratings` anchor, and first in the About ratings card with `'list'`, before TMDB and outside scores, also when no other score exists. The About ratings card renders when `allScores.length > 0 \|\| firstScore`. `titleActions` renders once at the end of the hero action row after the existing controls through `TitleHeroActions.svelte`. `titleExtras` renders once directly after the `TitleHero` block and before the owned tabs, side details and season rows. Each place renders only when supplied and signed-out output stays unchanged. These are the only snippet places later features use on the title page, and `lib/discover` imports nothing from a later module. | `rg -n -e 'firstScore\?: Snippet' -e 'titleActions\?: Snippet' -e 'titleExtras\?: Snippet' -e "firstScore\?\.\('tiles'\)" -e "firstScore\?\.\('list'\)" app/frontend/src/lib/discover/TitlePage.svelte` prints the three prop signatures and both render calls, `rg -n -e 'allScores\.length \|\| firstScore' app/frontend/src/lib/discover/TitlePage.svelte` prints one line, and `npm --prefix app/frontend run test -- src/lib/discover/TitleHeroActions.test.ts` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: With a show missing seasons 4, 5 and 6, the owned show Download button reads `Download seasons 4 to 6` and one click runs `PUT seasons/4`, `POST search season 4`, and the same pair for 5 and 6.
- **SC-002**: With an unowned movie that has no digital or physical date, the manager button reads `Download when released`. With a digital date in the past it reads `Download`.
- **SC-003**: An unowned movie or show shows `Check releases` beside Trailer for a manager, not in More, and a member sees Request in that place.
- **SC-004**: `wc -l app/frontend/src/lib/discover/TitlePage.svelte` prints 800 or less and `go test -tags structure ./app/backend/tools/structurecheck -run TestFileSizeCap` exits 0.
- **SC-005**: `npm --prefix app/frontend run build`, `check`, `lint`, `test` and `e2e -- --project=titlebuttons` all exit 0.
- **SC-007**: With season 3 downloading and seasons 4 to 6 missing, the button reads `Download seasons 4 to 6`. When the search for season 5 fails, season 6 is not sent and the toast names season 5.
- **SC-006**: `TitlePage.svelte` exposes `firstScore` with its score row variant argument and plain `titleActions` and `titleExtras` Snippet props, renders `firstScore` in both score areas first and also with no other score, shows the About ratings card when a route supplies `firstScore`, and keeps the `#ratings` anchor around only non-interactive scores.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/007-frontend-recipes/` and `specs/002-holyarrs-design-system/011-page-docs-main/` | Med | Land those folders first. Use their README shape, recipe and check commands. Do not create a second design-system shape. |
| Risk | `TitlePage.svelte` starts at 794 lines against the 800-line cap | High | Move the whole actions snippet and the ask helper snippets into `TitleHeroActions.svelte`. Verify the line count with `wc -l` and `TestFileSizeCap` after the move. |
| Risk | Moving the actions snippet changes a button condition or callback | Med | Pass the existing values and callbacks as props. Keep the existing `data-testid` values. Cover both owned and unowned branches in SSR tests and e2e. |
| Risk | Several season searches start at once on a two-worker pool | Med | Run the missing season pair one season at a time in ascending order, disable the button while busy, and rely on the existing job dedupe keys. |
| Risk | A movie with only a past cinema date and no digital or disc date is treated as released | Med | Define released as a digital or physical date at or before now. Test the cinema-only case. |
| Risk | The frontend build fails on a checkout path with a space | Med | Run build and checks from a clone on a path without spaces until `precompress.mjs` and `server-words` are repaired. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which seasons count as missing when keep up to date is off? Decision: every regular season not dropped with `aired > in_library`, specials excluded.
- Does Check releases move out of More for owned titles too? Decision: no in this phase. Owned titles keep `Search now` and `Choose a release` in More.
- Which gate does the unowned movie `Download when released` action use? Decision: keep the current `AddMovieDialog` gate default in this phase. The one-tap add and the sheet with Quality, Start looking and Undo belong to `../003-movie-download-add-sheet/`.
- Which score is `HolyArrs reviews`? Decision: the score HolyArrs already shows on its ratings and reviews shelf. Only the Trakt source gives a score today, so without it the tile reads `No reviews yet`. The owner may rename the tile.
- Does Download season turn on keep up to date before searching? Decision: yes, `PUT seasons/{n}` sends `{"keep_up_to_date": true}` before `POST search`.
- Which count of files is compared with `aired`? Decision: this phase compares `in_library`, the only field that exists when it is built. Phase `007/aired-count-everywhere` changes the comparison to `aired_in_library`, so a file of an unaired episode cannot hide a missing one.
<!-- /ANCHOR:questions -->

---

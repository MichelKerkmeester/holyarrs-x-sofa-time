# Iteration 3: Feature dependencies, smallest useful version and concept screen map

## Focus
Round 3 of 5: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

Selected interpretation: name dependencies in both directions with exact owner tables and APIs; prove or correct the concept's "smallest useful version needs no backend change" claim against 1.4.22; and map all 13 screen headings (26 shots) of `feature-02.md` to phases, components, data/API calls and acceptance checks. Where the concept wording conflicts with 1.4.22, record the narrower interpretation and defer the rest.

## Actions Taken
- Re-read state files (`deep-research-config.json`, last rows of `deep-research-state.jsonl`, strategy, registry) and `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-02.md`.
- Read the other concept files for title-page and watched-mark links: `feature-01.md`, `feature-03.md`, `feature-04.md`, `feature-05.md`, `feature-06.md`, `feature-07.md`, `feature-08.md`, `feature-09.md`, `feature-10.md`.
- Opened the 1.4.22 title-page and action code: `TitlePage.svelte`, `title-owned.svelte.ts`, `title-library-words.ts`, `ActionButton.svelte`, `TitleHero.svelte`, `SeasonFolds.svelte`, `EpisodeList.svelte`, `ShowPage.svelte`, `AddMovieDialog.svelte`, `core/types.ts`, `metadata/title-details.ts`, and the `/library/[id]` route file.
- Counted and matched all 26 `t-*.jpg` shots under `specs/context/holyarrs/concept/shots/` to the 13 headings in `feature-02.md`.
- Reused groundwork rules from `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md` and `build-test-repin/research.md` instead of deriving module, test and repin rules again.

## Findings
1. **Feature 2 needs features 1, 4 and 8, and defines no table of its own.** The shared table decision assigns the fork migration series and own/hidden plays to feature 1 (`feature-01`), watchlist/lists/list items to feature 4, and favourites to feature 8; feature 2 reads rows owned by those features and must leave the lists and heart buttons out until their tables exist. `[SOURCE: specs/context/decisions/shared-decisions.md:20-25]` `[SOURCE: specs/context/holyarrs/concept/feature-02.md:149]` Feature 2's watched writes depend on feature 1's `user_plays`/`user_unwatched` and `/api/v1/my/plays` routes and its dated per-title watched read; lists membership and Watchlist removal depend on feature 4's `user_lists`/`user_list_items` and `/api/v1/my/lists`; the heart depends on feature 8's `favourites` table and `/api/v1/my/favourites`. `[SOURCE: specs/context/holyarrs/concept/feature-01.md:37-46]` `[SOURCE: specs/context/holyarrs/concept/feature-04.md:100-110]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:67]` Features 3, 5, 6, 7, 9 and 10 do not own any table feature 2 must call; feature 5 writes into feature 1/4/7 tables after import, not into feature 2. `[SOURCE: specs/context/holyarrs/concept/feature-05.md:72-78]` `[INFERENCE: dependency table in shared-decisions.md:18-26 and per-feature tables read in this iteration]`

2. **Feature 2 serves as the title-page entry point for features 1, 3, 4, 7, 8 and 10.** Feature 1 states that marking happens on the title page, in Watch and in lists, and all three feed one history record; feature 4 reads the same `user_plays` for list counts, row ticks and Watchlist removal when a movie or last aired episode is watched; feature 3 waits for those per-person marks before members get a tick in Up next; feature 7 uses watched data for its finished prompt and places the score tile on `TitlePage`; feature 8 puts the heart on title pages; feature 10 later adds people on title pages. `[SOURCE: specs/context/holyarrs/concept/feature-01.md:26]` `[SOURCE: specs/context/holyarrs/concept/feature-04.md:100-110]` `[SOURCE: specs/context/holyarrs/concept/feature-03.md:55]` `[SOURCE: specs/context/holyarrs/concept/feature-07.md:44-46]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:67]` `[SOURCE: specs/context/holyarrs/concept/feature-10.md:127-153]` Feature 6 is independent: its Download uses the normal `POST /titles/{id}/search` path and its own words on Calendar rows, so it neither needs nor serves feature 2. `[SOURCE: specs/context/holyarrs/concept/feature-06.md:40-44]`

3. **The smallest useful version needs no backend change, and all its inputs are already loaded.** `TitlePage` holds `owned` as a `TitleView`; `TitleView` includes optional `ShowInfo`, whose `seasons: SeasonSummary[]` already carries each season's `aired`, `in_library`, `missing` and `not_out_yet` counts. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:38]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/types.ts:82]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/types.ts:144-165]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/types.ts:185]` Today `showOwnedWords` returns only "In library", "Not downloaded" or "N of M" and the hero uses that label, so a new helper can compute the missing season list from `owned.show.seasons` without an API call. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-library-words.ts:120-124]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:100-104]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:567]` For an unowned movie, `TitleDetails.movie` is a `LookupMovie` with `cinema_date`, `digital_date` and `physical_date`, and `AddMovieDialog` already defaults its gate to `released`; labelling the plus "Download" or "Download when released" and keeping the existing add dialog needs no route or table. `[SOURCE: fork/holyarrs/app/frontend/src/lib/metadata/title-details.ts:59]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/types.ts:255-271]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:20]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:198]` `[SOURCE: specs/context/holyarrs/concept/feature-02.md:113]`

4. **Existing button and label primitives change how Phase 1 must be written.** `seasonWords` renders "season N" for one and "seasons 1, 2 and 4" for many; it has no "seasons 4 to 6" range form, so exact concept copy needs a new helper/message or the listed form. `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/labels.ts:48-52]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/shows.json:18-20]` `ActionButton` draws an icon-only round button unless `primary` or `pill` is set, and its round caption is a hover tip hidden on touch, so a labelled Download or Check releases must be primary/pill or a new component. `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:25-35]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:87-88]` The current unowned movie/show plus is round with `addToTheLibrary` label and `addToLibrary` caption. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:579-583]` `TitleHero` renders the action snippet before the non-leading Trailer button, so a visible Check releases placed in `TitlePage`'s actions snippet sits beside Trailer as the concept asks. `[SOURCE: fork/holyarrs/app/frontend/src/lib/ui/TitleHero.svelte:300-306]`

5. **"Move Check releases out of More" applies cleanly only to unowned titles; owned titles use different words.** `checkItem` exists only in the unowned `notOwnedMenu` when the viewer manages the Library and the title is not never-add: for a movie it opens `CheckReleasesSheet`, for a show `AddShowDialog` in choose mode; it is rendered inside the unowned More `ActionMenu`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:303-310]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:595]` Owned titles instead have `Search now` and `Choose a release` in the More tools, not `Check releases`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:153-156]` Selected interpretation: Phase 1 promotes the existing unowned Check releases item to a visible secondary button beside Trailer; owned titles keep their two existing More tools until a separate wording decision names whether `Choose a release` should become visible too. `[SOURCE: specs/context/holyarrs/concept/feature-02.md:120]`

6. **Show screens need existing season facts, `SeasonCard`/dots and per-episode slots; Phase 1 labels, Phase 3 supplies season cards and episode row controls, Phase 4 supplies watched read data, Phase 5 mutations.** `SeasonFolds` currently receives only metadata seasons `{number, episodes, year}` and renders pills plus episode cards, with no server facts, dots menu or tick. `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:18]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:82-100]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:405]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:666]` `EpisodeList` already exposes `status`, `action` and `after` snippets per row, which is the insertion point for per-row Download and tick. `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:34-36]` The existing `ShowPage` season menu already shows the pattern for a season search/keep menu, but it is the fallback page only when the Library route has no TMDB title page. `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte:511-517]` (`fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:317-320`, brackets in the route folder prevent a SOURCE tag)

7. **Movie and shared screens need `TitleMovieDownloadButton`, `TitleWatchedButton`/sheet, phone bar and final board; lists and heart wait for features 4 and 8.** The movie Download component has five states mapped from existing state and dates; the movie watched flow is date-only and per-person; the phone bar replaces the tab bar on title pages; the before/after board is the final cross-button visual check. `[SOURCE: specs/context/holyarrs/concept/feature-02.md:128]` `[SOURCE: specs/context/holyarrs/concept/feature-02.md:132-138]` `[SOURCE: specs/context/holyarrs/concept/feature-02.md:71-99]` The lists button screen is omitted until feature 4's tables and toggle API exist, the heart is omitted until feature 8's favourites table exists, "leaves the Watchlist" waits for feature 4, and "add a rewatch" waits for feature 1's rewatch representation (one row per play means a rewatch keeps the first date). `[SOURCE: specs/context/holyarrs/concept/feature-02.md:85-90]` `[SOURCE: specs/context/holyarrs/concept/feature-01.md:40]` `[SOURCE: specs/context/holyarrs/concept/feature-04.md:104-110]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:67]`

8. **All 13 screen headings and 26 shots exist and are mapped; no screen is dropped.** The concept names 13 headings with desktop and phone shots (26 `t-*.jpg` files), all present. `[SOURCE: specs/context/holyarrs/concept/feature-02.md:4-100]` The title page is `lib/discover/TitlePage` for every movie and show with a TMDB id, while the legacy `ShowPage` covers a Library show without a usable TMDB id; the shared decision keeps shows without a TMDB id as a feature 1 answer, so those fallback shows are outside this feature's first build. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:69]` (`fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:66-67,317-320`, brackets in the route folder prevent a SOURCE tag) `[SOURCE: specs/context/decisions/shared-decisions.md:32]`

9. **Screen builds must follow the recorded frontend and test rules.** New files beat upstream edits; modules cross only through `index.ts`; `lib/ui` parts need at least two module users and `lib/core` is full at 41 files; visible words go in `messages/en/*.json` with `t()`; new Playwright specs need a project entry and a phone-audit entry; the frontend build runs before Go tests/e2e; and route changes require the route snapshot, OpenAPI and API docs regeneration. `[SOURCE: specs/context/decisions/shared-decisions.md:37]` `[SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:15-20]` `[SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:38-47]` `[SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:31-58]` `[SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:73-76]`

## Concept screen needs (all 13 headings)

| # | Screen (shots) | Phase | What it needs (component, data, API) | Acceptance check |
|---|---|---|---|---|
| 1 | The show page (`t-show-d/p`) | 1, 3, 4, 7 | `TitleDownloadButton` label from `owned.show.seasons`; watched progress from the watched read API; `SeasonCard`/`SeasonFolds` for server facts; `TitlePhoneBar` | Missing seasons are named in Download; watched progress and server progress sit side by side when history is on; hidden when history is off; phone actions stay in reach |
| 2 | Press Mark watched on a show (`t-mark-d/p`) | 5 | `TitleWatchedButton`, `TitleWatchedSheet`; choices next episode, season or whole show, then date; calls feature 1 `POST /api/v1/my/plays` | Menu on desktop, sheet on phone; each choice sends the right episode list and date; no mutation route is defined by feature 2 |
| 3 | The episode is marked (`t-after-d/p`) | 4, 5 | Watched read API for numbers/next up; play write and Undo calling feature 1 `DELETE /api/v1/my/plays/{id}` or batch undo | Progress changes from 9 to 10 of 36, next up becomes S2 E5, Undo restores both |
| 4 | Tick an episode further on (`t-ask-d/p`) | 4, 5 | Episode tick in `EpisodeList` action/status slot; catch-up prompt before the play write | Ticking episode 6 asks about 4 and 5; confirm marks the earlier episodes too; cancel marks only 6; dates use the chosen when |
| 5 | Press the lists button (`t-list-d/p`) | 6 (left out before) | `TitleListButton` + feature 4 list membership and toggle API | Button is absent from the DOM until feature 4 tables/routes exist; after feature 4, ticking a second list changes the button from 1 list to 2 lists |
| 6 | Press the dots on a season (`t-dots-d/p`) | 3, 5 | `SeasonCard` dots menu; Download season -> existing `PUT /titles/{id}/seasons/{n}` with keep and `POST /titles/{id}/search` with season; Check releases/choose release existing path; Mark watched in Phase 5; Save to device only with a file and `save_files` | Dots opens the menu; Download season sets keep and queues the season search; Check releases opens the release path; Mark watched appears only after Phase 5; Save to device obeys permission and Kid rule |
| 7 | Open a season (`t-s6-d/p`) | 3, 4 | `SeasonFolds`/`SeasonCard` opening an episode row list; `EpisodeList` action slot for per-episode Download and tick; Download calls `POST /titles/{id}/search` with `item_id`; tick reads watched data | Every episode row has its own Download (manager) or Request (member) and its own tick; specials and episode order labels follow existing helpers |
| 8 | Further down the page (`t-more-d/p`) | 1, 7 | Existing `TitleTrailers`, `TitleRows`, `TitleScores`, outside links; `TitlePhoneBar` sticks after scroll | Related titles, videos and links remain; on phone the action bar replaces the tab bar on title pages and stays within reach |
| 9 | The movie page (`t-movie-d/p`) | 1, 2 | `TitleMovieDownloadButton` five-state mapping from `Movie` dates; existing `AddMovieDialog`; member Request via `AskMovieDialog` | In cinemas / no digital or disc date reads "Download when released" with gate released; released reads "Download"; download opens the default add sheet; member sees Request; Kid above limit gets 403 and sees nothing |
| 10 | Press Mark watched on a movie (`t-mmark-d/p`) | 5 | `TitleWatchedSheet` date choices (just now, release date, another day); feature 1 `POST /api/v1/my/plays` | Sheet/menu shows the three date choices and saves one movie play; no feature 2 table |
| 11 | The movie is marked (`t-mafter-d/p`) | 5, 6 | `TitleWatchedButton` green state + date from watched read; Watchlist removal from feature 4 | Button turns green and shows the date; the movie leaves the Watchlist only when feature 4 exists |
| 12 | Press the green Watched button (`t-magain-d/p`) | 5 | `TitleWatchedButton`/sheet; change date and remove mark via feature 1 reads/writes; add rewatch only when feature 1 exposes rewatch rows/count | Change date and remove mark work and refresh the button; add rewatch is shown only if feature 1 supports it, otherwise hidden with a note |
| 13 | Before and after (`t-board-d/p`) | 7 | Final state board for every button and state across Phases 1-6; token/layout/a11y/phone pass | Every button has before/after states; light/dark, desktop/phone and RTL pass; no banned words; lists/heart appear only after their owner phases |

## Questions Answered
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

## Questions Remaining
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out
- Assuming the smallest useful version needs a backend change: `TitleView.show.seasons` already holds the missing/aired/in-library season facts and `LookupMovie` already holds movie dates. `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/types.ts:144-165]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/types.ts:255-271]`
- Assuming `seasonWords` already produces "seasons 4 to 6": it produces a comma list ("seasons 1, 2 and 4") and one-season form only. `[SOURCE: fork/holyarrs/app/frontend/src/lib/shows/labels.ts:48-52]`
- Assuming Check releases is in the owned title page More menu: owned titles have Search now and Choose a release instead; Check releases is an unowned-menu item. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:153-156]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:303-310]`

## Dead Ends
- Treating feature 6 calendar or feature 5 import as a feature 2 dependency: both reuse existing search paths or owner tables from features 1/4/7, with no feature 2 table or contract. `[SOURCE: specs/context/holyarrs/concept/feature-06.md:40-44]` `[SOURCE: specs/context/holyarrs/concept/feature-05.md:72-78]`

## Edge Cases
- Ambiguous input: concept wording says "Check releases" is moved out of More, but 1.4.22 has it only for unowned titles; owned titles use "Search now" and "Choose a release". Chosen: promote the unowned item in Phase 1; keep owned tools unchanged and record a wording decision for a later phase.
- Ambiguous input: exact concept copy "Download seasons 4 to 6" is not produced by `seasonWords`. Chosen: label the missing list using a new helper; either add a range message or use the existing list form, recorded in Phase 1.
- Contradictory evidence: none new; iteration 2's delete non-cascade correction and iteration 1's FollowButton mismatch stand.
- Missing dependencies: features 1, 4 and 8 tables/APIs are absent in 1.4.22; screens that depend on them are phased or left out, not stubbed.
- Partial success: none; all targeted files were readable. Title page with no TMDB id falls back to `ShowPage` and is left to feature 1's id rule.

## SCOPE VIOLATIONS
None. No file outside the research packet was written or modified.

## Sources Consulted
- `specs/context/decisions/shared-decisions.md:16-38`
- `specs/context/holyarrs/concept/feature-02.md:1-204`
- `specs/context/holyarrs/concept/feature-01.md:24-60`
- `specs/context/holyarrs/concept/feature-03.md:42-57`
- `specs/context/holyarrs/concept/feature-04.md:96-112`
- `specs/context/holyarrs/concept/feature-05.md:65-80`
- `specs/context/holyarrs/concept/feature-06.md:35-46`
- `specs/context/holyarrs/concept/feature-07.md:35-57`
- `specs/context/holyarrs/concept/feature-08.md:60-69`
- `specs/context/holyarrs/concept/feature-09.md:52`
- `specs/context/holyarrs/concept/feature-10.md:125-153`
- `specs/context/holyarrs/concept/shots/t-*.jpg` (26 files)
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:69,111,303-310,405,567,579-583,595,666`
- `fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:38,100-104,153-156`
- `fork/holyarrs/app/frontend/src/lib/discover/title-library-words.ts:120-124`
- `fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte:25-35,87-88`
- `fork/holyarrs/app/frontend/src/lib/ui/TitleHero.svelte:300-306`
- `fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:18,82-100`
- `fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:34-36`
- `fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte:511-517`
- `fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte:20,198`
- `fork/holyarrs/app/frontend/src/lib/core/types.ts:82,144-165,185,255-271`
- `fork/holyarrs/app/frontend/src/lib/metadata/title-details.ts:59`
- `fork/holyarrs/app/frontend/src/lib/shows/labels.ts:48-52`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/shows.json:18-20`
- `fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte:66-67,317-320`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md:15-20,38-47`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:31-58,73-76`

## Assessment
- New information ratio: 0.67 (4 fully new, 4 partially new, 1 redundant out of 9 findings)
- Questions addressed: Q3 (feature dependencies, smallest useful version, concept screen needs)
- Questions answered: Q3

## Reflection
- What worked and why: Reading the title-page data shapes (`TitleView.show.seasons`, `LookupMovie` dates) alongside the hero action snippet proved the no-backend smallest version directly; reading owned and unowned menus separately caught the Check releases wording difference before it became a wrong phase.
- What did not work and why: No blockers. The concept's "Download seasons 4 to 6" copy does not match the existing `seasonWords` list form; recorded as a wording choice rather than assumed.
- What I would do differently: Next iteration should treat the dependency and screen boundaries as fixed, then focus on the failure modes (Kid filtering, history off, deleted people/titles, episode order, large libraries, repin conflicts) and fold them into the final ordered phases.

## Recommended Next Focus
Round 4 of 5: What can break (Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release)? Then Round 5 re-opens earlier claims and finalizes the ordered build phases with files, tests and acceptance checks.

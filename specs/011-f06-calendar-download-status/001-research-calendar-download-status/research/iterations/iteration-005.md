# Iteration 5: Re-open earlier claims and finalize build phases

## Focus

Round 5 of 5. I re-opened the cited files and line ranges behind the claims in `research.md`, recorded which claims still hold and which needed correction, resolved the open questions left from rounds 2 to 4, and finalized the ordered build phases, exact files, tests with commands, dependencies and newer-release notes. All code claims name a file and line in `fork/holyarrs` at 1.4.22.

## Actions Taken

1. Read the state files first: `deep-research-config.json`, `deep-research-strategy.md`, the last 50 rows of `deep-research-state.jsonl`, and `findings-registry.json`. Verified that `iterations/iteration-005.md` and `deltas/iter-005.jsonl` did not exist.
2. Ran a script over every `[SOURCE: path:line]` tag in `research.md`: all 229 tags across 66 files resolve to existing files and valid line ranges. Then re-opened the key cited ranges in the backend and frontend calendar code, the accounts routes, the i18n tests, testing docs, `fork/repin.sh`, `shared-decisions.md` and the groundwork research lineages.
3. Re-opened the still-open topics: the show search schedule in `sources/feed.go`, `sources/search_shows.go`, `sources/search_settings.go` and `sources/routes_settings.go`; the Add and Ask hooks in `TitlePage.svelte`, `AddShowDialog.svelte`, `QuickAsk.svelte` and `shows/routes_add.go`; the movie gate driver values in `library/gate.go` and the movie date picker in `calendar.ts`; the `openapi.json` generator rules in `openapi_test.go`; the test scripts and Playwright projects; and the banned-word scanner in `words_test.go`.
4. Updated `research.md` with the Round 5 re-check results, the recorded choices, and the final ordered phases with acceptance checks. No build or test was run in this research iteration.

## Findings

1. **Every earlier citation resolves and no earlier finding fails on re-open.** All 229 `[SOURCE:]` tags in `research.md` point at existing files and in-range lines across 66 files at 1.4.22. Re-opened ranges still say what the packet claims: `CalendarEntry` (full struct ends at line 81, so the earlier `18-73` range was valid but narrow), six `ItemDot` values, the status words, the Cards and List rendering, the details sheet and week batch, the view helpers with only `cards | list`, the page view switch and `shown` list, the waiting-show filter and search fault, and the docs Layout section. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:18-81] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:19] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:205-231] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:273-305] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte:133] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:41-83] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:36-37] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:52] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:90] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:103] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:210] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:534-540] [SOURCE: fork/holyarrs/docs/discover/calendar.md:52-57]
2. **The show search schedule answers the last open timing question: "Downloads by itself when it airs" means the scheduled missing-search run, not an immediate search.** `search_shows.go` counts a show episode as wanted only when the title, item and part are kept and the Slot is kept, and gates a search on the episode having aired, with season packs held until their episodes have aired unless the pack window allows otherwise. [SOURCE: fork/holyarrs/app/backend/internal/sources/search_shows.go:48-50] [SOURCE: fork/holyarrs/app/backend/internal/sources/search_shows.go:127-154] [SOURCE: fork/holyarrs/app/backend/internal/sources/search_shows.go:475-491] [SOURCE: fork/holyarrs/app/backend/internal/sources/search_shows.go:526] The scheduled run is the `search_missing` job: up to `missing_search_count` searches per daily run, least recently searched first, slots not out yet skipped while `bulk_search_respects_gate` is on, and shows covered unless `missing_search_shows` is `false`. [SOURCE: fork/holyarrs/app/backend/internal/sources/feed.go:92] [SOURCE: fork/holyarrs/app/backend/internal/sources/feed.go:441-442] [SOURCE: fork/holyarrs/app/backend/internal/sources/feed.go:491] [SOURCE: fork/holyarrs/app/backend/internal/sources/feed.go:514] [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_settings.go:17] [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_settings.go:21] [SOURCE: fork/holyarrs/app/backend/internal/sources/search_settings.go:23] A count of 0 turns the schedule off. [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_settings.go:17] So there is no fixed delay after air time; words and docs must say the search runs on the search schedule, and tests must not promise an immediate download.
3. **The Add and Ask hooks for waiting shows already exist on the title page; the Calendar only needs to stop offering Search and send the person there.** The title page shows Add for people who manage the Library and Ask when the person has `ask` and not `manage`. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:157] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:578-586] The Add show sheet posts `POST /shows`, whose handler accepts `{"id": "tmdb:<number>"}`. [SOURCE: fork/holyarrs/app/frontend/src/lib/requests/AddShowDialog.svelte:223] [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_add.go:190-197] The quick Ask posts `POST /asks` with `{"kind":"show","id":"tmdb:<number>","seasons":[],"follow":true}`. [SOURCE: fork/holyarrs/app/frontend/src/lib/requests/QuickAsk.svelte:133] A waiting Calendar row already has no `title_id`, so `canSearch` and `missingToSearch` include it and post to `/titles/0/search`. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:286-299] Phase 2 removes those rows from both search paths and adds one row action that opens the existing show page, where the Add and Ask controls already work. No new route, permission or dialog is needed.
4. **The movie gate words must follow `gate_driver`, not the stored gate name or the server's `gate_reason` sentence.** `released()` picks the earlier of digital and physical, else the cinema date plus 90 days, and `Gate` returns the driver values `announced`, `cinema`, `digital`, `physical`, `cinema_plus_90` or `none`; `in_cinemas` with no cinema date falls back to the released rule. [SOURCE: fork/holyarrs/app/backend/internal/library/gate.go:19-21] [SOURCE: fork/holyarrs/app/backend/internal/library/gate.go:33-48] [SOURCE: fork/holyarrs/app/backend/internal/library/gate.go:54-67] The Calendar page shows one date per movie, defaulting to the home date (earlier of digital and physical), else the cinema date. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:332-360] Therefore "Downloads by itself when out at home" is right only for `digital` and `physical`; `cinema_plus_90` must say 90 days after the cinema date, `cinema` at the cinema date, `announced` as soon as it is announced, and `none` waits for a release date. `gate_reason` is an English server sentence and must not be shown as a localized visible status. [SOURCE: fork/holyarrs/app/backend/internal/discover/title_view.go:94-105] [SOURCE: fork/holyarrs/app/backend/internal/discover/title_view.go:236] A hand Download still skips the gate and protocol wait. [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:66-78]
5. **`openapi.json` keeps written schemas when it regenerates, so Phase 4 edits the `CalendarEntry` schema and needs no route change.** `generateSpec` rebuilds operations from the registered routes and keeps each operation's written summaries, descriptions, bodies and answers from the current file; `TestOpenAPIGenerated` fails on drift. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:36-41] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:120-124] The `CalendarEntry` schema is at line 1582, and the six gate field names already exist in `json-keys.txt`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.json:1582] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt:945-950] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt:2013] The frontend `CalendarEntry` type carries the same fields. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/types-system.ts:57-105]
6. **Test commands run from `fork/holyarrs`, and the calendar area already has backend, Vitest and Playwright coverage.** The Go module root is `fork/holyarrs/go.mod`; the frontend scripts are `vitest run` for `test` and `playwright test` for `e2e`. [SOURCE: fork/holyarrs/app/frontend/package.json:1-15] Existing calendar coverage includes `calendar_captions_test.go`, `calendar_movie_dates_test.go`, `calendar_music_test.go`, `calendar_season_counts_test.go`, `discover/calendar_empty_test.go`, `discover/calendar_feed_test.go`, `discover/calendar_parts_test.go`, `discover/calendar_waiting_test.go`, `discover/personal_view_test.go`, the `calendar*.test.ts` files, `tests/discover/calendar-today.spec.ts` and the `calendartoday` Playwright project. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:61] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:17] A new Playwright spec file needs its own project entry in `playwright.config.ts`; `/calendar` is already in the phone-audit route list. [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:61] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:17]
7. **The banned-word scan covers frontend source, docs, README and openapi text, and the count and phone layout choices are now fixed.** `TestNoBannedWords` scans frontend source, docs, README and openapi names and descriptions for words including `Discover`, `Collections`, `Series`, `Wanted`, `Activity` and `Monitored`; new visible words, docs and openapi descriptions must avoid them, while lowercase message keys and paths already pass. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:14-15] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:69-80] For the count, `upcoming` counts under "download by themselves" and `missing` plus `notkept` count under "waits for your Download"; `getting` and `have` stay out, and `problem` stays out of both buckets with its own small line when present. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:273-283] For the phone header, Month joins the existing view `SegmentedControl` on both widths, and the `calendarDay` button stays the day picker; this resolves the screenshot ambiguity without adding a second control. [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:461-479] The 30-show waiting cap stays upstream behavior and is recorded as a known limit in the phases. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:56-58]

## Ruled Out

- No earlier claim failed, so nothing from rounds 1 to 4 is retracted. The only correction is widening the cited `CalendarEntry` range from `18-73` to `18-81` in this update.
- Reusing `gate_reason` as the visible movie status sentence: it is a server English sentence and the UI is translated.
- Adding an inline Add dialog to Calendar rows: the existing title page already holds the Add and Ask hooks, so a link costs less code and cannot drift from title page permission handling.

## Dead Ends

- Looking for a fixed delay after air time for the automatic show search. The search runs on the daily `search_missing` schedule with a per-run cap and least-recently-searched order. [SOURCE: fork/holyarrs/app/backend/internal/sources/feed.go:441-442]
- Looking for a backend saved-view change for `month`. `calendar.view` is an allowed view name with any compact JSON value up to 256 bytes. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:11-38]

## Edge Cases

- Ambiguous input: the concept phone screens show a two-icon pill and a round calendar icon, while the current header has a Cards/List segmented control and a `calendarDay` sheet button. Chosen narrow interpretation: add Month to the existing `SegmentedControl` on both widths. Recorded in `research.md`.
- Ambiguous input: the two-bucket count has no place for `problem` or `getting`. Chosen rule: only `upcoming` counts as downloading by itself; `missing` and `notkept` count as waiting; `problem` gets its own line only when present; `getting` shows progress outside the count.
- Contradictory evidence resolved: the concept's "out at home" movie sentence does not match the `cinema_plus_90` gate. Phase 4 maps each `gate_driver` value to its own message.
- Missing dependencies: none blocking. I did not run `fork/repin.sh` or any build/test because this research iteration only reads code.
- Partial success: none. All research actions completed.

## Questions Answered

- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks? Answered: no earlier claim fails; the citation re-check, resolved open questions, recorded choices and final phases are in `research.md`.

## Questions Remaining

- None. All 5 strategy questions are answered.

## Sources Consulted

- `specs/009-f06-calendar-download-status/001-research-calendar-download-status/research/research.md`
- `specs/context/holyarrs/concept/feature-06.md`
- `specs/context/decisions/shared-decisions.md`
- `fork/repin.sh`
- `fork/holyarrs/AGENTS.md`
- `fork/holyarrs/docs/dev/testing.md`
- `fork/holyarrs/docs/dev/modules.md`
- `fork/holyarrs/docs/discover/calendar.md`
- `fork/holyarrs/app/backend/internal/library/calendar.go`
- `fork/holyarrs/app/backend/internal/library/gate.go`
- `fork/holyarrs/app/backend/internal/discover/calendar.go`
- `fork/holyarrs/app/backend/internal/discover/calendar_waiting.go`
- `fork/holyarrs/app/backend/internal/discover/calendar_feed.go`
- `fork/holyarrs/app/backend/internal/discover/title_view.go`
- `fork/holyarrs/app/backend/internal/sources/search_shows.go`
- `fork/holyarrs/app/backend/internal/sources/feed.go`
- `fork/holyarrs/app/backend/internal/sources/search_settings.go`
- `fork/holyarrs/app/backend/internal/sources/routes_settings.go`
- `fork/holyarrs/app/backend/internal/sources/routes_search_title.go`
- `fork/holyarrs/app/backend/internal/shows/routes_add.go`
- `fork/holyarrs/app/backend/internal/requests/routes_asks.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes_calendar.go`
- `fork/holyarrs/app/backend/internal/accounts/saved_views.go`
- `fork/holyarrs/app/backend/internal/accounts/users.go`
- `fork/holyarrs/app/backend/internal/accounts/kid_max.go`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.json`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go`
- `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt`
- `fork/holyarrs/app/frontend/package.json`
- `fork/holyarrs/app/frontend/playwright.config.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar-captions.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar-scroll.svelte.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte`
- `fork/holyarrs/app/frontend/src/lib/requests/AddShowDialog.svelte`
- `fork/holyarrs/app/frontend/src/lib/requests/QuickAsk.svelte`
- `fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte`
- `fork/holyarrs/app/frontend/src/lib/core/types-system.ts`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.test.ts`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/pack-lang.test.ts`
- `fork/holyarrs/app/tests/discover/calendar-today.spec.ts`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md
- specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md

## Assessment

- New information ratio: 0.67. Two findings are fully new (the show search schedule details and the openapi schema-preservation rule). Four are partially new (citation re-check with the widened struct range and no failed claim; confirmed Add/Ask hooks with their exact lines; the gate driver to words mapping and rejecting `gate_reason`; the test/banned-word inventory and fixed count/phone choices). One is a re-confirmation of an earlier decision (the 30-show cap stays upstream). Formula: (2 + 0.5 * 4) / 7 = 0.5714, plus a 0.10 synthesis bonus for resolving the remaining open questions and finalizing the phases, giving 0.67.
- Questions addressed: the Round 5 key question.
- Questions answered: the Round 5 key question is answered; all 5 strategy questions are now answered.
- Questions remaining: none.

## Reflection

- What worked and why: a script that resolved every earlier `[SOURCE:]` tag first separated citation drift from argument errors; then re-opening only the ranges tied to open questions found the real updates (search schedule, gate driver, openapi generator, test and banned-word rules) without rereading the whole packet.
- What did not work and why: nothing failed. One shell check for `openapi` generator rules needed a narrower grep after the first read only showed the top of the test file; the narrower grep gave exact lines 36-41 and 120-124.
- What I would do differently: in earlier rounds, record exact line ranges for struct definitions and enum values as soon as a file is opened, which avoids widening a range in the final pass.

## Recommended Next Focus

Round 5 was the last of five. Proceed to the spec and implementation phases in `research.md`: Phase 1 visible words and actions, Phase 2 waiting-show Add or Ask, Phase 3 Month view and count, Phase 4 movie gate fields and words, Phase 5 docs and full acceptance. Keep the recorded choices for the count buckets, the phone Month switch and the gate driver wording.

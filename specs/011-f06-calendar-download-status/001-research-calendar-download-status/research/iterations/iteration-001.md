# Iteration 1: What exists today for Calendar with download status in 1.4.22

## Focus

Round 1 of 5. I checked what exists for feature 6, Calendar with download status, in the HolyArrs 1.4.22 source and whether every file and claim in `specs/context/holyarrs/concept/feature-06.md` still holds. I read the state files first, then read the concept file, `specs/context/decisions/shared-decisions.md`, and the 1.4.22 source. All path citations use paths in `fork/holyarrs` unless they point at this repository's spec files.

## Actions Taken

1. Read `deep-research-config.json`, the last 50 rows of `deep-research-state.jsonl`, `deep-research-strategy.md`, `findings-registry.json`, and `dispatch-focus.txt`. Verified the write boundary and that `iterations/iteration-001.md` and `deltas/iter-001.jsonl` did not exist.
2. Read `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-06.md`, `fork/holyarrs/AGENTS.md`, `fork/holyarrs/docs/dev/architecture.md`, and `fork/holyarrs/docs/dev/modules.md`.
3. Opened every one of the 10 concept-named code and doc files in 1.4.22: `discover/calendar.go`, `library/calendar.go`, `lib/discover/calendar.ts`, `lib/discover/CalListRows.svelte`, `lib/discover/MiniMonth.svelte`, `routes/calendar/+page.svelte`, `discover/calendar_waiting.go`, `sources/search_shows.go`, `library/edit.go`, and `docs/discover/calendar.md`.
4. Followed the call paths around them: `discover/calendar_feed.go`, `discover/routes.go`, `discover/title_routes.go`, `sources/routes_search_title.go`, `library/gate.go`, `discover/title_view.go`, `mediafiles/types.go`, `accounts/scopes.go`, `accounts/scopes_calendar.go`, `core/parts/table.go`, `core/parts/table_screens.go`, `mediaservers/store_watch.go`, `lib/discover/CalTile.svelte`, `lib/discover/CalWindow.svelte`, `lib/discover/calendar-captions.ts`, `messages/en/discover.json`, and the calendar tests and Playwright config.
5. Reused the rules already gathered in the code-skill and design-system lineages instead of re-deriving them: `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md`, `.../lineages/frontend/research.md`, and `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`.

## Concept claim checks

| Concept claim or named file | State in 1.4.22 | Evidence |
|---|---|---|
| Calendar handler, follows, personal view and Kid filtering in `discover/calendar.go` | Right. One `calendarDates` function serves the page and the feed. | [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:107] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_feed.go:39] |
| `CalendarEntry` with State and KeepUpToDate in `library/calendar.go` | Right. Both fields are sent. The type has no release gate field. | [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:42-46] |
| `itemDot`, `canSearch`, `missingToSearch`, `searchBody` in `lib/discover/calendar.ts` | Right. `itemDot` has six values. `canSearch` and `missingToSearch` do not exclude entries with no `title_id`. | [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:22] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:286-299] |
| "List rows already name each dot for screen readers" | Right, but the words are screen-reader-only and in the title tooltip. They are not visible row text. | [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte:133] |
| "Status dot on every entry" | Wrong for Cards. Cards show no dot and only append "· In the Library" when every entry in the group is in the Library. The details sheet does show visible status words. | [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:41] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:83] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:87] |
| MiniMonth has the day math for a Month view | Partly right. `monthRange`, `monthGrid`, and `dayMarks` are already in `calendar.ts` and used by MiniMonth. MiniMonth is a side day picker, not a Month view. | [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:116-159] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte:29] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte:42] |
| Calendar page with Cards and List switch | Right. `CalendarView` is only `cards` or `list`. There is a `?month=YYYY-MM` link parameter already, but no Month view. | [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:19] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:31-34] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:466-470] |
| Download reuses `POST /api/v1/titles/{id}/search` with `searchBody()` | Right for the API call. A "Search now" button already exists in the details sheet. Row-level Download does not exist. | [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:48-63] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:90] [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:70] |
| Keep up to date uses `PUT /api/v1/titles/{id}` | Right. The route exists and accepts `keep_up_to_date`; the edit updates title, item, and version flags. | [SOURCE: fork/holyarrs/app/backend/internal/discover/title_routes.go:60] [SOURCE: fork/holyarrs/app/backend/internal/library/edit.go:30] [SOURCE: fork/holyarrs/app/backend/internal/library/edit.go:169-186] |
| Movie release gate `titles.release_gate` can be put into words on calendar rows | Missing from the Calendar API. The column exists and `TitleView` sends `release_gate`, but `CalendarEntry` does not. | [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/types.go:80] [SOURCE: fork/holyarrs/app/backend/internal/discover/title_view.go:94] [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:18-73] |
| Followed shows not in the Library `(tmdb_follows)` have no Slot and need Add or Ask | Right. Waiting episodes have no `title_id`, `item_id`, or `state`, and no Slot. The current UI wrongly offers Search now for them. | [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:60-64] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:121-124] |
| Dates of followed shows not in the Library in `discover/calendar_waiting.go` | Right. File exists and builds waiting episode rows. | [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:64] |
| Scheduled show search in `sources/search_shows.go` | File exists in 1.4.22. I did not yet audit its search schedule or release gate interaction in this iteration. | [SOURCE: fork/holyarrs/app/backend/internal/sources/search_shows.go:1] |
| `library/edit.go` title edit and `docs/discover/calendar.md` | Both exist. The doc is stale in one place: it says the row dot means only In the Library, Missing, or Coming up. | [SOURCE: fork/holyarrs/docs/discover/calendar.md:54-57] |

## Findings

1. The Calendar API and page exist in 1.4.22 and are open to any signed-in person. `GET /api/v1/calendar` is owned by the Media part, the `/calendar` screen is owned by Media, and the single `calendarDates` path is shared with `GET /api/v1/calendar.ics`. [SOURCE: fork/holyarrs/app/backend/internal/discover/routes.go:144-145] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:473] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes_calendar.go:10] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:536] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_screens.go:51] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:107] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_feed.go:39]

2. `ItemDot` has six values: `have`, `getting`, `problem`, `missing`, `upcoming`, and `notkept`. List rows show a coloured dot with the word in a title tooltip and in screen-reader-only text. Cards show no status dot; they append "· In the Library" when every grouped entry is in the Library. The details sheet shows visible words for the status. So the concept's summary of dots on every entry and words only in tooltip or screen reader is not fully right. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:22-27] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:273-284] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte:38] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte:133] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:41] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:83] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:33] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:87] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:595-597] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:846-854]

3. A search action already exists in the details sheet, shared by Cards and List. It is labelled "Search now", shows only when the person has `manage_library` and is not a Kid, and covers every entry where `canSearch` is true, which means `itemDot` is not `have`. A separate week batch button searches only entries whose dot is `missing`. The concept's visible Download button on List rows is not present, and rows marked `notkept` are left out of the week batch. The API route requires `PermManageLibrary`. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:36-37] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:48-63] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:90] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:286-305] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:103] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:105-114] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:405-410] [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:70] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:854]

4. There is no Month view. `CalendarView` is `cards | list` and the page picker only offers those two. MiniMonth is the side day picker; it uses `monthRange` and `monthGrid`, which are already exported from `calendar.ts`. The page already understands `?month=YYYY-MM` as the opening month and `?view=cards|list`, and the docs describe Show month and Hide month as toggling the small side month. Adding a Month view means extending `CalendarView`, `viewFromAddress`, `readView`, `saveView`, and `startView`, plus a month component built on the existing grid. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:19] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:116-159] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:205-224] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:260] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte:29] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte:42] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:31-34] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:466-470] [SOURCE: fork/holyarrs/docs/discover/calendar.md:17] [SOURCE: fork/holyarrs/docs/discover/calendar.md:54-55]

5. The movie release gate is not sent by `GET /api/v1/calendar`. `CalendarEntry` carries the movie dates, `State`, `KeepUpToDate`, and version states, but no `release_gate`, `gate_delay_days`, or `gate_opens_at`. The data exists on the Title: the `release_gate` column is in `mediafiles.Title`, `ValidGate` accepts `announced`, `in_cinemas`, and `released`, and `TitleView` exposes `release_gate`. A hand search from the Calendar intentionally skips the release gate and the protocol wait, with a warning in each verdict, so any wording that says the gate blocks a hand Download would be wrong. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:18-73] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/types.go:80] [SOURCE: fork/holyarrs/app/backend/internal/library/gate.go:7-17] [SOURCE: fork/holyarrs/app/backend/internal/discover/title_view.go:94] [SOURCE: fork/holyarrs/app/backend/internal/sources/routes_search_title.go:73-77] [SOURCE: fork/holyarrs/app/backend/internal/library/edit.go:248]

6. Followed shows not in the Library are returned by `waitingEpisodes` as episode rows with no `title_id`, no `item_id`, and no `state`. `entryHref` already sends these to `/title/show/{tmdb}`. But `canSearch` only checks `itemDot !== 'have'`, and `missingToSearch` only checks `itemDot === 'missing'`, so both include waiting episodes whose date is missing. The details sheet and the week batch then post to `/titles/0/search`, which cannot work. These rows need an Add or Ask action and must be excluded from Download. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:60-64] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:121-124] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:78-80] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:286-299] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:36] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte:48-56] [SOURCE: fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte:105-110]

7. The constraints named in the concept mostly already hold on the server. `calendarDates` applies the part switch, Kid limits through `AllowedTitleIDs`, adds waiting episodes only when the episode part is on, and then applies the personal view filter. `waitingEpisodes` takes `kidMax` and hides shows above a Kid's limit. The feed calls the same `calendarDates`. `RecentShows` returns nothing when the owner turned watch history off, so the personal view keeps follows only. Any Month view built from the page's existing filtered `shown` list inherits the same results, and any new server path must call `calendarDates`. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:107-118] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:145-146] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:153-155] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_waiting.go:60-64] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar_feed.go:39] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:342-345]

8. `docs/discover/calendar.md` is behind the code. It lists Cards and List, the small side month, and `?month=YYYY-MM`, and says each row's dot means only In the Library, Missing, or Coming up. The code has six dot values. The concept's request to update the doc is still open, and it must add the Month view and status words. The concept also warns about the 2 second wait for episode names (`episodeNamesWait`) in `localEpisodeNames`, which a Month view must not extend by loading a separate list. [SOURCE: fork/holyarrs/docs/discover/calendar.md:17] [SOURCE: fork/holyarrs/docs/discover/calendar.md:54-57] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:22] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:173-179]

## Questions Answered

- What exists today for 'Calendar with download status' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone? Answered with 8 cited findings and the concept claim table above.

## Questions Remaining

- Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?
- What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Ruled Out

- A new table or migration for the smallest Calendar status version. `shared-decisions.md` gives no feature 6 table, and the existing `CalendarEntry`, `titles`, `items`, and `slots` data already provide `state`, `keep_up_to_date`, and `release_gate`. Adding a table would also pull in the feature 1 fork migration series for no need here. [SOURCE: specs/context/decisions/shared-decisions.md:16-28]
- Treating the concept's "status dot on every entry" as true for Cards. Cards show no dot in 1.4.22. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte:41-83]

## Dead Ends

- Looking for an existing Month view or a `month` value in `CalendarView`: none exists. MiniMonth is only the side picker. [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:19] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte:42]
- Looking for `release_gate` on the Calendar response: it is not in `CalendarEntry` or `calendarDates`. [SOURCE: fork/holyarrs/app/backend/internal/library/calendar.go:18-73]

## Edge Cases

- Ambiguous input: none blocking. The concept's "status dot on every entry" was ambiguous against the Cards UI, so I recorded the per-view rendering exactly.
- Contradictory evidence: the user doc says the dot means three things, while `ItemDot` has six values. I kept both citations and treated the code as current behavior. This is the iteration edge case.
- Missing dependencies: none. The concept's 10 named files and the supporting route, permission, part, and test files all exist in 1.4.22.
- Partial success: none. Every research action completed.

## Sources Consulted

- `specs/context/decisions/shared-decisions.md`
- `specs/context/holyarrs/concept/feature-06.md`
- `fork/holyarrs/AGENTS.md`
- `fork/holyarrs/docs/dev/architecture.md`
- `fork/holyarrs/docs/dev/modules.md`
- `fork/holyarrs/docs/dev/testing.md`
- `fork/holyarrs/docs/discover/calendar.md`
- `fork/holyarrs/app/backend/internal/discover/calendar.go`
- `fork/holyarrs/app/backend/internal/discover/calendar_waiting.go`
- `fork/holyarrs/app/backend/internal/discover/calendar_feed.go`
- `fork/holyarrs/app/backend/internal/discover/routes.go`
- `fork/holyarrs/app/backend/internal/discover/title_routes.go`
- `fork/holyarrs/app/backend/internal/discover/title_view.go`
- `fork/holyarrs/app/backend/internal/library/calendar.go`
- `fork/holyarrs/app/backend/internal/library/edit.go`
- `fork/holyarrs/app/backend/internal/library/gate.go`
- `fork/holyarrs/app/backend/internal/mediafiles/types.go`
- `fork/holyarrs/app/backend/internal/sources/routes_search_title.go`
- `fork/holyarrs/app/backend/internal/sources/search_shows.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes_calendar.go`
- `fork/holyarrs/app/backend/internal/core/parts/table.go`
- `fork/holyarrs/app/backend/internal/core/parts/table_screens.go`
- `fork/holyarrs/app/backend/internal/mediaservers/store_watch.go`
- `fork/holyarrs/app/backend/internal/library/calendar_captions_test.go`
- `fork/holyarrs/app/backend/internal/discover/calendar_waiting_test.go`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar-captions.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte`
- `fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte`
- `fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar.test.ts`
- `fork/holyarrs/app/frontend/src/lib/discover/calendar-captions.test.ts`
- `fork/holyarrs/app/tests/discover/calendar-today.spec.ts`
- `fork/holyarrs/app/frontend/playwright.config.ts`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`

## Assessment

- New information ratio: 0.88. Six of eight findings are fully new to this packet; two are partially new because the status rendering and search action baseline was already noted in the prior code-skill research. Formula: (6 + 0.5 * 2) / 8 = 0.875, rounded to 0.88.
- Questions addressed: the Round 1 key question about what exists in 1.4.22 and which concept files and claims still hold.
- Questions answered: the Round 1 key question is answered from opened code and docs.
- Questions remaining: 4 of 5 strategy questions remain open for later rounds.

## Reflection

- What worked and why: opening every concept-named file first, then tracing routes, permissions, parts, and message keys, found the real gaps (missing release gate field, wrong Search now on waiting shows, no Month view) with line-level evidence. The prior research lineages supplied the rule set and test commands without re-reading those upstream test files.
- What did not work and why: treating the docs as a description of current behavior failed because `docs/discover/calendar.md` lists only three dot meanings. The code and message keys are the source of truth for UI behavior.
- What I would do differently: in the next round, start from the exact missing contract pieces (JSON fields, routes, permissions, frontend parts) and check tests and snapshots before drafting phases, so the build phases can name exact test commands and snapshot updates.

## Recommended Next Focus

Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys? Specifically: confirm whether the release gate needs new CalendarEntry JSON fields and whether those trigger `testdata/json-keys.txt`; identify the Add and Ask actions for `tmdb_follows` waiting shows; and map the Month view to existing tokens, shared parts, `CalendarView` URL helpers, message keys, and Playwright project entries.

---
title: "HolyArrs fork: research and build phases"
description: "Overview of the topics for our fork of HolyArrs, with their phases, goals, the build order and the rules that hold for all of them."
trigger_phrases:
  - "holyarrs fork phases"
  - "holyarrs fork build order"
importance_tier: "important"
contextType: "planning"
---

# HolyArrs fork: research and build phases

> 15 topics with 131 build phases, for `holyarrs-x-sofa-time`, our fork of HolyArrs 1.4.26. Nothing is built yet. The idea: [feature post](https://community.holyarrs.com/t/holyarrs-x-sofa-time-track-what-you-watch-see-whats-next-and-download-whats-missing/585) and [concept](https://claude.ai/artifact/CMnhfv8HyPFdTMUd8ePmKj).

---

## 1. OVERVIEW

Each topic has a folder. Its first child holds the research. The other children are build phases, each with a `spec.md`, a `plan.md`, a `tasks.md` and a `goal.md`. The `goal.md` of a topic binds the goals of its phases.

The work runs in two parts. The groundwork, topics 001 to 005, gives the builders a code skill, a design system, our own rules, a Git skill and a CLI with its skill. Topics 006 to 015 are the ten features of the concept page. No feature starts before the groundwork is finished. [`016-build-loop/`](./016-build-loop/spec.md) connects all phases in one graph.

---

## 2. THE TOPICS

### 001 Code skill

9 phases in [`001-holyarrs-code-skill/`](./001-holyarrs-code-skill/spec.md).

- `002-scaffold-surface-detection`: The private HOLYARRS skill root keeps its single-hyphen name, is tracked in the repository, and its own probes detect HolyArrs work. Hub route visibility is blocked on compiled-route support.
- `003-backend-references`: A builder can read cited backend rules for modules, stores, migrations, routes, jobs, accounts, outbound and structure checks.
- `004-frontend-references`: A builder can read cited frontend rules for modules, state, routes, i18n, tokens, RTL, accessibility and tests.
- `005-build-test-repin-references`: A builder can read cited rules for build, tests, browser tests, generated files, repairs and private-surface discovery.
- `006-backend-and-shared-recipes`: A builder has copy-ready recipes for the recurring backend changes.
- `007-frontend-recipes`: A builder has copy-ready recipes for the recurring frontend changes.
- `008-build-test-repin-recipes`: A builder has recipes for strings, pages with browser tests, held-back features and release moves.
- `009-checklists-templates-playbook`: A builder can follow short checklists, copy tiny templates and run manual playbook scenarios.
- `010-citation-checker-and-final-pass`: The skill checker catches stale or missing citations and the skill's own final checks pass.

### 002 Design system

13 phases in [`002-holyarrs-design-system/`](./002-holyarrs-design-system/spec.md).

- `002-scaffold-planned-list`: The design-system folder exists with a baseline version pin, empty manifests, folder READMEs and the separate planned concept-parts list that features can name early.
- `003-token-export-and-guide`: tokens.json is generated from tokens.css for light, dark, system-dark and look selectors and the token guide explains token use, aliases and theme overrides.
- `004-manifest-and-part-pages`: components.json lists every lib/ui part and shared helper and every part README carries generated Props, Tokens, Where-used, folder-list and manifest-list blocks.
- `005-capture-screenshots`: A Playwright script captures light, dark, desktop and phone pictures for every route from a throwaway demo install and records source hashes for staleness checks.
- `006-links-and-pages`: Part and page folders hold real READMEs and pictures with code symlinks, and every one of the 89 routes is listed and checked in pages.json.
- `007-shape-words-and-driver`: One command, node design-system/scripts/check.mjs, checks README shape, links, banned words and every other design system rule in order.
- `008-part-docs-atoms`: Every small shared part has a written README with use, states, sizes, words and accessibility.
- `009-part-docs-organisms`: Every larger shared part has a written README with use, states, sizes, words and accessibility.
- `010-icons-guides-front-pages`: The icon list is checked against the code, and DESIGN.md, START.md and the guides explain the visual system.
- `011-page-docs-main`: Every page outside Settings has a README with real pictures on desktop and phone, light and dark.
- `012-page-docs-settings`: Every Settings page has a README with real pictures, and the guides for themes, routes and pictures are written.
- `013-maintenance-release-gate`: Written guides, version checks, a release diff report and the planned-list gate keep the folder true across code changes and newer HolyArrs releases.
- `014-part-gallery-pictures`: A preview page draws all 91 parts with sample content, and every part has one picture with light and dark on desktop and phone.

### 003 Our own AGENTS.md

5 phases in [`003-fork-agents-file/`](./003-fork-agents-file/spec.md).

- `002-skeleton-and-discovery`: Claude Code, Codex, OpenCode, Pi and Vibe started in the repository root load AGENTS.md and fork/AGENTS.md through four tracked root files that HolyArrs does not have, and no file of HolyArrs changes.
- `003-carry-over-upstream-rules`: fork/AGENTS.md carries the upstream technical rules with corrected paths, commands and scope notes, with part owners in core/parts/table_fork.go and a route-groups.txt line and openapi.json summary and answers for every new route.
- `004-add-fork-rules`: fork/AGENTS.md carries the fork-only rules for privacy, repin steps, the own migration series, spec folders, path quoting including folder paths with spaces, commits and the final checks block.
- `005-activate-skill-pointers`: fork/AGENTS.md points at the live code skill and design system folders built by topics 001 and 002 instead of conditional fallback wording.
- `006-check-agents-paths`: A small script proves after every repin that every path, command and link named by fork/AGENTS.md still resolves and the code of HolyArrs has no open change.

### 004 Git skill

5 phases in [`004-holyarrs-git-skill/`](./004-holyarrs-git-skill/spec.md).

- `002-skill-skeleton-and-modes`: The skill fork/sk-git--holyarrs exists, picks the fork or contribute mode from the remote and the goal, asks when unclear, and its tests run on local bare repositories.
- `003-private-details-check`: check-private.sh finds secrets, private paths, addresses, names and forbidden files in commits, whole histories and texts, never prints the found value and stops when it cannot check.
- `004-fork-mode`: In fork mode the skill starts work, makes small signed commits, checks a push and prints its command, carries a repin to a forced push that only the owner runs, and proves that the HolyArrs workflows stay off.
- `005-contribute-mode`: In contribute mode the skill carries one fix to a clean branch from upstream/main, checks it and every text, and posts nothing without a yes for that exact text.
- `006-playbook-and-final-pass`: The playbook covers both modes and the safety stops, the skill check passes, and fork/AGENTS.md sends every Git job to the skill.

### 005 CLI and its skill

8 phases in [`005-holyarrs-cli/`](./005-holyarrs-cli/spec.md).

- `002-connect-and-read`: holyarrs-cli adds a server with a hidden key, shows who the key is, learns the routes of that server and calls every read route, on a released HolyArrs.
- `003-care-and-writes`: The general command sends every method, groups decide what runs at once and what needs a plan and a yes, with dry run, job waiting and long lists.
- `004-route-places-check`: Every route of the source has a place, closed routes say why, and one command after a move to a newer release finds what changed.
- `005-everyday-library`: Short commands find titles, show them, add and ask for them, decide requests, search now and delete, on a released HolyArrs.
- `006-everyday-activity`: Short commands for downloads, calendar, history, watched, messages, jobs and health, on a released HolyArrs.
- `007-skill-and-commands`: An AI finds the skill sk-cli-holyarrs, follows its rules and runs the slash commands, and leaves server and VPN work to the NAS skill.
- `008-catalog-and-playbook`: The skill has a feature catalog of what the program does today and a hand test playbook that checks the safety rules.
- `009-fork-feature-commands`: A recipe, a check and one worked example show how a feature adds its routes and short commands to the CLI and its skill.

### 006 Watched history

9 phases in [`006-f01-watched-history/`](./006-f01-watched-history/spec.md).

- `002-fork-migration-series`: Fork SQL files run in their own series on holyarrs.db after the main migrations, with their own bookkeeping table, checks and a backup before the first run on a database that held data.
- `003-plays-and-hidden-tables`: Both personal tables, their stores, person delete and title re-match handlers exist, a mark links to its title when saved or when the title is added, and the owner's watched_local marks are copied once.
- `004-personal-plays-api`: A signed-in person can add and delete their own plays, read one title's episode state and hide a synced play, with Kids filtered.
- `005-synced-join-and-dedupe`: Own plays merge with server, Kodi, Trakt and Simkl plays by the join rules, one reader lists everything a person watched, and personal marks stay readable when watch history is off.
- `006-episode-tick`: A signed-in person ticks an episode on a Library show card with today's date and Undo, and the mark survives reload. It also tells listeners when a movie or a season was just finished.
- `007-dates-and-month-api`: A person can change a play date, add a season in one request and read a month of own and synced plays in their own time zone. It also lists plays without a date and refuses dates before 1900.
- `008-mark-controls-and-sheets`: Show cards in the Library offer season ticks, the question about earlier episodes, a date sheet with release date and earlier day, and a rewatch, built as parts that feature 2 uses on the title page. The date sheet reaches any month since 1900 in a few presses.
- `009-watched-history-page`: The Watched history page at /settings/watched-history shows plays by local day with counts, filters, sources, entry actions, the date sheet and a show progress panel.
- `010-marks-outside-library`: A person can mark movies and shows before they are in the Library, shows without a TMDB id use ref keys, and copied owner marks are verified.

### 007 Title page buttons

10 phases in [`007-f02-title-page-buttons/`](./007-f02-title-page-buttons/spec.md).

- `002-download-labels-check-releases`: The title page shows its facts, score tiles and action row as the concept pictures do. Owned show Download names the missing seasons and unowned movie actions read Download or Download when released, with Check releases beside Trailer and members still seeing Request. It also adds the named firstScore, titleActions and titleExtras places on TitlePage.svelte with their exact contracts.
- `003-movie-download-add-sheet`: One tap on Download adds the movie at once with the saved choices and then opens a sheet with quality, Start looking and Undo, without leaving the page. The button shows Download, Download when released, Looking for a release, Downloading with a percentage, or On server with Save to device, members get the same button as Request, and a movie not out yet shows its release facts.
- `004-season-cards-episode-rows`: Show seasons appear as cards with server state, a watched tick, an inline Download and a dots menu for Download season, Check releases and Save to device, and an opened season shows each episode with its own Download for managers while members keep Request. The ticks of feature 1 stay.
- `005-watched-progress-episode-ticks`: The title page shows watched progress counted against aired episodes beside server progress, names the next episode on the panel, the season card and the episode row, and dates each watched row.
- `006-mark-watched-sheet`: A signed-in person marks the next episode, a season, the whole show, or a movie watched with a date from any title page, in the Library or not, through feature 1 plays, gets a message with Undo, answers the earlier-episode question under the ticked row, and gets feature 1's TargetPlays with `seasonsOnly` on a show outside the Library, with one Mark watched control.
- `007-change-watched-date`: The green Watched button of a watched movie or a fully watched show offers Change date, Watched again and Remove from watched, without losing history, and Undo after a removal brings every play back with its date.
- `008-lists-and-favourite-buttons`: The lists button ticks which lists a title belongs on and makes a new list, the heart toggles favourites, and a watched title drops off the Watchlist while its item is never deleted by the page. A show also shows Dropped with Bring back, or Drop show.
- `009-phone-bar-and-polish`: Phone title pages show a Download bar in place of the tab bar with watched, lists and favourite icons once the labelled buttons scroll past, Where to watch, Cast and crew and Related links stand as in the concept pictures, a downloading show fills its button, and the final board passes light, dark, phone, RTL and accessibility checks.
- `010-aired-count-everywhere`: Library cards, list rows, watched marks, the Library title page and the season card count aired episodes outside the specials, a show with fewer files than aired episodes is never shown as finished, and a note explains the change once.
- `011-aired-count-home-calendar`: Home, Calendar, the request window, the season tools and the AI tool list count aired episodes, and the old-app answers stay as they are.

### 008 Up next

10 phases in [`008-f03-up-next/`](./008-f03-up-next/spec.md).

- `002-up-next-backend`: A signed-in person gets GET /api/v1/my/up-next with their shows in progress, the next aired episode, watched and left counts, last watch date and server state, with Kids filtered and an empty answer when watch history is off.
- `003-watch-page-list-view`: A signed-in person opens /watch from Watch under Your stuff and sees a list of shows in progress with the next episode, episodes left, progress, server state, a sort pick and a Download button for missing episodes where they may search.
- `004-poster-grid-view`: The Watch page offers a poster grid with the next episode, episodes left, progress and server state on each card, a short card form on phones, and the view choice saved to the account.
- `005-split-days-setting`: The owner can read and change the Up next split days setting, with a default of 30 days and a range check, and the Up next answer reports the saved days.
- `006-watch-page-groups`: The desktop Watch page shows the most recent show as a header and groups its grid by the saved split days, and /watch/up-next lists all shows with sort, filter, search, both groups and the owner split days control.
- `007-download-ask-and-panel`: Missing episodes offer Download to people who may search and Ask to those who may not, a bulk banner on the Up next page downloads all missing next episodes, and a Downloading panel sits beside the Watch list.
- `008-up-next-own-marks`: Up next reads everything the person watched through the one reader of feature 1, so own marks count toward the next episode, totals and last watch date even when watch history is off.
- `009-tick-moves-row`: A tick on a row, desktop card or header marks the next episode, moves the show on to the following one and to the top, offers Undo, and restores the previous state when a mark fails.
- `010-watch-tab-and-movies`: The Watch page shows the movies on the Watchlist, its header has download, check releases, lists and favourite buttons, the phone page has the TV shows and Movies sections, and the Up next search matches list names. The phone tab bar stays as it is.
- `011-dropped-and-rewatched-shows`: A person can drop a show and bring it back, and a finished show returns to Up next when it is watched again.

### 009 Watchlist and lists

10 phases in [`009-f04-watchlist-and-lists/`](./009-f04-watchlist-and-lists/spec.md).

- `002-list-tables-store`: The three list tables exist with cleanup on person delete, triggers that link list items to titles and nullable import-run columns on lists and list items for Undo.
- `003-list-crud-api`: Signed in people can create, list, read, rename and delete their lists and pick who sees them, the Watchlist is made at the first read, with scopes, part owners and regenerated route snapshots.
- `004-list-items-api`: Owners and picked viewers can add titles, owners can remove and reorder them, and a title page can read its membership in own and shared lists with the owner named, through the remaining four list routes. An add keeps an import run id only when the run belongs to the person.
- `005-list-progress-and-kid`: List answers show per viewer watched and total counts and episode progress from own and synced plays, and Kid accounts only see and add titles within their limit.
- `006-lists-and-list-page`: The Lists page shows personal lists as rows, the list page shows a header with counts and Not watched first, New list asks a name, Delete asks first and the menu has Lists.
- `007-add-titles-and-ticks`: People can search and add titles on or off the server on an add page, tick a row to save a play with Undo and untick after a question, which ships the smallest useful version.
- `008-sharing-order-covers`: People can save the Covers view, share lists with picked active adults, reorder and remove items on an order page and see list covers.
- `009-watchlist-read-and-state`: Watchlist reads hide watched titles, return next episode or title count and carry server state for list rows.
- `010-watchlist-ui-and-download`: List rows show Download, Request or the server state, one press requests or downloads every missing movie of a list, and empty lists suggest titles from the Watchlist. Before watched movies are sent, the press asks whether to include them.
- `011-lists-page-shelves`: The Lists page shows the Watchlist as a TV shows shelf and a Movies shelf, a featured personal list with its titles, side cards and Watchlist cover tiles.

### 010 Import history

10 phases in [`010-f05-import-history/`](./010-f05-import-history/spec.md).

- `002-preview-api`: A signed-in adult with ask rights reads live counts of watched movies, watched episodes, ratings, Watchlist titles and lists with Library matches, and the source account name, for Simkl or Trakt, while watch history off and blocked accounts are reported correctly and no table is created.
- `003-guided-preview-shell`: A signed-in adult opens Bring in your history at /settings/import-history, picks Simkl or Trakt, signs in with a short code, has Bring in what I watch elsewhere switched on with a message and sees what was found, while Kids, restricted accounts, plugins and watch history off get clear states.
- `004-import-run-ledger`: The fork migration series adds import_runs, import_run_parts, import_matches, import_missing and import_run_favourites with store functions, a run can be marked stopped, person deletion clears import runs, and delete-by-import leaves pre-existing rows intact.
- `005-confirmed-import-job`: A confirmed Simkl or Trakt import runs in the background with progress per part, writes movies, episodes, ratings, Watchlist and lists through owner functions, saves the missing Watchlist titles, sends a message when done, and Undo removes only that run, is safe to call twice and starts no download.
- `006-full-guided-page`: The check step has a switch and count per part, a run shows one percent and a row per part and can be left, the done view shows what came across with Go to Up next and Undo, and the bell message opens the page.
- `007-sofa-time-reader`: An uploaded Sofa Time export ZIP is read within strict limits into the shared preview with notes on what is left out, imports plays, scores, Watchlist, own lists, favourites and dropped shows with Undo, and its temporary file is removed when done.
- `008-sofa-time-file-picker`: The import page offers a Sofa Time card, uploads a chosen or dropped export ZIP from a sheet to the preview, says what in the file is left out or has no date, works while watch history is off, and shows clear errors for a file that cannot be used.
- `009-match-chooser`: A title without an id is looked up by name and year, one hit counts, a title with more than one hit appears in the chooser, a picked match writes the rows once, and an unpicked title stays out and can be picked later.
- `010-optional-download`: A run that was started with download_missing sends its missing Watchlist titles through the normal add or search path, or as a Request when the person may not add, while other runs, Kids and restricted accounts send nothing.
- `011-run-control-and-missing`: A person can stop an import, finds the latest run back and chooses on the check step to download what is missing.

### 011 Calendar and download status

5 phases in [`011-f06-calendar-download-status/`](./011-f06-calendar-download-status/spec.md).

- `002-calendar-status-actions`: List, Cards and the header look as the concept pictures, every date says in words what will happen, a row with several dates shows the most pressing one, managers get Download when missing or not kept and a quiet Keep up to date on List rows, and a member or Kid sees no failing action.
- `003-waiting-shows-add-ask`: Followed shows outside the Library never post to titles 0 search and show one Add or Ask path to the existing show page while managers and members without that right see only the words.
- `004-month-view-count`: Month joins Cards and List on both widths with its own month pager. It draws the month grid and the agenda of the concept pictures from the filtered dates, loads a month that is not loaded yet, and counts the rows that download by themselves and the rows that wait, also with crowded days, keyboard and screen reader.
- `005-movie-release-gate`: The Calendar API sends the movie release gate fields, and movie dates in List, Cards and Month put the gate into localized words from gate_driver without using the server English reason or claiming a hand Download is blocked.
- `006-calendar-docs-acceptance`: The Calendar user docs match the visible words, Month view, count, action rules, search schedule wording and movie gate words, and the full check set passes at desktop and phone, light and dark, right to left, member and Kid with the feed still matching the page filter.

### 012 Personal ratings

5 phases in [`012-f07-personal-ratings/`](./012-f07-personal-ratings/spec.md).

- `002-ratings-table-store`: The fork migration series adds user_ratings, its store keeps one private score per person, title and season, person deletion clears it, and exported helpers serve imports and public profiles.
- `003-ratings-api`: A signed-in person can read their own rating history, read one title's rows, save a score and delete one row, while Kids see and change only titles they may see, and an Undo can put a score back with its import run.
- `004-score-tile-and-sheet`: Your score sits first in the title page score row, opens a bottom sheet on a phone or a small dialog on desktop, and saves or clears a score out of 10 with an optional note even when no other score exists.
- `005-still-to-rate`: A signed-in person sees watched movies and finished show seasons with no own score at /profile/ratings, newest first, scores one with a single press, opens their rating history, and watch history off or unlinked shows clear empty states.
- `006-rating-prompt`: One score question comes right after the tick of a movie or of the last aired episode of a finished season, also without a linked account, and at the next title page visit after playback elsewhere, as a dialog on desktop and a bottom sheet on phone, asked once per person. Each person can turn the question off in their settings.

### 013 Personal profile

12 phases in [`013-f08-personal-profile/`](./013-f08-personal-profile/spec.md).

- `002-profile-tables-cleanup`: The fork migration adds favourites and profile_settings with five switches and the cover from a favourite, person deletion clears them, and exported stores are ready for later routes and feature 10.
- `003-own-profile-first-cut`: The signed-in person opens /profile and sees name, role, picture, episodes, movies and estimated total time, the current download, the Still to rate link and empty states, with Kid totals filtered.
- `004-favourites-api-store`: A signed-in person can list, add and remove favourites for Library and non-Library movies and shows with Kid filtering, and feature 2 gets its store and routes.
- `005-open-favourites-screen`: /profile/favourites has TV show and movie tabs with hearts and On server or Download, and /profile shows both favourite shelves with View all.
- `006-my-tv-shows`: One read gives each watched show its group, progress, next episode and server state, also with watch history off, and /profile draws My TV shows rows and cards.
- `007-profile-edit-view-api`: Routes save the five switches and the cover from a favourite, and give another person only the opened parts, a day later, with one 404 for every refusal.
- `008-edit-profile-screen`: The Edit profile page changes picture, name, the cover from favourites and the five switches, and /profile shows the cover and the Edit button, with no tab bar on a phone.
- `009-see-it-as-others`: /profile/[id] shows only the opened parts, the preview shows the banner, and the share button and shared lists lead to it.
- `010-level-and-badges`: A level with name, sign and percent and 60 badges, worked out by the server, shown on /profile, on /profile/badges and to others inside Totals and level.
- `011-manage-into-profile`: Every entry of the phone Manage sheet moves to the profile page, and the phone tabs become Home, Watch, Lists, Calendar and Profile, with Explore, Library, Search and Requests on the profile page.
- `012-my-tv-shows-page`: /profile/shows lists all shows of the person with filters, sort, progress, next episode, air words and Download.
- `013-badge-moments`: Reached badges and levels are kept and dated, a new one is told once, an import gives one summary and each person can turn levels off.

### 014 Activity and Wrapped

6 phases in [`014-f09-activity-and-wrapped/`](./014-f09-activity-and-wrapped/spec.md).

- `002-month-read-api`: A signed-in person fetches their own month of plays, daily buckets and summary in their time zone from GET /api/v1/my/month, and the titles of one day from GET /api/v1/my/month/day.
- `003-your-month-screen`: A signed-in person sees Viewing activity under Profile: the month day by day, what was watched on a pressed day, its numbers and who can see it, on desktop and phone in light, dark and right to left.
- `004-wrapped-card`: Viewing activity opens the Wrapped view of a finished month with its numbers, most watched show, busiest day, top genre and artwork.
- `005-save-and-share-image`: The Wrapped card saves as a PNG and shares as an image where the browser allows, with no server name, host or origin on it.
- `006-stored-month-summaries`: Finished months are stored by a job and again before their sources are erased, and the stored card is used only when the sources are gone.
- `007-year-and-past-cards`: Viewing activity shows the Wrapped cards of past months, a card for the year that opens on 1 January, the earlier totals and the six tiles.

### 015 Public profiles

14 phases in [`015-f10-public-profiles/`](./015-f10-public-profiles/spec.md).

- `002-visibility-settings-api`: Every person starts private with a made-up handle, level private and seven parts at Only me, can set part and list audiences, the owner can switch the feature off, Kids are refused, and person delete clears all feature 10 rows.
- `003-visibility-settings-screen`: A signed-in person opens /settings/profile-visibility, picks a level and a made-up handle, turns people on or off for themselves, opens each part to a chosen audience and returns to private.
- `004-same-server-profiles`: A signed-in non-Kid person opens another person's profile on this server and sees only opened parts, while Calendar hides private follower names.
- `005-maker-pages`: A signed-in person opens a maker page at /add-ons/makers/[login] with that maker's plugins and themes from existing signed lists, and maker names on plugin and theme pages link there when a GitHub login exists.
- `006-hide-title`: A person hides or shows a single title from its title page, and a hidden title stays out of everything other people can see.
- `007-follow-requests-and-privacy`: A person on the same server asks to follow someone, the other person approves, declines, removes, blocks or reports, and parts for followers open only after approval.
- `008-following-feed`: A person sees what people they follow on the same server watched, with shared fields only and unreached episodes hidden, and browses their shared lists.
- `009-recommend-title`: A person recommends a movie or show to people on the same server they follow and are followed by, without a message, sees what others recommended on the Following page, and blocked people and Kid accounts cannot send or receive.
- `010-hosted-copy-and-outbox` (blocked, see section 5): An opened list is sent to it over outbound calls and can be deleted there again, tested against a stand-in. The preview marks a saved copy that is older than the own data, and the next publish leaves out what is gone.
- `011-public-lists-screen` (blocked, see section 5): A signed-in person opens a public list, downloads a title or saves a copy to their own lists, and sees opened lists in the preview page before publishing or deleting the hosted copy.
- `012-profile-preview` (blocked, see section 5): A person sees exactly what would leave the server before anything is published, and nothing is published without that preview. The page shows when the public copy is older than the own data, with a button to publish again.
- `013-public-profile-and-find` (blocked, see section 5): A signed-in non-Kid person opens a published profile with only opened parts and local overlap labels, and uses /profiles/find to see people ranked by overlap worked out on their own server.
- `014-follow-details`: The Following page and the title page show state, scores, season position, list events, filters and public lists as the pictures show.
- `015-profile-messages`: The bell tells a person about a follow request, an accepted request and a recommended title, with a switch per kind, read state and removal when the reason is gone.

---

## 3. BUILD ORDER

A phase starts when every phase it needs is finished. The steps below follow from the dependencies in the `phases.json` files. Phases in the same step can be built side by side, but two phases that edit the same file are better built one after the other.

1. `001/002`
2. `001/003`, `001/004`, `001/005`, `003/002`
3. `001/006`, `001/007`, `001/008`, `002/002`, `003/003`, `004/002`
4. `001/009`, `002/003`, `003/004`, `004/003`
5. `001/010`, `002/004`, `004/004`
6. `002/005`, `004/005`
7. `002/014`, `004/006`
8. `002/006`, `005/002`
9. `002/007`, `005/003`
10. `002/008`, `002/009`, `005/004`
11. `002/010`, `005/005`
12. `002/011`, `005/006`
13. `002/012`, `005/007`
14. `002/013`, `005/008`
15. `003/005`, `005/009`
16. `003/006`, `006/002`, `007/002`, `011/002`
17. `006/003`, `007/003`, `008/002`, `010/004`, `011/003`, `012/002`, `013/002`
18. `006/004`, `008/003`, `008/005`, `009/002`, `011/004`, `012/003`, `013/004`
19. `006/005`, `008/004`, `009/003`, `011/005`, `012/004`
20. `006/006`, `006/007`, `008/006`, `008/008`, `009/004`, `011/006`, `012/005`
21. `006/008`, `008/007`, `009/005`, `013/003`
22. `006/009`, `006/010`, `007/004`, `008/009`, `009/006`, `010/002`, `012/006`, `013/005`, `013/007`, `014/002`
23. `007/005`, `008/011`, `009/007`, `009/009`, `010/003`, `010/005`, `013/008`
24. `007/006`, `007/010`, `009/008`, `010/006`, `010/007`, `013/011`, `015/002`
25. `007/007`, `007/008`, `007/011`, `009/010`, `010/008`, `010/009`, `013/006`, `013/009`, `015/005`
26. `007/009`, `008/010`, `009/011`, `010/010`, `013/010`, `013/012`, `014/003`
27. `010/011`, `013/013`, `014/004`, `015/003`
28. `014/005`, `014/006`, `015/004`
29. `014/007`, `015/006`
30. `015/007`, `015/010`
31. `015/008`, `015/011`
32. `015/009`, `015/012`
33. `015/013`, `015/014`, `015/015`

The first phase of feature 1, `006/002`, comes before every phase with a new table. HolyArrs skips a migration whose number is lower than the highest one it already ran. Our tables therefore get their own series, so an update of HolyArrs can never skip them.

---

## 4. RULES FOR ALL TOPICS

- [`context/decisions/shared-decisions.md`](./context/decisions/shared-decisions.md) says who defines each table, route and screen part. It wins over every spec.
- [`context/decisions/review-notes.md`](./context/decisions/review-notes.md) lists what the research had wrong.
- [`context/holyarrs/concept/`](./context/holyarrs/concept/concept.md) holds the text of the concept page.
- [`context/checks/baseline-1.4.22/`](./context/checks/baseline-1.4.22/README.md) holds the test results of the untouched release 1.4.22. Run them again on 1.4.26 before the first build.
- **Build on a path without spaces.** The build of HolyArrs fails in a folder with a space in its path. On a path without spaces it passes. Clone the fork to such a path before a build phase starts.
- **Commands** run from the root of the repository.
- **Public, except private things.** Decision 120 says what is public and what never is. Nothing is pushed without the word of the owner, and nothing is posted at HolyArrs without a yes for that exact text.

---

## 5. OPEN DECISIONS

1. **Profiles for people on other servers.** `015-f10-public-profiles/context/online-service.md` advises against an online service: a person sends a friend a signed file. The four phases of topic 015 stay blocked until the owner chooses.
2. **Switching the question for a score off.** Now Skip is the only way. A switch per person is small work.
3. **Request what is missing** takes every movie on a list that is not on the server, also one that is watched already. Leaving watched ones out is the other choice.

---

## 6. BACKGROUND

Code, tools and specs stand in one repository, `holyarrs-x-sofa-time`, on the branch `sofa-time`. The code of HolyArrs keeps its place at the root.

### What we want


The post and the concept page say the same since 2026-12-28:

- **Tracking stands apart from downloading.** People can track titles that are not on their server, and tracking never downloads anything. HolyArrs 1.4.12 only marks titles in the Library, so this needs our own per-person record.
- **It replaces a tracking app.** Past viewing and titles people look forward to count as much as what is on the server.

### Where the post stands


Live in Feature ideas since 2026-12-28: https://community.holyarrs.com/t/holyarrs-x-sofa-time-track-what-you-watch-see-whats-next-and-download-whats-missing/585. HolyArrs also opened GitHub issue #3333 for it: https://github.com/HolyArrs/HolyArrs/issues/3333. Check the replies and votes there before planning a feature.

### Other folders

[`context/`](./context/README.md) holds the mockups, the examples per page and feature, the decisions and the checks. Start with [`context/holyarrs/`](./context/holyarrs/README.md) for a design question. The live concept: https://claude.ai/artifact/CMnhfv8HyPFdTMUd8ePmKj

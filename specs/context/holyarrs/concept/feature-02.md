## 2. Mark watched, lists and Download on every title page
The show and movie page gets a labelled button for everything you do with a title: download it, mark it watched, put it on a list or make it a favourite. The steps show each button and what changes when you press it.

### A show

#### The show page
Watched progress and server progress sit side by side. Download names the seasons that are missing.

[screen shots/t-show-d.jpg: Desktop. The show page. Watched progress and server progress sit side by side. Download names the seasons that are missing.]

[screen shots/t-show-p.jpg: Phone. The show page. Watched progress and server progress sit side by side. Download names the seasons that are missing.]

#### Press Mark watched
Choose the next episode, the season or the whole show, then when you watched it.

[screen shots/t-mark-d.jpg: Desktop. Press Mark watched. Choose the next episode, the season or the whole show, then when you watched it.]

[screen shots/t-mark-p.jpg: Phone. Press Mark watched. Choose the next episode, the season or the whole show, then when you watched it.]

#### The episode is marked
Progress goes from 9 to 10 of 36, next up becomes S2 E5, and Undo takes it back.

[screen shots/t-after-d.jpg: Desktop. The episode is marked. Progress goes from 9 to 10 of 36, next up becomes S2 E5, and Undo takes it back.]

[screen shots/t-after-p.jpg: Phone. The episode is marked. Progress goes from 9 to 10 of 36, next up becomes S2 E5, and Undo takes it back.]

#### Tick an episode further on
Ticking episode 6 asks whether you saw 4 and 5 too.

[screen shots/t-ask-d.jpg: Desktop. Tick an episode further on. Ticking episode 6 asks whether you saw 4 and 5 too.]

[screen shots/t-ask-p.jpg: Phone. Tick an episode further on. Ticking episode 6 asks whether you saw 4 and 5 too.]

#### Press the lists button
Tick the lists it belongs on. The button goes from 1 list to 2 lists.

[screen shots/t-list-d.jpg: Desktop. Press the lists button. Tick the lists it belongs on. The button goes from 1 list to 2 lists.]

[screen shots/t-list-p.jpg: Phone. Press the lists button. Tick the lists it belongs on. The button goes from 1 list to 2 lists.]

#### Press the dots on a season
Download that season, check its releases or mark it watched.

[screen shots/t-dots-d.jpg: Desktop. Press the dots on a season. Download that season, check its releases or mark it watched.]

[screen shots/t-dots-p.jpg: Phone. Press the dots on a season. Download that season, check its releases or mark it watched.]

#### Open a season
Every episode has its own Download and its own tick.

[screen shots/t-s6-d.jpg: Desktop. Open a season. Every episode has its own Download and its own tick.]

[screen shots/t-s6-p.jpg: Phone. Open a season. Every episode has its own Download and its own tick.]

#### Further down the page
Related titles, videos and links. On the phone the buttons stay within reach.

[screen shots/t-more-d.jpg: Desktop. Further down the page. Related titles, videos and links. On the phone the buttons stay within reach.]

[screen shots/t-more-p.jpg: Phone. Further down the page. Related titles, videos and links. On the phone the buttons stay within reach.]

### A movie

#### The movie page
Still in cinemas, so the button reads Download when released.

[screen shots/t-movie-d.jpg: Desktop. The movie page. Still in cinemas, so the button reads Download when released.]

[screen shots/t-movie-p.jpg: Phone. The movie page. Still in cinemas, so the button reads Download when released.]

#### Press Mark watched
A movie only needs a date: just now, on release date or another day.

[screen shots/t-mmark-d.jpg: Desktop. Press Mark watched. A movie only needs a date: just now, on release date or another day.]

[screen shots/t-mmark-p.jpg: Phone. Press Mark watched. A movie only needs a date: just now, on release date or another day.]

#### The movie is marked
The button turns green, the date appears and the movie leaves the Watchlist.

[screen shots/t-mafter-d.jpg: Desktop. The movie is marked. The button turns green, the date appears and the movie leaves the Watchlist.]

[screen shots/t-mafter-p.jpg: Phone. The movie is marked. The button turns green, the date appears and the movie leaves the Watchlist.]

#### Press the green Watched button
Change the date, add a rewatch or remove the mark.

[screen shots/t-magain-d.jpg: Desktop. Press the green Watched button. Change the date, add a rewatch or remove the mark.]

[screen shots/t-magain-p.jpg: Phone. Press the green Watched button. Change the date, add a rewatch or remove the mark.]

### The buttons together

#### Before and after
What each button looks like once pressed, and what else changes with it.

[screen shots/t-board-d.jpg: Desktop. Before and after. What each button looks like once pressed, and what else changes with it.]

[screen shots/t-board-p.jpg: Phone. Before and after. What each button looks like once pressed, and what else changes with it.]

### Feature idea
Give every show and movie page the same row of buttons: Download, Check releases, Trailer, Mark watched, lists and a heart. Each button says in words what it does and changes as soon as it is pressed. Download stays the main one and names what it gets, such as "Download seasons 4 to 6".

### Rationale

#### What I use in Sofa Time
Mark watched, my lists and the heart are the main buttons on every title. I press one, it changes, and my place in the show moves with it. The seasons sit below with their own ticks.

#### What HolyArrs 1.4.12 has
The title page is about files. It has one state button (In library, Downloading 62%, Get missing), an unlabelled plus for a movie that is not in the Library, and Check releases inside the More menu (TitlePage.svelte). My watched marks show only on Library cards, and the title page has no watched button, no personal list and no favourite. HolyArrs knows what is on the server, which Sofa Time cannot, so one page could answer both "what did I see?" and "what can I play?".

### Implementation suggestion Large build
Smallest useful version. Name the missing seasons in the main button, label the plus on movies Download or Download when released, and move Check releases out of the More menu. That needs no backend change. Mark watched follows with the per-person marks from Watched history.

#### What to build
One row of labelled buttons for shows and movies: Download, Check releases, Trailer, Mark watched, lists and favourite. Mark watched opens a small menu on desktop and a sheet on the phone, and each press shows a toast with Undo.

Shows: A main button label built from the seasons: Download seasons 4 to 6 when more than one is missing, Download season 6 for one, then the existing state words. It runs PUT seasons/{n} with keep_up_to_date and a season search for each.

Show Check releases as a visible secondary button beside Trailer instead of in More.

A SeasonCard component: artwork bleeding into the card, date, server state from the season facts the Library already has, watched tick, dots menu with Download season, Check releases and Save to device.

Extend GET /api/v1/my/watched, or add GET /api/v1/my/watched/{titleId}, to return watched episode numbers per season. Today it returns counts only.

Episode rows in the opened season: watched tick (PUT /titles/{id}/watched for the owner) and a small Download that runs the search with item_id.

A Download bar on phones in place of the tab bar on title pages. Mark watched, lists and favourite join it as icons once the page scrolls past their labelled buttons.

Where to watch from the existing WatchOn cache, as plain service names.

Movies: One DownloadButton component with five states: Download, Download when released, Looking for a release, Downloading N%, On server with Save to device beside it. The words map to states the page already computes.

Pick Download or Download when released from the movie's dates: no digital or disc date yet means when released, with the Release gate set to released.

One tap adds the movie with the saved defaults (savedDefaults, gateDefault), then opens a sheet with quality (the Pick rules offered for movies), Start looking (the three gate choices) and Undo.

Undo deletes the just-added title. A short-lived undo window, or reusing the delete route, needs a decision. Not checked whether delete keeps history rows.

#### What to watch out for
Download needs manage_library. A member sees Request with the same placement, through AskShowDialog. A Kid account above its age limit gets 403 and sees nothing.

PUT /titles/{id}/watched is owner only. Until the per-person marks from Watched history exist, other people see ticks they cannot change.

Read watch history is a switch and can be off. Then hide ticks and progress instead of showing zero.

Episode-level watched data is not in the current /my/watched answer, so the per-episode ticks need a backend change. Not checked whether the stored history keeps episode numbers for every source.

The lists button needs the tables from the Lists idea and the heart needs the favourites table from the Profile idea. Leave each button out until its table exists.

Running six season searches at once could load the indexers. Not checked how the job queue rate-limits them.

Only people with manage_library can add. Members get the same button worded as Request, through AskMovieDialog, and their state reads Requested, looking for a copy.

Which quality sets a server has depends on its setup. Standard, Lite, Best and 4K are the built-in presets, 4K is meant for a second Version, so the sheet should list what /pick-rules returns.

Hands-off mode has no Library folder, so the one-tap add must not wait for a folder.

Save to device needs the Save files permission and never shows for Kid accounts.

A cinema date in the past with no digital date is common for months. The Looking state should say why nothing happens, not look stuck.

Existing code to reuse (21 files)
Title page with hero actions and the More menuapp/frontend/src/lib/discover/TitlePage.svelte

Own-copy state (have, downloading with percent, failed, missing)app/frontend/src/lib/discover/title-owned.svelte.ts

Season shelf and episode rowsapp/frontend/src/lib/shows/SeasonFolds.svelte

Episode list with stills, dates and per-row slotsapp/frontend/src/lib/shows/EpisodeList.svelte

Keep a season up to date (PUT /titles/{id}/seasons/{number})app/backend/internal/shows/routes.go

Search one season or one episode (season, item_id in the body)app/backend/internal/sources/routes_search_title.go

Per-person watched counts by show and season (GET /my/watched)app/backend/internal/mediaservers/watched_mine.go

Mark a movie or one episode watched, owner onlyapp/backend/internal/mediaservers/routes_watched_local.go

Streaming services per region from TMDBapp/backend/internal/discover/watchon.go

Outside scores on the title pageapp/frontend/src/lib/discover/TitleScores.svelte

Trailer rowapp/frontend/src/lib/discover/TitleTrailers.svelte

Cast circleapp/frontend/src/lib/ui/PersonCircle.svelte

Bottom sheetapp/frontend/src/lib/ui/Sheet.svelte

Add movie box with folder, Pick rules and Release gateapp/frontend/src/lib/requests/AddMovieDialog.svelte

Release gate choices and their wordsapp/frontend/src/lib/mediafiles/title-defaults.ts

Built-in quality sets Standard, Lite, Best and 4Kapp/backend/internal/mediafiles/pick_rules.go

Check releases sheetapp/frontend/src/lib/discover/CheckReleasesSheet.svelte

Status words incl. Coming soon and Requested, looking for a copyapp/frontend/src/lib/ui/title-status.ts

Save a Library file to the device (save_files permission)app/backend/internal/library/routes_file_save.go

Toasts with an action button, used for Undo elsewhereapp/frontend/src/lib/requests/offer-undo.ts

Follow button for calendar and noticesapp/frontend/src/lib/ui/FollowButton.svelte

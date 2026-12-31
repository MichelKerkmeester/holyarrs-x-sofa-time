
HolyArrs design ideas

# HolyArrs design ideas

HolyArrs could replace the app you use to track shows and movies, such as Sofa Time. You keep a record of what you have watched and a list of what you are looking forward to.

Tracking is separate from downloading. You can track a show you stream or a movie you saw in the cinema, also when it is not on your server. Tracking a title never downloads it. The Download button is there for when you want it.

These are concept mockups with sample data, and the layouts take cues from Sofa Time. The notes come from reading the 1.4.12 source (1.4.17 for public profiles), not from running these features, and build sizes are rough guesses. The plan itself is based on HolyArrs 1.4.26. Take whatever is useful.

The full plan is public, with specs for every idea: [skilled_app_holyarrs-x-sofatime on GitHub](https://github.com/MichelKerkmeester/skilled_app_holyarrs-x-sofatime). Nothing is built yet.

1. Watched history3 steps

2. Mark watched, lists and Download on every title page13 steps

3. Up next4 steps

4. Watchlist and personal lists11 steps

5. Import watch history from Sofa Time, Simkl or Trakt7 steps

6. Calendar with download status3 steps

7. Personal ratings3 steps

8. Personal profile6 steps

9. Viewing activity and Wrapped2 steps

10. Public profiles and following16 steps

BothDesktopPhone
All ideas

## 1. Watched history
A dated record of every episode and movie a person watched, from their own marks and from Plex, Trakt or Simkl. Entries can be corrected, repeated or removed.

### Watched history
Everything by day, with where each entry came from.

[screen shots/k-hist-d.jpg: Desktop. Watched history. Everything by day, with where each entry came from.]

[screen shots/k-hist-p.jpg: Phone. Watched history. Everything by day, with where each entry came from.]

### Press the dots on an entry
Change the date, add a rewatch or remove it. A play from Plex stays in Plex.

[screen shots/k-fix-d.jpg: Desktop. Press the dots on an entry. Change the date, add a rewatch or remove it. A play from Plex stays in Plex.]

[screen shots/k-fix-p.jpg: Phone. Press the dots on an entry. Change the date, add a rewatch or remove it. A play from Plex stays in Plex.]

### Change the date
Pick just now, the release date or any earlier day.

[screen shots/k-date-d.jpg: Desktop. Change the date. Pick just now, the release date or any earlier day.]

[screen shots/k-date-p.jpg: Phone. Change the date. Pick just now, the release date or any earlier day.]

### Feature idea
Every person gets a dated history of episodes and movies, also for titles that are not on the server. Marks made by hand and plays from Plex, Trakt or Simkl land in the same list. Each entry can get another date, count as a rewatch or be removed. Marking happens on the title page, in Watch and in lists, and all three feed this one record.

### Rationale

#### What I use in Sofa Time
My history belongs to me. I can mark something I saw in the cinema or on a streaming service, put the right date on it and fix a mistake later.

#### What HolyArrs 1.4.12 has
HolyArrs reads history from media servers, Trakt and Simkl, so it already knows a lot. But it cannot be told anything by most people: PUT /api/v1/titles/{id}/watched is owner only and has no button. GET /api/v1/my/watched answers with counts per season, so no page can show which episodes were seen or when. A personal record would fill that gap and feed Up next, lists and activity.

### Implementation suggestion Large build
Smallest useful version. Add the per-person plays table keyed by TMDB id, and a tick on the episode rows of shows in the Library for the signed-in person, with today's date and Undo. The date sheet, season ticks, history page and titles outside the Library can follow.

#### What to build
A new table for a person's own plays, for example user_plays (id, user_id, kind, tmdb_id, season, episode, title_id, watched_at, created_at). It is keyed by kind, TMDB id, season and episode, as tmdb_follows is by kind and TMDB id, so a title can be marked before or without being in the Library. title_id is empty until it is. One row per play means a rewatch keeps the first date.

A second small table for un-ticked items with the same key, for example user_unwatched (user_id, kind, tmdb_id, season, episode, title_id, at). It hides synced plays up to that time and a later play shows again, the way an unwatched owner mark works today.

Routes for the signed-in person: POST /api/v1/my/plays with kind, tmdb_id, a list of episodes and a date choice, PUT and DELETE /api/v1/my/plays/{id}, and GET /api/v1/my/plays by month and kind. One request for a whole season lets Undo take back the whole group.

Extend the answer of WatchedBy, or add GET /api/v1/my/watched/{kind}/{tmdb_id}, with episode numbers, last date and where each came from (own mark, Plex, Trakt, Simkl). Synced rows join through title_id, own plays through the TMDB id.

Fill title_id when a marked title is added to the Library, and clear it without deleting the play when the title goes (ON DELETE SET NULL).

Ticks on season and episode rows, the question about earlier episodes, the date sheet and the Undo toast.

A Watched history page under Profile. A synced entry offers Remove from my history and says that the play stays on the media server. Changing its date saves an own play and hides the synced one.

Copy the owner's watched_local marks into the new tables, taking the TMDB id from titles.source_ids, and keep the Kodi push for the owner.

#### What to watch out for
Read watch history can be off. SetWatchHistory then deletes watch_state, trakt_watch_state and simkl_watch_state. It leaves watched_local alone, but WatchedBy returns early when the switch is off, so owner marks disappear from view. Personal marks should stay out of that delete and be read before that early return.

Synced history cannot fill a full dated list. When rows are added up, the play count grows and only the latest date is kept, so older plays of a rewatch have no date. plex_playbacks has start times but no season or episode column, only a title and the server's item key.

An own mark and a synced play of the same viewing need one rule to count once, for example same episode within a day. Without it a tick followed by the next Plex read looks like a rewatch.

playedSince looks at plays from every account on every server. For personal marks it must look only at that person's accounts, or someone else's play would bring back an episode they un-ticked.

Only Kodi gets marks written back today (watched_push.go). A tick would not change Plex, Jellyfin, Emby, Trakt or Simkl, and the page should not suggest it does.

Kid accounts cannot link Trakt or Simkl, so own marks could be their only way to track. The routes still need the age limit check, and a decision on whether a Kid may remove entries.

Not every Library title has a TMDB id. titles.source_ids is free JSON and metadata_source can also be tvmaze, tvdb or local. AddMovie refuses a movie without one, but a show can lack it. Such a show could still be marked by title_id, with that mark lost if the show leaves the Library, or the key could be a ref like the one asks use (tvmaze:82). The table needs a check that at least one of the two is set.

Episode numbers follow the show's chosen order (aired, absolute, dvd). A mark made on TMDB numbers before the show is added can land on another episode if the Library uses a different order. Synced history from servers, Trakt and Simkl still covers Library titles only.

People are removed by a hand written list of deletes in store_delete_person.go, so the new tables must be added there. Whether own marks should count for watched clean-up is a separate choice, since that can lead to deleting files.

HolyArrs already has a History page for downloads. The name Watched history keeps the two apart. The speed of a month query on a large history was not measured.

Existing code to reuse (13 files)
Owner only mark route for a movie or one episode, already accepts an earlier time (last_played)app/backend/internal/mediaservers/routes_watched_local.go

watched_local: one owner mark per movie or episode, watched or not, one date, no user_idapp/backend/internal/core/database/migrations/main/0220_watched_local.sql

playedSince: an unwatched mark holds until a server reports a later play, the rule to reuseapp/backend/internal/mediaservers/store_watched_local.go

WatchedBy joins servers, Trakt, Simkl and owner marks per episode, then returns only counts per seasonapp/backend/internal/mediaservers/watched_mine.go

watch_state: a play count and one last watched date per account and episodeapp/backend/internal/core/database/migrations/main/0112_watch_state.sql

plex_playbacks: one row per play with its start, only while Monitor playback is onapp/backend/internal/core/database/migrations/main/0222_plex_playback.sql

tmdb_follows: a person's row kept by kind and TMDB id before the title is in the Libraryapp/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql

asks.ref (tmdb:1399 or tvmaze:82): a way to name a show that has no TMDB idapp/backend/internal/core/database/migrations/main/0021_show_asks.sql

air_date on each item, for On release dateapp/backend/internal/core/database/migrations/main/0002_domain.sql

Episode rows with optional slots per row, room for a tickapp/frontend/src/lib/shows/EpisodeList.svelte

Bottom sheet on phones, dialog on wide screensapp/frontend/src/lib/ui/Sheet.svelte

A toast with an Undo action, as used after hiding a titleapp/frontend/src/lib/discover/HideSheet.svelte

Shared store for a person's watched marksapp/frontend/src/lib/mediafiles/watched.svelte.ts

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

## 3. Up next
The next episode of every show you are watching, with your progress, a tick and whether it is ready on the server.

### Watch as posters
Your shows with progress, next to what is downloading.

[screen shots/watch-d.jpg: Desktop. Watch as posters. Your shows with progress, next to what is downloading.]

[screen shots/watch-p2.jpg: Phone. Watch as posters. Your shows with progress, next to what is downloading.]

### Watch as a list
The same shows with the server state on every row.

[screen shots/watch-list-d.jpg: Desktop. Watch as a list. The same shows with the server state on every row.]

[screen shots/watch-p1.jpg: Phone. Watch as a list. The same shows with the server state on every row.]

### Tick Severance S2 E3
It moves to S2 E4, 12 of 19 watched, and goes to the top.

[screen shots/watch-after-d.jpg: Desktop. Tick Severance S2 E3. It moves to S2 E4, 12 of 19 watched, and goes to the top.]

[screen shots/watch-after-p.jpg: Phone. Tick Severance S2 E3. It moves to S2 E4, 12 of 19 watched, and goes to the top.]

### Open all of Up next
Watching recently comes first, then the shows you left for a while. Missing episodes have a Download button.

[screen shots/upnext-d.jpg: Desktop. Open all of Up next. Watching recently comes first, then the shows you left for a while. Missing episodes have a Download button.]

[screen shots/watch-p3.jpg: Phone. Open all of Up next. Watching recently comes first, then the shows you left for a while. Missing episodes have a Download button.]

### Feature idea
A Watch page lists the shows you are partway through, with the next episode, how many are left and a tick. Each one says whether that episode is on the server and offers Download when it is not. The full Up next page separates what you are watching now from what you left a while ago.

New since the first version, no mockup yet: drop a show you stopped watching, and it leaves Up next while its history stays. Start a finished show again and it comes back to Up next. Movies from your Watchlist stand on the Watch page too.

### Rationale

#### What I use in Sofa Time
Watch is where I go to pick up a show again. Up next gives me the episode, my progress and a tick, sorted by what I watched last.

#### What HolyArrs 1.4.12 has
The history is there, but it is only used for Watched marks, clean-up and the personal calendar view. GET /api/v1/my/watched returns counts and not the next episode, so no page says what to watch tonight. Sofa Time can name the episode but not whether I have it. HolyArrs can do both.

### Implementation suggestion Medium build
Smallest useful version. Ship a read-only Up next list for the signed-in person from existing watch history, showing On server or a Download button for people who may search, with no grid or groups yet.

#### What to build
New endpoint GET /api/v1/my/up-next: per show with a watched episode, take the highest watched season and episode across the person's accounts, find the next aired item, and return next, left after it, watched, total, last_watched_at and that item's Slot state.

Group by last_watched_at: inside a set number of days is Watching recently, older is Haven't watched in a while. A server setting, for example 30 days, would make the split adjustable. Shows with no next aired episode drop out.

Frontend Watch route with list and grid views and a sort, reusing the Calendar view switch pattern, plus new UpNextRow and PosterCell components.

Download on a row calls POST /api/v1/titles/{id}/search with item_id. For people without Manage library it could become an Ask instead.

The per-person marks from Watched history before members get the tick, since the current mark route is owner only.

Desktop: Watch under Your stuff in the sidebar, with the most recent show as a header and the Downloads in progress beside the list.

#### What to watch out for
Read watch history is an owner switch and can be off. Turning it off deletes watch_state, trakt_watch_state and simkl_watch_state, so the page needs an empty state that says why.

A person with no linked media server account, no Trakt and no Simkl has no history. Trakt and Simkl sign-in are per person under My account, not for Kid accounts, and Kodi counts as one owner profile.

POST /api/v1/titles/{id}/search needs Manage library, so members should not see a Download that fails.

Kid accounts: filter titles through the same age-rating check the Calendar uses (KidMax and AllowedTitleIDs).

Next episode depends on episode order (aired, absolute, dvd) and on specials in season 0. Not checked how watch history maps those.

Performance: one query per person over the three watch tables and items, not one per show. The size of a large history was not measured.

Existing code to reuse (9 files)
WatchedBy and GET /api/v1/my/watched: one person's watched episodes across their own accountsapp/backend/internal/mediaservers/watched_mine.go

RecentShows: shows watched since a date, using last_watched_atapp/backend/internal/mediaservers/store_watch.go

watch_state table (season, episode, plays, last_watched_at)app/backend/internal/core/database/migrations/main/0112_watch_state.sql

trakt_watch_state table, same shape per personapp/backend/internal/core/database/migrations/main/0151_trakt.sql

Simkl watch history, per personapp/backend/internal/mediaservers/simkl_watch.go

Episode Slot state and per-season have counts, joined with present filesapp/backend/internal/library/calendar.go

PUT /api/v1/titles/{id}/watched (owner only today)app/backend/internal/mediaservers/routes_watched_local.go

Frontend store for a person's watched marksapp/frontend/src/lib/mediafiles/watched.svelte.ts

searchBody: one-episode search with item_id, as the Calendar uses itapp/frontend/src/lib/discover/calendar.ts

## 4. Watchlist and personal lists
One Watchlist and any number of personal lists, with watched progress, ticks and Download for what is missing. Lists can be filled, reordered, shared and deleted.

### Use a list

#### Your lists as rows
The Watchlist shows the next episode, how many are on the server and Download for the rest.

[screen shots/lists-d.jpg: Desktop. Your lists as rows. The Watchlist shows the next episode, how many are on the server and Download for the rest.]

[screen shots/lists-p1.jpg: Phone. Your lists as rows. The Watchlist shows the next episode, how many are on the server and Download for the rest.]

#### The same lists as covers
Each personal list shows its watched count.

[screen shots/lists-cov-d.jpg: Desktop. The same lists as covers. Each personal list shows its watched count.]

[screen shots/lists-p2.jpg: Phone. The same lists as covers. Each personal list shows its watched count.]

#### Open a list
4 of 9 watched, with the ones still to watch on top.

[screen shots/l-open-d.jpg: Desktop. Open a list. 4 of 9 watched, with the ones still to watch on top.]

[screen shots/lists-p3.jpg: Phone. Open a list. 4 of 9 watched, with the ones still to watch on top.]

#### Tick Arrival
The list goes to 5 of 9 and Arrival moves down to Watched, with Undo.

[screen shots/l-tick-d.jpg: Desktop. Tick Arrival. The list goes to 5 of 9 and Arrival moves down to Watched, with Undo.]

[screen shots/l-tick-p.jpg: Phone. Tick Arrival. The list goes to 5 of 9 and Arrival moves down to Watched, with Undo.]

#### Press New list
A name and who can see it. That is all it asks.

[screen shots/l-new-d.jpg: Desktop. Press New list. A name and who can see it. That is all it asks.]

[screen shots/l-new-p.jpg: Phone. Press New list. A name and who can see it. That is all it asks.]

### Manage a list

#### The new list opens
It starts empty, with suggestions from your Watchlist.

[screen shots/m-empty-d.jpg: Desktop. The new list opens. It starts empty, with suggestions from your Watchlist.]

[screen shots/m-empty-p.jpg: Phone. The new list opens. It starts empty, with suggestions from your Watchlist.]

#### Press Add titles
Search anything, on the server or not. Blade Runner 2049 is added right away.

[screen shots/m-add-d.jpg: Desktop. Press Add titles. Search anything, on the server or not. Blade Runner 2049 is added right away.]

[screen shots/m-add-p.jpg: Phone. Press Add titles. Search anything, on the server or not. Blade Runner 2049 is added right away.]

#### Press the dots on a list
Add, reorder, rename, change the cover, share, download what is missing or delete.

[screen shots/m-menu-d.jpg: Desktop. Press the dots on a list. Add, reorder, rename, change the cover, share, download what is missing or delete.]

[screen shots/m-menu-p.jpg: Phone. Press the dots on a list. Add, reorder, rename, change the cover, share, download what is missing or delete.]

#### Press Edit order
Drag a title to move it. Removing one keeps your watched mark.

[screen shots/m-edit-d.jpg: Desktop. Press Edit order. Drag a title to move it. Removing one keeps your watched mark.]

[screen shots/m-edit-p.jpg: Phone. Press Edit order. Drag a title to move it. Removing one keeps your watched mark.]

#### Press Sharing
Pick who sees the list. Everyone has their own ticks and progress.

[screen shots/m-share-d.jpg: Desktop. Press Sharing. Pick who sees the list. Everyone has their own ticks and progress.]

[screen shots/m-share-p.jpg: Phone. Press Sharing. Pick who sees the list. Everyone has their own ticks and progress.]

#### Press Delete list
HolyArrs asks first and says what stays: your watched marks and the files.

[screen shots/m-del-d.jpg: Desktop. Press Delete list. HolyArrs asks first and says what stays: your watched marks and the files.]

[screen shots/m-del-p.jpg: Phone. Press Delete list. HolyArrs asks first and says what stays: your watched marks and the files.]

### Feature idea
A Lists page holds one Watchlist and any number of personal lists, private or shared. A personal list counts what you watched, such as 4 of 9, and has a tick on every row. The Watchlist shows what is next and lets a title go once you have seen it. Titles that are not on the server have a Download button beside them. You can add titles by search, change the order and cover, choose who sees a list and delete it without losing your watched marks.

New since the first version, no mockup yet: request every missing movie on a list with one press. HolyArrs first says how many, and asks whether movies you already watched should come too.

### Rationale

#### What I use in Sofa Time
My watchlist is split into shows and movies, and next to it I keep my own lists. I switch between rows and covers and pick something from there.

#### What HolyArrs 1.4.12 has
The only lists are Outside lists from TMDB, Trakt, Simkl, MDBList or a plugin. They exist to add or request titles, and changing one needs the Settings permission (requests/outside_lists.go, accounts/scopes.go). Nobody can make a list of their own. HolyArrs can add what Sofa Time cannot: which titles on a list are ready to play, and a Download for the rest.

### Implementation suggestion Large build
Smallest useful version. Ship one personal list per person with a watched count and a tick per title, reading the marks from Watched history, before the Watchlist, covers, sharing and Download.

#### What to build
Build on Watched history. A title in a list is watched when the person's own plays (user_plays there) or their synced history say so. user_plays is keyed by kind, tmdb_id, season and episode, so Lists matches on the same ids and needs no marks table of its own. Both sources count together and the same episode counts once. An un-ticked item stays not watched until a later play, as in Watched history.

One rule for shows: a show is watched when every aired episode outside the specials is watched. A partly seen show, such as Slow Horses at 9 of 36, gets a progress bar and its own count, and adds nothing to the list total. A movie is watched after one play.

Two new tables: user_lists (id, user_id, name, kind watchlist or personal, shared, sort, created_at) and user_list_items (list_id, kind movie or show, tmdb_id, title_id when in the Library, position, added_at).

Endpoints under /api/v1/my/lists to make, rename, share and delete lists and to add or remove titles. The answer carries watched and total per list, and per title the episodes seen, episodes aired, next episode and last watched date.

A Lists page with Rows and Covers, and a list page with the watched count on top, Not watched first as the default sort, and a tick per row that saves the same marks as the show page, with Undo. Ticking a show marks its aired episodes.

The Watchlist shows the next episode or the number of titles, never a watched count. A movie leaves when it is watched and a show when its last aired episode is. Undo puts it back.

Server state as a second value in the same answer: on server, not on server or not out yet. For a show it looks at the next episode. Download on a row uses the normal add or search path for people who may, and a Request for everyone else. Download for the whole Watchlist or list can follow later.

List management: a search that adds titles by TMDB id, a drag order saved in position, a cover chosen from the titles on the list, and a delete that removes only the list. Sharing with picked people needs a small table, for example user_list_people (list_id, user_id).

#### What to watch out for
Read watch history can be off. WatchedBy then returns nothing, so a list would drop to 0 watched. Own plays should still count, and the page can say that synced history is off.

GET /api/v1/my/watched has counts per show and season and no dates. Joining it with own plays needs the episode numbers on the server side, before they are added up, or an episode in both sources counts twice.

The Library count uses episodes on the server and Lists would use aired episodes. The same show could then read watched in one place and partly in the other. Using the aired count in both is clearer, but it changes the marks people see today.

A new season makes a finished show partly watched again and lowers the list count. Whether that show also returns to the Watchlist is a choice to make.

watch_state, trakt_watch_state and simkl_watch_state only hold Library titles. A listed title outside the Library is therefore watched only through the person's own plays, and its aired episode count has to come from TMDB. How fresh that count would be was not checked.

On a shared list each viewer should see their own watched count, never the maker's history. Who sees a shared list, everyone signed in or picked people, is a choice to make.

Kid accounts have an age limit. Titles above it should stay hidden on shared lists, and the total should count only the titles that viewer can see.

Adding a title or searching for one needs Manage library, so members need a Request here instead of a Download that fails. Request limits and approval would still apply.

Counts for all lists should come from one query per page, not one per title. The speed with a large history was not measured.

Existing code to reuse (11 files)
WatchedBy joins a person's media servers, Trakt, Simkl and the owner's marks, and counts each episode onceapp/backend/internal/mediaservers/watched_mine.go

Watched, partly watched and the words "3 of 8" for a title, today counted against episodes in the Libraryapp/frontend/src/lib/mediafiles/watched.ts

Shared store with the signed-in person's watched marksapp/frontend/src/lib/mediafiles/watched.svelte.ts

Aired and in Library episode counts per seasonapp/backend/internal/shows/show_info.go

Per-person follows kept by TMDB id until the show is in the Library, a pattern for list itemsapp/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql

Lists that make Requests as a person through the normal ask path, a pattern for Download from a listapp/backend/internal/requests/outside_lists_requests.go

Age limit check for a set of Library titlesapp/backend/internal/mediafiles/kid.go

Saved view per person and page, for remembering Rows or Coversapp/backend/internal/accounts/saved_views.go

Poster card that can already draw a progress barapp/frontend/src/lib/ui/PosterCard.svelte

Titled horizontal row of cardsapp/frontend/src/lib/ui/Shelf.svelte

Segmented control for Rows and Coversapp/frontend/src/lib/ui/SegmentedControl.svelte

## 5. Import watch history from Sofa Time, Simkl or Trakt
A guided import of watched episodes, movies, ratings, lists and the Watchlist, with a check before it starts, progress while it runs and help for titles that do not match.

### Choose Sofa Time, Simkl or Trakt
Pick a Sofa Time export file, or sign in with your own account.

[screen shots/import-d1.jpg: Desktop. Choose Sofa Time, Simkl or Trakt. Pick a Sofa Time export file, or sign in with your own account.]

[screen shots/import-p1.jpg: Phone. Choose Sofa Time, Simkl or Trakt. Pick a Sofa Time export file, or sign in with your own account.]

### Sign in to Simkl
Enter a short code on any device. HolyArrs never sees your password.

[screen shots/i-code-d.jpg: Desktop. Sign in to Simkl. Enter a short code on any device. HolyArrs never sees your password.]

[screen shots/i-code-p.jpg: Phone. Sign in to Simkl. Enter a short code on any device. HolyArrs never sees your password.]

### Or choose a Sofa Time file
Export your data in Sofa Time and choose the file. No other account is needed.

[screen shots/i-file-d.jpg: Desktop. Or choose a Sofa Time file. Export your data in Sofa Time and choose the file. No other account is needed.]

[screen shots/i-file-p.jpg: Phone. Or choose a Sofa Time file. Export your data in Sofa Time and choose the file. No other account is needed.]

### Check what was found
Switch off what you do not want, then press Bring in history. Downloads stay off.

[screen shots/import-d2.jpg: Desktop. Check what was found. Switch off what you do not want, then press Bring in history. Downloads stay off.]

[screen shots/import-p2.jpg: Phone. Check what was found. Switch off what you do not want, then press Bring in history. Downloads stay off.]

### The import runs
Progress per part. You can leave the page while it works.

[screen shots/i-run-d.jpg: Desktop. The import runs. Progress per part. You can leave the page while it works.]

[screen shots/i-run-p.jpg: Phone. The import runs. Progress per part. You can leave the page while it works.]

### Your history is in
What came across, what did not, and Undo import if it is not what you wanted.

[screen shots/i-done-d.jpg: Desktop. Your history is in. What came across, what did not, and Undo import if it is not what you wanted.]

[screen shots/i-done-p.jpg: Phone. Your history is in. What came across, what did not, and Undo import if it is not what you wanted.]

### Choose matches
For a title that fits more than one show or movie, pick the one you watched.

[screen shots/i-match-d.jpg: Desktop. Choose matches. For a title that fits more than one show or movie, pick the one you watched.]

[screen shots/i-match-p.jpg: Phone. Choose matches. For a title that fits more than one show or movie, pick the one you watched.]

### Feature idea
A guided import reads your history from a Sofa Time export file, Simkl or Trakt and shows what it found before anything is saved. Titles that fit more than one match wait for you to choose, and the whole import can be undone. Your watchlist arrives as a list, and nothing downloads until you say so.

New since the first version, no mockup yet: a Sofa Time file also brings in your favourites and the shows you dropped.

### Rationale

#### What I use in Sofa Time
Everything I have ticked, rated and listed is there. A direct import of its export file would be the shortest way across. Sofa Time can also sync with Simkl and Trakt, so that route works as a fallback.

#### What HolyArrs 1.4.12 has
HolyArrs can already read Simkl and Trakt history with a person's own sign-in. You have to find the switch "Bring in what I watch elsewhere" under My account first (SimklCard.svelte, TraktCard.svelte), and it works only while the owner keeps watch history on. A watchlist can come in only as an Outside list, which adds or requests every title on it.

### Implementation suggestion Medium build
Smallest useful version. A guided page for what works today: Simkl sign-in, the history switch and a count of matched Library titles, without watchlist, ratings or lists.

#### What to build
A Bring in your history page that runs the existing Simkl or Trakt device sign-in (POST /api/v1/my/simkl and /check) and then turns on the history switch (PUT /api/v1/my/simkl).

A Sofa Time reader: upload the export file, for example to POST /api/v1/my/import/sofa-time, read it on the server and feed the same preview and import job as Simkl and Trakt. Delete the file once the import is done.

Save imported plays per person by TMDB id, in the plays table from Watched history. Titles that are not in the Library then count too, and nothing is added or downloaded.

A preview endpoint, for example GET /api/v1/my/simkl/preview, that counts watched episodes, movies, the plantowatch watchlist, ratings and lists before anything is saved, and how many match Library titles.

Copy the plantowatch titles into the person's Watchlist from the Lists idea, not into an Outside list, so nothing is added or requested.

New reads for ratings and lists, kept in a new per-person user_ratings table and in the Lists tables. Simkl custom lists need a paid Simkl account (outside_lists_simkl.go), so for Simkl this may cover statuses only: not checked.

The second watchlist choice, Download what is missing, sends each title that is not on the server through the normal add or search path, or as a Request for people who may not add.

Run the import as a background job with progress per part, tag every row with an import id so Undo import can remove exactly those rows, and keep titles without one clear match in a list the person can work through.

#### What to watch out for
Watch history reading is an owner switch (GET and PUT /api/v1/settings/watch-history are owner only) and can be off. Then nothing is read for anyone, so the flow should say so instead of looking broken.

Kid accounts, restricted accounts and plugins may not use Trakt or Simkl here (mayUseTrakt in routes_my_trakt.go, reused for Simkl). Hide the flow for them.

The owner must save the Simkl client id or add a Trakt app first, and the Trakt app secret is owner only. In 1.4.12 each person then signs in with their own Trakt account under My account. Only the older Trakt sign-in under Settings is owner only.

In 1.4.12 only titles in the Library get watched marks (the id lookup in simkl_watch.go and trakt_watch.go). The import has to keep the other titles instead of skipping them. Whether a title added later picks up its marks before Simkl reports a change was not checked.

PUT /api/v1/titles/{id}/watched is owner only, so imported marks should stay in the per-person tables, not go through that route.

The Sofa Time export is a ZIP file. The plan for the reader is based on a real export, with plays, scores, the Watchlist, own lists, favourites and dropped shows. Some plays in it have no date, and the format can change with an app update.

An uploaded file needs a size limit and strict checks, because it comes from outside HolyArrs.

How Sofa Time syncs to Simkl or Trakt is outside HolyArrs and was not checked here.

Existing code to reuse (11 files)
Per-person Simkl device sign-in, tokens and the history switchapp/backend/internal/metadata/simkl_auth.go

Per-person Trakt sign-in and the history switchapp/backend/internal/metadata/trakt_auth.go

My account Simkl routes: sign in, check, switch, sign outapp/backend/internal/requests/routes_my_simkl.go

My account Trakt routes and who may use themapp/backend/internal/requests/routes_my_trakt.go

Reading watched movies and episodes from Simklapp/backend/internal/mediaservers/simkl_watch.go

Reading watched movies and shows from Traktapp/backend/internal/mediaservers/trakt_watch.go

The watch history pass and its owner switchapp/backend/internal/mediaservers/watch_history.go

Simkl sign-in and watched tablesapp/backend/internal/core/database/migrations/main/0195_simkl.sql

Reading a Simkl status such as plantowatchapp/backend/internal/requests/outside_lists_simkl.go

Simkl card on My accountapp/frontend/src/lib/accounts/SimklCard.svelte

Trakt card on My accountapp/frontend/src/lib/accounts/TraktCard.svelte

## 6. Calendar with download status
Month, Cards and List views where every date says whether it downloads by itself or waits for you to press Download.

### Month
Five dates download by themselves and one waits for you.

[screen shots/calendar-d.jpg: Desktop. Month. Five dates download by themselves and one waits for you.]

[screen shots/cal-month-p.jpg: Phone. Month. Five dates download by themselves and one waits for you.]

### List
Each row says what will happen, or offers Download.

[screen shots/cal-list-d.jpg: Desktop. List. Each row says what will happen, or offers Download.]

[screen shots/calendar-p1.jpg: Phone. List. Each row says what will happen, or offers Download.]

### Cards
The same dates as posters.

[screen shots/cal-cards-d.jpg: Desktop. Cards. The same dates as posters.]

[screen shots/calendar-p2.jpg: Phone. Cards. The same dates as posters.]

### Feature idea
Every date says in words what HolyArrs will do. It downloads the episode by itself, or it waits for you to press Download. Month, Cards and List show the same dates on desktop and phone.

### Rationale

#### What I use in Sofa Time
The calendar shows me what is coming, as a list or as posters. It tells me when something airs, and there it stops.

#### What HolyArrs 1.4.12 has
The calendar is already good. It has Cards and List views, follow filters and a status dot on every entry. But the meaning of the dot is only in a tooltip and in screen reader text, so an episode that downloads by itself looks almost the same as one that never will. Words and a Download button would remove the guessing.

### Implementation suggestion Medium build
Smallest useful version. Replace the dot tooltip on List rows with a short visible line of words from the itemDot values that already exist, and add Download to rows marked missing or not kept.

#### What to build
Show the itemDot value as a visible line of words on every entry: coming up and kept reads Downloads by itself when it airs, not kept reads Not kept up to date next to a Download button, missing reads Missing next to Download, getting shows progress.

Add 'month' to CalendarView beside 'cards' and 'list', built on MiniMonth's day math, with the existing list rows as an agenda next to it on wide screens.

Download on an entry reuses POST /api/v1/titles/{id}/search with searchBody(). A quieter Keep up to date button could call PUT /api/v1/titles/{id} with keep_up_to_date.

For movies, put the release gate (titles.release_gate) into words, for example Downloads by itself when out at home.

A small count above the agenda of dates that download by themselves and dates that wait for a press, from the same itemDot values.

Update docs/discover/calendar.md for the new words and the Month view.

#### What to watch out for
Search and keep up to date need Manage library. Members should see Ask or only the words, never a Download that fails.

Personal view members see only their follows and shows watched in the past year. With watch history off, only follows remain.

Kid limits already filter the dates. The month grid must use the same filtered list, and so must the calendar feed.

Downloads by itself promises a search, not a file: results depend on indexers and the search schedule in sources. How soon after air time a search runs was not checked.

Followed shows not in the Library (tmdb_follows) have no Slot, so they cannot download by themselves and need an Add or Ask action instead.

On a page in another language, episode names wait up to 2 seconds for translations. A month grid that loads more dates should not wait longer.

Existing code to reuse (10 files)
Calendar handler, follows, personal view and kid filteringapp/backend/internal/discover/calendar.go

CalendarEntry with State and KeepUpToDate per dateapp/backend/internal/library/calendar.go

itemDot, canSearch, missingToSearch, searchBodyapp/frontend/src/lib/discover/calendar.ts

List rows that already name each dot for screen readersapp/frontend/src/lib/discover/CalListRows.svelte

Small month picker with the day math a Month view needsapp/frontend/src/lib/discover/MiniMonth.svelte

Calendar page with the Cards and List switchapp/frontend/src/routes/calendar/+page.svelte

Dates of followed shows not in the Library yetapp/backend/internal/discover/calendar_waiting.go

Scheduled show search over kept episodes once airedapp/backend/internal/sources/search_shows.go

Title edit with keep_up_to_date (PUT /api/v1/titles/{id})app/backend/internal/library/edit.go

User docs for the Calendardocs/discover/calendar.md

## 7. Personal ratings
A score out of 10 after a season or movie, shown beside the outside scores, plus a page with everything still to rate.

### Finish season 1
One question, once, with Skip beside it.

[screen shots/r-ask-d.jpg: Desktop. Finish season 1. One question, once, with Skip beside it.]

[screen shots/r-ask-p.jpg: Phone. Finish season 1. One question, once, with Skip beside it.]

### Press Save score
Your 8 joins the row of scores. Only you can see it.

[screen shots/r-after-d.jpg: Desktop. Press Save score. Your 8 joins the row of scores. Only you can see it.]

[screen shots/r-after-p.jpg: Phone. Press Save score. Your 8 joins the row of scores. Only you can see it.]

### Open Still to rate
Saving that score takes one off the 31, so the page shows 30.

[screen shots/r-todo-d.jpg: Desktop. Open Still to rate. Saving that score takes one off the 31, so the page shows 30.]

[screen shots/r-todo-p.jpg: Phone. Open Still to rate. Saving that score takes one off the 31, so the page shows 30.]

### Feature idea
After a season or movie, HolyArrs asks once for a score out of 10 and an optional note. You can skip it. Your score then sits first in the row of scores on the title page, and Still to rate collects the ones you skipped.

New since the first version, no mockup yet: the question comes right after you tick a movie or the last episode of a season. You can turn it off, and Still to rate stays.

### Rationale

#### What I use in Sofa Time
My own rating sits beside the outside scores on every title, and a list of pending ratings reminds me what I have not scored yet.

#### What HolyArrs 1.4.12 has
Every score comes from someone else: TMDB (migration 0104), IMDb, Rotten Tomatoes and Metacritic through OMDb (0150), and Trakt. HolyArrs has no place to keep what I thought of something. One small private table would be enough.

### Implementation suggestion Small build
Smallest useful version. Ship the ratings table and a Your score tile on title pages with the sheet, without the finished-season prompt.

#### What to build
New table ratings (user_id, kind, tmdb_id, season, score 1 to 10, note up to 280 characters, created_at, updated_at), primary key (user_id, kind, tmdb_id, season), with season 0 for the whole show or a movie.

PUT, GET and DELETE /api/v1/my/ratings/{kind}/{tmdb_id}, signed in, own rows only, and GET /api/v1/my/ratings for Rating history.

A Your score tile at the start of TitleScores that opens the rating sheet on phone and a small dialog on desktop.

A prompt that shows once per finished season or movie, worked out from GET /api/v1/my/watched, with Skip remembered in user_views so it does not come back.

Still to rate on the profile: watched titles with no row in ratings. Averages across people only later, and only for people who chose to share.

#### What to watch out for
Scores and notes should be private by default. Notes stay private always. If a household average is added later it should count only people who opted in, and never name who gave what.

Finished is only known while Read watch history is on and the person has a linked account. Without it, offer rating from the title page only and no prompt.

Only the owner can mark watched in HolyArrs (PUT /api/v1/titles/{id}/watched needs the owner, and watched_local has no user_id). Until the per-person marks from Watched history exist, a member cannot fix a wrong watched state, so the prompt must be easy to skip and never block the page.

Kid accounts can rate what they can see. Titles above their limit are hidden, so no extra rule is needed, but notes from Kids are probably best left off. Not checked with anyone.

Removed people are soft-deleted, so ratings must be added to the delete list in store_delete_person.go.

The table is keyed by TMDB id, so it works for titles not on the server. When a title is added to the Library nothing needs moving.

One migration, small rows. Performance is not a concern at household size, not measured.

Existing code to reuse (7 files)
The score strip on title pages, where a Your score slot would go firstapp/frontend/src/lib/discover/TitleScores.svelte

Title page that places the scoresapp/frontend/src/lib/discover/TitlePage.svelte

TMDB average and votes on titlesapp/backend/internal/core/database/migrations/main/0104_title_score.sql

Outside scores from OMDbapp/backend/internal/core/database/migrations/main/0150_title_outside_scores.sql

Per-person watched episodes by show and season, to know when a season is finishedapp/backend/internal/mediaservers/watched_mine.go

List of tables cleared when a person is removedapp/backend/internal/accounts/store_delete_person.go

Follows keyed by TMDB id, the model for rating titles not on the serverapp/backend/internal/requests/store_follows_tmdb.go

## 8. Personal profile
A page per person with totals, level, badges, favourites and shows in progress, and control over what others on the server can see.

### Your page

#### Your profile
Level, totals and the current download, with favourites below.

[screen shots/profile-d.jpg: Desktop. Your profile. Level, totals and the current download, with favourites below.]

[screen shots/profile-p1.jpg: Phone. Your profile. Level, totals and the current download, with favourites below.]

#### Your shows
On desktop, all 38 shows by in progress, waiting and finished. On the phone, the row further down the profile.

[screen shots/my-shows-d.jpg: Desktop. Your shows. On desktop, all 38 shows by in progress, waiting and finished. On the phone, the row further down the profile.]

[screen shots/profile-p2.jpg: Phone. Your shows. On desktop, all 38 shows by in progress, waiting and finished. On the phone, the row further down the profile.]

### Manage your profile

#### Open Favourites
Everything with a heart, for shows and movies.

[screen shots/p-fav-d.jpg: Desktop. Open Favourites. Everything with a heart, for shows and movies.]

[screen shots/p-fav-p.jpg: Phone. Open Favourites. Everything with a heart, for shows and movies.]

#### Open Level and badges
What you earned and which ones are close.

[screen shots/p-badge-d.jpg: Desktop. Open Level and badges. What you earned and which ones are close.]

[screen shots/p-badge-p.jpg: Phone. Open Level and badges. What you earned and which ones are close.]

#### Press Edit profile
Picture, name, cover and what others on the server can see.

[screen shots/p-edit-d.jpg: Desktop. Press Edit profile. Picture, name, cover and what others on the server can see.]

[screen shots/p-edit-p.jpg: Phone. Press Edit profile. Picture, name, cover and what others on the server can see.]

#### See it as others do
Only favourites and the lists you shared with them. No totals, activity or scores.

[screen shots/p-other-d.jpg: Desktop. See it as others do. Only favourites and the lists you shared with them. No totals, activity or scores.]

[screen shots/p-other-p.jpg: Phone. See it as others do. Only favourites and the lists you shared with them. No totals, activity or scores.]

### Feature idea
A Profile page for each person, with totals, favourites, their shows and what is downloading. Every poster says whether the title is on the server. Other people on the server see only your name, picture and favourites.

### Rationale

#### What I use in Sofa Time
My profile brings together my level, my totals, my favourites, my shows and my activity. I look there to see where I stand.

#### What HolyArrs 1.4.12 has
What is mine is spread out. My account holds a name, language, start page and picture (accounts/routes_profile.go, avatars.go), watched marks are in the Library, and downloads have their own page. Favourites do not exist for a person: favourites.go only marks requested titles as favourites on Jellyfin and Emby.

### Implementation suggestion Medium build
Smallest useful version. Ship /profile for the signed-in person only, showing totals, the current download and My TV shows from existing endpoints, with no favourites and nothing visible to others.

#### What to build
A /profile page (and /people/{id} for others) that reads GET /api/v1/my/watched for totals and the My TV shows rail, so no new tracking is needed for a first version.

New table favourites (user_id, kind, tmdb_id, created_at), keyed by TMDB id like tmdb_follows so a favourite can be a title that is not on the server, with GET, PUT and DELETE /api/v1/my/favourites and a heart on title pages.

A per-person visibility setting kept in user_views (for example profile_visibility: favourites only, or nobody), read by a new GET /api/v1/people/{id}/profile that returns only what that person allows.

Profile in the phone tab bar and under Your stuff in the sidebar, with Manage moved into Profile.

Levels and badges only if wanted later: they can be worked out from the watch counts with no new table, and could be left out entirely.

Edit profile adds a cover and one visibility switch per part. See it as others do renders the same answer that GET /api/v1/people/{id}/profile gives another person.

#### What to watch out for
Today members cannot list other people: GET /api/v1/users needs the owner or an admin (accounts/scopes.go). A page for other people is a new exposure, so it should show only names, pictures and favourites, and only when that person allows it.

With Read watch history off, totals and My TV shows have nothing to count. The page needs an empty state that says so, and the owner's switch deletes every row when turned off (store_watch.go).

A person who signs in with a password only has no linked account, so their watched data is empty (MyWatched.Linked).

Kid accounts: favourites and rails must go through the same age limit as the Library, so a title above the limit never shows. A Kid's page should not be visible to other members.

People are soft-removed, not deleted (store_delete_person.go lists each table by hand), so a favourites table must be added to that list or rows stay behind.

Totals for the owner include Kodi plays and marks set in HolyArrs, other people's do not (watched_mine.go). Numbers can differ in ways that look like a bug.

A new table means a migration, the rest reads existing data. Performance of totals across a large Library is not checked.

Existing code to reuse (9 files)
Display name, language and start page per person (user_profiles)app/backend/internal/accounts/store_profiles.go

My profile routes, GET and PUT /api/v1/my/profileapp/backend/internal/accounts/routes_profile.go

Uploaded profile pictures, 256 px squares, readable by anyone signed inapp/backend/internal/accounts/avatars.go

What one person watched, from their own linked accounts, Trakt and Simkl onlyapp/backend/internal/mediaservers/watched_mine.go

When the person last watched each titleapp/backend/internal/mediaservers/store_watched_when.go

Per-person saved settings as short JSON (user_views), a home for privacy choicesapp/backend/internal/accounts/store_saved_views.go

Follow by TMDB id for titles not in the Library yet, the pattern for favouritesapp/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql

Download progress already shown on Homeapp/frontend/src/routes/(home)/home-downloads.svelte.ts

Today's phone tab bar, to gain a Profile tabapp/frontend/src/routes/(frame)/TabBar.svelte

## 9. Viewing activity and Wrapped
A month grid of what you watched per day, and a monthly summary you can save or share as an image.

### Your month
The stronger the orange, the more you watched that day.

[screen shots/activity-d.jpg: Desktop. Your month. The stronger the orange, the more you watched that day.]

[screen shots/activity-p1.jpg: Phone. Your month. The stronger the orange, the more you watched that day.]

### Open November
The month on one card, with Share image and Save image.

[screen shots/wrapped-d.jpg: Desktop. Open November. The month on one card, with Share image and Save image.]

[screen shots/activity-p2.jpg: Phone. Open November. The month on one card, with Share image and Save image.]

### Feature idea
A month grid shows on which days you watched something. When the month ends you get a Wrapped with episodes, movies, hours and your most watched show, ready to save or share. It is private unless you choose otherwise, and the image leaves out the name of your server.

New since the first version, no mockup yet: press a day to see what you watched that day. Look back at the cards of earlier months, and get a card for the whole year on 1 January.

### Rationale

#### What I use in Sofa Time
The activity grid and the monthly Wrapped turn a list of ticks into something fun to look back on.

#### What HolyArrs 1.4.12 has
HolyArrs already counts plays and watch time per day on the Playback page, but only for the owner and admins (store_playback.go, routes_playback.go). A member cannot see their own month. The numbers exist, and the personal view is what is missing.

### Implementation suggestion Medium build
Smallest useful version. Ship the December-style month grid for the signed-in person from plex_playbacks only, shown when monitoring is on, with no Wrapped yet.

#### What to build
GET /api/v1/my/activity?month=2026-12 that returns plays per day for the signed-in person only, matching their linked accounts to the account_key in plex_playbacks the same way watched_mine.go does for watch_state.

Where playback monitoring is off, fall back to watch_state.last_watched_at, and say on the page that rewatches and exact days may be missing.

A monthly summary (episodes, movies, hours, most watched show, busiest day) computed on request from the same rows, no new table needed at first.

A Wrapped view that renders the summary as an image in the browser, with Share and Save, and no server name or address on it.

A visibility choice kept in user_views, default only me, with a later option to show the month grid on the person's profile.

#### What to watch out for
Privacy default: a person's activity should be visible to that person only. The owner and admins already see playback, so the page should say that plainly rather than promise more than it gives.

watch_state keeps only the last watch date and a play count per episode, so a day grid built from it undercounts rewatches and puts a binge on one day. Only plex_playbacks has real per-play dates, and only for servers where the owner turned monitoring on.

plex_playbacks names people by the server's account, not by HolyArrs user. Matching needs user_links, and a person with no linked account gets nothing.

Watch time comes from intervals HolyArrs observed between polls, so short plays can be missed (docs/library/media-servers.md). Hours on Wrapped should be rounded and labelled as about.

Kid accounts: the grid shows only their own plays, which is fine, but Wrapped sharing could be off for Kids by default. Not checked against any current rule.

Clear playback history and turning watch history off erase the source. Past Wrapped cards would change or vanish unless the monthly summary is stored once the month ends.

The Playback page uses UTC days (start date filter is UTC). A personal grid should use the person's own time zone, which HolyArrs does not store yet.

Existing code to reuse (7 files)
Playback log per play with start, end and watch time (plex_playbacks), Plex, Jellyfin and Embyapp/backend/internal/core/database/migrations/main/0222_plex_playback.sql

Plays and watch time grouped by day, top titles and top viewersapp/backend/internal/mediaservers/store_playback.go

Owner and admin only access to playback, owner only to change itapp/backend/internal/mediaservers/routes_playback.go

The Playback page with its chart, a starting point for the gridapp/frontend/src/routes/activity/playback/+page.svelte

Watch history rows per account with last watched date and play count (watch_state)app/backend/internal/core/database/migrations/main/0112_watch_state.sql

The Read watch history switch, and turning it off deletes every rowapp/backend/internal/mediaservers/store_watch.go

Playback docs: monitoring is off per server until the owner turns it on, Tautulli importdocs/library/media-servers.md

## 10. Public profiles and following
You are private until you decide otherwise. If you want, you open parts of your profile one by one, and see what others watched, their public lists and the plugins they made.

### Private comes first

#### You start private
Nobody can find you, and none of your data leaves your server. Tracking works the same, and you can still open public profiles and lists.

[screen shots/s-lvl-d.jpg: Desktop. You start private. Nobody can find you, and none of your data leaves your server. Tracking works the same, and you can still open public profiles and lists.]

[screen shots/s-lvl-p.jpg: Phone. You start private. Nobody can find you, and none of your data leaves your server. Tracking works the same, and you can still open public profiles and lists.]

#### Choose to go public
HolyArrs suggests a made-up handle, so your real name stays out. Nothing is public yet after this step.

[screen shots/s-on-d.jpg: Desktop. Choose to go public. HolyArrs suggests a made-up handle, so your real name stays out. Nothing is public yet after this step.]

[screen shots/s-on-p.jpg: Phone. Choose to go public. HolyArrs suggests a made-up handle, so your real name stays out. Nothing is public yet after this step.]

#### Open one part at a time
Every part starts at Only me. Here only favourites and one list are opened. You approve each follower.

[screen shots/s-setp-d.jpg: Desktop. Open one part at a time. Every part starts at Only me. Here only favourites and one list are opened. You approve each follower.]

[screen shots/s-setp-p.jpg: Phone. Open one part at a time. Every part starts at Only me. Here only favourites and one list are opened. You approve each follower.]

#### Check what leaves your server
You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public.

[screen shots/s-prev-d.jpg: Desktop. Check what leaves your server. You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public.]

[screen shots/s-prev-p.jpg: Phone. Check what leaves your server. You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public.]

#### Hide a single title
If you share what you watched, others see it a day later. That gives you time to hide it.

[screen shots/s-hide-d.jpg: Desktop. Hide a single title. If you share what you watched, others see it a day later. That gives you time to hide it.]

[screen shots/s-hide-p.jpg: Phone. Hide a single title. If you share what you watched, others see it a day later. That gives you time to hide it.]

#### Decide who follows you
Accept or decline requests. Remove, block or report someone.

[screen shots/s-reqs-d.jpg: Desktop. Decide who follows you. Accept or decline requests. Remove, block or report someone.]

[screen shots/s-reqs-p.jpg: Phone. Decide who follows you. Accept or decline requests. Remove, block or report someone.]

#### Go back to private
Your public copy is deleted, and your own data stays.

[screen shots/s-off-d.jpg: Desktop. Go back to private. Your public copy is deleted, and your own data stays.]

[screen shots/s-off-p.jpg: Phone. Go back to private. Your public copy is deleted, and your own data stays.]

### Decide what to watch

#### People you follow, on every title
Who finished it, who is ahead of you, and what score they gave, as far as they share it.

[screen shots/s-title-d.jpg: Desktop. People you follow, on every title. Who finished it, who is ahead of you, and what score they gave, as far as they share it.]

[screen shots/s-title-p.jpg: Phone. People you follow, on every title. Who finished it, who is ahead of you, and what score they gave, as far as they share it.]

#### Following
Grouped by day and by person, so ten episodes become one line. An episode you haven’t reached stays hidden.

[screen shots/s-feed-d.jpg: Desktop. Following. Grouped by day and by person, so ten episodes become one line. An episode you haven’t reached stays hidden.]

[screen shots/s-feed-p.jpg: Phone. Following. Grouped by day and by person, so ten episodes become one line. An episode you haven’t reached stays hidden.]

#### Lists from people you follow
Your own server works out how much of each list you already have. The maker of the list doesn’t see that.

[screen shots/s-lists-d.jpg: Desktop. Lists from people you follow. Your own server works out how much of each list you already have. The maker of the list doesn’t see that.]

[screen shots/s-lists-p.jpg: Phone. Lists from people you follow. Your own server works out how much of each list you already have. The maker of the list doesn’t see that.]

#### Open a public list
Download a title, or save a copy to your own lists.

[screen shots/s-plist-d.jpg: Desktop. Open a public list. Download a title, or save a copy to your own lists.]

[screen shots/s-plist-p.jpg: Phone. Open a public list. Download a title, or save a copy to your own lists.]

#### Recommend a title
Pick the people and send it. There is no message to write, so there is nothing to moderate.

[screen shots/s-reco-d.jpg: Desktop. Recommend a title. Pick the people and send it. There is no message to write, so there is nothing to moderate.]

[screen shots/s-reco-p.jpg: Phone. Recommend a title. Pick the people and send it. There is no message to write, so there is nothing to moderate.]

### Find and follow people

#### Find people
Your server compares their public lists with your history. Your history isn’t sent.

[screen shots/s-find-d.jpg: Desktop. Find people. Your server compares their public lists with your history. Your history isn’t sent.]

[screen shots/s-find-p.jpg: Phone. Find people. Your server compares their public lists with your history. Your history isn’t sent.]

#### Open a public profile
You see only what this person opened. What you have in common is worked out on your own server.

[screen shots/s-pub-d.jpg: Desktop. Open a public profile. You see only what this person opened. What you have in common is worked out on your own server.]

[screen shots/s-pub-p.jpg: Phone. Open a public profile. You see only what this person opened. What you have in common is worked out on your own server.]

#### Ask to follow
Until someone approves you, you see only what they opened to everyone.

[screen shots/s-priv-d.jpg: Desktop. Ask to follow. Until someone approves you, you see only what they opened to everyone.]

[screen shots/s-priv-p.jpg: Phone. Ask to follow. Until someone approves you, you see only what they opened to everyone.]

### Give makers credit

#### Plugin page
The maker’s name opens their profile, if they made one. The blue mark means HolyArrs checked their GitHub account.

[screen shots/s-plug-d.jpg: Desktop. Plugin page. The maker’s name opens their profile, if they made one. The blue mark means HolyArrs checked their GitHub account.]

[screen shots/s-plug-p.jpg: Phone. Plugin page. The maker’s name opens their profile, if they made one. The blue mark means HolyArrs checked their GitHub account.]

### Feature idea
Private is the normal state, and it isn’t a lesser version. You can track everything and open public profiles and lists without having a public profile yourself.

If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone. People you follow then help you choose what to watch, on title pages, in Lists and on a Following page.

There are no comments, reactions or like counts, because someone would have to moderate them. The people and plugins in these screens are made up.

New since the first version, no mockup yet: a message in the bell when someone asks to follow you, accepts your request or recommends a title. You can turn off each kind.

### Rationale

#### What Sofa Time and others have
In Sofa Time one switch makes the whole profile public or private, and every action gets its own card with the exact time. Plex lets you choose who sees each part. Letterboxd keeps films you log late from flooding your followers.

These screens go further: every part starts closed, others see only the day, and you check what is sent before it goes public.

#### What HolyArrs 1.4.17 has
HolyArrs promises that your library, history and user names never leave your server. This idea has to keep that promise for everyone who doesn’t switch it on. Accounts have a name and picture, but no page for others to open, and servers don’t connect to each other.

### Implementation suggestion Large build
Smallest useful version. Start with two parts that send out no viewing data: profiles for people on the same server, and a page per maker with all their plugins and themes.

#### What to build, in this order
Profiles on your own server, with every part starting at Only me.

A page per maker, built from the plugin and theme lists HolyArrs already publishes.

Public lists. HolyArrs servers can’t reach each other yet, and how that should work is still open. A small online service with an optional HolyArrs account is one way. Lists reveal much less than viewing history, so they are the safest first step beyond your own server.

Public profiles, with the check page that shows what leaves your server.

Following, with requests, people on title pages, the Following page and recommendations. If an online service is used, encrypt what is only for followers, so the service can’t read it.

#### How your data stays home
Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside.

“In common with you”, “Similar taste” and “On your server” are worked out on your own server from what others made public.

Never sent: your library, downloads, requests, server address, email and sign-in name.

#### Rules that can’t bend
An update never makes anything public.

Others see the day, never the time, and only a day later.

Imported history never appears as new activity.

Switching off deletes the public copy.

Kid accounts can’t have a public profile, and the server owner can switch the whole feature off.

#### What privacy settings can’t solve
Someone can save a picture of what you shared. Deleting your page doesn’t undo that.

A public profile shows that someone uses HolyArrs. That is why the handle is made up.

Whoever runs a server may be able to read its database, also for parts set to Only me. The page should say so.

Encryption for followers makes the build harder, for example when someone removes a follower or changes server.

HolyArrs would become responsible for personal data. Someone has to run the service, handle reports and delete data on request.

Existing code to reuse (8 files)
Your own name, language, start page and picture, the start of a profileapp/backend/internal/accounts/routes_profile.go

Uploaded profile picturesapp/backend/internal/accounts/avatars.go

Who may list the people on a serverapp/backend/internal/accounts/scopes.go

Follow for shows, movies and artists, so following people needs its own name in the codeapp/backend/internal/requests/routes_follows.go

Themes that can carry a GitHub nameapp/backend/internal/accounts/theme_file.go

What a server sends today, and the promise about names and historydocs/library/metadata.md

The same promise in the questions and answersdocs/help/faq.md

How community plugins are listed with their makerHolyArrs-Plugins/docs/making-plugins.md

Close


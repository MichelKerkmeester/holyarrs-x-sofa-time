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

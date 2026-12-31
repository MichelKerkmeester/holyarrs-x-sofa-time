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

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

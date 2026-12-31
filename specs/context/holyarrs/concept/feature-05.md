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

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

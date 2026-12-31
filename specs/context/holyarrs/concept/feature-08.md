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

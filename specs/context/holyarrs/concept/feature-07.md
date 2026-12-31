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

# Routes review

## Scope and method

I reviewed the route contract in every build phase of features 1 to 10, folders `specs/004-f01-watched-history` to `specs/013-f10-public-profiles`. That is 79 build phase folders and 223 `spec.md` and `plan.md` files after excluding the `001-research-*` folders. I also read the route mentions in the `tasks.md` files where a task controls registration or tests.

- Extracted 1,071 `/api/v1/` route mentions from the build specs.
- Listed 79 distinct new route method and path pairs with request fields, answer fields, permission, scope, part owner and Kid rule from the defining phase.
- Checked every caller spec for path, field names, phase order and route existence.
- Compared every new route against `fork/holyarrs/app/backend/cmd/holyarrs/openapi.json` and every `routes*.go` under `fork/holyarrs/app/backend`.
- Checked the route registration hooks needed by the HolyArrs tests: `RoutePerms`, `ReadRoutes` or `RouteScopes`, `routeOwners`, `plugin_scopes.json` `closed`, the 800-line file cap, and static versus wildcard path clashes.

## Route inventory

Topics in the JSON are feature numbers 1 to 10. In the tables below, every route comes from the phase named in the first column. Where a later phase changes the contract, both contracts are shown and the conflict is in `routes.json`.

### Feature 1, watched history

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 004 | POST /api/v1/my/plays | Phase 4: kind, tmdb_id or ref, season, episode, watched_at optional. Phase 7: kind, tmdb_id or ref, episodes array of {season, episode}, watched_at optional | Phase 4: 201 id, title_id, watched_at. Phase 7: 201 ids array | NeedSignedIn, write, Media. Own person. Library title needs View.Allows. Kid non-Library key 404. |
| 004 | DELETE /api/v1/my/plays/{id} | Path id | 204 no body | NeedSignedIn, write, Media. Own row only. Other person or missing id 404. |
| 004, extended 005 | GET /api/v1/my/watched/{kind}/{key} | Path kind, key | Phase 4: kind, tmdb_id, ref, title_id, in_library, plays, hidden. Phase 5: kind, key, in_library, title_id, episodes[] with season, episode, tmdb_season, tmdb_episode, watched, hidden, last_watched_at, source, synced, play_id | NeedSignedIn, read, Media. Own rows. Library view filter; Kid non-Library hidden and 404. |
| 004 | PUT /api/v1/my/unwatched | kind, tmdb_id or ref, season, episode, hidden_before optional | 200 {saved: true} | NeedSignedIn, write, Media. Same title check as POST. Own hidden row. |
| 007 | PUT /api/v1/my/plays/{id} | Path id, body watched_at RFC 3339 | 200 {id, watched_at} | NeedSignedIn, write, Media. Own row. View check. Kid cannot change non-Library row. |
| 007 | GET /api/v1/my/plays | Query month YYYY-MM, kind optional | month, kind, entries[] with id, kind, tmdb_id, ref, title_id, name, year, season, episode, display_season, display_episode, episode_name, watched_at, source, own, synced, release_date | NeedSignedIn, read, Media. Own person. View filter. Limited view sees no non-Library entry. |

### Feature 3, up next

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 002 | GET /api/v1/my/up-next | None | enabled, linked, days, shows[] with title_id, name, year, poster, next{item_id, season, episode, name, air_date, state, keep_up_to_date}, left, watched, total, last_watched_at | NeedSignedIn, read, Media. KidMax and AllowedTitleIDs filter shows. |
| 005 | GET /api/v1/settings/up-next | None | {days} | NeedOwner, admin, Media. Owner only, others 403. |
| 005 | PUT /api/v1/settings/up-next | {days} integer 1 to 3650 | {days} | NeedOwner, admin, Media. Owner only. RequireStrong. |

### Feature 4, watchlist and lists

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 003 | GET /api/v1/my/lists | None | {lists: ListAnswer[]} | NeedSignedIn, read, Media. Own and shared lists. Kid title filter added in 005. |
| 003 | POST /api/v1/my/lists | name, kind personal or watchlist optional | ListAnswer (phase 003) or {list: List} (phase 008) | NeedSignedIn, write, Media. Own list. Kid may create own. |
| 003 | GET /api/v1/my/lists/{id} | Path id | {list, items[]} | NeedSignedIn, read, Media. Owner or picked viewer. Kid filtering in 005. |
| 003 | PUT /api/v1/my/lists/{id} | Optional name, cover_kind, cover_tmdb_id, cover_ref, sort | ListAnswer or {list: List} | NeedSignedIn, write, Media. Owner only. |
| 003 | DELETE /api/v1/my/lists/{id} | Path id | 204 | NeedSignedIn, write, Media. Owner only. |
| 003 | PUT /api/v1/my/lists/{id}/sharing | {user_ids: int[]} | ListAnswer or {list: List} | NeedSignedIn, write, Media. Owner only. Active people only. |
| 004 | GET /api/v1/my/lists/for-title | Query kind, tmdb_id, ref | {lists: [{list_id, name, present, item_id}]} | NeedSignedIn, read, Media. Own lists only. Kid hidden title 404 in 005. |
| 004 | POST /api/v1/my/lists/{id}/items | kind, tmdb_id or ref, position optional, import_run_id optional | ItemAnswer (direct or {item}) | NeedSignedIn, write, Media. Owner only. Kid over-limit or unrated 403 in 005. |
| 004 | DELETE /api/v1/my/lists/{id}/items/{itemId} | Path id, itemId | 204 | NeedSignedIn, write, Media. Owner only. Hidden or unknown item 404. |
| 004 | PUT /api/v1/my/lists/{id}/order | {item_ids: int[]} | {list, items[]} | NeedSignedIn, write, Media. Owner only. Bad set 400. |
| 008 | GET /api/v1/my/lists/people | None | {people: [{id, name, avatar_url}]} | NeedSignedIn, read, Media. Active people except caller. Kid sees names only. |

### Feature 5, import history

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 002 | GET /api/v1/my/simkl/preview | None | source, signed_in, watch_history_on, partial, counts{watched_movies, watched_episodes, plantowatch, library_movies, library_shows} | NeedSignedIn, read, Core. mayUseTrakt 403 for Kids, restricted accounts and plugins. |
| 002 | GET /api/v1/my/trakt/preview | None | Same as Simkl with source trakt | NeedSignedIn, read, Core. Same mayUseTrakt rule. |
| 005 | POST /api/v1/my/import/runs | source, with_plays, with_watchlist, with_lists, with_ratings. Phase 007 adds upload_token for sofa_time | 201 ImportRunView | NeedSignedIn, write, Core. mayUseTrakt 403. Own only. |
| 005 | GET /api/v1/my/import/runs/{id} | Path id | 200 ImportRunView | NeedSignedIn, read, Core. mayUseTrakt 403. Own run, other person 404. |
| 005 | POST /api/v1/my/import/runs/{id}/undo | Path id, empty body or {} | 200 ImportRunView | NeedSignedIn, write, Core. mayUseTrakt 403. Own run. Running 409. |
| 007 | POST /api/v1/my/import/sofa-time | multipart file | 200 shared preview fields plus upload_token and upload_bytes | NeedSignedIn, write, Core. mayUseTrakt 403. |
| 009 | GET /api/v1/my/import/runs/{id}/matches | Path id | {run_id, state, matches[]} | NeedSignedIn, read, Core. mayUseTrakt 403. Own run. |
| 009 | PUT /api/v1/my/import/matches/{match_id} | Path match_id, body {tmdb_id} or {skip: true} | {match_id, run_id, tmdb_id, skipped, written, rows} | NeedSignedIn, write, Core. mayUseTrakt 403. Own match. |
| 010 | POST /api/v1/my/import/runs/{id}/download | Path id, body {confirm: true, items:[{kind, tmdb_id}]} | {run_id, results[], counts} | NeedSignedIn, write, Core. mayUseTrakt 403. Own run. |

### Feature 7, personal ratings

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 003, extended 005 | GET /api/v1/my/ratings | Phase 5 adds limit and offset | {ratings: Rating[], total} | NeedSignedIn, read, Media. Own rows. Kid filtered. |
| 003 | GET /api/v1/my/ratings/{kind}/{tmdb_id} | Path kind, tmdb_id | {ratings: Rating[]} | NeedSignedIn, read, Media. Kid hidden or unknown 404. |
| 003 | PUT /api/v1/my/ratings/{kind}/{tmdb_id} | {season?, score, note?} | {rating: Rating} | NeedSignedIn, write, Media. Kid hidden or unknown 404. |
| 003 | DELETE /api/v1/my/ratings/{kind}/{tmdb_id} | Query season? | {deleted: true} | NeedSignedIn, write, Media. Kid hidden or unknown 404 and row kept. |
| 005 | GET /api/v1/my/ratings/still | Query limit, offset, kind, tmdb_id | {enabled, linked, items: StillItem[], total} | NeedSignedIn, read, Media. KidAllowed filter and lookup caps. |

### Feature 8, personal profile

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 004 | GET /api/v1/my/favourites | None | {favourites: [kind, tmdb_id, ref, title_id?, name?, year?, poster?, on_server, created_at]} | NeedSignedIn, read, Media. Kid hidden rows omitted, rows kept. |
| 004 | PUT /api/v1/my/favourites | {kind, tmdb_id, ref} | {favourite: item} | NeedSignedIn, write, Media. Kid hidden or unknown 404. |
| 004 | DELETE /api/v1/my/favourites | {kind, tmdb_id, ref} | {favourite: null} | NeedSignedIn, write, Media. Own row, Kid may remove own. |
| 007 | PUT /api/v1/my/profile-settings | {visibility, show_favourites} both required | Same saved object | NeedSignedIn, write, Core. Kid members visibility 400. |
| 007 | PUT /api/v1/account/cover | Raw JPEG, PNG or WebP up to 5 MiB | {cover: url} | NeedSelf, write, Core. Own body, Kid allowed. |
| 007 | DELETE /api/v1/account/cover | None | 204 | NeedSelf, write, Core. Own body, Kid allowed. |
| 007 | GET /api/v1/users/{id}/cover | Path id, If-None-Match optional | JPEG with ETag or 304, 404 on refusal | NeedSignedIn, read, Core. 404 for Kid viewer or Kid target, removed, missing, private other, no cover. |
| 007 | GET /api/v1/users/{id}/profile | Path id | {id, name, avatar, cover, favourites[], visible} | NeedSignedIn, read, Core. 404 for Kid viewer or Kid target, removed, disabled, private other. |

Existing routes extended in feature 8 are GET and PUT /api/v1/my/profile.

### Feature 9, month and wrapped

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 002, extended 006 | GET /api/v1/my/month | Query month required, tz optional default UTC | month, timezone, history_enabled, source plays or stored, days[{date, plays, episodes, movies, watch_ms, estimated}], totals{plays, episodes, movies, watch_ms, estimated}, summary{episodes, movies, watch_ms, about_hours, top_show, busiest_day} | NeedSignedIn, read, Media. KidMax and View.Allows filter plays. Session user only. |

### Feature 10, public profiles

| Phase | Method and path | Request fields | Answer fields | Permission, scope, part, Kid rule |
|---|---|---|---|---|
| 002 | GET /api/v1/my/profile-visibility | None | ProfileVisibility: feature_on, can_publish, enabled, handle, parts, lists, preview_hash, preview_at, updated_at | NeedSelf, read, Core. Kid gets 200 with can_publish false and six only_me parts. |
| 002 | GET /api/v1/my/profile-visibility/handle/suggestion | None | {handle} | NeedSelf, read, Core. Kid 403 kid_account. |
| 002 | PUT /api/v1/my/profile-visibility/handle | {handle} | ProfileVisibility | NeedSelf, write, Core. Kid 403 kid_account. |
| 002 | PUT /api/v1/my/profile-visibility/parts/{part} | {audience} | ProfileVisibility | NeedSelf, write, Core. Kid 403 kid_account. |
| 002 | PUT /api/v1/my/profile-visibility/lists/{list_id} | {audience} | ProfileVisibility | NeedSelf, write, Core. Kid 403 kid_account. |
| 002 | DELETE /api/v1/my/profile-visibility | None | 204 | NeedSelf, write, Core. Kid 403 kid_account. |
| 002 | GET /api/v1/settings/profile-visibility | None | {enabled} | NeedOwner, admin, Core. Owner only. |
| 002 | PUT /api/v1/settings/profile-visibility | {enabled} | {enabled} | NeedOwner, admin, Core. Owner only. |
| 004, extended 007 | GET /api/v1/profiles | Query limit, cursor | {profiles:[{handle, display_name, avatar_url}], next_cursor} | NeedSignedIn, read, Core. Kid viewer 404. Only open profile part. |
| 004, extended 007 and 013 | GET /api/v1/profiles/{handle} | Path handle. Phase 013 adds limit, cursor | Phase 004 PublicProfile: handle, display_name, avatar_url, cover_url, visible_parts, watched, favourites, lists, ratings, title_follows, in_common. Phase 007 adds user_id, follow_state. Phase 013 uses published, source, updated_on, parts, overlap, next_cursor | NeedSignedIn, read, Core. Kid viewer or Kid target, removed, disabled, private, unknown 404. |
| 005 | GET /api/v1/makers/{login} | Path login | {login, plugins[], themes[]} | NeedSignedIn, read, Core. Kid allowed, public metadata only. |
| 006 | GET /api/v1/my/profile-visibility/hidden-titles | None | {titles:[{kind, tmdb_id, ref, hidden_at}]} | NeedSelf, read, Core. Kid 403. Feature off 404. |
| 006 | PUT /api/v1/my/profile-visibility/hidden-titles | {kind, tmdb_id, ref} | {hidden, kind, tmdb_id, ref, hidden_at} | NeedSelf, write, Core. Kid 403. Feature off 404. |
| 006 | DELETE /api/v1/my/profile-visibility/hidden-titles | {kind, tmdb_id, ref} | {hidden, kind, tmdb_id, ref} | NeedSelf, write, Core. Kid 403. Feature off 404. |
| 007 | POST /api/v1/profiles/{handle}/follow | None | {state} | NeedSignedIn, write, Core. Kid 403. |
| 007 | DELETE /api/v1/profiles/{handle}/follow | None | {state: none} | NeedSignedIn, write, Core. Kid 403. |
| 007 | GET /api/v1/my/profile-visibility/requests | None | {requests[], followers[]} | NeedSelf, read, Core. Kid 403. |
| 007 | POST /api/v1/my/profile-visibility/requests/{user_id}/approve | Path user_id | {user_id, state: approved} | NeedSelf, write, Core. Kid 403. |
| 007 | POST /api/v1/my/profile-visibility/requests/{user_id}/decline | Path user_id | {user_id, state: declined} | NeedSelf, write, Core. Kid 403. |
| 007 | DELETE /api/v1/my/profile-visibility/followers/{user_id} | Path user_id | {user_id, state: none} | NeedSelf, write, Core. Kid 403. |
| 007 | GET /api/v1/my/profile-visibility/blocks | None | {blocks[]} | NeedSelf, read, Core. Kid 403. |
| 007 | PUT /api/v1/my/profile-visibility/blocks/{user_id} | Path user_id | {user_id, blocked: true} | NeedSelf, write, Core. Kid 403. |
| 007 | DELETE /api/v1/my/profile-visibility/blocks/{user_id} | Path user_id | {user_id, blocked: false} | NeedSelf, write, Core. Kid 403. |
| 007 | POST /api/v1/profiles/reports | {handle, reason} | {reported: true} | NeedSignedIn, write, Core. Kid 403. |
| 008 | GET /api/v1/profiles/following | Query limit, cursor | {items[], next_cursor} | NeedSignedIn, read, Core. Kid viewer 404. |
| 008 | GET /api/v1/profiles/following/lists | Query limit, cursor | {lists[], next_cursor} | NeedSignedIn, read, Core. Kid viewer 404. |
| 008 | GET /api/v1/profiles/people/{kind}/{tmdb_id} | Path kind, tmdb_id | {people[]} | NeedSignedIn, read, Core. Kid viewer 404. |
| 009 | POST /api/v1/profiles/recommend | {kind, tmdb_id, ref?, to[]} | {sent, skipped} | NeedSignedIn, write, Core. Kid sender or Kid recipient 403. |
| 009 | GET /api/v1/my/recommendations | Query limit, cursor | {recommendations[], next_cursor} | NeedSelf, read, Core. Kid 403. |
| 010, conflicting 012 | GET /api/v1/my/profile-visibility/preview | Phase 010: list_id optional. Phase 012: view optional | Phase 010: revision, generated_at, lists, stays_home. Phase 012: preview_hash, preview_at, generated_on, view, leaves_server, stays_home, hidden_titles, hidden_title_count, never_sent, part_audiences, page_preview | NeedSelf, read, Core. Kid 403 kid_forbidden. |
| 010, conflicting 011 and 012 | POST /api/v1/my/profile-visibility/publish | Phase 010: {scope, list_id, revision}. Phase 011 and 012: {preview_hash} | Phase 010: {queued, outbox_id, revision}. Phase 011 and 012: {state, outbox_id, preview_hash} | NeedSelf, write, Core. Kid 403. |
| 010, conflicting 011 and 012 | DELETE /api/v1/my/profile-visibility/public-copy | Phase 010: optional {scope, list_id} or {all: true}. Phase 012: none | Phase 010: {deleted, queued}. Phase 011 and 012: {state, outbox_id} | NeedSelf, write, Core. Kid 403. |
| 010 | GET /api/v1/profiles/{handle}/lists | Query limit, cursor | {lists[], next_cursor} | NeedSignedIn, read, Core. Kid viewer or Kid target 404. |
| 010, conflicting 011 | GET /api/v1/profiles/{handle}/lists/{list_id} | Phase 010: none. Phase 011: limit, cursor | Phase 010: {list:{handle, list_id, name, cover_kind, cover_tmdb_id, cover_ref, published_at, items[]}}. Phase 011: handle, list_id, name, description, updated_on, items[], next_cursor | NeedSignedIn, read, Core. Kid viewer or Kid target 404. |
| 011 | POST /api/v1/my/lists/copy | {source_handle, source_list_id} | {list_id, name} | NeedSignedIn, write, Media. Kid filtered. No feature 4 phase defines this route. |
| 013 | GET /api/v1/profiles/find | Query q, limit, cursor | {people[], next_cursor} | NeedSignedIn, read, Core. Kid viewer 404. |

## Path clash and order checks

- New paths against upstream `openapi.json` and `routes*.go`: 0 clashes.
- New path versus new path: static `GET /api/v1/profiles/following` and `GET /api/v1/profiles/find` shadow the wildcard `GET /api/v1/profiles/{handle}` for those valid handles. Recorded as R-018.
- Phase order: all defining phases come before their callers inside a feature. Feature 2 phase 8 calls feature 4 and feature 8 routes that come later but it states that dependency and hides on 404. Feature 10 phase 011 calls `POST /api/v1/my/lists/copy` that no phase builds. Recorded as R-001.
- Registration and test hooks: checked `plugin_scopes.json` closed entries and the 800-line cap on `accounts/scopes.go` and `core/parts/table.go`. Recorded as R-009 to R-013.

## Commands

```sh
cd /Users/Shared/holyarrs-lab

# Count build phase folders and route mentions
find specs/004-f01-watched-history specs/005-f02-title-page-buttons \
  specs/006-f03-up-next specs/007-f04-watchlist-and-lists \
  specs/008-f05-import-history specs/009-f06-calendar-download-status \
  specs/010-f07-personal-ratings specs/011-f08-personal-profile \
  specs/012-f09-activity-and-wrapped specs/013-f10-public-profiles \
  -mindepth 1 -maxdepth 1 -type d ! -name '001-research-*' | wc -l

grep -rn -E '(GET|POST|PUT|DELETE|PATCH) /api/v1/' \
  specs/00[4-9]-* specs/01[0-3]-* --include='*.md' \
  | grep -v '/001-research-' | wc -l

# Compare spec route tokens with upstream openapi.json and routes*.go
python3 - <<'PY'
import re, glob, json
files = [f for f in glob.glob('specs/0*/**/plan.md', recursive=True)
         + glob.glob('specs/0*/**/spec.md', recursive=True)
         if '/001-research-' not in f]
new = set()
for f in files:
    txt = open(f).read()
    for m in re.finditer(r'(?<![\w/])(GET|POST|PUT|DELETE|PATCH)\s+(/api/v1/[A-Za-z0-9_/:{}.-]+)', txt):
        new.add((m.group(1), m.group(2).rstrip('.:,')))
d = json.load(open('fork/holyarrs/app/backend/cmd/holyarrs/openapi.json'))
existing = {(m.upper(), p) for p, ops in d['paths'].items() for m in ops}
for f in glob.glob('fork/holyarrs/app/backend/**/routes*.go', recursive=True):
    txt = open(f).read()
    for m in re.finditer(r'HandleFunc\("(GET|POST|PUT|DELETE|PATCH) ([^"]+)"', txt):
        existing.add((m.group(1), m.group(2)))
# Manual review removed example paths such as titles/{show.title_id}.
# The remaining new routes were compared one by one with this set.
print(len(new), len(existing))
PY

# File size cap and plugin closed test evidence
wc -l fork/holyarrs/app/backend/internal/accounts/scopes.go \
      fork/holyarrs/app/backend/internal/core/parts/table.go
grep -n 'TestEveryRouteMappedOrClosedForPlugins' \
  fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go
grep -n 'TestFileSizeCap' \
  fork/holyarrs/app/backend/tools/structurecheck/structure_test.go

# Validate the findings file
python3 -m json.tool specs/review/routes.json > /dev/null && echo valid
```

JSON validation returned `valid`.

## Findings summary

19 findings are in `specs/review/routes.json`: 13 blockers, 3 major and 3 minor. The worst are the missing owner for `POST /api/v1/my/lists/copy`, the mismatched Sofa Time upload answer, the mismatched per-title watched answer, and the conflicting feature 10 preview, profile and hidden-title contracts.

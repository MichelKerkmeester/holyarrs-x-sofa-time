# Iteration 3: Consumer features, smallest useful version, and concept screen map

## Focus
Round 3 of 5: which other features this one needs or serves, what the smallest useful version is, and what each concept screen needs. State files, strategy, registry, shared decisions and iteration 2 were read first. Each consumer named in shared decisions was checked against the iteration 2 schema: feature 2 (title-page lists button), feature 5 (Watchlist import and Undo), feature 8 (profile lists shared with the viewer) and feature 10 (public lists, copy and visibility). Feature 1 was checked as the provider of plays and progress. Every screen and shot of feature-04 was matched to a phase and an acceptance check. Selected interpretations: the consumer contract is the nine routes from iteration 2 plus four small additions found as gaps here; picked-people sharing stays the first-version model; public visibility is deferred to feature 10. Deferred alternative: building a feature 10 visibility column now, which would add unused states to feature 4.

## Actions Taken
1. Read `specs/context/decisions/shared-decisions.md` lines 15-45 for the table ownership matrix and global rules.
2. Re-read `specs/context/holyarrs/concept/feature-04.md` lines 95-135 for the concept's smallest useful version and management rules, and checked all 11 screen references at lines 6-83.
3. Opened the consumer concepts: `feature-02.md:100-160`, `feature-05.md:60-95`, `feature-08.md:35-95`, `feature-10.md:60-155` and `feature-01.md:20-60`.
4. Checked the shot folder listing against the concept references (22 files for 11 screens) and checked `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:12-18` for banned words.
5. Checked the route registration style in `fork/holyarrs/app/backend/internal/requests/routes_follows.go:28-37` and the permission/scope map registration in `accounts/scopes.go` and `scope_routes.go` so the proposed addition fits existing patterns.

## Findings
1. **Feature 2 needs a title-scoped membership read and the new item id on add.** The title page lists button ticks which lists a title belongs on and counts them ("1 list to 2 lists"). Iteration 2's nine routes only return lists and a list's items, so the button would have to fetch every list and every detail to know membership. Add `GET /api/v1/my/lists/for-title?kind=&tmdb_id=&ref=` returning each own list with `list_id, name, present, item_id`, and have `POST /api/v1/my/lists/{id}/items` return the created item (or 409 with the existing item id on duplicate key). Shared lists are read-only to the viewer, so only the person's own lists are returned as toggleable. [SOURCE: specs/context/holyarrs/concept/feature-02.md:34-39] [SOURCE: specs/context/holyarrs/concept/feature-02.md:149] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:74-86] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:28-37]

2. **Feature 5 needs an import tag column and a Watchlist get-or-create path.** Feature 5 copies plantowatch titles into the person's Watchlist and tags every imported row with an import id so Undo removes exactly those rows. Shared decisions give import runs to feature 5 and say feature 4 reads them. Add `user_list_items.import_run_id INTEGER NOT NULL DEFAULT 0` with a partial index `WHERE import_run_id > 0`. Do not add a foreign key from feature 4's `0003` migration to feature 5's table because feature 5's fork migration number may be higher; feature 5 writes the id on import and its Undo deletes items by `import_run_id` through one `requests` store function. Feature 5 also needs an idempotent Watchlist: `POST /api/v1/my/lists` with `kind='watchlist'` returns the existing Watchlist when one exists (or `GET /my/lists/for-title` plus an explicit ensure call), and items use the same `(kind, tmdb_id, ref)` key so titles without a TMDB id still import. [SOURCE: specs/context/decisions/shared-decisions.md:22-23] [SOURCE: specs/context/holyarrs/concept/feature-05.md:76] [SOURCE: specs/context/holyarrs/concept/feature-05.md:82] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:41-55]

3. **Feature 8 needs the shared list owner in the answer.** The "See it as others do" page shows only favourites and the lists that person shared with the viewer, with no totals, activity or scores. `GET /api/v1/my/lists` returns own lists plus lists shared with me, so a shared row must carry `owner_id`, `owner_display_name` and `owner_avatar_url` (blank for own lists) or feature 8 must add a dedicated `GET /api/v1/people/{id}/lists` that filters to lists owned by that person and shared with the viewer. Counts and progress stay computed for the viewer, never the owner. [SOURCE: specs/context/holyarrs/concept/feature-08.md:43-48] [SOURCE: specs/context/decisions/shared-decisions.md:22] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:90]

4. **Feature 10 needs visibility modes and a copy call, both deferred but named now.** Feature 10 chooses per part between Only me, This server, Followers and Everyone, shows public lists from followed people with the viewer's own matching worked out on the viewer's server, and lets a viewer save a copy to their own lists. Feature 4's first-version `shared` 0/1 plus `user_list_people` supports only picked people, as decided in iteration 2. Request to feature 10: add a `visibility` column (or its own sharing table) on top of `user_lists`; add a copy call `POST /api/v1/my/lists/copy` taking a source list id and creating the viewer's own list with items keyed by `(kind, tmdb_id, ref)`, positions preserved and Kid/title visibility filtered. Until then feature 10 can read `user_list_items` and compute progress per viewer without a new feature 4 table. [SOURCE: specs/context/holyarrs/concept/feature-10.md:71-83] [SOURCE: specs/context/holyarrs/concept/feature-10.md:127] [SOURCE: specs/context/decisions/shared-decisions.md:22] [SOURCE: specs/context/decisions/shared-decisions.md:26] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:26-39]

5. **Feature 1 provider contract is confirmed and needs no list-side table.** Feature 1 owns `user_plays` and `user_unwatched` keyed by `(kind, tmdb_id, ref, season, episode)`; marking happens in lists too, through the same play routes. Feature 4 does not define play tables; it calls feature 1's `POST /api/v1/my/plays`, `DELETE /api/v1/my/plays/{id}` and hide route for ticks, and needs feature 1's exported per-viewer episode merge (before the `WatchHistoryOn` early return) plus a play-change event for UI refresh. [SOURCE: specs/context/holyarrs/concept/feature-01.md:26] [SOURCE: specs/context/holyarrs/concept/feature-01.md:44] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:62-68] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:68]

6. **Smallest useful version is a personal-list vertical slice, not the Watchlist.** The concept asks for one personal list per person with a watched count and a tick per title from Watched history, before Watchlist, covers, sharing and Download. Exact cut: hands-on data model (Phase 1), core list CRUD and item add/remove with `GET /my/lists/for-title` (Phase 2), viewer progress merge and ticks with Undo (Phase 3), then a rows-only UI with New list, Add titles, watched count and tick/Undo (Phase 4). It excludes Covers view, sharing, drag order, cover choice, suggestions from Watchlist, Watchlist row, server state and Download. It depends on feature 1 Phases 0 to 2 plus the merged episode read. [SOURCE: specs/context/holyarrs/concept/feature-04.md:97] [SOURCE: specs/context/holyarrs/concept/feature-04.md:100-108] [SOURCE: specs/context/holyarrs/concept/feature-01.md:44] [SOURCE: specs/context/holyarrs/concept/feature-01.md:57]

7. **All 11 concept screens (22 shots) are accounted for, with acceptance checks.** The shot folder contains `lists-d.jpg`, `lists-p1.jpg`, `lists-cov-d.jpg`, `lists-p2.jpg`, `lists-p3.jpg`, `l-open-d.jpg`, `l-tick-d.jpg`, `l-tick-p.jpg`, `l-new-d.jpg`, `l-new-p.jpg`, `m-empty-d.jpg`, `m-empty-p.jpg`, `m-add-d.jpg`, `m-add-p.jpg`, `m-menu-d.jpg`, `m-menu-p.jpg`, `m-edit-d.jpg`, `m-edit-p.jpg`, `m-share-d.jpg`, `m-share-p.jpg`, `m-del-d.jpg` and `m-del-p.jpg` — exactly the 22 files named in the concept. The phase and acceptance-check table is below. [INFERENCE: directory listing of specs/context/holyarrs/concept/shots matched every file reference in specs/context/holyarrs/concept/feature-04.md:9-83]

8. **Words for UI and docs.** "Lists" and "Watchlist" are not in the banned word list; do not use "Collections" or "Series" in labels, docs or API descriptions (use "shows"). [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:12-15] [SOURCE: specs/context/decisions/shared-decisions.md:38]

## Screen map and acceptance checks

| Screen | Shots | Phase | Acceptance check |
|---|---|---|---|
| Your lists as rows | `lists-d.jpg`, `lists-p1.jpg` | Phase 4 skeleton; Phase 6 Watchlist details | `/lists` lists the person's personal lists as rows; Phase 6 adds the Watchlist row with next episode or title count, server count and Download/Request for allowed titles; Watchlist never shows a watched count. |
| The same lists as covers | `lists-cov-d.jpg`, `lists-p2.jpg` | Phase 5 | Rows/Covers switch persists through `GET`/`PUT /api/v1/my/views` key `lists.view`; each tile shows `X of Y` watched for personal lists only; reload keeps the choice. |
| Open a list | `l-open-d.jpg`, `lists-p3.jpg` | Phase 3 counts; Phase 4 page; Phase 5 default sort | Header shows `4 of 9 watched`; Not watched first by default; partly seen shows show progress bar but add nothing to total; shared viewers see their own count. |
| Tick Arrival with Undo | `l-tick-d.jpg`, `l-tick-p.jpg` | Phase 3 API; Phase 4 UI | Tick writes a feature 1 play (aired episodes for a show); count goes 4 to 5 of 9 and row moves to Watched; Undo removes the play and restores count and row; a shared viewer ticks for themselves. |
| Press New list | `l-new-d.jpg`, `l-new-p.jpg` | Phase 4 name only; Phase 5 sharing picker | Sheet asks name and who can see it; POST `/my/lists` trims non-empty name and defaults private; second Watchlist is rejected; new list opens. |
| The new list opens | `m-empty-d.jpg`, `m-empty-p.jpg` | Phase 6 | Empty list shows suggestions from the viewer's Watchlist; Kid filtering applies; adding a suggestion calls POST items; no download starts. |
| Press Add titles | `m-add-d.jpg`, `m-add-p.jpg` | Phase 4 | Search finds titles on and off the server; add stores `(kind, tmdb_id, ref)` and appends position; duplicate key returns existing item or 409; off-server title does not download. |
| Press the dots on a list | `m-menu-d.jpg`, `m-menu-p.jpg` | Phase 4 basic menu; Phase 5 order/cover/share; Phase 6 download missing | Owner sees add, reorder, rename, cover, share, download missing and delete; shared viewer has no menu; download-missing stays hidden until Phase 6. |
| Press Edit order | `m-edit-d.jpg`, `m-edit-p.jpg` | Phase 5 | Drag move persists through `PUT /{id}/order` in one transaction; positions stay contiguous; removing an item keeps the watched mark; reload keeps order. |
| Press Sharing | `m-share-d.jpg`, `m-share-p.jpg` | Phase 5 (API and UI together) | Picker excludes owner, removed and inactive users; replace runs in one transaction and keeps `shared` in step; viewer sees only shared lists with own ticks; unshared user gets 404; Kid filtering hides above-limit titles. |
| Press Delete list | `m-del-d.jpg`, `m-del-p.jpg` | Phase 2 API; Phase 4 confirm UI | Confirm text says watched marks and files stay; DELETE removes list, items and sharing rows only; plays and files remain; shared viewers lose access. |

## Ruled Out
- Having feature 2 fetch every list and every detail to build the title-page button: it is N+1 and has no created item id to remove; add `GET /api/v1/my/lists/for-title` and return the item id on add. [SOURCE: specs/context/holyarrs/concept/feature-02.md:34-39]
- Treating feature 5's import Undo as needing no schema change: shared decisions assign import runs to feature 5 and read by feature 4, and feature 5 tags every row with an import id. `user_list_items` gets `import_run_id`. [SOURCE: specs/context/decisions/shared-decisions.md:23] [SOURCE: specs/context/holyarrs/concept/feature-05.md:82]
- Returning shared list rows without owner identity to feature 8: the "see it as others do" page groups by owner. Add owner fields to the list answer or a small people-scoped read. [SOURCE: specs/context/holyarrs/concept/feature-08.md:43-48]

## Dead Ends
- Reading feature 3, 6, 7 or 9 as consumers of the list tables: shared decisions name only features 2, 5, 8 and 10 as readers of the Watchlist/list tables, and their concept matches are UI uses of the word "list" (Watch as a list, calendar list, rating list, activity list of ticks). [SOURCE: specs/context/decisions/shared-decisions.md:22]
- Building a visibility enum for public lists in feature 4 now: iteration 2 already ruled out every-signed-in sharing as a first version; feature 10 owns the public/visibility model and its request is recorded here. [SOURCE: specs/context/holyarrs/concept/feature-10.md:125-127]

## Edge Cases
- Ambiguous input: feature 5 says rows are tagged with an import id, while shared decisions say feature 4 reads import runs without naming a column. Selected: add `import_run_id INTEGER NOT NULL DEFAULT 0` on `user_list_items` in feature 4's migration, no cross-feature foreign key because feature 5's migration number may be later; a later iteration can add the FK if ordering is fixed. Deferred: whether Undo calls a feature 4 helper or a route.
- Contradictory evidence: feature 10's four visibility modes conflict with feature 4's picked-people boolean. Resolved for now: first version keeps `shared` 0/1 with `user_list_people`; feature 10 adds its own visibility column/table later. [SOURCE: specs/context/holyarrs/concept/feature-10.md:127]
- Missing dependencies: `migrations/fork/`, `user_plays`, `user_unwatched`, `import_runs` and feature 10's following tables do not exist in `fork/holyarrs` yet. This iteration wrote the exact calls as requests to features 1, 5 and 10 and did not run migrations or runtime tests.
- Partial success: all consumer concepts and all 22 shot names checked; route registration style checked; no performance measurement for large histories or TMDB freshness for aired counts outside the Library.

## Sources Consulted
- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-04.md
- specs/context/holyarrs/concept/feature-01.md
- specs/context/holyarrs/concept/feature-02.md
- specs/context/holyarrs/concept/feature-05.md
- specs/context/holyarrs/concept/feature-08.md
- specs/context/holyarrs/concept/feature-10.md
- specs/004-f01-watched-history/001-research-watched-history/research/research.md
- specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md
- fork/holyarrs/app/backend/internal/requests/routes_follows.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/cmd/holyarrs/words_test.go
- specs/context/holyarrs/concept/shots (directory listing)

## Assessment
- New information ratio: 0.85 (5 fully new findings, 2 partially new, 1 redundant; +0.10 synthesis bonus for the smallest-useful-version cut and phase reorder)
- Questions addressed: Q3
- Questions answered: Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

## Reflection
- What worked and why: reading each named consumer concept against the exact iteration 2 route list exposed real contract gaps (title membership, import tag, owner identity, visibility) rather than general boundaries; matching every shot filename to the concept showed all 22 are present and mappable.
- What did not work and why: iteration 2's phases bundled the smallest useful version into a broad UI phase, so the first shippable slice was not visible; this iteration defines a rows-only Phase 4 slice and moves sharing/order/cover and Watchlist/Download to later phases.
- What I would do differently: verify the exact generated OpenAPI and route snapshot behavior for the new `for-title` route before finalizing Phase 2 in Round 5, and confirm the feature 5 fork migration number order before deciding on the `import_run_id` foreign key.

## Questions Answered
- Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?

## Questions Remaining
1. What can break: Kid accounts, permissions, switched-off watch history, deleted people or titles, episode order, large libraries, and moving the fork to a newer HolyArrs release?
2. Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Recommended Next Focus
Round 4 of 5: test failure modes across Kid accounts, permissions, watch-history-off, deleted people or titles, episode order, large libraries, and a newer HolyArrs release, and name the exact tests and guards for each. Then Round 5 reopens every cited file for stale claims and finalizes the ordered build phases with files, tests and acceptance checks.

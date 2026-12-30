# Iteration 3: Feature dependencies, smallest useful version and screen data needs

## Focus
Round 3 of 5: "Which other features does this one need or serve, what is the smallest useful version, and what does each concept screen need?"

This iteration maps every cross-feature dependency against the current research files of features 1, 4, 7 and 8 (not just the earlier drafts), pins the exact tables and exported contracts feature 10 may read, chooses the smallest useful version, gives each of the 16 concept screens its data and API needs, and records the open choices. It also records two conflicts found in the newer feature 8 research: an overlapping same-server profile route and a different Kid viewer rule.

## Actions Taken
1. Read state: `deep-research-config.json`, `deep-research-state.jsonl` (6 lines), `deep-research-strategy.md`, `findings-registry.json` summary, and `research/research.md` (sections 1-12 and the phase list).
2. Read the full concept file `specs/context/holyarrs/concept/feature-10.md` (16 screens, 32 shots, smallest useful version and fixed rules) and `specs/context/decisions/shared-decisions.md`.
3. Re-opened the current feature research files for table and contract details: feature 1 `user_plays`/`import_id`, feature 4 `user_lists`/`user_list_items`/`user_list_people` and deferred Feature 10 request, feature 7 `user_ratings`, feature 8 `favourites`/`profile_settings`/`user_covers` and its contract to feature 10.
4. Did not re-open earlier 1.4.22 code except where a new claim depends on it; reused the confirmed findings and sources already recorded in the strategy.

## Findings

### F-1. Feature 1 is the only source of watched history, and its `import_id` is the provenance hook for PR-03
Feature 10 reads Feature 1's `user_plays` (one row per play, keyed by `kind, tmdb_id, ref, season, episode`, with `watched_at` and a nullable `import_id`) and `user_unwatched` (hidden plays). Feature 1 records that feature 10's history comparison works on the server from the person's plays, that imported history must never appear as new activity, and that feature 1 sends nothing out. Feature 5 asks feature 1 to tag imported rows with `import_id` and feature 1 creates that column in its first table phase; feature 5 owns `import_runs`. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:26] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:41] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:91] [SOURCE: specs/context/decisions/shared-decisions.md:21]

### F-2. Feature 4 owns all list tables; feature 10 owns only the per-list audience and must ask for a copy route and a delete cleanup hook
Feature 4 defines `user_lists` (with `id INTEGER PRIMARY KEY`, `kind IN ('watchlist','personal')`, `shared` and cover fields), `user_list_items` and `user_list_people` (picked-people sharing) in `requests`, migration `0003_user_lists.sql`. Feature 4 explicitly defers two Feature 10 requests: a visibility table or column for Only me / This server / Followers / Everyone, and a `POST /api/v1/my/lists/copy` route that copies a public list into the viewer's own list with item keys and order preserved, Kid-filtered. Feature 10's `public_list_audiences` is the separate table (do not alter `user_lists`). The copy route must be built by `requests`, because `user_lists` and `user_list_items` are owned by `requests`. [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:24] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:28] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:67] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:94]

Risk: `user_lists.id` is a plain `INTEGER PRIMARY KEY` (SQLite rowid alias, not `AUTOINCREMENT`). If a list is deleted, a later list can reuse its id, leaving a stale `public_list_audiences` row for the old list. Feature 10 must either ask feature 4 to call an exported `DeleteListAudience(ctx, q, listID)` on delete, or check that the list still exists and belongs to the user on every read of the audience row. [INFERENCE: based on `user_lists.id INTEGER PRIMARY KEY` in feature 4 research line 28 and SQLite rowid reuse rules]

### F-3. Feature 7 owns `user_ratings`; feature 10 may share only scores and must never read the note
`user_ratings` is owned by `requests` in `migrations/fork/<next-free>_user_ratings.sql`, keyed `(user_id, kind, tmdb_id, season)` with `score BETWEEN 1 AND 10`, a 280-character `note`, and nullable `import_id`. The research states scores and notes are private by default, no sharing column lives in the table, and notes are always private. There is no `ref` column, so a show without a TMDB id cannot carry a rating and therefore cannot appear in the shared ratings part. Feature 10 needs an exported score reader from `requests/store_ratings.go` that returns `kind, tmdb_id, season, score` only and filters `import_id` when the caller asks. [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:46] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:52] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:67] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:70]

### F-4. Feature 8 owns favourites, profile settings and covers, and has already named the readers feature 10 must call
Feature 8 defines `favourites` (`kind, tmdb_id, ref`, owned by `mediafiles`), `profile_settings` (`visibility IN ('nobody','members')`, default `nobody`; `show_favourites` default 0; owned by `accounts`) and `user_covers` (owned by `accounts`). Its contract says feature 10 reads `profile_settings` through `accounts.ProfileSettingsOf(ctx, q, userID)` and `favourites` through `mediafiles.FavouritesOf(ctx, q, userID)`, never with direct SQL, because of `TestTableOwnership`. `profile_settings` stays the same-server switch; feature 10 owns `public_profile_parts` for `only_me|this_server|followers|everyone`. Feature 8's own smallest version is the signed-in person's `/profile`; the other-person view is its Phase 6. [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:56] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:68] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:70] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:120] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:135]

### F-5. Contradiction recorded: feature 8 already plans a same-server profile route and a stricter Kid rule than iteration 2
Feature 8's Phase 6 adds `GET /api/v1/users/{id}/profile` returning name, id, avatar, cover and allowed favourites when `visibility=members` and `show_favourites=1`, with `404` for a Kid viewer or Kid target. Feature 10's Phase 2 planned `GET /api/v1/profiles/{handle}` and iteration 2 let signed-in Kids read opened parts filtered by max rating. Two routes would now answer "show another person's profile on this server" with different gates and different Kid rules.

Recommended boundary (recorded, not forced): keep feature 8's `/api/v1/users/{id}/profile` as the plain same-server profile view (`profile_settings.visibility=members`, no handle needed), and make feature 10's `/api/v1/profiles/{handle}` exist only for a person who has a `public_profiles` row and whose part audience is `this_server` or `everyone`. For the first build, align feature 10 with feature 8's stricter Kid rule (no Kid viewer and no Kid target on another person's profile) until a later decision says otherwise; this reverses iteration 2's "Kid reads filtered" choice. The alternative is to let Kids read public profile parts filtered by max rating and ask feature 8 to change its rule; that needs an explicit decision because the concept only forbids Kids owning a public profile. [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:148] [SOURCE: specs/context/holyarrs/concept/feature-10.md:171] [SOURCE: specs/context/holyarrs/concept/feature-10.md:102]

### F-6. Smallest useful version: same-server profiles plus maker pages, no hosted service and no viewing data
The concept's own smallest version is "Start with two parts that send out no viewing data: profiles for people on the same server, and a page per maker with all their plugins and themes." Mapped to phases: Phase 1 (private defaults, handle, part rows, owner switch) + Phase 2 (same-server profile read of the `profile` part, using the existing `user_profiles.display_name` and `user_avatars` JPEG; no Feature 1/4/7 tables needed) + Phase 3 (maker page from existing plugin and theme lists, no table). This slice needs the fork migration series (Feature 1 Phase 0) only for feature 10's local tables; it sends nothing out and needs no hosted service, no outbox, no Feature 4 list copy, no Feature 7 ratings and no Feature 8 favourites unless the person opens those parts. [SOURCE: specs/context/holyarrs/concept/feature-10.md:141] [SOURCE: specs/context/holyarrs/concept/feature-10.md:142] [SOURCE: specs/context/holyarrs/concept/feature-10.md:145] [SOURCE: specs/context/holyarrs/concept/feature-10.md:147]

### F-7. Every one of the 16 concept screens has a phase and a defined data source; none is dropped
Three items inside screens are deferred or conditional, not whole screens: the blue verified maker mark inside `s-plug` (no GitHub identity link in 1.4.22 `sso_links`, kind only `oidc|forward_auth`), follower-only encryption (Phase 6 decision; until built, followers-only data must not be sent to the hosted service at all), and the list copy action in `s-plist` (`POST /api/v1/my/lists/copy` must be added by feature 4; downloads use existing routes).

| Screen | Slug | Phase | Data and API needed | Owning feature read |
|---|---|---|---|---|
| You start private | `s-lvl` | 1 | `GET /api/v1/my/profile-visibility`; no row yet means private; existing name/avatar | Feature 10 |
| Choose to go public | `s-on` | 1 | `GET` handle suggestion and `PUT /api/v1/my/profile-visibility/handle`; publishes nothing | Feature 10 |
| Open one part at a time | `s-setp` | 1 (base), 4/5 parts | `PUT .../parts/{part}`, `PUT .../lists/{list_id}`; part rows; list ids | Feature 10, Feature 4 lists, Feature 7 scores, Feature 8 favourites |
| Check what leaves your server | `s-prev` | 5 | `GET .../preview`; payload built from plays, lists, scores, favourites, profile | Features 1, 4, 7, 8 via exported readers |
| Hide a single title | `s-hide` | 5 | `public_profile_hidden_titles`; title-page action; hides one title from the `watched` part | Feature 10 + Feature 1 keys |
| Decide who follows you | `s-reqs` | 6 | `profile_follows`, `profile_blocks`, `profile_reports`; approve/decline/remove/block/report routes | Feature 10 |
| Go back to private | `s-off` | 1 local / 4 hosted | `DELETE /api/v1/my/profile-visibility`; `public_copy`/`public_outbox` delete; own data kept | Feature 10 |
| People you follow, on every title | `s-title` | 6 | approved follows; friend plays and scores for the title; audience checks | Feature 10, Feature 1 plays, Feature 7 scores |
| Following | `s-feed` | 6 | `GET /api/v1/profiles/following`; plays grouped by day/person; `import_id IS NULL`; unreached episodes hidden | Feature 10, Feature 1 |
| Lists from people you follow | `s-lists` | 6 | `GET /api/v1/profiles/following/lists`; watched counts per viewer | Feature 4 lists/items, Feature 1 plays |
| Open a public list | `s-plist` | 4 | `GET /api/v1/profiles/{handle}/lists/{list_id}`; copy route; existing download routes | Feature 4 list items + new copy route |
| Recommend a title | `s-reco` | 7 | `POST /api/v1/profiles/recommend`, `GET /api/v1/my/recommendations`; picked people; no message | Feature 10 |
| Find people | `s-find` | 5 | `GET /api/v1/profiles/find`; public list titles vs viewer history, computed locally | Feature 4 public lists, Feature 1 plays |
| Open a public profile | `s-pub` | 2 local / 5 public | `GET /api/v1/profiles/{handle}`; opened parts only | Features 1, 4, 7, 8 via readers |
| Ask to follow | `s-priv` | 6 | `POST/DELETE /api/v1/profiles/{handle}/follow`; until approved sees only `everyone` parts | Feature 10 |
| Plugin page | `s-plug` | 3 | `GET /api/v1/makers/{login}` from plugin manifests and theme files; no table; no verified mark | Existing `plugins` data |

[SOURCE: specs/context/holyarrs/concept/feature-10.md:9] [SOURCE: specs/context/holyarrs/concept/feature-10.md:16] [SOURCE: specs/context/holyarrs/concept/feature-10.md:23] [SOURCE: specs/context/holyarrs/concept/feature-10.md:30] [SOURCE: specs/context/holyarrs/concept/feature-10.md:37] [SOURCE: specs/context/holyarrs/concept/feature-10.md:44] [SOURCE: specs/context/holyarrs/concept/feature-10.md:51] [SOURCE: specs/context/holyarrs/concept/feature-10.md:60] [SOURCE: specs/context/holyarrs/concept/feature-10.md:67] [SOURCE: specs/context/holyarrs/concept/feature-10.md:74] [SOURCE: specs/context/holyarrs/concept/feature-10.md:81] [SOURCE: specs/context/holyarrs/concept/feature-10.md:88] [SOURCE: specs/context/holyarrs/concept/feature-10.md:97] [SOURCE: specs/context/holyarrs/concept/feature-10.md:104] [SOURCE: specs/context/holyarrs/concept/feature-10.md:111] [SOURCE: specs/context/holyarrs/concept/feature-10.md:120]

### F-8. Open choices: proposed answers for the build, with the two operator-level items kept open
- Handle format: 3-32 lowercase ASCII letters, digits or `-`, generated at random and never from real name or sign-in name. Test `TestSuggestedHandleDoesNotContainRealName`.
- Part vocabulary: six parts `profile`, `watched`, `ratings`, `favourites`, `lists`, `title_follows`; adding a part later is one new row, so the list can grow additively. Feature 8's `profile_settings.visibility` is not a seventh part; it is the same-server profile switch.
- GitHub verified blue mark: deferred until a GitHub sign-in/verification flow exists (`sso_links.kind` has only `oidc` and `forward_auth`). Maker page shows GitHub links that already exist.
- Follower-only encryption: deferred, with fail-closed rule: while no encryption exists, `followers` audience parts are not sent to the hosted service; same-server followers still see them. This keeps the hosted service unable to read followers-only data, as the concept requires.
- Hosted service ownership, retention, deletion and report handling: open operator decision; Phase 4 cannot ship public pages without someone running the service. The fork adds no inbound public route.
- Kid reading: open; recommended default is to align with feature 8's 404-for-Kid-viewer rule until a decision says Kids may read hosted public profiles; Kids never own a public profile (fixed rule).

[SOURCE: specs/context/holyarrs/concept/feature-10.md:14] [SOURCE: specs/context/holyarrs/concept/feature-10.md:153] [SOURCE: specs/context/holyarrs/concept/feature-10.md:171] [SOURCE: specs/context/holyarrs/concept/feature-10.md:180] [SOURCE: specs/context/holyarrs/concept/feature-10.md:182] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:120] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:148]

### F-9. Because of table ownership, feature 10 must request exported Go readers/routes from four other modules
Feature 10's new `profiles` module (layer 12) can import `accounts` (2), `mediafiles` (3), `mediaservers` (8), `requests` (10) and `plugins` (11), but `TestTableOwnership` forbids its SQL from naming tables owned by other modules. Requests to file against the other features:
- Feature 1 (`mediaservers`): exported read of a person's `user_plays` and `user_unwatched` (title keys, date, `import_id`, hidden state) for comparison, feed and preview; exported hidden-play read to omit unreached episodes.
- Feature 4 (`requests`): exported list-by-id read with items for audience validation and previews; `POST /api/v1/my/lists/copy` route (or an exported copy function feature 10 calls); cleanup hook on list delete for `public_list_audiences`.
- Feature 7 (`requests`): exported score reader returning `kind, tmdb_id, season, score` only (never `note`), with an option to exclude imported rows.
- Feature 8: `accounts.ProfileSettingsOf` and `mediafiles.FavouritesOf` (already defined) plus the existing display name/avatar; cover if the profile part shows it.
- Feature 5: no direct call; only its `import_id` tagging on `user_plays`/`user_ratings` and `import_run_id` on list items feeds PR-03.

[SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:120] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:70] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:94] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:91]

### F-10. Imported history provenance spans three tables, and only feed items are barred from "new activity"
`user_plays.import_id` (Feature 1), `user_ratings.import_id` (Feature 7) and `user_list_items.import_run_id` (Feature 4) mark imported rows. PR-03 bars imported history from "new activity": the Following feed must skip imported plays and imported list additions, and preview payloads must show dates, never a newly published event. Imported plays may still appear in the profile's `watched` part with their past day (day-only, one day delayed), because the rule bars new activity, not history. Test `TestImportedHistoryIsNeverNewPublicItem` covers feed and preview. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:41] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:52] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:41] [SOURCE: specs/context/holyarrs/concept/feature-10.md:167]

## Ruled Out
- Using feature 8's `profile_settings.visibility=members` as the public-profile switch: it is a same-server boolean only and feature 8 keeps it as the same-server switch; feature 10's four-level audiences are separate rows. [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:120]
- Putting the public list audience column directly on feature 4's `user_lists`: `user_lists` is owned by `requests`; feature 10 owns `public_list_audiences` and requests a cleanup hook and copy route. [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:94] [SOURCE: specs/context/decisions/shared-decisions.md:16]
- Shipping hosted public pages in the smallest useful version: the concept's smallest version is same-server profiles plus maker pages with no viewing data. [SOURCE: specs/context/holyarrs/concept/feature-10.md:142]

## Dead Ends
- No existing GitHub verification link for the blue maker mark (`sso_links.kind` only `oidc|forward_auth`); kept deferred, not retried.
- No direct SQL against other features' tables; use exported readers or ask the owning feature for a route/function.

## Edge Cases
- Ambiguous input: which module owns the same-server profile route and whether Kids may read public profiles. Chosen recommendation in F-5/F-8; both recorded as open choices for the final phases.
- Contradictory evidence: Feature 8's `GET /api/v1/users/{id}/profile` and 404-for-Kid rule conflicts with iteration 2's `GET /api/v1/profiles/{handle}` readable by filtered Kids. Preserved both with citations; recommended boundary recorded, not forced.
- Missing dependencies: Feature 4's copy route, Feature 1/4/7 exported readers and the hosted service do not exist yet; named as requests and phase dependencies, not assumed.
- Partial success: none; all four feature research files and the concept file were readable.

## Sources Consulted
- `specs/context/holyarrs/concept/feature-10.md`
- `specs/context/decisions/shared-decisions.md`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md`
- `specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md`
- `specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md`
- `specs/011-f08-personal-profile/001-research-personal-profile/research/research.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/research.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/deep-research-strategy.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/findings-registry.json`

## Assessment
- New information ratio: 0.75
- Questions addressed: question 3 (other features needed or served, smallest useful version, screen data needs)
- Questions answered: question 3

## Reflection
- What worked and why: reading the current feature research files instead of the 1.4.22 code exposed exact cross-feature contracts (`ProfileSettingsOf`, `FavouritesOf`, `user_ratings.note`, `user_lists.id`) and two real conflicts that iteration 2 could not see because those drafts later moved on.
- What did not work and why: feature 4 and feature 7 do not name their exported Go functions yet, only the tables and ownership rule, so feature 10's reader requests must name a behaviour and leave the exact function name to the owning feature.
- What I would do differently: open the other feature files' dependency sections before fixing phase order; the feature 8 overlap and the feature 4 copy route change Phase 2 and Phase 4 dependencies.

## Recommended Next Focus
Round 4 (risks and failure modes): Kid accounts and the new viewer rule, permissions and scope defaults, watch history switched off (`WatchHistoryOn`) versus Feature 1 own plays, deleted people and deleted titles across feature 10 tables and hosted copies, episode order and unreached episodes in the Following feed, large libraries and hosted payload limits, and what breaks on a move to a newer HolyArrs release. Round 5 should re-open each cited file, list failed claims, and finalize the ordered phases with commands and acceptance checks.

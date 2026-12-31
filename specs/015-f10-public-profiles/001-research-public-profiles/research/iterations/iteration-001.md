# Iteration 1: What exists today for Public profiles and following in HolyArrs 1.4.22

## Focus
Round 1 of 5. Establish what the 1.4.22 source already has around people, profiles, follows, creator credit, privacy promises and outbound calls, and re-check every file and claim named in `specs/context/holyarrs/concept/feature-10.md`. Also settle from current code how a home-only server could have public pages (outbound push versus inbound exposure) and start the fixed privacy-rule list with tests. Interpretation chosen: "public profiles and following" means person profiles and person follows, not title follows; the only "follow" feature in 1.4.22 is title/TMDB/album following. Deferred: exact table schema and API names (iteration 2), phase file lists (later iterations).

## Actions Taken
1. Read state files (`deep-research-config.json`, `deep-research-strategy.md`, `findings-registry.json`, last 50 rows of `deep-research-state.jsonl`), `specs/context/decisions/shared-decisions.md`, `specs/context/holyarrs/concept/feature-10.md`.
2. Read `fork/holyarrs/AGENTS.md`, `fork/holyarrs/docs/dev/architecture.md`, `fork/holyarrs/docs/dev/modules.md`.
3. Opened all seven in-repo files named in feature-10.md: `accounts/routes_profile.go`, `accounts/avatars.go`, `accounts/scopes.go`, `requests/routes_follows.go`, `accounts/theme_file.go`, `docs/library/metadata.md`, `docs/help/faq.md`; checked the eighth path (`HolyArrs-Plugins/docs/making-plugins.md`) and found it is outside this repo.
4. Searched routes and migrations for public/profile/follow/share/federation features; opened account, follow, calendar, funnel, outbound and plugin-manifest code.
5. Searched the groundwork research files under `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/{backend,frontend}/research.md` and `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md` for existing rules instead of re-deriving them.

## Findings

### F-1: Local identity today is name, display name and picture only
- `users` stores sign-in name, role (`owner|admin|member`), state, permissions, two-factor fields; there is no handle or privacy column. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0008_accounts.sql:7-22]
- `user_profiles` stores one `display_name` per `user_id`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:3-6]
- `user_avatars` stores one 256 by 256 JPEG and an etag per `user_id`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:1-8]
- Own-profile routes are `GET/PUT /api/v1/my/profile`, `PUT /api/v1/my/language`, `PUT /api/v1/my/opens-on`; display name max is 64 runes. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:14-21] [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:38-46] [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:48-61]
- Frontend own-profile state is `profile` with `/my/profile` calls; no route exists for another person's profile. [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts:8-33]

### F-2: "No page for others to open" is still true in 1.4.22
- The only user-list route is `GET /api/v1/users`; it needs `NeedUsers` (owner or admin) and `ScopeAdmin`, and returns back-office fields (`role`, `perms`, SSO links, `last_seen_at`, `max_rating`, `hidden_parts`, `personal_view`). [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_users.go:5-19] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:622] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:183] [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:29-54] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_users.go:121-151]
- `GET /api/v1/users/{id}/avatar` needs only `NeedSignedIn`; its handler returns the stored JPEG. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:194] [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:41-45] [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:143-160]
- Public API routes are login/OIDC/language/sign-in art/theme asset/plugin-page token/OAuth discovery routes only; none serve a person profile. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:28] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:142-154] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:284-289]
- The frontend `routes/people/[id]` page is a TMDB person filmography page (`PersonMovie`, `PersonRole`), not a local user profile. [SOURCE: fork/holyarrs/app/frontend/src/routes/people/[id]/+page.svelte:15-18]

### F-3: "Follow" in the code is title, TMDB-title and album following, not people
- `requests.FollowHandlers` registers `/api/v1/my/follows` and follows for Library titles and TMDB movies/shows. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:13-38]
- Album follows also exist and are signed-in routes in `RoutePerms`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:237-239]
- Tables are `follows` (user_id, title_id), `tmdb_follows`, `tmdb_movie_follows` and `album_follows`; all key on `users(id)` and a title/TMDB/MBID, not on a followed person. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql:1-10] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:1-10] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0056_tmdb_follows_movies.sql:1-8] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0059_album_follows.sql:1-11]
- Therefore person-following needs new table and route names; reusing `follows` would collide with title follows. [INFERENCE: from routes_follows.go:27-38 and migrations 0053, 0054, 0056, 0059]

### F-4: The server already shows some same-server social data, which creates a privacy tension
- The Calendar route `GET /api/v1/calendar` is `NeedSignedIn`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:473]
- Its "Everyone's follows" view returns each title's followers with `id`, `name` and `avatar` for all non-disabled users. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:232-242] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:319-355] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:371-386]
- The frontend renders those names as `FollowWho` ("You, Ana and 1 other"). [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte:7-10] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:39] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:381-388]
- Conflict with the concept's "Private is the normal state": 1.4.22 already exposes local users' title-follow names to any signed-in person on the same server. Recorded as a contradictory-evidence item; feature 10 must either treat this as a separate local feature or gate it behind the new privacy settings. No choice is made in this iteration.

### F-5: Existing watch data is not one per-person play store
- `watch_state` is keyed by media server and its account key/name, linked to a user through `user_links`; it keeps plays of movies/episodes. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:1-18]
- Trakt and Simkl have separate per-person watch-state tables. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-17] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql:23-30]
- `watched_local` has no `user_id`; it holds one owner-set watched mark per title/season/episode. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:1-12]
- "Read watch history" is an owner switch; turning it off deletes what was read. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:10-20]
- Shared decisions give "Own plays and hidden plays" to Feature 1 and make Feature 10 a reader. [SOURCE: specs/context/decisions/shared-decisions.md:21]
- Consequence: feature 10 must read Feature 1's own plays and hidden plays rather than `watch_state`/`watched_local` directly, and a switched-off watch history must not create public activity. [INFERENCE: from shared-decisions.md:21 and routes_watch.go:10-20]

### F-6: Creator credit exists through GitHub logins, but there is no maker page and no verified badge
- Plugin manifests carry `author` and `developers`; each developer must be a GitHub login. [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:58-63] [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:97-98] [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:318-322]
- The plugin page links developer names to `https://github.com/<login>` (or the HolyArrs repo) and shows avatars copied from GitHub and served from `/api/v1/plugin-images/...`. [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/view.ts:362-367] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/view.ts:440-452] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/PluginInfo.svelte:125-135] [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:68-70]
- Theme files can carry an optional `github` login, validated as a plain login and linked from the themes hub when present. [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:81-84] [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:246-247] [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:675-676] [SOURCE: fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts:20-21] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/ThemeHub.svelte:175-180]
- The concept screen's maker profile page, blue verified mark and "all their plugins and themes" page do not exist today; current names link out to GitHub. [INFERENCE: from PluginInfo.svelte:125-135 and ThemeHub.svelte:175-180; no verified badge or maker route found]

### F-7: All seven in-repo concept-named files still exist; the eighth is in another repo
- `routes_profile.go` holds own profile, language and start-page settings. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:38-46]
- `avatars.go` holds upload/delete/get picture routes and 256 px JPEG conversion. [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:26-45] [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:65-96]
- `scopes.go` holds who may list users (`GET /api/v1/users` = `NeedUsers`, plus `ScopeAdmin`). [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:622] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:183]
- `requests/routes_follows.go` is title/series/artist follow, not person follow. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:13-38]
- `theme_file.go` carries the optional GitHub login. [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:81-84]
- The privacy promise is current: "Never sent: your files, folder paths or file names; your library, downloads or history; user names, passwords or who asked for what; keys and addresses of your Downloaders, Indexers, media servers and lists." [SOURCE: fork/holyarrs/docs/library/metadata.md:112]
- FAQ wording is slightly different: "Your files, library, users and keys never leave your server." [SOURCE: fork/holyarrs/docs/help/faq.md:50-52]
- `HolyArrs-Plugins/docs/making-plugins.md` is not in this repository; `docs/dev/plugins.md` links to it as an external file. [SOURCE: fork/holyarrs/docs/dev/plugins.md:12] [SOURCE: fork/holyarrs/docs/dev/plugins.md:619]
- Concept claim "HolyArrs 1.4.17 has ... library, history and user names never leave your server" remains materially true in 1.4.22, with FAQ using "users" rather than "user names". [SOURCE: specs/context/holyarrs/concept/feature-10.md:138-139] [INFERENCE: from metadata.md:112 and faq.md:52]

### F-8: A home-only server can publish through outbound calls; inbound public exposure is deliberately blocked
- Every outside call goes through `core/outbound`; it enforces a per-endpoint breaker and dial address policy that refuses cloud-metadata and disallowed addresses, and never retries by itself. [SOURCE: fork/holyarrs/docs/dev/architecture.md:65-70] [SOURCE: fork/holyarrs/docs/dev/modules.md:94] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:1-29] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/dial.go:28-55] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/dial.go:69-89]
- The metadata service is an existing hosted-service precedent: the install calls `api.holyarrs.com` with an install credential. [SOURCE: fork/holyarrs/app/backend/internal/metadata/service.go:81-89] [SOURCE: fork/holyarrs/app/backend/internal/metadata/service.go:323-342] [SOURCE: fork/holyarrs/docs/run/outside-hosts.md:26-34] [SOURCE: fork/holyarrs/docs/run/outside-hosts.md:41-53]
- Outside addresses are listed and individually switchable; the concept's "It makes the connection itself" matches the existing outbound-only pattern. [SOURCE: fork/holyarrs/docs/run/outside-hosts.md:8-14] [SOURCE: specs/context/holyarrs/concept/feature-10.md:155-160]
- The only existing inbound public door is the Tailscale Funnel plugin, and `FunnelWall` answers 404 to every internet visit outside MCP/AI sign-in routes. [SOURCE: fork/holyarrs/app/backend/internal/accounts/funnel.go:11-49] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes_funnel.go:5-8]
- Conclusion: public pages do not require the home server to accept inbound traffic. A new hosted service can receive only the opened parts through outbound HTTP(S) from `core/outbound`; public pages are served by that service. No generic background publisher exists today, so this is new code, not a configuration switch. [INFERENCE: from architecture.md:69, outbound.go:1-29, funnel.go:26-49 and concept feature-10.md:149-160]

### F-9: Migrations, person-deletion cleanup and route rules constrain the data model
- Release 1.4.22 ends at main migration `0291`; upstream adds new main migrations between releases, so fork tables must use the separate `migrations/fork/` series built by Feature 1. [SOURCE: specs/context/decisions/shared-decisions.md:5-14] [SOURCE: specs/context/decisions/shared-decisions.md:20]
- Every table with a person in it must be cleared in `accounts/store_delete_person.go`; the existing cleanup list covers user profiles, avatars, views, follows and more. [SOURCE: specs/context/decisions/shared-decisions.md:34] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:22-72]
- Route permissions live in `accounts.RoutePerms`; a missing route is owner-only; every route also needs a part owner and an explicit API-key scope. [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md:59-65] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:10-12]
- Feature 10 defines its own tables, reads Feature 1 plays/hidden, Feature 4 lists/sharing and Feature 8 favourites/profile settings, and must request any column it needs in another feature's table. [SOURCE: specs/context/decisions/shared-decisions.md:16-28]

### F-10: Concept screen inventory and wording constraints
- feature-10.md has 16 screens, each with desktop and phone images: start private (`s-lvl`), choose to go public (`s-on`), open one part at a time (`s-setp`), check what leaves your server (`s-prev`), hide a single title (`s-hide`), decide who follows you (`s-reqs`), go back to private (`s-off`), people you follow on every title (`s-title`), Following (`s-feed`), lists from people you follow (`s-lists`), open a public list (`s-plist`), recommend a title (`s-reco`), find people (`s-find`), open a public profile (`s-pub`), ask to follow (`s-priv`), plugin page (`s-plug`). All 32 images exist under `specs/context/holyarrs/concept/shots/`. [SOURCE: specs/context/holyarrs/concept/feature-10.md:9-122]
- The concept's own words include banned UI terms, including "activity" in the imported-history rule; screen copy must use a different word (for example "new items" or "new plays"). [SOURCE: specs/context/holyarrs/concept/feature-10.md:166] [SOURCE: specs/context/decisions/shared-decisions.md:38]

## Fixed privacy rules (verbatim from feature-10.md) and planned tests

The five rules under "Rules that can't bend" are the core invariants; the other quoted requirements below constrain the same build. Tests are named designs for later phases; none exist yet.

- PR-01: "An update never makes anything public." [SOURCE: specs/context/holyarrs/concept/feature-10.md:163]
  - Planned test: `TestUpdateDoesNotPublish` in the new feature-10 backend module test package (e.g. `app/backend/internal/<profile-module>/publish_test.go`): create a private profile with parts open locally, run every update/migration/import path, assert no outbound publish request is made and the hosted copy is absent/unchanged. Also an e2e assertion on the check page after updating.
- PR-02: "Others see the day, never the time, and only a day later." [SOURCE: specs/context/holyarrs/concept/feature-10.md:165]
  - Planned test: `TestPublicTimestampIsDayAndOneDayDelayed` in the same module: insert a play at `2026-12-29T23:30:00Z`; assert the public payload has date `2026-12-30` only, no clock time, and a play at now is absent until 24 hours have passed.
- PR-03: "Imported history never appears as new activity." [SOURCE: specs/context/holyarrs/concept/feature-10.md:166]
  - Planned test: `TestImportedHistoryIsNeverNewPublicItem` in the feature-10 module plus a Feature 1 integration test: import history rows and assert no public-feed item is created for them and the public copy has no "new" marker.
- PR-04: "Switching off deletes the public copy." [SOURCE: specs/context/holyarrs/concept/feature-10.md:169]
  - Planned test: `TestGoingPrivateDeletesHostedCopy` (backend, against a fake hosted service under `httptest`) and a Playwright spec: publish, then switch off; assert the hosted delete call is made, the stored public snapshot is removed and the public URL answers 404 or "gone"; local data stays.
- PR-05: "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." [SOURCE: specs/context/holyarrs/concept/feature-10.md:171]
  - Planned test: `TestKidCannotEnablePublicProfile` in the feature-10 module (Kid with `MaxRating` is refused on enable/publish endpoints) and `TestOwnerFeatureSwitchOff` (feature switch off returns 404/feature-off and hides routes and screens). Plus Playwright: Kid account has no profile visibility controls.
- PR-06: "Private is the normal state, and it isn’t a lesser version." [SOURCE: specs/context/holyarrs/concept/feature-10.md:125]
  - Planned test: `TestProfileDefaultsToPrivate` on migration and account creation: new user/profile has visibility `only_me` for every part, no handle published, no outbound call; Playwright first-run state shows start-private screen.
- PR-07: "Nobody can find you, and none of your data leaves your server." [SOURCE: specs/context/holyarrs/concept/feature-10.md:7]
  - Planned test: `TestPrivateProfileIsUnsearchableAndUnpublished`: `GET /api/v1/public/...` equivalent returns 404/empty, search index has no row, no outbound request is recorded while private.
- PR-08: "Every part starts at Only me." [SOURCE: specs/context/holyarrs/concept/feature-10.md:21] [SOURCE: specs/context/holyarrs/concept/feature-10.md:23]
  - Planned test: `TestEveryPartStartsOnlyMe`: iterate all parts in the audience enum (profile, watched, favourites, lists, ...); each defaults to `only_me`; enabling public profile leaves each part `only_me`.
- PR-09: "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." [SOURCE: specs/context/holyarrs/concept/feature-10.md:127]
  - Planned test: `TestAudienceMatrix`: table-driven test across the four audiences and each part category, checking visibility decisions for anonymous, same-server signed-in, approved follower, non-follower and self.
- PR-10: "Never sent: your library, downloads, requests, server address, email and sign-in name." [SOURCE: specs/context/holyarrs/concept/feature-10.md:160]
  - Planned test: `TestNeverSentFields`: intercept the outbound publish payload and assert none of these fields or values appear for every enabled part; also schema/whitelist test in the hosted-client package.
- PR-11: "Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside." [SOURCE: specs/context/holyarrs/concept/feature-10.md:156]
  - Planned test: `TestPublishUsesOutboundOnly`: fake hosted service shows outbound POST/PUT calls from the app; assert the publishing path never requires an inbound port or listener and that payload keys are only the opened parts; no inbound public route is added for publishing.
- PR-12: "An episode you haven’t reached stays hidden." [SOURCE: specs/context/holyarrs/concept/feature-10.md:65]
  - Planned test: `TestFollowingFeedHidesUnreachedEpisodes`: follower with progress up to episode 3 does not see titles/episode details for episode 4+ in another person's feed payload; same-server viewer test too.
- PR-13: "Until someone approves you, you see only what they opened to everyone." [SOURCE: specs/context/holyarrs/concept/feature-10.md:109]
  - Planned test: `TestPendingFollowerSeesOnlyEveryoneParts`: pending request viewer sees only `everyone` parts; approved follower sees `followers` parts; refused/blocked viewer sees only public `everyone` parts or nothing.
- PR-14: "You see only what this person opened. What you have in common is worked out on your own server." [SOURCE: specs/context/holyarrs/concept/feature-10.md:102]
  - Planned test: `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap`: API returns only opened parts; overlap percentage is computed on the local server (fake local history + remote public list) and no local history is sent to the hosted service.
- PR-15: "Your server compares their public lists with your history. Your history isn’t sent." [SOURCE: specs/context/holyarrs/concept/feature-10.md:95]
  - Planned test: `TestFindPeopleComputesOverlapLocally`: assert overlap is computed from local history and fetched public lists, and outbound requests contain no history rows.
- PR-16: "The maker of the list doesn’t see that." [SOURCE: specs/context/holyarrs/concept/feature-10.md:72]
  - Planned test: `TestListOverlapNotReportedToMaker`: making a public-list view computes "how much you have" locally; fake hosted service receives no read receipt with viewer history/progress.
- PR-17: "You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public." [SOURCE: specs/context/holyarrs/concept/feature-10.md:28]
  - Planned test: `TestPreviewRequiredBeforePublish`: publish endpoint refuses without a current preview token/confirmation; `GET` preview lists exact outgoing payload and withheld fields; Playwright check page matches.
- PR-18: "Nothing is public yet after this step." [SOURCE: specs/context/holyarrs/concept/feature-10.md:14]
  - Planned test: `TestHandleStepPublishesNothing`: creating handle keeps all parts `only_me`, no hosted account/page is published until explicit part selection and confirmation.
- PR-19: "There are no comments, reactions or like counts, because someone would have to moderate them." [SOURCE: specs/context/holyarrs/concept/feature-10.md:129]
  - Planned test: `TestNoCommentsReactionsOrLikes`: route-surface test guarantees no comment/reaction/like routes or fields exist; frontend snapshot/Playwright asserts no such controls.
- PR-20: "“In common with you”, “Similar taste” and “On your server” are worked out on your own server from what others made public." [SOURCE: specs/context/holyarrs/concept/feature-10.md:158]
  - Planned test: `TestCommonTasteLabelsAreLocal`: labels computed locally from fetched public data; no remote service receives local history; response fields match concept labels.
- PR-21: "A public profile shows that someone uses HolyArrs. That is why the handle is made up." [SOURCE: specs/context/holyarrs/concept/feature-10.md:176]
  - Planned test: `TestSuggestedHandleDoesNotContainRealName`: handle generator never uses username/display name/email; UI warns that a public profile reveals HolyArrs use; Playwright checks text.
- PR-22: "Who finished it, who is ahead of you, and what score they gave, as far as they share it." [SOURCE: specs/context/holyarrs/concept/feature-10.md:58]
  - Planned test: `TestTitlePeopleRowHonoursSharedFields`: title-page people row shows only fields shared by each follower (finished/percent/score); hidden or unshared data is omitted; no data leaks to non-followers.

## Ruled Out
- Searching for existing federation/ActivityPub/instance-to-instance profile code in `fork/holyarrs`: none found; no route or table for remote servers or remote profiles. This is not a retry candidate; it confirms greenfield status.
- Treating `discover` "people" routes or frontend `/people/[id]` as local user profiles: they are TMDB person pages for actors/directors, not accounts. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:86-93] [SOURCE: fork/holyarrs/app/frontend/src/routes/people/[id]/+page.svelte:15-18]

## Dead Ends
- Reusing `requests` follow tables/routes for person follows: names are already taken by title/TMDB/album follows and semantics differ. New module/table names are required. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql:1-10] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:27-38]
- Relying on inbound public routes for home servers: `FunnelWall` restricts the only plugin public door to MCP/AI sign-in; a public web page cannot be served this way today. [SOURCE: fork/holyarrs/app/backend/internal/accounts/funnel.go:26-49]

## Edge Cases
- Ambiguous input: "public profiles and following" could mean title-following; selected interpretation is person profiles and person-following because the concept file is about people and the code already names title follows. Deferred alternative recorded.
- Contradictory evidence: 1.4.22 already shows same-server users who follow a title (names and avatars on Calendar to any signed-in user), while the concept says "Private is the normal state" and privacy starts at Only me. Both cited (F-4); resolution deferred to iteration 2/product decision.
- Missing dependencies: `HolyArrs-Plugins/docs/making-plugins.md` (the eighth concept-named file) lives in a separate repository and cannot be opened from this checkout; the in-repo `docs/dev/plugins.md` was used for plugin manifest facts and the gap is recorded. Also feature 1/4/8 tables are not in `fork/holyarrs` because they are planned fork features; their ownership is taken from `shared-decisions.md`.
- Partial success: all in-repo checks completed; only the external plugins doc could not be verified. Status chosen: `complete` because the round's core question is answered with cited local evidence despite that missing optional source.

## Sources Consulted
- specs/context/holyarrs/concept/feature-10.md
- specs/context/decisions/shared-decisions.md
- fork/holyarrs/AGENTS.md
- fork/holyarrs/docs/dev/architecture.md
- fork/holyarrs/docs/dev/modules.md
- fork/holyarrs/docs/dev/plugins.md
- fork/holyarrs/docs/library/metadata.md
- fork/holyarrs/docs/help/faq.md
- fork/holyarrs/docs/run/outside-hosts.md
- fork/holyarrs/app/backend/internal/accounts/routes_profile.go
- fork/holyarrs/app/backend/internal/accounts/avatars.go
- fork/holyarrs/app/backend/internal/accounts/scopes.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/accounts/routes_users.go
- fork/holyarrs/app/backend/internal/accounts/users.go
- fork/holyarrs/app/backend/internal/accounts/store_users.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/accounts/theme_file.go
- fork/holyarrs/app/backend/internal/accounts/funnel.go
- fork/holyarrs/app/backend/internal/accounts/scopes_funnel.go
- fork/holyarrs/app/backend/internal/requests/routes_follows.go
- fork/holyarrs/app/backend/internal/discover/calendar.go
- fork/holyarrs/app/backend/internal/plugins/manifest.go
- fork/holyarrs/app/backend/internal/core/outbound/outbound.go
- fork/holyarrs/app/backend/internal/core/outbound/dial.go
- fork/holyarrs/app/backend/internal/metadata/service.go
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0008_accounts.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0056_tmdb_follows_movies.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0059_album_follows.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql
- fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql
- fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts
- fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts
- fork/holyarrs/app/frontend/src/lib/plugins/view.ts
- fork/holyarrs/app/frontend/src/lib/plugins/PluginInfo.svelte
- fork/holyarrs/app/frontend/src/lib/plugins/ThemeHub.svelte
- fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte
- fork/holyarrs/app/frontend/src/lib/discover/calendar.ts
- fork/holyarrs/app/frontend/src/routes/people/[id]/+page.svelte
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md
- specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md
- specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md

## Assessment
- New information ratio: 0.88
- Questions addressed: "What exists today for 'Public profiles and following' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?"
- Questions answered: "What exists today for 'Public profiles and following' in the 1.4.22 code, and which claims and files of the concept notes are still right, changed or gone?" (with the external plugins doc marked unavailable)

## Reflection
- What worked and why: Opening all seven in-repo files named by the concept, then grepping routes/migrations/frontend routes, quickly separated real 1.4.22 features (local identities, title follows, calendar follower display, creator GitHub links, outbound-only network) from greenfield wishes (public profiles, person follows, hosted publishing). The groundwork lineage files gave exact route/permission/test rules without re-deriving them.
- What did not work and why: The eighth named file is in `HolyArrs/HolyArrs-Plugins`, outside `fork/holyarrs`; the checkout has no copy. Also broad grep hits like "shared" produced noise from built-in source definitions and demo data, so findings rely on targeted opens.
- What I would do differently: For iteration 2, target the exact table/route gaps and the fork-feature contracts (Feature 1/4/8) with narrow greps, and record chosen names and keys field by field.

## Recommended Next Focus
Next round's strategy question: "Which tables, columns, migrations, API routes, permissions and frontend parts are missing, with exact names, types and keys?" Start from the Feature 1/4/8 contracts in `specs/context/decisions/shared-decisions.md`, then design feature-10 table names, columns/types/primary keys in the fork migration series, route paths and permissions/parts, and frontend module/routes/parts, while resolving the local Calendar privacy tension (F-4) and keeping banned words out of names and copy.

## SCOPE VIOLATIONS
None.

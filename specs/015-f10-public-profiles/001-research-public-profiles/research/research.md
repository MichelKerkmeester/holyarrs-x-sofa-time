# Research: HolyArrs fork, feature 10 — Public profiles and following

Status: iteration 5 of 5. Sources checked against HolyArrs 1.4.22 in `fork/holyarrs`. Round 5 reopened every cited file group, corrected stale line anchors and build-phase file lists, and added acceptance checks per phase (section 15).

## 1. Summary

- 1.4.22 has local accounts with a sign-in name, optional display name and optional 256 px avatar, but no page another person can open and no person-follow feature. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0008_accounts.sql:7-22] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:3-6] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:1-8] [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:38-46]
- Existing "follow" code follows titles, TMDB titles and albums, not people; new names are required for person follows. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:13-38] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql:1-10]
- All seven in-repo files named by `feature-10.md` still exist and say what the concept relies on; the eighth (`HolyArrs-Plugins/docs/making-plugins.md`) is in another repository and could not be opened here. [SOURCE: specs/context/holyarrs/concept/feature-10.md:184-199] [SOURCE: fork/holyarrs/docs/dev/plugins.md:619]
- A home-only server can have public pages by sending only opened parts through existing outbound calls to a hosted service; it does not need inbound reachability. Today there is no publisher, and the only inbound public door is the Tailscale Funnel plugin restricted to MCP/AI sign-in. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:1-29] [SOURCE: fork/holyarrs/app/backend/internal/accounts/funnel.go:11-49] [SOURCE: fork/holyarrs/docs/run/outside-hosts.md:16-34]
- The concept's "Private is the normal state" conflicts with existing same-server Calendar follower names shown to any signed-in person. Iteration 2 resolves the tension (F-9 below): gate follower names/avatars on a `title_follows` part that defaults to `only_me`, and use the existing frontend `followers_hidden` field for the count. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:350-388] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/types-system.ts:98-100] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:381-387]
- Shared decisions: Feature 10 defines all public-profile/follow tables; it reads Feature 1 plays/hidden, Feature 4 lists/sharing and Feature 8 favourites/profile settings; fork migrations live in `migrations/fork/` built by Feature 1's first phase. [SOURCE: specs/context/decisions/shared-decisions.md:5-28]

## 2. What exists today in 1.4.22

### 2.1 People and profiles
- `users`: `id`, `name` (unique, NOCASE), `role` (`owner|admin|member`), `state`, `perms`, two-factor fields. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0008_accounts.sql:7-22]
- `user_profiles`: `user_id PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`, `display_name TEXT NOT NULL DEFAULT ''`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql:3-6]
- `user_avatars`: `user_id PRIMARY KEY`, `jpeg BLOB`, `etag`, `updated_at`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql:1-8]
- Own profile API: `GET/PUT /api/v1/my/profile`, `PUT /api/v1/my/language`, `PUT /api/v1/my/opens-on`; display name max 64. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:41-45] [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:14-14] [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:48-50]
- Admin listing: `GET /api/v1/users` needs `NeedUsers` and `ScopeAdmin`; returns role, perms, links, SSO links, avatar, last seen, rating limit, hidden parts, personal view. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_users.go:5-19] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:622] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:183] [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:29-54]
- Avatar access: `GET /api/v1/users/{id}/avatar` needs `NeedSignedIn`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:194] [SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:41-45]
- No profile page for another person; frontend `/people/[id]` is a TMDB person filmography page. [SOURCE: fork/holyarrs/app/frontend/src/routes/people/[id]/+page.svelte:15-18]

### 2.2 Follows
- `follows` (user_id, title_id) is show/artist follow. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql:1-10]
- `tmdb_follows` (show by TMDB id, not yet in Library), `tmdb_movie_follows`, `album_follows`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql:1-10] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0056_tmdb_follows_movies.sql:1-8] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0059_album_follows.sql:1-11]
- Routes: `/api/v1/my/follows`, `/api/v1/titles/{id}/follow`, `/api/v1/metadata/{show|movie}/{tmdb_id}/follow`, album follow at `/api/v1/metadata/album/{mbid}/follow`. [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_follows.go:27-38] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:237-239]

### 2.3 Existing same-server visibility
- Calendar `GET /api/v1/calendar` is `NeedSignedIn`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:473]
- Calendar rows include `followers` with user id, name and avatar for active, non-disabled users; frontend `FollowWho` shows up to three faces and names and already accepts `followers_hidden` for people the reader may not see. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:232-242] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:353-386] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte:7-10] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/types-system.ts:98-100]
- Watched data lives in media-server-keyed `watch_state`, per-user Trakt/Simkl watch state and an owner-wide `watched_local`; Feature 1 will own per-person plays and hidden plays. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql:1-18] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql:8-17] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql:1-12] [SOURCE: specs/context/decisions/shared-decisions.md:21]

### 2.4 Creator credit
- Plugin manifest: `author` string, `developers` list of GitHub logins validated by regex. [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:58-63] [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:97-98] [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:318-322]
- Plugin UI links developer names to GitHub; avatars copied from GitHub. [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/view.ts:362-367] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/view.ts:440-452] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/PluginInfo.svelte:125-135]
- Theme files have optional `github` login; themes hub links it when present. [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:81-84] [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:675-676] [SOURCE: fork/holyarrs/app/frontend/src/lib/plugins/ThemeHub.svelte:175-180]
- No maker-profile page combining all plugins and themes, no verified mark, and no profile association. There is no GitHub identity link in `sso_links` (`kind IN ('oidc','forward_auth')`). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0041_sso_links.sql:2-10]

### 2.5 Privacy promises in docs
- Metadata privacy: "Never sent: your files, folder paths or file names; your library, downloads or history; user names, passwords or who asked for what; keys and addresses of your Downloaders, Indexers, media servers and lists." [SOURCE: fork/holyarrs/docs/library/metadata.md:112]
- FAQ: "Your files, library, users and keys never leave your server." [SOURCE: fork/holyarrs/docs/help/faq.md:50-52]

### 2.6 Home-only server and public pages
- Outside calls go through `core/outbound` with a breaker; `Target{Kind, Identity}` admits one operation through `Begin` and records `Finish`; the address policy refuses cloud metadata and disallowed addresses. [SOURCE: fork/holyarrs/docs/dev/architecture.md:65-70] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:52-58] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:126-129] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:235-237] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/dial.go:28-55]
- Offline mode (`HOLYARRS_OFFLINE`) refuses every HolyArrs host address at the dialer. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/offline.go:12-23]
- Existing hosted-service precedent: `api.holyarrs.com` metadata service with an encrypted install credential in settings group `links`, key `metadata_service_installation_token`, stored via `secrets.Vault.SetSetting`. [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted.go:16-18] [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted_service.go:22-24] [SOURCE: fork/holyarrs/app/backend/internal/core/secrets/secrets.go:413-416] [SOURCE: fork/holyarrs/docs/run/outside-hosts.md:26-34]
- Inbound public traffic today: public routes are only auth/language/sign-in/theme/plugin-token/OAuth discovery; Tailscale Funnel plugin door allows only MCP/AI sign-in via `FunnelWall`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:28] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:142-154] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:284-289] [SOURCE: fork/holyarrs/app/backend/internal/accounts/funnel.go:11-49]
- Chosen direction: new hosted service receives opened parts by outbound HTTPS from `core/outbound` and serves public pages; the home server never needs an inbound port. The local frontend reads remote public pages through the local API, which fetches the hosted copy outbound. Matches concept line 156. [SOURCE: specs/context/holyarrs/concept/feature-10.md:155-160] [INFERENCE: from architecture.md:65-70 and funnel.go:26-49]

## 3. Concept file check (files and claims)

| Concept item | Status in 1.4.22 | Evidence |
|---|---|---|
| `app/backend/internal/accounts/routes_profile.go` | Right | Own name/language/start page routes |
| `app/backend/internal/accounts/avatars.go` | Right | Picture upload, 256 px JPEG, etag, get route |
| `app/backend/internal/accounts/scopes.go` | Right | `GET /api/v1/users` = `NeedUsers`; scope `admin` |
| `app/backend/internal/requests/routes_follows.go` | Right, title follows only | Follow routes for titles/TMDB shows/movies |
| `app/backend/internal/accounts/theme_file.go` | Right | Optional `github` login field |
| `docs/library/metadata.md` | Right, wording expanded | Never-sent list includes history and user names |
| `docs/help/faq.md` | Right, says "users" | "Your files, library, users and keys never leave your server." |
| `HolyArrs-Plugins/docs/making-plugins.md` | Not verifiable here | External repo; linked from `docs/dev/plugins.md:619` |
| "Accounts have a name and picture, but no page for others to open" | Still right | Only `/my/profile` and admin `/users`; no profile page |
| "Servers don't connect to each other" | Still right (no federation code found) | Outbound calls only to known external services; no instance-to-instance routes |
| Concept says "What HolyArrs 1.4.17 has" | Source is 1.4.22 | Promise still in docs/library/metadata.md:112 and docs/help/faq.md:52 |
| Screens: 16 pairs | All 32 images present | `specs/context/holyarrs/concept/shots/s-*-{d,p}.jpg` |

## 4. Fixed privacy rules (verbatim) with tests

Core "Rules that can't bend":
- PR-01 "An update never makes anything public." Test: `TestUpdateDoesNotPublish` (backend + e2e), assert no outbound publish on settings/update/import paths.
- PR-02 "Others see the day, never the time, and only a day later." Test: `TestPublicTimestampIsDayAndOneDayDelayed`, assert date-only and 24 h delay.
- PR-03 "Imported history never appears as new activity." Test: `TestImportedHistoryIsNeverNewPublicItem`, assert no feed item from imported rows.
- PR-04 "Switching off deletes the public copy." Test: `TestGoingPrivateDeletesHostedCopy` + Playwright, assert hosted delete and 404/gone; local data kept.
- PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." Test: `TestKidCannotEnablePublicProfile` + `TestOwnerFeatureSwitchOff`.

Other quoted privacy requirements:
- PR-06 "Private is the normal state, and it isn’t a lesser version." Test: `TestProfileDefaultsToPrivate`.
- PR-07 "Nobody can find you, and none of your data leaves your server." Test: `TestPrivateProfileIsUnsearchableAndUnpublished`.
- PR-08 "Every part starts at Only me." Test: `TestEveryPartStartsOnlyMe`.
- PR-09 "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." Test: `TestAudienceMatrix`.
- PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." Test: `TestNeverSentFields`.
- PR-11 "Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside." Test: `TestPublishUsesOutboundOnly`.
- PR-12 "An episode you haven’t reached stays hidden." Test: `TestFollowingFeedHidesUnreachedEpisodes`.
- PR-13 "Until someone approves you, you see only what they opened to everyone." Test: `TestPendingFollowerSeesOnlyEveryoneParts`.
- PR-14 "You see only what this person opened. What you have in common is worked out on your own server." Test: `TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap`.
- PR-15 "Your server compares their public lists with your history. Your history isn’t sent." Test: `TestFindPeopleComputesOverlapLocally`.
- PR-16 "The maker of the list doesn’t see that." Test: `TestListOverlapNotReportedToMaker`.
- PR-17 "You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public." Test: `TestPreviewRequiredBeforePublish`.
- PR-18 "Nothing is public yet after this step." Test: `TestHandleStepPublishesNothing`.
- PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." Test: `TestNoCommentsReactionsOrLikes`.
- PR-20 "“In common with you”, “Similar taste” and “On your server” are worked out on your own server from what others made public." Test: `TestCommonTasteLabelsAreLocal`.
- PR-21 "A public profile shows that someone uses HolyArrs. That is why the handle is made up." Test: `TestSuggestedHandleDoesNotContainRealName`.
- PR-22 "Who finished it, who is ahead of you, and what score they gave, as far as they share it." Test: `TestTitlePeopleRowHonoursSharedFields`.

All verbatim quotes come from `specs/context/holyarrs/concept/feature-10.md` lines 58, 65, 72, 95, 102, 109, 125, 127, 129, 156, 158, 160, 163, 165, 166, 169, 171, 176, 7, 14, 21, 23, 28.

## 5. Groundwork rules to reuse (search, do not rediscover)

- Backend route/permission/part/scope rules: `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md` ("Routes, permissions, scopes and generated API", "Store files, SQL and transactions", "Accounts and Kid accounts", "Held-back features and parts", "Tests and structure checks").
- Frontend module/layer/i18n/tokens/test rules: `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md` sections 3-7 (layer order, `lib/ui` two-user rule, `lib/core` file cap, route table, phone audit, `page-words`).
- Build/repin/generated-file rules: `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md`.
- Design tokens, shared parts and 89 route inventory: `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md`.
- Key constraints applied here: migrations in `migrations/fork/` (shared-decisions:14), every person table cleared in `accounts/store_delete_person.go` (shared-decisions:34), every route has permission, scope, part owner and Kid rule (shared-decisions:35), new files over upstream edits (shared-decisions:37), banned words avoided (shared-decisions:38; backend research "Tests and structure checks"). [SOURCE: specs/context/decisions/shared-decisions.md:30-38]

## 6. Screens and planned phase

| Screen (concept order) | Slug | Route | Planned phase | Left out? |
|---|---|---|---|---|
| You start private | `s-lvl` | `/settings/profile-visibility` | Phase 1 | No |
| Choose to go public | `s-on` | `/settings/profile-visibility` | Phase 1 | No |
| Open one part at a time | `s-setp` | `/settings/profile-visibility` | Phase 1 | No |
| Check what leaves your server | `s-prev` | `/settings/profile-visibility/preview` | Phase 5 | No |
| Hide a single title | `s-hide` | title page action (`HideTitleButton`) | Phase 5 | No |
| Decide who follows you | `s-reqs` | `/settings/profile-visibility/requests` | Phase 6 | No |
| Go back to private | `s-off` | settings action on `/settings/profile-visibility` | Phase 1 (local) / Phase 4 (hosted delete) | No |
| People you follow, on every title | `s-title` | title page row (`PeopleOnTitle`) | Phase 6 | No |
| Following | `s-feed` | `/profiles/following` | Phase 6 | No |
| Lists from people you follow | `s-lists` | `/profiles/following/lists` | Phase 6 | No |
| Open a public list | `s-plist` | `/profiles/[handle]/lists/[list_id]` | Phase 4 | No |
| Recommend a title | `s-reco` | `RecommendSheet` on profile/title page | Phase 7 | No |
| Find people | `s-find` | `/profiles/find` | Phase 5 | No |
| Open a public profile | `s-pub` | `/profiles/[handle]` | Phase 2 local / Phase 5 public | No |
| Ask to follow | `s-priv` | `PersonFollowButton` on `/profiles/[handle]` | Phase 6 | No |
| Plugin page | `s-plug` | `/add-ons/makers/[login]` | Phase 3 | No (blue verified mark deferred, not the screen) |

All 16 screens are in scope; none is left out. Per-screen data and API needs and the source feature each screen reads are in section 12.2. Follower-only encryption (concept line 153) is an open design choice for Phase 6; if deferred, followers-only parts must not be sent to the hosted service unencrypted (fail-closed rule in section 13).

## 7. Module and file map (proposed)

- Backend module `profiles` at layer 12 in `app/backend/tools/structurecheck/allow.go`: the layer table ends at 11 and jumps to `discover` at 13, so 12 is free and sits above `accounts` (2), `mediafiles` (3), `mediaservers` (8), `requests` (10) and `plugins` (11), and below `discover` (13), which imports `profiles` to read visibility for Calendar. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:13-39]
- Backend files: `app/backend/internal/profiles/{routes.go,routes_visibility.go,routes_public.go,routes_follow.go,routes_recommend.go,store_visibility.go,store_follows.go,store_copy.go,store_recommend.go,service.go,publish.go,hosted_client.go,types.go}`. Add table owners in `allow.go`; add `profiles` to `routePackages` in `app/backend/cmd/holyarrs/openapi_test.go`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:18-21]
- Route parts: new `app/backend/internal/core/parts/table_profiles.go` with `func init()` setting every new route to `Core`, matching existing `table_themes.go`. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_themes.go:4-14]
- Wiring: add profiles handlers to `app/backend/cmd/holyarrs/wiring.go`; add `profiles` to the hardcoded `Modules` slice in `app/backend/tools/structurecheck/structure_test.go:19-21` and to both the module table and layer table in `docs/dev/modules.md` (`TestModuleSet` and `TestModulesDocListsEveryModule` fail otherwise). [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:19-21] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:359-383]
- Frontend module `app/frontend/src/lib/profiles/` with `index.ts`, `visibility.svelte.ts`, `api.ts`, `types.ts`; add `profiles: 10` to `LAYER` in `src/structure-graph.ts` and a `ROUTES` regex for `routes/profiles` and `routes/settings/profile-visibility`. [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:10-33] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:86-108]
- Maker page lives in `plugins`: route `GET /api/v1/makers/{login}` in `app/backend/internal/plugins/` and page `src/routes/add-ons/makers/[login]/+page.svelte` plus `src/lib/plugins/MakerPage.svelte`. No new table. [SOURCE: fork/holyarrs/app/backend/internal/plugins/manifest.go:97-98] [SOURCE: fork/holyarrs/app/backend/internal/accounts/theme_file.go:81-84]

## 8. Exact schema (proposed, Feature 10 owns all tables)

Migration files live in `migrations/fork/` with the next free fork number at build time; Feature 1 owns the series and bookkeeping. [SOURCE: specs/context/decisions/shared-decisions.md:5-14]

### 8.1 Local visibility and hidden titles (`<next>_f10_profiles.sql`)
```sql
CREATE TABLE public_profiles (
    user_id      INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    handle       TEXT NOT NULL UNIQUE COLLATE NOCASE,
    enabled      INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)),
    preview_hash TEXT NOT NULL DEFAULT '',
    preview_at   TEXT,
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL
);
CREATE TABLE public_profile_parts (
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    part        TEXT NOT NULL CHECK (part IN ('profile','watched','ratings','favourites','lists','title_follows')),
    audience    TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone')),
    updated_at  TEXT NOT NULL,
    PRIMARY KEY (user_id, part)
);
CREATE INDEX public_profile_parts_audience ON public_profile_parts(part, audience);
CREATE TABLE public_list_audiences (
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    list_id     INTEGER NOT NULL,
    audience    TEXT NOT NULL DEFAULT 'only_me' CHECK (audience IN ('only_me','this_server','followers','everyone')),
    updated_at  TEXT NOT NULL,
    PRIMARY KEY (user_id, list_id)
);
CREATE TABLE public_profile_hidden_titles (
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind      TEXT NOT NULL CHECK (kind IN ('movie', 'show')),
    tmdb_id   TEXT NOT NULL DEFAULT '',
    ref       TEXT NOT NULL DEFAULT '',
    hidden_at TEXT NOT NULL,
    PRIMARY KEY (user_id, kind, tmdb_id, ref),
    CHECK (tmdb_id <> '' OR ref <> '')
);
```
- Missing `public_profile_parts` row means `only_me`; new accounts need no backfill. Feature 4 owns `user_lists`; feature 10 stores only the per-list audience and validates `list_id` through feature 4's service. [SOURCE: specs/context/decisions/shared-decisions.md:16-28]

### 8.2 Hosted copy and outbox (`<next>_f10_copy.sql`)
```sql
CREATE TABLE public_copy (
    id             INTEGER PRIMARY KEY,
    user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scope          TEXT NOT NULL CHECK (scope IN ('profile','list')),
    list_id        INTEGER NOT NULL DEFAULT 0,
    snapshot_json  TEXT NOT NULL CHECK (json_valid(snapshot_json)),
    remote_id      TEXT NOT NULL DEFAULT '',
    published_at   TEXT NOT NULL,
    updated_at     TEXT NOT NULL,
    UNIQUE (user_id, scope, list_id)
);
CREATE TABLE public_outbox (
    id           INTEGER PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    op           TEXT NOT NULL CHECK (op IN ('publish','delete')),
    scope        TEXT NOT NULL CHECK (scope IN ('profile','list')),
    list_id      INTEGER NOT NULL DEFAULT 0,
    payload_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(payload_json)),
    state        TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','sending','done','failed')),
    attempts     INTEGER NOT NULL DEFAULT 0,
    last_error   TEXT NOT NULL DEFAULT '',
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL
);
CREATE INDEX public_outbox_state ON public_outbox(state, id);
```
- New install credential: encrypted via `secrets.Vault.SetSetting(ctx, "links", "profiles_service_installation_token", tok, database.System)`, matching the metadata service. [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted_service.go:22-24] [SOURCE: fork/holyarrs/app/backend/internal/core/secrets/secrets.go:413-416]
- Outbound calls use `outbound.Begin`/`Finish` and respect `HOLYARRS_OFFLINE`. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:126-129] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/offline.go:12-23]

### 8.3 Follows, blocks and reports (`<next>_f10_follows.sql`)
```sql
CREATE TABLE profile_follows (
    follower_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    state            TEXT NOT NULL CHECK (state IN ('pending','approved','declined')),
    created_at       TEXT NOT NULL,
    decided_at       TEXT,
    PRIMARY KEY (follower_user_id, followed_user_id),
    CHECK (follower_user_id <> followed_user_id)
);
CREATE INDEX profile_follows_target ON profile_follows(followed_user_id, state);
CREATE TABLE profile_blocks (
    blocker_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TEXT NOT NULL,
    PRIMARY KEY (blocker_user_id, blocked_user_id),
    CHECK (blocker_user_id <> blocked_user_id)
);
CREATE TABLE profile_reports (
    id               INTEGER PRIMARY KEY,
    reporter_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason           TEXT NOT NULL CHECK (reason IN ('impersonation','spam','harassment','other')),
    created_at       TEXT NOT NULL,
    resolved_at      TEXT
);
```
- No message or comment column; reports carry only a reason enum. [SOURCE: specs/context/holyarrs/concept/feature-10.md:129]

### 8.4 Recommendations (`<next>_f10_recommendations.sql`)
```sql
CREATE TABLE profile_recommendations (
    id           INTEGER PRIMARY KEY,
    from_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    to_user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind         TEXT NOT NULL CHECK (kind IN ('movie', 'show')),
    tmdb_id      TEXT NOT NULL CHECK (tmdb_id <> ''),
    created_at   TEXT NOT NULL,
    seen_at      TEXT,
    UNIQUE (from_user_id, to_user_id, kind, tmdb_id)
);
CREATE INDEX profile_recommendations_to ON profile_recommendations(to_user_id, created_at DESC);
```

### 8.5 Deletion cleanup
- `removePersonRow` soft-disables `users` rather than deleting the row, so `ON DELETE CASCADE` does not fire on person removal; add explicit deletes for every feature-10 table and both person columns in two-sided tables. [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72]
- Required deletes: `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`, `public_copy`, `public_outbox` by `user_id`; `profile_follows` by `follower_user_id` and `followed_user_id`; `profile_blocks` by `blocker_user_id` and `blocked_user_id`; `profile_reports` by `reporter_user_id` and `reported_user_id`; `profile_recommendations` by `from_user_id` and `to_user_id`. Handle the hosted delete before dropping `public_outbox` rows. [SOURCE: specs/context/decisions/shared-decisions.md:34]
- Title deletion: hidden-title rows key on `kind, tmdb_id, ref` and do not hold a `title_id`, so a title leaving the Library needs no cleanup; a match change needs no rewrite either. [INFERENCE: from the key shape and Feature 1's `user_plays` design]

## 9. Exact API routes, permissions, scopes, part owner and Kid rules

Permissions: `NeedSelf`, `NeedSignedIn`, `NeedOwner`. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/perms.go:41-49]
Scopes: GET routes get `ReadRoutes` (read); mutations get write; settings routes with `NeedOwner` get admin by `RouteScope`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:240-258]
Part owner: all new profile routes are `Core` in `parts/table_profiles.go`; the maker route is `Core` in `plugins`/parts table. [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_themes.go:4-14]
Kid identity: `Caller.MaxRating != ""`; handlers for `/my`, profile, following, lists and recommendations must apply Kid rules themselves. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78]

| Route | Permission | Scope | Kid rule |
|---|---|---|---|
| `GET /api/v1/my/profile-visibility` | `NeedSelf` | read | 200 with `can_publish:false`; no handle/publish fields |
| `GET /api/v1/my/profile-visibility/handle/suggestion` | `NeedSelf` | read | 403 |
| `PUT /api/v1/my/profile-visibility/handle` | `NeedSelf` | write | 403 |
| `PUT /api/v1/my/profile-visibility/parts/{part}` | `NeedSelf` | write | 403 |
| `PUT /api/v1/my/profile-visibility/lists/{list_id}` | `NeedSelf` | write | 403 |
| `DELETE /api/v1/my/profile-visibility` | `NeedSelf` | write | 403 |
| `GET /api/v1/settings/profile-visibility` | `NeedOwner` | admin | owner only |
| `PUT /api/v1/settings/profile-visibility` | `NeedOwner` | admin | owner only |
| `GET /api/v1/my/profile-visibility/preview` | `NeedSelf` | read | 403 |
| `POST /api/v1/my/profile-visibility/publish` | `NeedSelf` | write | 403 |
| `DELETE /api/v1/my/profile-visibility/public-copy` | `NeedSelf` | write | 403 |
| `GET /api/v1/profiles` | `NeedSignedIn` | read | 404 for Kid viewer; others see only opened profile part for this server/everyone |
| `GET /api/v1/profiles/{handle}` | `NeedSignedIn` | read | 404 for Kid viewer or target; others see opened parts only |
| `GET /api/v1/profiles/{handle}/lists` | `NeedSignedIn` | read | 404 for Kid viewer or target; opened lists only |
| `GET /api/v1/profiles/{handle}/lists/{list_id}` | `NeedSignedIn` | read | 404 for Kid viewer or target; opened list only |
| `GET /api/v1/profiles/find` | `NeedSignedIn` | read | 404 for Kid viewer; local overlap only, history never sent |
| `POST /api/v1/profiles/{handle}/follow` | `NeedSignedIn` | write | 403 |
| `DELETE /api/v1/profiles/{handle}/follow` | `NeedSignedIn` | write | 403 |
| `GET /api/v1/my/profile-visibility/requests` | `NeedSelf` | read | 403 |
| `POST /api/v1/my/profile-visibility/requests/{user_id}/approve` | `NeedSelf` | write | 403 |
| `POST /api/v1/my/profile-visibility/requests/{user_id}/decline` | `NeedSelf` | write | 403 |
| `DELETE /api/v1/my/profile-visibility/followers/{user_id}` | `NeedSelf` | write | 403 |
| `GET /api/v1/my/profile-visibility/blocks` | `NeedSelf` | read | 403 |
| `PUT /api/v1/my/profile-visibility/blocks/{user_id}` | `NeedSelf` | write | 403 |
| `DELETE /api/v1/my/profile-visibility/blocks/{user_id}` | `NeedSelf` | write | 403 |
| `POST /api/v1/profiles/reports` | `NeedSignedIn` | write | 403 |
| `GET /api/v1/profiles/following` | `NeedSignedIn` | read | 404 for Kid viewer; unreached episodes hidden |
| `GET /api/v1/profiles/following/lists` | `NeedSignedIn` | read | 404 for Kid viewer |
| `POST /api/v1/profiles/recommend` | `NeedSignedIn` | write | 403 |
| `GET /api/v1/my/recommendations` | `NeedSelf` | read | 403 |
| `GET /api/v1/makers/{login}` | `NeedSignedIn` | read | allowed; plugin/theme metadata only |

- Owner feature switch: settings group `this_app`, key `public_profiles` (`on`/`off`); when off, all routes return 404 code `feature_off`, screens are hidden, and existing public copies are queued for delete. [SOURCE: fork/holyarrs/app/backend/internal/core/database/settings.go:59-77] [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0023_alert_settings.sql:4-14]
- No route is `NeedPublic`; the home server adds no inbound public door. Public anonymous pages are served only by the hosted service. [SOURCE: fork/holyarrs/app/backend/internal/accounts/funnel.go:39-49]

## 10. Frontend parts, routes and edits

- Module `src/lib/profiles/`: `index.ts`, `visibility.svelte.ts` (state store), `api.ts`, `types.ts`; parts `VisibilityCard.svelte`, `HandleField.svelte`, `AudiencePicker.svelte`, `PreviewLeaves.svelte`, `ProfileHeader.svelte`, `PersonFollowButton.svelte`, `FollowRequests.svelte`, `FollowingFeed.svelte`, `PeopleOnTitle.svelte`, `FindPeople.svelte`, `PublicList.svelte`, `RecommendSheet.svelte`, `BlockReportMenu.svelte`, `HideTitleButton.svelte`.
- Reuse `lib/ui` parts: `Avatar`, `Badge`, `Button`, `Chip`, `Confirm`, `EmptyState`, `Field`, `FormActions`, `Menu`, `PageHeader`, `PersonCircle`, `PosterCard`, `ProgressBar`, `SegmentedControl`, `SettingRow`, `SettingsCard`, `Sheet`. [SOURCE: specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md:256-346]
- Tokens: use existing variables in `src/lib/core/tokens.css`; add no new token names. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/tokens.css:1-5]
- Routes: `settings/profile-visibility/+page.svelte`, `settings/profile-visibility/preview/+page.svelte`, `settings/profile-visibility/requests/+page.svelte`, `profiles/[handle]/+page.svelte`, `profiles/[handle]/lists/[list_id]/+page.svelte`, `profiles/find/+page.svelte`, `profiles/following/+page.svelte`, `profiles/following/lists/+page.svelte`, `add-ons/makers/[login]/+page.svelte` (plugins).
- Upstream frontend edits: `src/structure-graph.ts` (LAYER + ROUTES), `src/lib/core/settings.ts` (section under `profile`), `src/routes/(frame)/nav.ts` (Following, Find people), `src/lib/core/i18n/messages/en/profiles.json` (new), `app/tests/whole-app/phone-audit.spec.ts`, `app/frontend/playwright.config.ts` (profiles project), title page route and `lib/discover/TitlePage.svelte` snippet seam. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/settings.ts:89-94] [SOURCE: fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:97-105] [SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:14-58] [SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:40-54]
- `lib/core` is capped at 41 code files; keep new helpers inside `lib/profiles/`. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:4-5]
- Message keys use namespace `profiles.*`; avoid banned words including `Activity`, `Discover`, `Series`, `Collections`, `Connections`, `Wanted`, `Monitored`, `Grabbed`, `Manual Import`, `Cutoff`, `Quality Profile`, `Root Folder`, `Download Client`, `Interactive Search`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:12-15] [SOURCE: fork/holyarrs/app/frontend/scripts/check-words.mjs:6-9]

## 11. Calendar F-4 resolution

- Add `title_follows` to `public_profile_parts` with default `only_me` (row absent means hidden).
- `calendarFollows` always shows the viewer; shows another follower only when that person's `title_follows` audience is `this_server`, `everyone`, or `followers` with the viewer an approved follower; adds `FollowersHidden` / JSON `followers_hidden` for the rest.
- Frontend already renders `followers_hidden` via `followerNames`; `calendarRow` in Go currently lacks the field and `calendarFollows` never sets it. [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:232-242] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:350-388] [SOURCE: fork/holyarrs/app/frontend/src/lib/discover/calendar.ts:381-387] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/types-system.ts:98-100] 
- Upstream edit: `fork/holyarrs/app/backend/internal/discover/calendar.go` only (plus its tests); `discover` imports `profiles` through its root package. [SOURCE: fork/holyarrs/docs/dev/modules.md:47]
- Test: `TestCalendarFollowerHiddenWhenPrivate` in `discover`; default shows self + hidden count; opening `title_follows` to `this_server` reveals the name; switching back hides it again.

## 12. Feature dependencies, contracts and smallest useful version

### 12.1 What feature 10 needs from other features
Feature 10 lives in `profiles` (layer 12) and can import lower modules, but `TestTableOwnership` forbids its SQL from naming tables owned by other modules. All cross-feature reads go through exported Go functions or routes owned by the owning feature.

| Feature | Owns | What feature 10 reads or needs | Status in that feature's research |
|---|---|---|---|
| 1 | Fork migration series; `user_plays`, `user_unwatched` | Exported read of plays (title key, `watched_at`, `import_id`, hidden state) for preview, profile comparison and Following feed; imported rows excluded from new activity | Table and `import_id` decided; exact export name still open. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:41] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:91] |
| 4 | `user_lists`, `user_list_items`, `user_list_people` (owner `requests`) | List read for ownership/audience validation and previews; `POST /api/v1/my/lists/copy` for "save a copy to your own lists"; cleanup hook when a list is deleted (`user_lists.id` can be reused) | Copies and audience deferred to feature 10; copy route requested. [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:28] [SOURCE: specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md:94] |
| 5 | `import_runs`; writes imported rows | No direct call; only `import_id` on `user_plays`/`user_ratings` and `import_run_id` on list items for PR-03 | Tags defined in features 1, 4, 7. [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:52] |
| 7 | `user_ratings` (owner `requests`), with a private `note` column | Exported score reader returning `kind, tmdb_id, season, score` only; never `note`; no `ref` column so shows without TMDB id cannot be rated | Owned by feature 7; notes always private. [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:46] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:67] |
| 8 | `favourites` (owner `mediafiles`), `profile_settings`, `user_covers` (owner `accounts`) | `accounts.ProfileSettingsOf(ctx, q, userID)`, `mediafiles.FavouritesOf(ctx, q, userID)`, existing display name/avatar | Named in feature 8. [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:120] |

### 12.2 What each concept screen needs
See section 6 for the screen list and phases. Data needs: `s-lvl`, `s-on`, `s-off` (local) read/write only feature 10 tables; `s-setp` adds Feature 4 lists, Feature 7 scores and Feature 8 favourites; `s-prev` builds its payload from Features 1, 4, 7, 8 through exported readers; `s-hide` writes `public_profile_hidden_titles`; `s-reqs`, `s-priv`, `s-reco` read follows/blocks/reports; `s-title` and `s-feed` read Feature 1 plays (feed excludes `import_id` rows and hides unreached episodes, and Feature 7 scores for `s-title`); `s-lists` reads Feature 4 lists and Feature 1 counts; `s-plist` reads Feature 4 items and needs feature 4's copy route plus existing download routes; `s-find` compares Feature 4 public list titles with Feature 1 history locally; `s-pub` reads opened parts from Features 1, 4, 7, 8; `s-plug` reads existing plugin/theme lists in `plugins` and needs no table. [SOURCE: specs/context/holyarrs/concept/feature-10.md:142] [SOURCE: specs/context/holyarrs/concept/feature-10.md:167]

### 12.3 Smallest useful version
Same-server profiles plus maker pages: Phase 1 + Phase 2 + Phase 3. It sends no viewing data and needs no hosted service, outbox, Feature 4 lists, Feature 7 scores or Feature 8 favourites unless those parts are opened. The `profile` part uses existing `user_profiles.display_name` and `user_avatars` from 1.4.22. [SOURCE: specs/context/holyarrs/concept/feature-10.md:142] [SOURCE: specs/context/holyarrs/concept/feature-10.md:145]

### 12.4 Recorded conflicts with feature 8
Feature 8 Phase 6 adds `GET /api/v1/users/{id}/profile` (`visibility=members`, `show_favourites=1`) with `404` for a Kid viewer or Kid target. That overlaps feature 10's `this_server` audience and `GET /api/v1/profiles/{handle}`, and conflicts with iteration 2's filtered Kid reading. Recommended boundary: feature 8's route stays the plain same-server profile view; feature 10's `/profiles/{handle}` exists only for a person with a `public_profiles` row; for the first build, align feature 10 with feature 8's no-Kid-viewer rule unless an explicit decision allows filtered Kid reading. [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:148] [SOURCE: specs/context/holyarrs/concept/feature-10.md:171]

## 13. Open choices resolved or deferred
- Part vocabulary: six parts (`profile`, `watched`, `ratings`, `favourites`, `lists`, `title_follows`), additive rows; UI labels still to finalize.
- Handle format: 3-32 lowercase ASCII letters, digits or `-`, random generator, never real name or sign-in name (PR-21).
- GitHub verified blue mark: deferred until a GitHub sign-in/verification flow exists; `sso_links.kind` only allows `oidc` and `forward_auth`; Phase 3 builds unverified maker pages.
- Follower-only encryption: deferred decision for Phase 6; while deferred, `followers` audience parts stay home and are not sent to the hosted service (fail-closed).
- Hosted service ownership, retention, deletion and report handling: open operator decision; Phase 4 cannot ship public pages without it (concept line 182).
- Kids reading public profiles: open; recommended default is no Kid viewer on another person's profile, aligned with feature 8; Kids never own a public profile (fixed rule).

## 14. Risks, failure modes and guards

- **Kid rule.** A Kid is a member with non-empty `max_rating` and only ask permissions; `Caller.MaxRating` is read on every request, so every profile, list, feed, find and title-row handler must check it itself. Resolved in round 5: the route table now applies feature 8's 404-for-Kid-viewer/target rule to every `/api/v1/profiles*` route (a Kid viewer is refused; Kids cannot own a public profile, so a Kid target is refused), while `GET /api/v1/makers/{login}` returns plugin/theme metadata only and is allowed. Kid rating lookups cap at 24 per request and 120 per minute; titles past the cap stay hidden (fail closed), so any Kid-filtered view (such as a Kid's own duplicate/title rows) truncates. Test `TestKidViewerIsRefused` and `TestKidRatingCapFailsClosed`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/users.go:95-119] [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:48-54] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:92]
- **Permissions and scopes.** `RoutePerms` misses mean `NeedOwner` in `Gate`; a GET not listed in `ReadRoutes` needs admin scope. Add every new route to `RoutePerms` and every GET to `ReadRoutes`, then rerun `TestEveryGETHasAnExplicitScope`, route snapshot and OpenAPI generation. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:10-12] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:774-777] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:234-258]
- **Switched-off watch history.** `SetWatchHistory(false)` deletes `watch_state`, `trakt_watch_state`, `simkl_watch_state` and leaves `user_plays`; `WatchedBy` returns early when off, and `putWatchHistory` emits no domain event. Feature 10 must read personal plays before the early return (feature 1 contract), treat watch history off as clearing the published `watched` part (fail closed), and queue a hosted cleanup/republish job from a small hook in `SetWatchHistory`/`putWatchHistory`. Test `TestWatchHistoryOffClearsPublishedWatched`. [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_watch.go:26-57] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go:30-34] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go:22-38] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:69]
- **Deleted people.** `deletePerson` runs `removePersonRow` in one transaction; `removePersonRow` soft-disables the `users` row so FK cascades never fire. Add explicit deletes for every feature-10 table in both directions, write a same-transaction tombstone carrying the handle for the hosted delete (not in a `user_id`-deleted outbox row), and drain/retry it outside the transaction. Test `TestDeletePersonClearsProfilesAndQueuesHostedDelete`. [SOURCE: fork/holyarrs/app/backend/internal/accounts/delete_person.go:62-77] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:25-72]
- **Deleted titles.** Library delete sets `titles.state = 'removed'` and keeps the row, emits `EventTitleRemoved` and publishes `state: "removed"`. Feature 10 keys by `kind, tmdb_id, ref` so local rows need no cleanup; hosted copies carry an `on_server` flag and go stale until the next publish or an `EventTitleRemoved` refresh. Test `TestRemovedTitleMarkedOffServerAndRefreshQueued`. [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:276] [SOURCE: fork/holyarrs/app/backend/internal/library/delete.go:332-335]
- **Episode order and unreached episodes.** `EpisodeView.byOrder` remaps episodes with `AltSeason`/`AltEpisode`, marks `OutsideOrder`, keeps specials on their own numbers, and keeps `TMDBSeason`/`TMDBEpisode`. The Following feed groups by TMDB key, computes viewer reach in the viewer's chosen order with specials excluded, and hides all episodes after the furthest reached one (all hidden if the viewer has no plays). Test `TestFollowingFeedHidesUnreachedEpisodesInChosenOrder` and a specials case. [SOURCE: fork/holyarrs/app/backend/internal/shows/routes_episodes.go:100-116] [SOURCE: fork/holyarrs/app/backend/internal/metadata/shows.go:92-96]
- **Large libraries and payload limits.** `maxJSONBody` is 64 KiB (413 over it); list routes cap `?limit=` at 1 to 500; a media server plugin's answer pages cap at 5000 rows (`maxServerRows`, not a plugin/theme listing page); `MyWatched` is unpaged; hosted client response reads cap at 8 KiB. Preview/publish/selection bodies carry only part names and ids; feed/profile/list reads use `limit` + cursor (<=500); outbox batches are chunked (keyed by `(watched_at, id)`) and idempotent. Test `TestLargeLibraryPublishesInBatches` and `TestFeedPagesByCursor`. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/respond.go:10-12] [SOURCE: fork/holyarrs/app/backend/internal/requests/routes_asks.go:790] [SOURCE: fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go:19] [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted.go:105]
- **Offline and busy hosted service.** Outbound never retries; offline mode blocks HolyArrs addresses; registration backs off 30 s to 15 min with `Retry-After`. Publish/delete stays pending in `public_outbox` while offline/busy and retries with the same idempotency key; register the hosted address for offline blocking. Test `TestPublishStaysQueuedWhileOffline` and `TestDeleteRetriesAfterBusy`. [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/outbound.go:1-4] [SOURCE: fork/holyarrs/app/backend/internal/core/outbound/offline.go:12-24] [SOURCE: fork/holyarrs/app/backend/internal/metadata/hosted.go:53-79]
- **Newer release move.** `fork/repin.sh` rebases with `git rebase --onto`, aborts and names both-side files on conflict, keeps undo refs, never pushes; fork rules require small commits and migration number checks. Fork tables live in `migrations/fork/` (no main-number collision), but feature 1's loader hook and feature 10's upstream edit points can conflict, and snapshots must be regenerated, not hand-merged. Re-run `TestTableOwnership`, `TestEveryGETHasAnExplicitScope`, route/snapshot tests and `check-words` after each repin. [SOURCE: fork/repin.sh:35-50] [SOURCE: fork/README.md:19-24] [SOURCE: specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:62-64]

## 15. Round 5 claim verification (files reopened)

Every claim below was checked by reopening the cited file. Pass listed here means the citation still says what the earlier iteration claimed; the failed or corrected claims drive the phase edits below.

| # | Earlier claim | Result | Evidence after reopening |
|---|---|---|---|
| V-1 | Fork migration files need `testdata/baseline-migrations.txt` refreshed (Phases 1, 4, 6, 7) | **Fails** | `TestMigrationsUnchanged` walks only `migrations/main` and `migrations/events` (`if ... (db != "main" && db != "events")`) and skips every other folder; `migrations/fork/` files are not hashed. Keep baseline refresh only for main/events migrations. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-105] |
| V-2 | Adding backend module `profiles` needs only `allow.go`, docs and wiring (Phases 1, 7 omit the rest) | **Fails** | `TestModuleSet` fails for any folder under `app/backend/internal` not in the hardcoded `Modules` slice (`structure_test.go:19-21`, check at `:172`); `TestModulesDocListsEveryModule` requires both a module table row and a layer-table row in `docs/dev/modules.md` (`modules_test.go:359-383`). Phase 1 must edit `structure_test.go` and `docs/dev/modules.md`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:19-21] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:371-382] |
| V-3 | Phase 3 runs `--project=plugins` from the main Playwright config | **Fails** | Main `playwright.config.ts` has no `plugins` project; plugin e2e runs through the separate `plugins.config.ts` (`npm --prefix app/frontend run test:e2e:plugins`) and its `projects` matches only `**/plugins/plugins.spec.ts`; a new makers spec needs that config updated. [SOURCE: fork/holyarrs/app/frontend/package.json:13] [SOURCE: fork/holyarrs/app/tests/setups/plugins.config.ts:23-25] |
| V-4 | Route changes only need OpenAPI and route-table snapshots, generically stated | **Passes, made exact** | `TestRouteTableUnchanged` snapshots permission, scope, assurance and part in `testdata/route-table.txt` (919 lines) and must be refreshed with `-update`; `TestOpenAPIGenerated` rewrites `openapi.json` via `go generate ./app/backend/cmd/holyarrs`; `docs/dev/api-routes.md` regenerates via `go run ./app/backend/tools/apidoc`. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:150-183] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:121-135] [SOURCE: fork/holyarrs/docs/dev/modules.md:69-76] |
| V-5 | Owner feature switch is only a settings row read by handlers | **Gap** | HolyArrs documents a second mechanism: a feature that ships switched off registers a held-back switch (`startup.RegisterFeature`, checked with `startup.FeatureOn`) so its routes do not exist and pages hide it. Decision recorded: feature 10's default is private per person, not dark code; keep the owner runtime switch in settings `this_app/public_profiles` for the in-app kill switch, and register a held-back `public_profiles` switch only if the fork wants to ship the build dark. [SOURCE: fork/holyarrs/AGENTS.md:21-21] [SOURCE: fork/holyarrs/docs/dev/architecture.md:70-70] [SOURCE: fork/holyarrs/app/backend/internal/core/startup/feature.go:15-41] |
| V-6 | Frontend structure edits stop at `structure-graph.ts` | **Gap** | Frontend tests require `src/lib/profiles/index.ts` when `profiles` is added to `LAYER`, module imports only the lower module's `index.ts`, and pages reach a module only through its `index.ts`; `lib/core` stays <= 41 code files. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:4-4] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:89-108] |
| V-7 | Route table says Kid viewers get filtered title rows; section 14/section 12.4 say 404 for Kid viewer | **Contradiction resolved** | Section 9 route table now applies 404 for a Kid viewer/target on all `/api/v1/profiles*` routes, matching feature 8; makers remain allowed metadata only. Historical note: iteration 2's filtered-Kid reading is retired. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:92] |
| V-8 | `routes_profile.go` and other line anchors | **Corrected** | `profileRoutes` is at lines 41-45 (not 14-21); `email`/`github` theme field at 84; `calendarRow` at 234-237; `GET /api/v1/users` at 622; album follow routes at 237-239; `askLimitParam` at 789-792. All confirm the claims themselves. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:41-45] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:234-237] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:622-622] |
| V-9 | `maxServerRows` is a plugin page cap | **Wording corrected** | `maxServerRows = 5000` caps a media server plugin's answer page (libraries, paths, plays), not plugin/theme listing pages. The large-library guard stands. [SOURCE: fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go:18-24] |
| V-10 | Docs and ground truth kept in step | **Passes** | `migrations/main` ends at 0291; `NeedPublic` routes are only auth/art/language/plugin-token/OAuth; no `/api/v1/profiles*` exists; `allow.go` layer 12 is free; no GitHub identity link exists in `sso_links`. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1-1] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:28-28] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:13-39] |

## Proposed build phases

Small phases, each buildable, testable and committable alone, in order. Paths are repo-relative in `fork/holyarrs`.

### Phase 0: Fork migration series (owned by Feature 1, prerequisite)
- Goal: run `migrations/fork/` on `holyarrs.db` with its own `fork_schema_migrations` table, as decided in `shared-decisions.md`. Feature 10 does not build it; every phase below depends on it for tables.
- Exact files: built by Feature 1 (`app/backend/internal/core/database/forkmigrate.go`, `migrations/fork/0001_fork_schema.sql`, store hook). Feature 10 adds only the `<next>_f10_*.sql` files named below.
- Tests: Feature 1's migration tests; Feature 10 checks `go test ./app/backend/internal/core/database`.
- Acceptance checks: fork series bookkeeping exists and runs after main on `holyarrs.db`; a duplicate fork number is refused; no fork SQL file lives under `migrations/main` or `migrations/events`; `TestMigrationsUnchanged` stays green without editing `baseline-migrations.txt`.
- Depends on: nothing.
- Breaks on newer release: upstream main migration numbers change on repin, but fork series numbers are independent; Feature 1's loader is the only shared edit point.

### Phase 1: Private defaults, local visibility settings and owner switch
- Goal: every person starts private; a person can choose a made-up handle, open one part at a time to Only me / This server / Followers / Everyone, and go back to private locally. Kids cannot enable a profile; the owner can switch the whole feature off. No network call.
- Exact files: `migrations/fork/<next>_f10_profiles.sql`; new backend `app/backend/internal/profiles/{routes.go,routes_visibility.go,store_visibility.go,service.go,types.go}`; edits `app/backend/tools/structurecheck/allow.go` (layers, tableOwner), `app/backend/tools/structurecheck/structure_test.go` (add `"profiles"` to the `Modules` slice), `docs/dev/modules.md` (module table row and layer 12 row for `profiles`), `app/backend/cmd/holyarrs/wiring.go`, `app/backend/cmd/holyarrs/openapi_test.go` (`routePackages`), `app/backend/internal/accounts/scopes.go` (RoutePerms), `app/backend/internal/accounts/scope_routes.go` (ReadRoutes), `app/backend/internal/core/parts/table_profiles.go` (new init map), `app/backend/internal/accounts/store_delete_person.go` (new deletes); frontend `src/lib/profiles/{index.ts,visibility.svelte.ts,api.ts,types.ts,VisibilityCard.svelte,HandleField.svelte,AudiencePicker.svelte}`, route `src/routes/settings/profile-visibility/+page.svelte`, edits `src/structure-graph.ts`, `src/lib/core/settings.ts`, `src/lib/core/i18n/messages/en/profiles.json` (new), `app/tests/whole-app/phone-audit.spec.ts`, `app/frontend/playwright.config.ts` (profiles project); tests `app/backend/internal/profiles/visibility_test.go`, `app/tests/profiles/visibility.spec.ts`. Do NOT edit `testdata/baseline-migrations.txt`: fork migrations are outside its `main`/`events` walk. Refresh `testdata/route-table.txt`, `openapi.json`, `docs/dev/api-routes.md` after the route changes. Held-back switch `startup/held_features.go` is optional; only touch it if the fork ships this build dark (see V-5).
- Data and API changes: `public_profiles`, `public_profile_parts`, `public_list_audiences`, `public_profile_hidden_titles`; routes in section 9 rows 1-9; server-side default `only_me`; owner setting `this_app/public_profiles`; feature switch off returns 404 `feature_off`.
- Acceptance checks: `TestProfileDefaultsToPrivate`, `TestEveryPartStartsOnlyMe`, `TestAudienceMatrix`, `TestKidCannotEnablePublicProfile`, `TestOwnerFeatureSwitchOff`, `TestKidViewerIsRefused`, `TestDeletePersonClearsProfilesAndQueuesHostedDelete` pass; `TestModuleSet`, `TestModulesDocListsEveryModule`, `TestModuleEdges`, `TestTableOwnership`, `TestEveryRouteHasAPart`, `TestEveryGETHasAnExplicitScope`, `TestRouteTableUnchanged`, `TestOpenAPIGenerated` pass; `/settings/profile-visibility` renders in light/dark, desktop/phone and RTL and every new page is listed in phone-audit `pages` or `notAudited`; no outbound call occurs in this phase.
- Tests with commands: `go test ./app/backend/internal/profiles -run 'TestProfileDefaultsToPrivate|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestHandleStepPublishesNothing|TestSuggestedHandleDoesNotContainRealName|TestKidViewerIsRefused|TestDeletePersonClearsProfilesAndQueuesHostedDelete'`; `go test ./app/backend/internal/accounts -run TestEveryGETHasAnExplicitScope`; `go test -tags structure ./app/backend/tools/structurecheck`; `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestNoHiddenRoutes|TestOpenAPIGenerated'`; after snapshot updates `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs`, `go run ./app/backend/tools/apidoc`; `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=profiles`.
- Screens: `s-lvl`, `s-on`, `s-setp`, local `s-off`.
- Depends on: Phase 0.
- Breaks on newer release: `allow.go`, `structure_test.go`, `docs/dev/modules.md`, `wiring.go`, `scopes.go`, `scope_routes.go`, `openapi_test.go`, `store_delete_person.go`, `structure-graph.ts`, `settings.ts`, phone-audit list, `playwright.config.ts`, `testdata/route-table.txt`, `openapi.json`, and `docs/dev/api-routes.md` are edit points; new files isolate most changes, and fork migration files do not touch `baseline-migrations.txt`.

### Phase 2: Same-server profile read, directory and Calendar privacy fix
- Goal: signed-in people can open another person's local profile on this server and see only parts opened to This server/Everyone; the Calendar stops exposing names of private people.
- Exact files: `app/backend/internal/profiles/{routes_public.go,store_visibility.go,service.go}` (read routes, visibility helper); edit `app/backend/internal/discover/calendar.go` (add `FollowersHidden`, filter names through `profiles`), `app/backend/internal/accounts/scopes.go`, `app/backend/internal/accounts/scope_routes.go`, `app/backend/internal/core/parts/table_profiles.go`; frontend `src/lib/profiles/{ProfileHeader.svelte,PublicProfile.svelte}`, route `src/routes/profiles/[handle]/+page.svelte`, `src/structure-graph.ts`, messages, phone-audit; tests `app/backend/internal/profiles/public_test.go`, `app/backend/internal/discover/calendar_privacy_test.go`, `app/tests/profiles/profile-local.spec.ts`.
- Data and API changes: reads `public_profiles`, `public_profile_parts`, `public_list_audiences`; routes `GET /api/v1/profiles`, `GET /api/v1/profiles/{handle}`; Calendar `followers_hidden` JSON field; no new table.
- Tests with commands: `go test ./app/backend/internal/profiles -run 'TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused'`; `go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate`; snapshot/OpenAPI update commands from Phase 1; `npm --prefix app/frontend run check && npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=profiles`.
- Acceptance checks: a private person is hidden and unlisted; a `this_server`/`everyone` part is returned only to signed-in non-Kid viewers; Calendar shows viewer + hidden count for private followers and reveals a name only after `title_follows` opens to `this_server`; Kid viewer of `/api/v1/profiles*` gets 404; `discover` imports only the `profiles` root package.
- Screens: local `s-pub` base; Calendar behavior change covered by test, no new screen.
- Depends on: Phase 1; existing `user_profiles.display_name` and `user_avatars` for name/avatar; Feature 8 readers only if cover/favourites are shown; no hosted service. Kid viewer rule and the route overlap with feature 8 `GET /api/v1/users/{id}/profile` follow section 12.4.
- Breaks on newer release: `discover/calendar.go`, `structure-graph.ts`, phone audit and message keys are edit points; `discover`'s import of `profiles` must stay through root package only.

### Phase 3: Maker pages from plugin and theme lists
- Goal: a page per maker built from existing signed plugin and theme lists, showing their plugins and themes; the maker name on plugin/theme pages opens it when the login is known; GitHub link stays; no verified mark is claimed.
- Exact files: new `app/backend/internal/plugins/makers.go`, edits `app/backend/internal/plugins/routes.go` (or new `routes_makers.go`), `app/backend/internal/accounts/scopes.go`, `app/backend/internal/accounts/scope_routes.go`, `app/backend/internal/core/parts/table.go`/`table_profiles.go` route owner, `openapi_test.go` only if a new package (it is existing plugins package); frontend `src/routes/add-ons/makers/[login]/+page.svelte`, `src/lib/plugins/MakerPage.svelte`, edit `src/lib/plugins/PluginInfo.svelte`/`ThemeHub.svelte` links, messages, phone audit; tests `app/backend/internal/plugins/makers_test.go`, `app/tests/plugins/makers.spec.ts`.
- Data and API changes: no table; `GET /api/v1/makers/{login}` (`NeedSignedIn`, read, Core, Kid allowed) returns plugin and theme rows filtered to public manifest fields; no user account association.
- Tests with commands: `go test ./app/backend/internal/plugins -run TestMaker`; `go test ./app/backend/internal/accounts -run TestEveryGETHasAnExplicitScope`; OpenAPI/snapshot update commands; `npm --prefix app/frontend run check && npm --prefix app/frontend run test`; `npm --prefix app/frontend run test:e2e:plugins` (the plugin suite uses its own `plugins.config.ts`; extend its `testMatch` to include the makers spec, not `--project=plugins` on the main config).
- Acceptance checks: `GET /api/v1/makers/{login}` returns only public manifest/theme fields for an existing login and 404/empty for an unknown one; plugin and theme names link to `/add-ons/makers/[login]` only when the login is present; a Kid may open a maker page; no verified mark and no account association is shown.
- Screens: `s-plug`.
- Depends on: nothing beyond 1.4.22 plugin/theme data; can run before Phase 2.
- Breaks on newer release: `manifest.go`/`theme_file.go` field names, plugin routes, `structure-graph.ts` ROUTES mapping, phone audit and message keys; no new table.

### Phase 4: Hosted service client, outbound publishing and public lists
- Goal: a home-only server publishes explicitly opened lists to a small hosted service over outbound HTTPS, with preview/delete and no inbound port; owner feature switch and offline mode hold.
- Exact files: `migrations/fork/<next>_f10_copy.sql`; `app/backend/internal/profiles/{hosted_client.go,publish.go,store_copy.go,routes_visibility.go}`; edits `allow.go` (tableOwner), `wiring.go` (hosted client + vault credential), `accounts/scopes.go`, `accounts/scope_routes.go`, `parts/table_profiles.go`; frontend `src/lib/profiles/{PublicList.svelte,PreviewLeaves.svelte}`, route `src/routes/profiles/[handle]/lists/[list_id]/+page.svelte`, `src/routes/settings/profile-visibility/preview/+page.svelte` base for lists, messages, phone audit; tests `app/backend/internal/profiles/publish_test.go` with `httptest` fake hosted service, `app/tests/profiles/public-list.spec.ts`. Do NOT edit `baseline-migrations.txt`; refresh `route-table.txt`, `openapi.json`, `docs/dev/api-routes.md` for new routes.
- Data and API changes: `public_copy`, `public_outbox`; `GET /api/v1/my/profile-visibility/preview`, `POST /api/v1/my/profile-visibility/publish`, `DELETE /api/v1/my/profile-visibility/public-copy`, `DELETE /api/v1/my/profile-visibility` wiring, `GET /api/v1/profiles/{handle}/lists`, `GET /api/v1/profiles/{handle}/lists/{list_id}`, `PUT /api/v1/my/profile-visibility/lists/{list_id}`; credential stored under `links/profiles_service_installation_token`.
- Tests with commands: `go test ./app/backend/internal/profiles -run 'TestPublishUsesOutboundOnly|TestPreviewRequiredBeforePublish|TestGoingPrivateDeletesHostedCopy|TestNeverSentFields|TestUpdateDoesNotPublish|TestWatchHistoryOffClearsPublishedWatched|TestPublishStaysQueuedWhileOffline|TestLargeLibraryPublishesInBatches'`; `go test ./app/backend/internal/core/database`; structure/OpenAPI update commands; `npm --prefix app/frontend run check && npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=profiles`.
- Acceptance checks: publish and delete use only outbound calls and never open an inbound port; offline mode leaves the outbox row queued with the same idempotency key; switching the owner feature switch or going private queues hosted delete and the hosted page returns gone; the payload contains no fields from PR-10; large library publish is chunked and idempotent.
- Screens: `s-plist`, hosted-delete half of `s-off`.
- Depends on: Phase 1, Phase 0, Feature 4 list tables and its new `POST /api/v1/my/lists/copy` route plus list-delete cleanup hook (section 12.1), Feature 8 readers for favourites/profile; operator decision on hosted service operation, retention and deletion.
- Breaks on newer release: `core/outbound` API (`Target`, `Begin`, `Finish`), metadata credential precedent, `wiring.go`, route snapshots and OpenAPI.

### Phase 5: Public profiles, check page, hide single title, find people
- Goal: a person can publish opened profile parts and see exactly what leaves the server before publishing; hide a single title; read public profiles; find people by local overlap without sending history.
- Exact files: `app/backend/internal/profiles/{routes_visibility.go,routes_public.go,publish.go,store_visibility.go}`; frontend `src/lib/profiles/{PreviewLeaves.svelte,ProfileHeader.svelte,PublicProfile.svelte,FindPeople.svelte,HideTitleButton.svelte}`, routes `src/routes/settings/profile-visibility/preview/+page.svelte`, `src/routes/profiles/find/+page.svelte`, `src/routes/profiles/[handle]/+page.svelte` extension; title route page snippet seam and `lib/discover/TitlePage.svelte` prop; messages, phone audit; tests `app/backend/internal/profiles/public_test.go`, `app/tests/profiles/public-profile.spec.ts`.
- Data and API changes: uses `public_profiles.preview_hash/preview_at`, `public_profile_hidden_titles`, `public_profile_parts`; routes `GET /api/v1/my/profile-visibility/preview`, `POST /api/v1/my/profile-visibility/publish`, `DELETE /api/v1/my/profile-visibility/public-copy`, `GET /api/v1/profiles/{handle}`, `GET /api/v1/profiles/find`; payload builder sends date-only values delayed 24 h and excludes hidden/imported rows; requires Feature 1 `import_id` provenance request for PR-03.
- Tests with commands: `go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestProfileDefaultsToPrivate|TestPrivateProfileIsUnsearchableAndUnpublished|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestFindPeopleComputesOverlapLocally|TestCommonTasteLabelsAreLocal|TestListOverlapNotReportedToMaker'`; structure/OpenAPI update commands; `npm --prefix app/frontend run check && npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=profiles`.
- Acceptance checks: preview shows exactly the payload that publish sends and a hash change forces a new preview; timestamps are date-only and delayed 24 hours; hidden and imported rows never appear; a hidden title disappears from the next preview/publish; find-people returns local overlap only and posts no history; Kid viewer of `/api/v1/profiles*` gets 404.
- Screens: `s-prev`, `s-hide`, `s-pub`, `s-find`.
- Depends on: Phase 4, Feature 1 exported plays/hidden reader with `import_id`, Feature 4 exported list read, Feature 7 exported score reader without `note`, Feature 8 `ProfileSettingsOf`/`FavouritesOf`, F-4 Calendar resolution in Phase 2.
- Breaks on newer release: `TitlePage.svelte` seam, `discover/calendar.go` already edited in Phase 2, route snapshots/OpenAPI, and message keys.

### Phase 6: Following, requests, blocks, reports, feed and title rows
- Goal: send and answer follow requests, approve/decline/remove/block/report, show follower-only data only to approved followers, show people you follow on title pages, Following feed grouped by day and person (ten episodes as one line, unreached episodes hidden), lists from followed people.
- Exact files: `migrations/fork/<next>_f10_follows.sql`; `app/backend/internal/profiles/{routes_follow.go,store_follows.go,service.go,routes_public.go}`; edit `allow.go`, `wiring.go`, `accounts/scopes.go`, `accounts/scope_routes.go`, `parts/table_profiles.go`, `accounts/store_delete_person.go`; frontend `src/lib/profiles/{PersonFollowButton.svelte,FollowRequests.svelte,FollowingFeed.svelte,PeopleOnTitle.svelte,BlockReportMenu.svelte}`, routes `src/routes/profiles/following/+page.svelte`, `src/routes/profiles/following/lists/+page.svelte`, `src/routes/settings/profile-visibility/requests/+page.svelte`, `src/routes/(frame)/nav.ts`, title route seam, messages, phone audit; tests `app/backend/internal/profiles/follow_test.go`, `app/tests/profiles/following.spec.ts`, `app/backend/internal/profiles/feed_test.go`. Do NOT edit `baseline-migrations.txt`; refresh `route-table.txt`, `openapi.json`, `docs/dev/api-routes.md`.
- Data and API changes: `profile_follows`, `profile_blocks`, `profile_reports`; follow/request/block/report routes in section 9; no comments/reactions/likes columns; follower-only payload encryption contract with hosted service (open decision).
- Tests with commands: `go test ./app/backend/internal/profiles -run 'TestPendingFollowerSeesOnlyEveryoneParts|TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestTitlePeopleRowHonoursSharedFields|TestNoCommentsReactionsOrLikes|TestAudienceMatrix|TestKidViewerIsRefused'`; `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope'`; `go test ./app/backend/internal/discover -run 'TestCalendarFollowerHiddenWhenPrivate'`; structure/OpenAPI update commands; `npm --prefix app/frontend run check && npm --prefix app/frontend run test`; `npm --prefix app/frontend run e2e -- --project=profiles`.
- Acceptance checks: a pending follower sees only `everyone` parts; approving reveals `followers` parts; removing/blocking/declining revokes access; a Kid viewer gets 404; the feed groups ten episodes of one show into one line, hides episodes past the viewer's furthest reached episode in the chosen order (specials on own numbers), and excludes imported rows; lists show local "already have" counts without sending that count to the maker.
- Screens: `s-reqs`, `s-priv`, `s-title`, `s-feed`, `s-lists`.
- Depends on: Phase 5, Phase 4 hosted service, Feature 1 exported plays/hidden/progress reader, Feature 4 lists, encryption decision; while encryption is deferred, `followers` parts remain home-only.
- Breaks on newer release: `discover/TitlePage.svelte` seam, nav/settings lists, route snapshots/OpenAPI, `store_delete_person.go`, `structure-graph.ts`, banned-word checks.

### Phase 7: Recommendations and hardening
- Goal: recommend a title to chosen people with no free-text message; finish acceptance checks, owner switch checks, Kid checks, deletion cleanup and release-move notes.
- Exact files: `migrations/fork/<next>_f10_recommendations.sql`; `app/backend/internal/profiles/{routes_recommend.go,store_recommend.go}`; edit `allow.go`, `wiring.go`, `accounts/scopes.go`, `accounts/scope_routes.go`, `parts/table_profiles.go`, `accounts/store_delete_person.go`; frontend `src/lib/profiles/RecommendSheet.svelte`, route/seam on profile/title page, messages; tests `app/backend/internal/profiles/recommend_test.go`, `app/tests/profiles/recommend.spec.ts`. Do NOT edit `baseline-migrations.txt`; refresh `route-table.txt`, `openapi.json`, `docs/dev/api-routes.md`.
- Data and API changes: `profile_recommendations`; `POST /api/v1/profiles/recommend`, `GET /api/v1/my/recommendations`; rate limits and block checks; no message column.
- Tests with commands: `go test ./app/backend/internal/profiles -run 'TestRecommend|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused'`; full sweep `go vet ./... && go test ./... && go test -tags structure ./app/backend/tools/structurecheck && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit`; plus Phase 5 privacy tests.
- Acceptance checks: a recommendation stores only sender, recipient, title kind/TMDB id and time; no free-text, comment, reaction or like column exists; blocked or Kid accounts cannot receive/send; deletion cleanup removes both directions; the full sweep passes against the rebuilt frontend bundle.
- Screens: `s-reco`.
- Depends on: Phase 6.
- Breaks on newer release: `allow.go`, `wiring.go`, `scopes.go`, `scope_routes.go`, `store_delete_person.go`, `structure-graph.ts`, phone-audit list, `playwright.config.ts`, `docs/dev/api-routes.md`, `openapi.json`, and every snapshot touched by new routes and migrations; keep a repin checklist and rerun migration/route snapshots.

## Corrections after review

- The study read HolyArrs 1.4.22. All specs stand on 1.4.26 (shared decision 130), so check every file and line cited here again before using it.
- "Imported rows never appear" (Proposed build phases) is too wide: imported plays count on the profile and in totals and only never show as new activity (shared decisions section 7.56).
- The `visibility=members` filter and the table `user_covers` (sections on feature 8) do not exist: `profile_settings` has no overall visibility column and the cover is a favourite kept there (shared decisions sections 7.53 and 7.70).
- The `nav.ts` entries for Following and Find people are not built: the pages are reached through tabs, with no menu entry (shared decisions section 6.27).

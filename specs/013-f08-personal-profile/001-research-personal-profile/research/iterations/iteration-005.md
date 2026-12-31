# Iteration 5: Verify earlier claims and finalise ordered build phases

## Focus
Answer key question 5: re-open the files behind earlier claims, record which claims fail or need correction, then finalise the ordered build phases with exact files, data and API changes, test commands and acceptance checks, and confirm every concept screen is mapped or left out. Sources: HolyArrs 1.4.22 in `fork/holyarrs`, `specs/context/decisions/shared-decisions.md`, `feature-08.md`, feature 1/2/10 research packets, and the previous iteration narratives.

## Actions Taken
1. Read state: `deep-research-config.json`, tail of `deep-research-state.jsonl`, `deep-research-strategy.md`, `research.md`, `iterations/iteration-004.md`, `dispatch-focus.txt`.
2. Re-opened the backend route, permission and part tables: `core/parts/table.go` (routeOwners for `my/*`, `users/{id}/avatar`), `accounts/scopes.go:185-205,615-650`, `accounts/scope_routes.go:234-260,305-330`, `accounts/scopes_change_match.go`, `accounts/scope_closed_test.go:1-65`, `accounts/main_test.go:1-21`, `accounts/routes.go:10-50`, `accounts/routes_profile.go:14-46`, `accounts/avatars.go:26-63`.
3. Re-opened snapshot and generated-file tests and commands: `tools/structurecheck/snapshot_test.go:21-105`, `tools/structurecheck/modules_test.go:83-130,200-250`, `tools/structurecheck/allow.go:10-39,76-160`, `cmd/holyarrs/openapi_test.go:1-165`, `cmd/holyarrs/httpguard.go:1-29`, `cmd/holyarrs/titles_brief.go:13-27`, `cmd/holyarrs/wire_titles.go:96-233`, `AGENTS.md:23-49`, `docs/dev/testing.md` selected lines, `migrations/main` tail and DDL of `0060`, `0066`, `0191`.
4. Re-opened frontend wiring: `structure-graph.ts:1-120`, `routes/(frame)/nav.ts:90-112`, `routes/+layout.svelte:355-380,415-471,700-712`, `routes/account/+page.ts`, `lib/core/settings.ts:80-100`, `lib/ui` component names, `lib/core/i18n/i18n.svelte.ts:121-124`, `app/frontend/scripts/pack-lang.mjs:1-42`, `app/frontend/scripts/check-words.mjs`, `playwright.config.ts:1-90`, `tests/whole-app/phone-audit.spec.ts:12-75`, `lib/mediafiles/watched.ts:1-55`, `lib/mediafiles/watched.svelte.ts:1-20`, `lib/accounts/AvatarCrop.svelte:1-30`.
5. Re-opened cross-spec packets: `specs/004-f01-watched-history/.../research.md:25-105`, `specs/005-f02-title-page-buttons/.../research.md:33,89,189-200`, `specs/013-f10-public-profiles/.../research.md:12,141,335-345,371-433`, `specs/context/feature-08` lines and screenshots.

## Findings
1. **Partially new: the section 2.3 cover GET row was stale and contradicted iteration 4.** It said cover GET used "the same signed-in access as existing avatar", while iteration 4 finding 3 required the profile visibility and Kid rule. Re-opened: the avatar route is `NeedSignedIn` with no Kid or visibility check (`GET /api/v1/users/{id}/avatar` at `avatars.go:44`; `avatarOfActive` filters only `state='active'` at `store_avatars.go:30-33`). Corrected the row to 404 for a Kid viewer or Kid/removed target and 404 when visibility is `nobody`. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:41-44]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_avatars.go:30-33]`
2. **New: cover uploads would be refused by the 1 MiB body cap unless `httpguard.go` is edited.** `cmd/holyarrs/httpguard.go:18-19` sets `maxBody = 1 << 20`; `ownLimit` at line 25 exempts only `accounts.AvatarUploadPath` among account routes. A cover upload route needs a new `accounts.CoverUploadPath` constant added there (and a body-limit test in `httpguard_test.go`), otherwise valid phone photos get 413 before the handler. Added to Phase 6 files and acceptance checks. `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/httpguard.go:18-28]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:26-35]`
3. **New: feature 8's route scopes and route owners can be registered from new `init()` files, removing three upstream edits.** `accounts/scopes_change_match.go:6` adds `RoutePerms` in an init; `scope_routes.go:279,336` and `core/parts/table_my.go:5-14`, `table_disk_check.go:3-7` do the same for read routes and `routeOwners`. Replaced edits to `accounts/scopes.go`, `accounts/scope_routes.go` and `core/parts/table.go` with new `accounts/scopes_favourites.go`, `accounts/scopes_profile_view.go`, `core/parts/table_favourites.go`, `core/parts/table_profile_view.go`. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes_change_match.go:6]` `[SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_my.go:5-14]`
4. **New: phase test gates omitted route-hit coverage, GET scope coverage, and the route-permission test names.** `accounts/main_test.go:13-21`, `cmd/holyarrs/nonet_test.go:33-36` and `webserver/routehits.go:73-90` fail a package test run if a registered route was never hit by a test request; `scope_closed_test.go:39-58` (`TestEveryGETHasAnExplicitScope`) fails if a GET is in neither `ReadRoutes` nor `RouteScopes`. Also the earlier `-run 'TestOpenAPIGenerated|TestNoHiddenRoutes'` names a test I could not find in `cmd/holyarrs`; actual tests are `TestOpenAPIGenerated`, `TestOpenAPIServed`, `TestOpenAPISubtitleSiteKinds` (`openapi_test.go:124,185`). Added explicit acceptance checks and use the whole package in phase commands. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/main_test.go:13-21]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go:39-58]` `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:120-155]`
5. **New: the profile-view handler needs exported `accounts` readers because the existing helpers are unexported.** `accounts` is layer 2 and `mediafiles` layer 3 may import it (`allow.go:13-18`), but `TestTableOwnership` forbids `mediafiles` SQL on `users`, `user_profiles`, `user_avatars` or `profile_settings` (`modules_test.go:218-231`); `displayName` is unexported (`store_profiles.go:6`) and `avatarOf` is unexported (`avatars.go:57`). Added `ProfileSettingsOf` and `ProfileFactsOf` in new `accounts/store_profile_settings.go` as the only read path for the profile-view handler and feature 10. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/store_profiles.go:6-18]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/avatars.go:57-63]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:13-18]`
6. **Partially new: frontend message path, Playwright project and phone-audit timing were wrong or missing.** English messages are `app/frontend/src/lib/core/i18n/messages/en/<module>.json` and auto-merged by `import.meta.glob('./messages/en/*.json')` (`i18n.svelte.ts:121-122`); the old `messages/en/profile.json` path was shorthand. `--project=accounts` only matches `**/accounts/accounts.spec.ts` (`playwright.config.ts:48`), so a new `tests/profile/profile.spec.ts` would not run; added a `profile` project and noted `npm run build` is required before e2e (`playwright.config.ts:7-8`). Phone audit fails on stale entries (`phone-audit.spec.ts:73-75`), so `/profile/[id]` goes in `notAudited` only in Phase 6 when the route exists; `/profile` and `/profile/favourites` go in `pages` in Phases 2 and 4. `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-124]` `[SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:38-48]` `[SOURCE: fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:73-75]`
7. **Partially new: generated-file commands and Phase 1 `-update` were imprecise.** `go generate ./app/backend/cmd/holyarrs` runs `go test -run TestOpenAPIGenerated -update .` (`openapi.go:15`) and updates `app/backend/cmd/holyarrs/openapi.json`; structurecheck `-update` rewrites snapshots under `testdata/` such as `route-table.txt`; `go run ./app/backend/tools/apidoc` rewrites `docs/dev/api-routes.md` (`apidoc/main.go:1-50`). `TestMigrationsUnchanged` walks only `migrations/main` and `migrations/events` (`snapshot_test.go:84-87`), confirmed again, and `migrations/main` ends at `0291_iptorrents_cookie_site.sql`; removed `-update` from Phase 1. `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:84-87]` `[SOURCE: fork/holyarrs/app/backend/tools/apidoc/main.go:1-12]`
8. **Partially new: two cross-spec claims were stale.** Current feature 10 research uses `<next>_f10_profiles.sql` and sibling `<next>_f10_*.sql` files with the next free number (`013-f10.../research.md:141,379`); the old `0001_f10_public_profiles.sql` claim is gone. Feature 10's phase lists still name `baseline-migrations.txt` as an edit (`:379,406,424,433`), which conflicts with `snapshot_test.go:84-87`; flagged for feature 10. Feature 2's request line records `favourites (user_id, kind, tmdb_id, created_at)` without `ref` (`005-f02.../research.md:89`); feature 8's settled key keeps `ref` for shows without a TMDB id (`shared-decisions.md:32`; feature 1 research line 43). `[SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:141]` `[SOURCE: specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:379]` `[SOURCE: specs/005-f02-title-page-buttons/001-research-title-page-buttons/research/research.md:89]`
9. **Partially new: the "smallest useful version" label was wrong, and two concept choices were unrecorded.** `feature-08.md:62` puts My TV shows in the smallest useful version; Phase 2 omits the shows rail, so Phase 2 is a smaller first cut and Phase 5 completes that version. Recorded two open choices: concept line 71 "Manage moved into Profile" is deferred (v1 adds Profile beside the Manage/More tab and keeps the Manage sheet, `+layout.svelte:361-374`), and concept line 75 "one visibility switch per part" becomes only `visibility` + `show_favourites` because lines 44 and 51 allow others to see only name, picture, cover and favourites. `[SOURCE: specs/context/holyarrs/concept/feature-08.md:62]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:71]` `[SOURCE: specs/context/holyarrs/concept/feature-08.md:75]` `[SOURCE: fork/holyarrs/app/frontend/src/routes/+layout.svelte:361-374]`
10. **Partially new: Kid filtering of the Library list is real, so the Phase 2 intersection works.** `cmd/holyarrs/wire_titles.go:209-211` skips titles failing `titleAllowed` (Kid limit and hidden parts), and `cmd/holyarrs/titles_brief.go:21-26` applies the same check in brief mode. Phase 2 can fetch `GET /api/v1/titles?kind=movie&brief=1` and `?kind=show&brief=1` and intersect their ids with `/my/watched`; no backend change is needed for Kid totals. `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/wire_titles.go:209-211]` `[SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/titles_brief.go:21-26]`

## Ruled Out
- Putting feature 8's route parts/scopes/owners directly into `accounts/scopes.go`, `accounts/scope_routes.go` or `core/parts/table.go`: new init files follow existing precedent and avoid upstream map edits.
- Running a new `app/tests/profile/profile.spec.ts` under `--project=accounts`: its `testMatch` only matches `accounts/accounts.spec.ts`; use a `profile` project.
- Adding `/profile/[id]` to `phone-audit`'s `notAudited` in Phase 2: the page does not exist until Phase 6 and the audit fails on stale entries.
- Treating `TestNoHiddenRoutes` as a real test filter in `cmd/holyarrs`: not found in the package files opened; run the whole package.

## Dead Ends
- Searching current feature 10 research for `0001_f10_public_profiles.sql` returned no hits; the filename is a stale cross-spec reference and is removed from our research.
- No extra `baseline-migrations.txt` update exists for fork migrations: `TestMigrationsUnchanged` only walks `main` and `events`.

## Edge Cases
- Ambiguous input: concept line 71 "Manage moved into Profile" and line 75 "one visibility switch per part" have more than one reading; chose the narrow interpretations above (keep Manage sheet; two switches for the only parts others may see) and recorded them as open choices in `research.md`.
- Contradictory evidence: concept line 80 says watch history off leaves nothing to count, while feature 1's resolution keeps own plays readable when off (`004-f01.../research.md:93`). Kept both; Phase 2 wording shows the empty state only when `enabled=false` and no own plays exist after feature 1 Phase 3. Feature 10's `baseline-migrations.txt` edit conflicts with `snapshot_test.go:84-87`; flagged for feature 10. Feature 2's request omits `ref`; recorded in section 2.5.
- Missing dependencies: feature 1 Phase 0 (fork migration series) and Phase 3 (own plays with watch history off), feature 4 sharing table for shared lists; all recorded as phase dependencies.
- Partial success: none; every targeted file was found and opened.

## Sources Consulted
- `fork/holyarrs/AGENTS.md:23-49`
- `fork/holyarrs/app/backend/cmd/holyarrs/httpguard.go:18-28`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:1-165`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15`
- `fork/holyarrs/app/backend/cmd/holyarrs/nonet_test.go:33-36`
- `fork/holyarrs/app/backend/cmd/holyarrs/titles_brief.go:13-27`
- `fork/holyarrs/app/backend/cmd/holyarrs/wire_titles.go:90-233`
- `fork/holyarrs/app/backend/internal/accounts/main_test.go:1-21`
- `fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go:1-65`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:185-205,615-650`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go:234-260,305-332`
- `fork/holyarrs/app/backend/internal/accounts/scopes_change_match.go`
- `fork/holyarrs/app/backend/internal/accounts/routes.go:10-50`
- `fork/holyarrs/app/backend/internal/accounts/routes_profile.go:14-46`
- `fork/holyarrs/app/backend/internal/accounts/avatars.go:26-63`
- `fork/holyarrs/app/backend/internal/accounts/store_avatars.go:28-35`
- `fork/holyarrs/app/backend/internal/accounts/store_users.go:127`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:18-75`
- `fork/holyarrs/app/backend/internal/core/parts/table.go` routeOwners entries
- `fork/holyarrs/app/backend/internal/core/parts/table_my.go`, `table_disk_check.go`
- `fork/holyarrs/app/backend/internal/core/database/migrations/main/` tail and `0060`, `0066`, `0191`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go:10-39,76-220`
- `fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:83-130,200-250`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:21-105`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt:1-25`
- `fork/holyarrs/app/backend/tools/apidoc/main.go:1-50`
- `fork/holyarrs/app/backend/internal/mediafiles/routes.go:1-61`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go:382-423`
- `fork/holyarrs/app/backend/internal/mediafiles/titles_brief.go:11-25`
- `fork/holyarrs/app/frontend/src/structure-graph.ts:1-120`
- `fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts:90-112`
- `fork/holyarrs/app/frontend/src/routes/+layout.svelte:355-380,415-471,700-712`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts:80-100`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-124`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts:1-55`
- `fork/holyarrs/app/frontend/playwright.config.ts:1-90`
- `fork/holyarrs/app/frontend/package.json` scripts
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts:12-75`
- `specs/context/holyarrs/concept/feature-08.md:1-109`
- `specs/context/decisions/shared-decisions.md:1-38`
- `specs/004-f01-watched-history/001-research-watched-history/research/research.md:25-105`
- `specs/005-f02-title-page-buttons/001-research-title-page-buttons/research/research.md:33,89,189-200`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/research.md:141,335-345,371-433`

## Assessment
- New information ratio: 0.80 (4 fully new findings, 6 partially new = 0.70, plus 0.10 simplicity bonus for removing three upstream edits and resolving stale contradictions into a final ordered phase plan)
- Questions addressed: key question 5
- Questions answered: key question 5

## Questions Answered
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Remaining
- None.

## Reflection
- What worked and why: reopening the snapshot, route-hit and scope-map tests together turned assumptions about generated files and test gates into exact commands and files; checking the Playwright project regex against the planned new spec caught a test that would never have run.
- What did not work and why: earlier shorthand paths (`messages/en/profile.json`, `-tags structure ... -update` in Phase 1) hid real path and ordering errors; the stale cover row survived until compared with iteration 4.
- What I would do differently: read the test scripts and configs before writing phase commands, and update earlier tables as soon as a later iteration overrides a rule.

## Recommended Next Focus
No open key questions remain for this run. If implementation starts, build phases in order from `Proposed build phases` and run each phase's commands; before Phase 6, settle the Manage-tab choice and confirm feature 10 dropped its `baseline-migrations.txt` edit.

## SCOPE VIOLATIONS
None.

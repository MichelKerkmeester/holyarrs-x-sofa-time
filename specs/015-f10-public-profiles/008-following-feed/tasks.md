---
title: "Tasks: Phase 8: Following feed, title people and followed lists"
description: "Ordered tasks to add the same-server following feed, title people row, followed lists, their privacy filters, screens and docs."
trigger_phrases:
  - "following feed tasks"
  - "title people tasks"
  - "followed lists tasks"
  - "phase 8 following feed tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 8: Following feed, title people and followed lists

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T030 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the profiles route base, permissions file and part table exist (`app/backend/internal/profiles/routes_follow.go`, `app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/core/parts/table_fork.go`). Verify: `test -f app/backend/internal/profiles/routes_follow.go && test -f app/backend/internal/accounts/scopes_profiles.go && test -f app/backend/internal/core/parts/table_fork.go && echo ok` prints `ok`.
- [ ] T002 Confirm the frontend profiles client, message file and skill router exist (`app/frontend/src/lib/profiles/api.ts`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json`, `fork/sk-code--holyarrs/ROUTER.md`). Verify: `test -f app/frontend/src/lib/profiles/api.ts && test -f app/frontend/src/lib/core/i18n/messages/en/profiles.json && test -f fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T003 Confirm the design system page manifest and check script exist (`design-system/pages/pages.json`, `design-system/scripts/check.mjs`). Verify: `test -f design-system/pages/pages.json && test -f design-system/scripts/check.mjs && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the shared audience, block, hidden-title, cursor and episode reach helpers plus response types (`app/backend/internal/profiles/service.go`, `app/backend/internal/profiles/routes_public.go`). Verify: `rg -n 'func .*audienceAllows|func .*reach|type FeedItem' app/backend/internal/profiles/service.go app/backend/internal/profiles/routes_public.go | wc -l | tr -d ' '` prints a number above zero.
- [ ] T005 Add the feed, followed list and title people store reads that call `ProfilePlays`, `requests.ListsOfPerson` from phase 002 and `RatingsForProfile`, and filter blocks, imports, hidden titles and unreached episodes, and leave the cover fields of a list empty when its title is not among the items the viewer gets, with `TestFollowedListsCoverOnlyFromVisibleItems` (`app/backend/internal/profiles/store_follows.go`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`. `title` is nil, except that title people passes the key of its title. Verify: `rg -n 'func .*FollowingFeed|func .*FollowedLists|func .*TitlePeople' app/backend/internal/profiles/store_follows.go | wc -l | tr -d ' '` prints `3`.
- [ ] T006 Add the three GET handlers with `NeedSignedIn` checks, Kid 404, feature-off 404, limit and cursor validation and JSON answers (`app/backend/internal/profiles/routes_follow.go`). Verify: `rg -n 'GET /api/v1/(profiles/following|profiles/following/lists|title-people/\{kind\}/\{tmdb_id\})' app/backend/internal/profiles/routes_follow.go | wc -l | tr -d ' '` prints `3`.
- [ ] T007 Register the three routes in permissions, read scope, plugin closed list and part owner (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n 'GET /api/v1/profiles/following|GET /api/v1/profiles/following/lists|GET /api/v1/title-people/\{kind\}/\{tmdb_id\}' app/backend/internal/accounts/scopes_profiles.go app/backend/internal/accounts/plugin_scopes.json app/backend/internal/core/parts/table_fork.go | wc -l | tr -d ' '` prints `9`.
- [ ] T008 Write the feed, cursor, unreached episode, chosen order, specials, imported play, day delay (title people too), shared field, followed list with `kind`, and title people tests (`app/backend/internal/profiles/feed_test.go`, `app/backend/internal/profiles/public_test.go`). Verify: `go test ./app/backend/internal/profiles -run 'TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestFeedPagesByCursor|TestTitlePeopleRowHonoursSharedFields|TestKidViewerIsRefused'` exits 0.
- [ ] T009 Regenerate the API contract, route snapshot, JSON key snapshot and route docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`). Verify: `go test -tags structure ./app/backend/tools/structurecheck -run TestRouteTableUnchanged && go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated` exits 0.
- [ ] T010 Add the feed, title person and followed list types and API calls (`app/frontend/src/lib/profiles/types.ts`, `app/frontend/src/lib/profiles/api.ts`, `app/frontend/src/lib/profiles/index.ts`). Verify: `rg -n 'export interface (FeedItem|TitlePerson|FollowedList)' app/frontend/src/lib/profiles/types.ts | wc -l | tr -d ' '` prints `3`.
- [ ] T011 Build `FollowingFeed.svelte` and `PeopleOnTitle.svelte` with existing tokens, message keys and the ten-episode line cap (`app/frontend/src/lib/profiles/FollowingFeed.svelte`, `app/frontend/src/lib/profiles/PeopleOnTitle.svelte`). Send `tz` to title people, name a Watchlist with the message key and fill missing names and posters with `resolveListDisplay`. Verify: `test -f app/frontend/src/lib/profiles/FollowingFeed.svelte && test -f app/frontend/src/lib/profiles/PeopleOnTitle.svelte && echo ok` prints `ok`.
- [ ] T012 Add the following feed page and the followed lists page (`app/frontend/src/routes/profiles/following/+page.svelte`, `app/frontend/src/routes/profiles/following/lists/+page.svelte`). Verify: `test -f app/frontend/src/routes/profiles/following/+page.svelte && test -f app/frontend/src/routes/profiles/following/lists/+page.svelte && echo ok` prints `ok`.
- [ ] T013 Add the two tab rows and show them on the profile and Lists pages (`app/frontend/src/lib/profiles/ProfileTabs.svelte`, `ListsTabs.svelte`, `app/frontend/src/routes/profile/+page.svelte`, `app/frontend/src/routes/lists/+page.svelte`). Verify: `rg -l 'ProfileTabs|ListsTabs' app/frontend/src/routes/profile/+page.svelte app/frontend/src/routes/lists/+page.svelte | wc -l | tr -d ' '` prints `2`.
- [ ] T014 Pass `PeopleOnTitle` from the title route into the named `titleExtras` place without editing `TitlePage.svelte` (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`). Verify: `rg -q 'titleExtras' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte | wc -l | tr -d ' '` prints `0`.
- [ ] T015 Add all new message keys to the English message file (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -c 'profiles.tabs.following' app/frontend/src/lib/core/i18n/messages/en/profiles.json` prints `1`.
- [ ] T016 Add the two pages to the phone audit list and write the browser tests (`app/tests/whole-app/phone-audit.spec.ts`, `app/tests/profiles/following.spec.ts`). Verify: `rg -n '/profiles/following' app/tests/whole-app/phone-audit.spec.ts | wc -l | tr -d ' '` prints `2`.
- [ ] T017 Update the design system folder and the code skill for the changed screens and rules (`design-system/pages/profiles/following/README.md`, `design-system/pages/profiles/following/screenshots/`, `design-system/pages/profiles/following/lists/README.md`, `design-system/pages/profiles/following/lists/screenshots/`, `design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T021 Add the screen owner row for `/profiles/following` and `/profiles/following/lists` (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T023 Test that title people shows nothing younger than 24 hours and no watched day from an import (`app/backend/internal/profiles/feed_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestTitlePeopleDelayedADay)` prints `ok`.
- [ ] T022 Pass the added title page snippets from the Library route component `LibraryTitlePage.svelte` too and test both addresses (`app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`). Verify: `(rg -c 'titleActions|titleExtras' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte')` prints a number of 1 or more.
- [ ] T024 Add the row order, the time-free cursor, the page states and "Load more" of `plan.md`, with `TestFeedCursorHoldsNoTime` and the browser case `following page states` (`app/backend/internal/profiles/public_test.go`, `app/frontend/src/lib/profiles/FollowingFeed.svelte`). Verify: `(go test ./app/backend/internal/profiles -run TestFeedCursorHoldsNoTime)` prints `ok`.
- [ ] T025 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T026 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T028 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'profiles/following' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T029 Leave plays with a zero `WatchedAt` out of every day and feed row and test it (`app/backend/internal/profiles`). Verify: `(go test ./app/backend/internal/profiles -run TestFeedUndated)` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T018 Run the required Go privacy and scope tests (`profiles`, `accounts`, `cmd/holyarrs`, structurecheck). Verify: `go test ./app/backend/internal/profiles -run 'TestFollowingFeedHidesUnreachedEpisodes|TestFollowingFeedHidesUnreachedEpisodesInChosenOrder|TestFeedPagesByCursor|TestTitlePeopleRowHonoursSharedFields|TestKidViewerIsRefused' && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] T019 Run the frontend checks, unit tests, build, browser tests and phone audit. Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T027 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T020 Run the design system check and citation check. Verify: `node design-system/scripts/check.mjs && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T031 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The feed hides unreached episodes and imported plays, the title people row uses only shared fields, the followed lists page shows local counts, and every Verify line passes.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../007-follow-requests-and-privacy/spec.md`
- **Successor phase**: See `../009-recommend-title/spec.md`
- **Research**: See `../001-research-public-profiles/research/research.md`
<!-- /ANCHOR:cross-refs -->

---

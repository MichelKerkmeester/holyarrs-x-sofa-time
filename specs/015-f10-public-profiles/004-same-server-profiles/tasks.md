---
title: "Tasks: Phase 4: same-server-profiles"
description: "Task Format: T### with optional marker, Description, file path. Verify: command prints expected output"
trigger_phrases:
  - "same server profiles tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: same-server-profiles

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. Put the letter P on a parallel task and B on a blocked task.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T049 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the visibility settings API and screen phases are present (`app/backend/internal/profiles/routes_visibility.go`, `app/frontend/src/lib/profiles/visibility.svelte.ts`). Verify: `(test -f app/backend/internal/profiles/routes_visibility.go && test -f app/frontend/src/lib/profiles/visibility.svelte.ts && echo present)` prints `present`.
- [ ] T002 Confirm the merged plays, profile view and cover readers exist (`app/backend/internal/mediaservers`, `app/backend/internal/mediafiles/routes_profile_view.go`, `app/backend/internal/accounts/store_profile_settings.go`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`. Verify: `(rg -q 'func ProfilePlays' app/backend/internal/mediaservers && test -f app/backend/internal/mediafiles/routes_profile_view.go && rg -q 'func ProfileSettingsOf' app/backend/internal/accounts && echo present)` prints `present`.
- [ ] T003 Confirm the profile read routes and Calendar field are absent (`app/backend/internal`). Verify: `(test ! -f app/backend/internal/profiles/routes_public.go && ! rg -q 'followers_hidden|FollowersHidden' app/backend/internal/discover/calendar.go && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the profile visibility helpers `CanSeePart` and `VisibleParts` and exported `TitleFollowsVisible(ctx, q, viewerID, ids) (map[int64]bool, error)` once in `profiles/service.go`, plus unexported `titleFollowsVisible(ctx, q, viewerID, ids)` in `profiles/store_visibility.go` (`app/backend/internal/profiles/`). Verify: `(rg -n 'func (CanSeePart|VisibleParts|TitleFollowsVisible)\(' app/backend/internal/profiles/service.go | wc -l | tr -d ' ')` prints `3` and `(rg -n 'func titleFollowsVisible\(' app/backend/internal/profiles/store_visibility.go | wc -l | tr -d ' ')` prints `1`.
- [ ] T005 Add the directory and profile read handlers with literal routes (`app/backend/internal/profiles/routes_public.go`). Verify: `(rg -c 'm\.HandleFunc\("GET /api/v1/profiles' app/backend/internal/profiles/routes_public.go)` prints `2`.
- [ ] T006 Add the profile answer builder, local overlap, the delay of a day on every value, the cover rule (profile and favourites both visible), the handle fallback for the name, `kind` on list entries, watched day rule and readers (`accounts.ProfileSettingsOf` for the cover title, `mediafiles.FavouritesOf`, `requests.ListsOfPerson` from phase 002 and `mediaservers.ProfilePlays`) in `profiles/service.go`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the time zone of the viewer as `loc`, and `title` as nil. Verify: `(rg -n 'in_common|watched_both|favourites_both|compared|ProfilePlays|ListsOfPerson' app/backend/internal/profiles/service.go | wc -l | tr -d ' ')` prints a number of `4` or more.
- [ ] T007 Add `NeedSignedIn`, read-scope entries and plugin closed entries for both profile routes (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `(rg -c 'GET /api/v1/profiles' app/backend/internal/accounts/scopes_profiles.go)` prints `2` and `(rg -c 'GET /api/v1/profiles' app/backend/internal/accounts/plugin_scopes.json)` prints `2`.
- [ ] T008 Add both profile routes as `Core` in the part owner table (`app/backend/internal/core/parts/table_fork.go`). Verify: `(rg -c 'GET /api/v1/profiles' app/backend/internal/core/parts/table_fork.go)` prints `2`.
- [ ] T009 Add `FollowersHidden` and the follower name filter through `profiles.TitleFollowsVisible` (`app/backend/internal/discover/calendar.go`). Verify: `(rg -n 'followers_hidden|TitleFollowsVisible' app/backend/internal/discover/calendar.go | wc -l | tr -d ' ')` prints a number of `2` or more.
- [ ] T046 Test that the Calendar names followers as before while the owner switch is off (`app/backend/internal/discover/calendar_privacy_test.go`). Verify: `(go test ./app/backend/internal/discover -run TestCalendarNamesUnchangedWhenSwitchOff)` prints `ok`.
- [ ] T010 Write the profile tests for private hiding, directory order and cursor, opened parts, local overlap, day-only watched rows, nothing younger than a day, no cover while favourites is closed, own handle seen as others, absent fields and Kid refusal (`app/backend/internal/profiles/public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused')` prints `ok`.
- [ ] T011 Write the Calendar privacy test for self, hidden count, open to This server, open to Everyone, still hidden when Followers, hidden again when back to Only me, hidden for a person made a Kid after opening `title_follows` and hidden with the owner switch off (`app/backend/internal/discover/calendar_privacy_test.go`). Verify: `(go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate)` prints `ok`.
- [ ] T039 Add the totals, watching now, time zone and import rules with their tests (`app/backend/internal/profiles/service.go`, `public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestProfileDaysFollowViewerZone|TestImportedPlaysCountButAreNotRecent')` prints `ok`.
- [ ] T040 Add every block of Profile Screen in `plan.md`, with the browser cases `full profile` and `nothing open` (`app/frontend/src/lib/profiles/PublicProfile.svelte`, `app/tests/profiles/profile-local.spec.ts`). Verify: `(rg -c "full profile|nothing open" app/tests/profiles/profile-local.spec.ts)` prints `2`.
- [ ] T012 Add `/profiles/[handle]` as `Core` in the screen owner table (`app/backend/internal/core/parts/table_screens.go`). Verify: `(rg -n '"/profiles/\[handle\]"' app/backend/internal/core/parts/table_screens.go)` prints one line.
- [ ] T013 Add the profile card, public profile, watched, list and overlap types and the `getProfiles` and `getProfile(handle, limit?, cursor?)` calls (`app/frontend/src/lib/profiles/types.ts`, `api.ts`). Verify: `(rg -n 'getProfiles|getProfile' app/frontend/src/lib/profiles/api.ts | wc -l | tr -d ' ')` prints `2`.
- [ ] T014 Add the profile header part with picture, name, handle, cover and bio (`app/frontend/src/lib/profiles/ProfileHeader.svelte`). Verify: `(test -f app/frontend/src/lib/profiles/ProfileHeader.svelte && echo present)` prints `present`.
- [ ] T015 Add the public profile part that renders only returned parts and the local overlap label (`app/frontend/src/lib/profiles/PublicProfile.svelte`). Verify: `(rg -o 'profiles\.profile\.(favourites|watched|lists|inCommon)' app/frontend/src/lib/profiles/PublicProfile.svelte | sort -u | wc -l | tr -d ' ')` prints `4`.
- [ ] T016 Add the route page with loading, found, not found and error states (`app/frontend/src/routes/profiles/[handle]/+page.svelte`). Verify: `(test -f 'app/frontend/src/routes/profiles/[handle]/+page.svelte' && echo present)` prints `present`.
- [ ] T017 Export the new parts and types and add the `routes/profiles` mapping (`app/frontend/src/lib/profiles/index.ts`, `app/frontend/src/structure-graph.ts`). Verify: `(rg -n 'PublicProfile|ProfileHeader' app/frontend/src/lib/profiles/index.ts | wc -l | tr -d ' ')` prints a number of `2` or more and `rg -n 'routes\\/profiles' app/frontend/src/structure-graph.ts` prints one line.
- [ ] T018 Add the English profile and local overlap keys (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `(node -e "const m=require('./app/frontend/src/lib/core/i18n/messages/en/profiles.json'); console.log(['profiles.profile.notFound','profiles.profile.inCommon','profiles.profile.comparedOnServer','profiles.profile.favourites'].every(k=>k in m)?'keys ok':'missing')")` prints `keys ok`.
- [ ] T019 Add `/profiles/[handle]` to the phone audit not-audited list with its reason (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(rg -n "'/profiles/\[handle\]'" app/tests/whole-app/phone-audit.spec.ts)` prints one line.
- [ ] T020 Write the local profile browser tests for private 404, opened parts only, local overlap label, Kid 404 and light and dark phone layout (`app/tests/profiles/profile-local.spec.ts`). Verify: `(test -f app/tests/profiles/profile-local.spec.ts && echo present)` prints `present`.
- [ ] T021 Add the design system page README, desktop and phone screenshots, page row and picture entries (`design-system/pages/profiles/[handle]/README.md`, `screenshots/`, `pages/pages.json`, `pictures.json`). Verify: `(test -f 'design-system/pages/profiles/[handle]/README.md' && test -d 'design-system/pages/profiles/[handle]/screenshots' && echo present)` prints `present`.
- [ ] T022 Update the backend Kid rule and frontend profile route skill files (`fork/sk-code--holyarrs/references/backend-accounts-and-kids.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `(rg -l '/profiles/\\[handle\\]|profiles/\\{handle\\}' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md fork/sk-code--holyarrs/references/frontend/routes-and-guards.md | wc -l | tr -d ' ')` prints `2`.
- [ ] T023 Regenerate the route table and JSON key snapshots (`app/backend/tools/structurecheck/testdata/route-table.txt`, `json-keys.txt`). Verify: `(rg -c 'GET /api/v1/profiles' app/backend/tools/structurecheck/testdata/route-table.txt)` prints `2`.
- [ ] T024 Regenerate `openapi.json` and fill the summary, request and answer text for both new routes (`app/backend/cmd/holyarrs/openapi.json`). Verify: `(rg -c '"/api/v1/profiles"' app/backend/cmd/holyarrs/openapi.json)` prints `1`.
- [ ] T025 Regenerate the API routes document (`docs/dev/api-routes.md`). Verify: `(rg -c '/api/v1/profiles' docs/dev/api-routes.md)` prints a number of `2` or more.
- [ ] T041 Filter the follower names of `waitingEpisodes` through the same helper as `calendarFollows` and add its test case (`app/backend/internal/discover/calendar_waiting.go`, `calendar_privacy_test.go`). Verify: `(go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate)` prints `ok`.
- [ ] T042 Add `TestProfileBlocksShape` for one row per title and day, the limits of 30 and 2, the 30 day window, "Ahead of you" and the counts that need an opened part, with a case where a person taken over with only Viewing activity on shows no title on `/api/v1/profiles/{handle}`, and wire `ListDownload` on the page (`app/backend/internal/profiles/public_test.go`, `app/frontend/src/lib/profiles/PublicProfile.svelte`). Verify: `(go test ./app/backend/internal/profiles -run TestProfileBlocksShape)` prints `ok`.
- [ ] T043 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T044 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T047 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'api/v1/profiles' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T048 Leave plays with a zero `WatchedAt` out of every day and feed row and test it (`app/backend/internal/profiles`). Verify: `(go test ./app/backend/internal/profiles -run TestPublicUndated)` prints `ok`.
- [ ] T051 CLI for the changed answer (shared decision 136): the Calendar rows gains `followers_hidden`. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/features_test.go`). Verify: `rg -n 'followers_hidden' fork/holyarrs-cli/features_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T026 Run the profiles read tests. Verify: `(go test ./app/backend/internal/profiles -run 'TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused')` prints `ok` for the profiles package.
- [ ] T027 Run the Calendar privacy test. Verify: `(go test ./app/backend/internal/discover -run TestCalendarFollowerHiddenWhenPrivate)` prints `ok` for the discover package.
- [ ] T028 Run the account scope and plugin closed tests. Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok` for the accounts package.
- [ ] T029 Run the route, part and OpenAPI tests. Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok` for the cmd package.
- [ ] T030 Run the structure check with its build tag. Verify: `(go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` for the structurecheck package.
- [ ] T031 Run frontend Svelte checks. Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T032 Run frontend unit and structure tests. Verify: `(npm --prefix app/frontend run test)` prints `ok` and exits 0.
- [ ] T033 Build the frontend from a path without spaces. Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T034 Run the profiles browser project. Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` passes and exits 0.
- [ ] T045 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T035 Run the design system check. Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T036 Run the skill citation checker self-test. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` prints `self-test: ok (8 cases)`.
- [ ] T037 Run the skill citation checker. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T038 Verify the profiles package makes no outbound call. Verify: `(rg -n 'core/outbound|http\.Client' app/backend/internal/profiles | wc -l | tr -d ' ')` prints `0`.
- [ ] T050 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] Same-server profiles show only opened parts with local overlap labels, Calendar hides private follower names, and every check in `tasks.md` passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-public-profiles/research/research.md`
- **Previous phase**: See `../003-visibility-settings-screen/spec.md`
- **Next phase**: See `../005-maker-pages/spec.md`
<!-- /ANCHOR:cross-refs -->

---

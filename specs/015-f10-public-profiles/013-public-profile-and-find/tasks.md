---
title: "Tasks: Phase 13: public-profile-and-find"
description: "Ordered tasks for the published profile read, Find people route, local overlap labels, hosted read messages, screens and docs, with a file path and a Verify command with expected output on every task. The phase is blocked until the owner decides on an online service."
trigger_phrases:
  - "public profile and find tasks"
  - "find people tasks"
  - "open a public profile tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 13: public-profile-and-find

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| P | Parallelizable, written in brackets in task lines |
| B | Blocked, written in brackets in task lines |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. `spec.md` declares no Watch Set, so tasks carry no verification fingerprint.

`P` is `app/backend/internal/profiles`. `F` is `app/frontend/src/lib/profiles`. `S` is `fork/sk-code--holyarrs`. `D` is `design-system`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T041 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the fork tables from phases 002, 006 and 010 exist (`app/backend/internal/core/database/migrations/fork`). Verify: `rg -n "CREATE TABLE public_profiles|CREATE TABLE public_profile_parts|CREATE TABLE public_list_audiences|CREATE TABLE public_copy|CREATE TABLE public_outbox" app/backend/internal/core/database/migrations/fork` prints five lines.
- [ ] T002 Confirm the phase 010 hosted client and phase 012 preview routes exist (`app/backend/internal/profiles/hosted_client.go`). Verify: `rg -n "profile-visibility/preview|profiles_service_installation_token|outbound.Begin" app/backend/internal/profiles` prints at least three lines.
- [ ] T003 Confirm the dependency folders for watched history, lists, ratings and profile readers exist (`specs/006-f01-watched-history/005-synced-join-and-dedupe/spec.md`, `specs/015-f10-public-profiles/002-visibility-settings-api/spec.md`, `specs/012-f07-personal-ratings/002-ratings-table-store/spec.md`, `specs/013-f08-personal-profile/007-profile-edit-view-api/spec.md`). Verify: `ls specs/006-f01-watched-history/005-synced-join-and-dedupe/spec.md specs/015-f10-public-profiles/002-visibility-settings-api/spec.md specs/012-f07-personal-ratings/002-ratings-table-store/spec.md specs/013-f08-personal-profile/007-profile-edit-view-api/spec.md` prints four paths.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add outbound directory and profile read messages to the hosted client, copying phase 010 registration and copy paths (`app/backend/internal/profiles/hosted_client.go`). Verify: `rg -n "readDirectory|readPublicProfile|/profiles/v1/directory|/profiles/v1/copies|outbound.Begin" app/backend/internal/profiles/hosted_client.go` prints at least five lines.
- [ ] T005 Read the people of this server live in the find and profile reads, and store nothing that comes from the service (`app/backend/internal/profiles/store_visibility.go`, `public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestFindPeopleWithoutService|TestRemoteProfileIsNotStored')` prints `ok`.
- [ ] T006 Add the published profile view and local overlap counts to the visibility store. Read a person of this server live with `PartVisible`, hidden titles and the delay of a day, give a cover only with both `profile` and `favourites` visible, and put `kind` on lists (`app/backend/internal/profiles/store_visibility.go`). Verify: `rg -n "publicProfileView|localOverlap|in_common_count|both_love_count|on_your_server_count|title_follows" app/backend/internal/profiles/store_visibility.go` prints at least six lines.
- [ ] T007 Extend the profile read handler and add the find handler with Kid and feature switch checks (`app/backend/internal/profiles/routes_public.go`). Verify: `rg -n "getPublicProfile|findPeople|feature_off|MaxRating|next_cursor" app/backend/internal/profiles/routes_public.go` prints at least five lines.
- [ ] T008 Run or extend the existing privacy tests in their owning files (`visibility_test.go`, `follow_test.go`, `publish_test.go`, `public_test.go`) and add only genuinely new test names in `public_test.go` for profile reads, phase 004 field names, hidden name and avatar without an opened profile part, find ranking, local labels, outbound reads and every privacy rule against an `httptest` stand-in (`app/backend/internal/profiles/`). Verify: `(go test ./app/backend/internal/profiles -run 'TestFindPeopleComputesOverlapLocally|TestCommonTasteLabelsAreLocal|TestListOverlapNotReportedToMaker|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestPublishedProfileWithoutProfilePartHidesNameAndAvatar|TestKidViewerIsRefused|TestPublicReadUsesOutboundOnly|TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicTimestampIsDayAndOneDayDelayed|TestNeverSentFields|TestNoCommentsReactionsOrLikes|TestSuggestedHandleDoesNotContainRealName' -count=1)` exits 0.
- [ ] T009 Add the find route permission, read scope and plugin closed entry in the accounts files (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -n "GET /api/v1/profiles/find|NeedSignedIn|ReadRoutes" app/backend/internal/accounts/scopes_profiles.go` prints at least three lines and `rg -q 'GET /api/v1/profiles/find' app/backend/internal/accounts/plugin_scopes.json && echo closed` prints `closed`.
- [ ] T010 Add route owner rows for find and profile reads in the parts table (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n "GET /api/v1/profiles/find|GET /api/v1/profiles/\\{handle\\}" app/backend/internal/core/parts/table_fork.go` prints two lines.
- [ ] T011 Extend the phase 004 profile types with `user_id`, `follow_state`, `published`, `source`, `updated_on`, `next_cursor` and `in_common` counts, and add find row and answer types (`app/frontend/src/lib/profiles/types.ts`). Verify: `rg -n "FindRow|FindAnswer|PublicProfile|InCommon|ProfileList|OverlapCounts" app/frontend/src/lib/profiles/types.ts` prints at least five lines.
- [ ] T012 Add `findPeople(q, limit, cursor)` and extend phase 004's `getProfile(handle, limit?, cursor?)` call in the profiles API file without a second profile wrapper (`app/frontend/src/lib/profiles/api.ts`). Verify: `rg -n "findPeople|getProfile|/profiles/find|/profiles/" app/frontend/src/lib/profiles/api.ts` prints at least four lines.
- [ ] T013 Create the Find people part with search, rows, overlap line, local count and follow slot (`app/frontend/src/lib/profiles/FindPeople.svelte`). Verify: `rg -n "PageHeader|Field|Avatar|PersonFollowButton|EmptyState|LoadError|findPeople" app/frontend/src/lib/profiles/FindPeople.svelte` prints at least seven lines.
- [ ] T014 Extend the public profile part with opened parts, overlap labels, local tags and not found state, keeping phase 004 props `profile`, `loading`, `notFound` and `error` and loading no data itself, naming a Watchlist with the message key and filling missing names and posters with `resolveListDisplay` (`app/frontend/src/lib/profiles/PublicProfile.svelte`). Verify: `rg -n "ProfileHeader|overlap|inCommonWithYou|similarTaste|onYourServer|recentlyWatched|EmptyState|notFound" app/frontend/src/lib/profiles/PublicProfile.svelte` prints at least seven lines.
- [ ] T015 Extend the profile header with optional `published`, `updatedOn` and `followSlot`, keeping phase 004's `profile` prop that supplies cover and visible part chips (`app/frontend/src/lib/profiles/ProfileHeader.svelte`). Verify: `rg -n "published|Badge|@|updatedOn|followSlot|visible_parts|cover" app/frontend/src/lib/profiles/ProfileHeader.svelte` prints at least four lines.
- [ ] T016 Export the find and public profile parts, types and actions from the profiles module and keep the `getProfile` export name (`app/frontend/src/lib/profiles/index.ts`). Verify: `rg -n "FindPeople|PublicProfile|ProfileHeader|findPeople|getProfile|FindAnswer" app/frontend/src/lib/profiles/index.ts` prints at least five lines.
- [ ] T017 Create the Find people route page (`app/frontend/src/routes/profiles/find/+page.svelte`). Verify: `rg -n "FindPeople|PageHeader|profiles.find" app/frontend/src/routes/profiles/find/+page.svelte` prints at least two lines.
- [ ] T018 Update the profile route page to call `getProfile(handle, limit?, cursor?)` and pass the loaded profile and state props to `PublicProfile` (`app/frontend/src/routes/profiles/[handle]/+page.svelte`). Verify: `rg -n "PublicProfile|getProfile|page.params.handle|notFound" 'app/frontend/src/routes/profiles/[handle]/+page.svelte'` prints at least two lines.
- [ ] T019 Turn on the "Find people" tab on the profile and Following pages (`app/frontend/src/routes/profile/+page.svelte`, `app/frontend/src/routes/profiles/following/+page.svelte`). Verify: `(rg -c 'showFind' app/frontend/src/routes/profiles/following/+page.svelte)` prints a number of 1 or more.
- [ ] T020 Add the browser case for every text and control of `s-find` (`app/tests/profiles/public-profile.spec.ts`). Verify: `(rg -c 'find people matches the picture' app/tests/profiles/public-profile.spec.ts)` prints `1`.
- [ ] T021 Map `/profiles/find` to the profiles module in the frontend structure graph (`app/frontend/src/structure-graph.ts`). Verify: `rg -n "profiles|profiles/find|routes\\\\/profiles" app/frontend/src/structure-graph.ts` prints at least two lines.
- [ ] T022 Add the find and public profile words to the profiles message file (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -n "profiles\\.find\\.|profiles\\.publicProfile\\." app/frontend/src/lib/core/i18n/messages/en/profiles.json` prints at least ten lines.
- [ ] T023 Confirm no menu file changed (`app/frontend/src/routes/(frame)`). Verify: `(git status --porcelain -- 'app/frontend/src/routes/(frame)/nav.ts' app/tests/whole-app/appframe.spec.ts | wc -l | tr -d ' ')` prints `0`.
- [ ] T024 Update the phone audit list with the find page and keep the dynamic profile route left out with a reason (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "/profiles/find|/profiles/\\[handle\\]" app/tests/whole-app/phone-audit.spec.ts` prints two lines.
- [ ] T025 Add browser tests for published profile parts, overlap labels, hidden name and avatar when profile part is closed, find rows, Kid refusal and no social controls (`app/tests/profiles/public-profile.spec.ts`). Verify: `rg -n "published profile shows opened parts and local overlap labels|published profile hides name and avatar without profile part|find people ranks by local overlap|find people hides for a Kid|public profile has no comments reactions or likes" app/tests/profiles/public-profile.spec.ts` prints at least five lines.
- [ ] T026 Regenerate OpenAPI, the route table snapshot, the JSON key snapshot and the API route docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`). Verify: `(go generate ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck -update && go run ./app/backend/tools/apidoc)` exits 0 and `rg -n "profiles/find" docs/dev/api-routes.md` prints at least one line.
- [ ] T027 Create the design system folder, pictures and `pages.json` entry of `/profiles/find` as topic 002 describes, update the profile page docs, screenshots and registries and the code skill recipe and references for the find route, overlap rule and browser checks (`design-system/pages`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T035 Add the screen owner row for `/profiles/find` (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T036 Add the order, search rules and states of Find people from `plan.md` with `TestFindSearchSeesOnlyOpenNames` (`app/backend/internal/profiles/public_test.go`, `app/frontend/src/lib/profiles/FindPeople.svelte`). Verify: `(go test ./app/backend/internal/profiles -run TestFindSearchSeesOnlyOpenNames)` prints `ok`.
- [ ] T037 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T038 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T040 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'profiles/find' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T043 CLI for the changed answer (shared decision 136): GET /api/v1/profiles/{handle} gains `published`, `source`, `updated_on`, `next_cursor` and `in_common`. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/features_test.go`). Verify: `rg -n 'updated_on' fork/holyarrs-cli/features_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T028 Run the Go profiles tests, including every privacy rule test (`app/backend/internal/profiles`). Verify: `(go test ./app/backend/internal/profiles -run 'TestFindPeopleComputesOverlapLocally|TestCommonTasteLabelsAreLocal|TestListOverlapNotReportedToMaker|TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap|TestKidViewerIsRefused|TestPublicReadUsesOutboundOnly|TestPrivateProfileIsUnsearchableAndUnpublished|TestPublicTimestampIsDayAndOneDayDelayed|TestNeverSentFields|TestNoCommentsReactionsOrLikes|TestSuggestedHandleDoesNotContainRealName|TestProfileDefaultsToPrivate|TestOwnerFeatureSwitchOff' -count=1)` exits 0.
- [ ] T029 Run accounts scope and plugin closed tests, OpenAPI and part tests, and structure checks (`app/backend`). Verify: `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0.
- [ ] T030 Run frontend check, lint, unit tests, build and the profiles browser project (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and the build prints `word check: clean`.
- [ ] T031 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T039 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T032 Run the design system check and citation checker (`fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T033 Confirm this phase added no migration and did not edit the title page (`app/backend/internal/core/database/migrations`, `app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `git diff --name-only -- app/backend/internal/core/database/migrations app/frontend/src/lib/discover/TitlePage.svelte` prints nothing.
- [ ] T034 Run the spec validator and template text check (`specs/015-f10-public-profiles/013-public-profile-and-find/spec.md`). Verify: `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/015-f10-public-profiles/013-public-profile-and-find --strict` prints `RESULT: PASSED`.
- [ ] T042 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/profiles -count=1)` exits 0 and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../012-profile-preview/`
- **Successor**: None
- **Shared decisions**: `../../context/decisions/shared-decisions.md`
- **Review notes**: `../../context/decisions/review-notes.md`
- **Design system**: `specs/002-holyarrs-design-system/`
- **Code skill**: `specs/001-holyarrs-code-skill/`
<!-- /ANCHOR:cross-refs -->

---

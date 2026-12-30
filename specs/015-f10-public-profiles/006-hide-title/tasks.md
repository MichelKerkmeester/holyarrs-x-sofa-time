---
title: "Tasks: Hide a title"
description: "Ordered build tasks for hidden-title storage, routes, shared filters, mediaservers hook, title page button, tests, design-system page and code skill updates."
trigger_phrases:
  - "hide title tasks"
  - "phase 6 hide title tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Hide a title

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Paths are from the root of the repository, and every command runs there.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T043 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the hidden-title route and button are absent today (`app`). Verify: `rg -n "hidden-titles|HideTitleButton" app || echo "no hidden-titles route or button"` prints `no hidden-titles route or button`.
- [ ] T002 Confirm the phase 002 table and visibility routes exist before editing (`app/backend/internal/core/database/migrations/fork`). Verify: `rg -l 'public_profile_hidden_titles' app/backend/internal/core/database/migrations/fork | wc -l` prints `1`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add hidden-title store queries and other-person key lookup (`app/backend/internal/profiles/store_visibility.go`). Verify: `rg -q 'ListHiddenTitles' app/backend/internal/profiles/store_visibility.go && echo present` prints `present`.
- [ ] T004 Add validation, hidden-title filter and shared privacy helpers with the `QueueRefresh` seam (`app/backend/internal/profiles/service.go`). Verify: `rg -q 'func PublicDay' app/backend/internal/profiles/service.go && echo present` prints `present`.
- [ ] T005 Add GET, PUT and DELETE handlers with Kid 403 and feature-switch checks (`app/backend/internal/profiles/routes_visibility.go`). Verify: `rg -q 'hidden-titles' app/backend/internal/profiles/routes_visibility.go && echo present` prints `present`.
- [ ] T006 Add the hidden-title route permissions, read scope and plugin closed entries (`app/backend/internal/accounts/scopes_profiles.go`, `app/backend/internal/accounts/plugin_scopes.json`). Verify: `rg -q 'hidden-titles' app/backend/internal/accounts/scopes_profiles.go && rg -q 'hidden-titles' app/backend/internal/accounts/plugin_scopes.json && echo present` prints `present`.
- [ ] T007 Add Core part owners for the three hidden-title routes (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -c 'hidden-titles' app/backend/internal/core/parts/table_fork.go` prints `3`.
- [ ] T008 Add the watch-history-off hook registry (`app/backend/internal/mediaservers/store_watch.go`). Verify: `rg -q 'SetWatchHistoryOffHook' app/backend/internal/mediaservers/store_watch.go && echo present` prints `present`.
- [ ] T009 Run the registered watch-history-off hook after the off setting commits (`app/backend/internal/mediaservers/routes_watch.go`). Verify: `rg -q 'runWatchHistoryOffHooks' app/backend/internal/mediaservers/routes_watch.go && echo present` prints `present`.
- [ ] T010 Add hidden-title and privacy tests in the profiles package (`app/backend/internal/profiles/public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestHiddenTitle')` prints `ok`.
- [ ] T011 Refresh route table, JSON key snapshot, OpenAPI file and API route doc (`app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `app/backend/cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md`). Verify: `(go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` prints `ok`.
- [ ] T012 Add hidden-title API calls and state refresh (`app/frontend/src/lib/profiles/api.ts`, `app/frontend/src/lib/profiles/types.ts`, `app/frontend/src/lib/profiles/visibility.svelte.ts`). Verify: `rg -q 'hidden-titles' app/frontend/src/lib/profiles/api.ts && echo present` prints `present`.
- [ ] T013 Create the hide and show button component (`app/frontend/src/lib/profiles/HideTitleButton.svelte`). Verify: `test -f app/frontend/src/lib/profiles/HideTitleButton.svelte && echo present` prints `present`.
- [ ] T014 Export the button and hidden-title types from the profiles module (`app/frontend/src/lib/profiles/index.ts`). Verify: `rg -q 'HideTitleButton' app/frontend/src/lib/profiles/index.ts && echo present` prints `present`.
- [ ] T015 Pass the title key and render the button in the named `titleActions` place without editing `TitlePage.svelte` (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`). Verify: `rg -q 'HideTitleButton' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && rg -q 'titleActions' 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' && git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte | wc -l | tr -d ' '` prints `0`.
- [ ] T016 Add English hidden-title strings under `profiles.hideTitle.*` (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -q '"profiles\.hideTitle' app/frontend/src/lib/core/i18n/messages/en/profiles.json && echo present` prints `present`.
- [ ] T017 Extend the phones audit and add the hide and show browser test (`app/tests/whole-app/phone-audit.spec.ts`, `app/tests/profiles/public-profile.spec.ts`). Verify: `test -f app/tests/profiles/public-profile.spec.ts && echo present` prints `present`.
- [ ] T018 Update the design-system title page doc and pictures and update the code skill page recipe and references (`design-system/pages/title/[kind]/[tmdb]/README.md`, `design-system/pages/title/[kind]/[tmdb]/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T024 Add the hidden-title callback on `mediafiles.Handlers`, call it for favourites, scores and the cover in `getProfileView`, filter the totals, days and scores functions by hidden titles and the delay of a day, wired from `cmd/holyarrs/routes.go` to `profiles.HiddenTitleKeys`, with tests in `routes_profile_view_test.go` and the other-person browser spec (`app/backend/internal/mediafiles/routes_profile_view.go`, `app/backend/internal/mediafiles/routes_profile_view_test.go`, `app/backend/cmd/holyarrs/routes.go`, `app/tests/profiles/other.spec.ts`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestProfileViewHides|TestProfileViewShowsNothingYoungerThanADay')` prints `ok`.
- [ ] T040 Give `TotalsOf` the hidden title keys to leave out before it sums, pass them in the wiring and nil from the own totals route, with `TestTotalsOfDropsHiddenTitles` (`app/backend/internal/mediaservers/routes_profile_totals.go`, `routes_profile_totals_test.go`, `app/backend/cmd/holyarrs/routes.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestTotalsOfDropsHiddenTitles|TestProfileTotals')` prints `ok`.
- [ ] T025 Pass the added title page snippets from the Library route component `LibraryTitlePage.svelte` too and test both addresses (`app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`). Verify: `(rg -c 'titleActions|titleExtras' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte')` prints a number of 1 or more.
- [ ] T026 Add the banner, the "Only you" chip and the hide item to the watched history page (`app/frontend/src/routes/settings/watched-history/+page.svelte`, `app/frontend/src/lib/mediafiles/HistoryDay.svelte`, `HistoryEntry.svelte`, `EntryMenu.svelte`). Verify: `(rg -c 'profiles.hideTitle' app/frontend/src/routes/settings/watched-history/+page.svelte)` prints a number of 1 or more.
- [ ] T027 Keep imported plays and removed titles in profile reads and test it (`app/backend/internal/profiles/service.go`, `public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestImportedAndRemovedStayOnProfile)` prints `ok`.
- [ ] T028 Leave out of the Calendar names a follower who hid the title or followed it less than a day ago, count that person in `followers_hidden` and test it (`app/backend/internal/discover/calendar.go`, `app/backend/internal/discover/calendar_privacy_test.go`). Verify: `(go test ./app/backend/internal/discover -run TestCalendarHiddenTitleFollowerNotNamed)` prints `ok`.
- [ ] T029 Add Undo, the failed state, the whole-show words, the one-call hidden-key reads and the browser cases `hide undo` and `hide a show from an episode row` (`app/tests/profiles/other.spec.ts`, `app/frontend/src/lib/profiles/HideTitleButton.svelte`, `app/backend/internal/discover/calendar_waiting.go`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T030 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T031 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T042 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'profile-visibility/hidden-titles' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T019 Verify hidden-title routes, validation, idempotence and filtering (`app/backend/internal/profiles/public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestHiddenTitle')` prints `ok`.
- [ ] T020 Verify the privacy rules and shared helpers (`app/backend/internal/profiles/public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused')` prints `ok`.
- [ ] T021 Verify mediaservers, mediafiles, accounts, route part owners and OpenAPI (`app/backend/internal/mediaservers`, `app/backend/internal/mediafiles`, `app/backend/internal/accounts`, `app/backend/cmd/holyarrs`). Verify: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/... && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated')` exits 0.
- [ ] T022 Verify structure checks, frontend checks, browser tests and phone audit (`app/backend/tools/structurecheck`, `app/frontend`, `app/tests`). Verify: `(go test -tags structure ./app/backend/tools/structurecheck && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T041 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T023 Verify the profiles browser project, phone audit, design-system page and skill checks (`app/tests/profiles/public-profile.spec.ts`, `design-system`, `fork/sk-code--holyarrs`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit && node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T044 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] Hidden-title routes, shared filter, hook, title page button, tests, design-system doc and code skill updates are complete and every Verify line passes
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Context decisions**: See `../../context/decisions/shared-decisions.md` and `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---

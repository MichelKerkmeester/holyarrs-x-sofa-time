---
title: "Tasks: Phase 3: own-profile-first-cut"
description: "Ordered tasks to build the signed-in person's /profile page, its navigation entries, tests, design system page doc and code skill updates."
trigger_phrases:
  - "own profile first cut tasks"
  - "holyarrs profile page tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: own-profile-first-cut

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker, written before the task id when a task can run beside others |
| `B` | Blocked marker, written before the task id when a task waits on another |

**Variables**: `F` is `app/frontend`. Run Verify commands from the root of the repository.

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared for this phase.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T040 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the design system and code skill scaffolds exist (`design-system/scripts/check.mjs`, `fork/sk-code--holyarrs/ROUTER.md`). Verify: `test -f design-system/scripts/check.mjs && test -f fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T002 Confirm `/profile` and its message file are absent and the layout has no `/profile` link (`app/frontend/src/routes`, `app/frontend/src/routes/+layout.svelte`). Verify: `(test ! -e app/frontend/src/routes/profile/+page.svelte && test ! -e app/frontend/src/lib/core/i18n/messages/en/profile.json && ! rg -q "href: '/profile'|to\\('/profile'\\)" 'app/frontend/src/routes/(frame)/nav.ts' app/frontend/src/routes/+layout.svelte && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the totals route with the rules in `plan.md`, register it, wire the title lookup and Kid functions (`app/backend/internal/mediaservers/routes_profile_totals.go`, `routes.go`, `app/backend/cmd/holyarrs/routes.go`), add `scopes_profile_totals.go`, `table_fork.go` and the closed plugin row, and regenerate the route files. Verify: `rg -n 'GET /api/v1/my/profile-totals' app/backend/tools/structurecheck/testdata/route-table.txt` prints one line.
- [ ] T004 Write the totals tests for own and imported plays with history off, season 0, rewatches, running time and a Kid (`app/backend/internal/mediaservers/routes_profile_totals_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestProfileTotals)` prints `ok`.
- [ ] T034 Write the totals read and time words with their unit test (`app/frontend/src/lib/profile/profile-totals.ts`, `profile-totals.test.ts`). Verify: `(npm --prefix app/frontend run test)` exits 0 with `profile-totals.test.ts` listed.
- [ ] T005 Write the current download state with `currentDownload`, `refreshProfileDownload` and `resetProfileDownload` (`app/frontend/src/lib/profile/profile-download.svelte.ts`). Verify: `rg -n 'export (const|function|async function) (profileDownload|currentDownload|refreshProfileDownload|resetProfileDownload)' app/frontend/src/lib/profile/profile-download.svelte.ts | wc -l | tr -d ' '` prints `4`.
- [ ] T006 Write the download helper unit test (`app/frontend/src/lib/profile/profile-download.test.ts`). Verify: `rg -n 'currentDownload|resetProfileDownload' app/frontend/src/lib/profile/profile-download.test.ts | wc -l | tr -d ' '` prints a count of `2` or more.
- [ ] T007 Export `nowPhases` from the downloads module index (`app/frontend/src/lib/downloads/index.ts`). Verify: `rg -n 'nowPhases' app/frontend/src/lib/downloads/index.ts | wc -l | tr -d ' '` prints `1`.
- [ ] T008 Write the English profile message file with the 27 keys in `plan.md` (`app/frontend/src/lib/core/i18n/messages/en/profile.json`). Verify: `(rg -c '"profile\.' app/frontend/src/lib/core/i18n/messages/en/profile.json)` prints `27`.
- [ ] T009 Add the `frame.nav.profile` key (`app/frontend/src/lib/core/i18n/messages/en/frame.json`). Verify: `rg -n '"frame.nav.profile": "Profile"' app/frontend/src/lib/core/i18n/messages/en/frame.json` prints one line.
- [ ] T010 Write `ProfileView` with identity, role line, bell and settings buttons, totals, total time, current download, privacy note, Still to rate link, empty states and the failed-read path from `plan.md` (`app/frontend/src/lib/profile/ProfileView.svelte`). Verify: `rg -n 'IconButton|Avatar|SettingsCard|EmptyState|refreshProfileDownload|profile\.still\.link' app/frontend/src/lib/profile/ProfileView.svelte | wc -l | tr -d ' '` prints a count of `6` or more.
- [ ] T035 Add the phone top bar, the skeletons, the totals retry, the 5 second download poll and the season line, with their browser cases (`app/frontend/src/lib/profile/ProfileView.svelte`, `app/tests/profile/profile.spec.ts`). Verify: `rg -q 'registerPageTopbar' app/frontend/src/lib/profile/ProfileView.svelte && rg -q 'pollVisible' app/frontend/src/lib/profile/ProfileView.svelte && echo ok` prints `ok`.
- [ ] T011 Write the profile module index (`app/frontend/src/lib/profile/index.ts`). Verify: `rg -n 'ProfileView|loadProfileTotals|currentDownload|profileDownload|refreshProfileDownload|resetProfileDownload' app/frontend/src/lib/profile/index.ts | wc -l | tr -d ' '` prints a count of `6` or more.
- [ ] T012 Write the thin profile page (`app/frontend/src/routes/profile/+page.svelte`). Verify: `rg -n "#lib/profile/index.ts|ProfileView" app/frontend/src/routes/profile/+page.svelte | wc -l | tr -d ' '` prints `2`.
- [ ] T013 Add `profile: 9` and the `/profile` route mapping (`app/frontend/src/structure-graph.ts`). Verify: `rg -n "profile: 9|routes\\\\/profile" app/frontend/src/structure-graph.ts | wc -l | tr -d ' '` prints `2`.
- [ ] T014 Add the Profile row under Your stuff after Calendar and before Requests (`app/frontend/src/routes/(frame)/nav.ts`). Verify: `rg -n "href: '/profile'" 'app/frontend/src/routes/(frame)/nav.ts'` prints one line.
- [ ] T015 Update the navigation unit test expected rows for the Profile row in the same order after Calendar and before Requests (`app/frontend/src/routes/(frame)/nav.test.ts`). Verify: `rg -n "'Profile'" 'app/frontend/src/routes/(frame)/nav.test.ts' | wc -l | tr -d ' '` prints a count of `2` or more.
- [ ] T016 Add the Profile item in the account menu and leave the phone tab bar and the menu sheet as they are, because the sheet already lists the nav row (`app/frontend/src/routes/+layout.svelte`). Verify: `rg -n "t\('frame.nav.profile'\)" app/frontend/src/routes/+layout.svelte | wc -l | tr -d ' '` prints `1`.
- [ ] T017 Add `/profile` as a Core screen owner (`app/backend/internal/core/parts/table_screens.go`). Verify: `rg -n '"/profile":\s*Core' app/backend/internal/core/parts/table_screens.go | wc -l | tr -d ' '` prints `1`.
- [ ] T018 Add the `profile` Playwright project with `testMatch: '**/profile/*.spec.ts'` and dependency `setup` (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'profile'" app/frontend/playwright.config.ts | wc -l | tr -d ' '` prints `1`.
- [ ] T019 Write the profile browser spec with navigation, identity, role line, buttons, totals, total time, download, privacy note, Still to rate link and empty states tests (`app/tests/profile/profile.spec.ts`). Verify: `rg -n 'test\(' app/tests/profile/profile.spec.ts | wc -l | tr -d ' '` prints a count of `5` or more.
- [ ] T020 Add `/profile` to the phone audit `pages` list (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "'/profile'" app/tests/whole-app/phone-audit.spec.ts | wc -l | tr -d ' '` prints `1`.
- [ ] T021 Confirm the waiting requests count in the app frame test is unchanged (`app/tests/whole-app/appframe.spec.ts`). Verify: `(git diff --name-only -- app/tests/whole-app/appframe.spec.ts | wc -l | tr -d ' ')` prints `0`.
- [ ] T022 Update the design system profile page doc, its screenshots, the page and picture manifests, the five general recipes and the three frontend references, each new rule with a source tag (`design-system/pages/profile/README.md`, `design-system/pages/profile/screenshots/`, `design-system/pages/pages.json`, `design-system/pictures.json`, `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md`, `fork/sk-code--holyarrs/recipes/frontend/add-a-module.md`, `fork/sk-code--holyarrs/recipes/frontend/add-messages.md`, `fork/sk-code--holyarrs/recipes/frontend/add-test.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `test -f design-system/pages/profile/README.md && rg -q '/profile' design-system/pages/pages.json && rg -q '/profile' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && echo ok` prints `ok`.
- [ ] T032 Add the Still to rate link from `GET /api/v1/my/ratings/still?limit=1` to the profile view, with the count only when `complete` is true and up to five new asks when not, and add the `profile.still.link` and `profile.still.count` keys (`app/frontend/src/lib/profile/ProfileView.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profile.json`). Verify: `rg -q 'profile.still.link' app/frontend/src/lib/profile/ProfileView.svelte && rg -q 'profile.still.count' app/frontend/src/lib/profile/ProfileView.svelte && rg -q '"profile.still.link"' app/frontend/src/lib/core/i18n/messages/en/profile.json && rg -q '"profile.still.count"' app/frontend/src/lib/core/i18n/messages/en/profile.json && echo ok` prints `ok`.
- [ ] T033 Extend the profile browser spec for the Still to rate link, its stubbed count, no number while `complete` is false, the `/profile/ratings` target and a failed read that hides the link (`app/tests/profile/profile.spec.ts`). Verify: `rg -q '/my/ratings/still' app/tests/profile/profile.spec.ts && rg -q '/profile/ratings' app/tests/profile/profile.spec.ts && echo ok` prints `ok`.
- [ ] T036 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T037 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T039 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/profile-totals' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T041 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T023 Build the web app from a path without spaces. Verify: `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
- [ ] T024 Run the Svelte type check. Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T025 Run the frontend lint. Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T026 Run the frontend unit tests including `nav.test.ts`, `profile-totals.test.ts` and `profile-download.test.ts`. Verify: `(npm --prefix app/frontend run test)` exits 0 with no failed test.
- [ ] T027 Run the profile browser project after the build. Verify: `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 and lists the profile tests as passed.
- [ ] T028 Run the phone audit including `/profile`. Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T029 Run the Go screen owner test and the structure check. Verify: `(go test ./app/backend/internal/core/parts/... && go test -tags structure ./app/backend/tools/structurecheck)` exits 0 and prints `ok`.
- [ ] T038 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T030 Run the design system check. Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T031 Run the code skill checks. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/profile` opens from the sidebar and the phone menu sheet and shows totals, total time, download and the empty states, with Kid totals filtered and all checks passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-personal-profile/research/research.md`
- **Next phase**: See `../004-favourites-api-store/spec.md`
<!-- /ANCHOR:cross-refs -->

---

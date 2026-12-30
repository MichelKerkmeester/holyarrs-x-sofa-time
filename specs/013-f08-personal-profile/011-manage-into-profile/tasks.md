---
title: "Tasks: Phase 11: manage-into-profile"
description: "Ordered tasks to move every phone Manage or More entry onto /profile, remove the tab and its sheet, update the frame tests, and refresh the design system profile page and code skill."
trigger_phrases:
  - "manage into profile tasks"
  - "move manage into profile tasks"
  - "profile manage tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: manage-into-profile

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

**Variables**: `F` is `app/frontend`. Rollback of every task is a revert of its commit. No data changes. Run Verify commands from the root of the repository.

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared for this phase.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T034 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the profile page, profile module, message file, `profile` Playwright project from phases 003 and 008 exist, `/watch` and `/lists` exist, and `ProfileManage` is absent (`app/frontend/src/routes/profile/+page.svelte`, `app/frontend/src/lib/profile/index.ts`, `app/frontend/src/routes/+layout.svelte`). Verify: `test -f app/frontend/src/routes/profile/+page.svelte && test -f app/frontend/src/lib/profile/index.ts && test -f app/frontend/src/lib/core/i18n/messages/en/profile.json && test ! -e app/frontend/src/lib/profile/ProfileManage.svelte && rg -q "'/watch'" 'app/frontend/src/routes/(frame)/nav.ts' && rg -q "'/lists'" 'app/frontend/src/routes/(frame)/nav.ts' && rg -q "frame\\.nav\\.manage" app/frontend/src/routes/+layout.svelte && echo ready` prints `ready`.
- [ ] T002 Confirm the design system profile page and the code skill routes reference exist (`design-system/pages/profile/README.md`, `design-system/pictures.json`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `test -f design-system/pages/profile/README.md && test -f design-system/pictures.json && test -f fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && echo ready` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T031 Add `ProfileShortcuts.svelte`, export it and render it under the header of `/profile` (`app/frontend/src/lib/profile/ProfileShortcuts.svelte`, `index.ts`, `routes/profile/+page.svelte`). Rollback: revert the commit. Verify: `rg -q 'ProfileShortcuts' app/frontend/src/routes/profile/+page.svelte && echo ok` prints `ok`.
- [ ] T003 Add the `PROFILE_PLACES` context symbol and its `ProfilePlaceSection` and `ProfilePlaces` types (`app/frontend/src/lib/profile/profile-manage.ts`). Verify: `rg -n 'export (const PROFILE_PLACES|type ProfilePlaceSection|type ProfilePlaces)' app/frontend/src/lib/profile/profile-manage.ts | wc -l | tr -d ' '` prints `3`.
- [ ] T004 Write `ProfileManage.svelte` with the section links, dot reasons, Recent alerts, Account and Support links, plugin pages, Appearance control, Switch account and Sign out buttons, hidden at 768 px and wider (`app/frontend/src/lib/profile/ProfileManage.svelte`). Verify: `rg -q 'PROFILE_PLACES' app/frontend/src/lib/profile/ProfileManage.svelte && rg -q 'SettingsCard' app/frontend/src/lib/profile/ProfileManage.svelte && rg -q 'SettingsLinks' app/frontend/src/lib/profile/ProfileManage.svelte && rg -q 'SegmentedControl' app/frontend/src/lib/profile/ProfileManage.svelte && rg -q 'DotList' app/frontend/src/lib/profile/ProfileManage.svelte && rg -q 'session.logout' app/frontend/src/lib/profile/ProfileManage.svelte && echo ok` prints `ok`.
- [ ] T005 Add the `profile.manage.title` and `profile.manage.note` keys to the profile messages (`app/frontend/src/lib/core/i18n/messages/en/profile.json`). Verify: `rg -q '"profile\.manage\.title"' app/frontend/src/lib/core/i18n/messages/en/profile.json && rg -q '"profile\.manage\.note"' app/frontend/src/lib/core/i18n/messages/en/profile.json && echo ok` prints `ok`.
- [ ] T006 Export `ProfileManage`, `PROFILE_PLACES` and the manage types from the profile module index (`app/frontend/src/lib/profile/index.ts`). Verify: `rg -q 'ProfileManage' app/frontend/src/lib/profile/index.ts && rg -q 'PROFILE_PLACES' app/frontend/src/lib/profile/index.ts && echo ok` prints `ok`.
- [ ] T007 Render `ProfileManage` below the existing profile content on `/profile` (`app/frontend/src/routes/profile/+page.svelte`). Verify: `rg -q '<ProfileManage' app/frontend/src/routes/profile/+page.svelte && echo ok` prints `ok`.
- [ ] T008 Set `PROFILE_PLACES` in the frame from the full `sections` list, remove the Manage or More tab, `moreOpen`, the sheet block, its CSS and unused imports, set the tabs Home, Watch, Lists, Calendar and Profile, keep `tabReasons` as the dot of the Profile tab and add the two-step buttons (`app/frontend/src/routes/+layout.svelte`). Verify: `rg -n 'PROFILE_PLACES' app/frontend/src/routes/+layout.svelte | wc -l | tr -d ' '` prints `2` and `! rg -q 'frame\.nav\.manage|frame\.layout\.more|moreOpen|#lib/ui/Sheet.svelte' app/frontend/src/routes/+layout.svelte && echo clean` prints `clean`.
- [ ] T009 Turn the phone tab bar into link tabs that still draw the dot and its attention words (`app/frontend/src/routes/(frame)/TabBar.svelte`). Verify: `(! rg -q '<button|onclick' 'app/frontend/src/routes/(frame)/TabBar.svelte' && rg -q 'tab\.dot' 'app/frontend/src/routes/(frame)/TabBar.svelte' && echo ok)` prints `ok`.
- [ ] T010 Update `openRequests` and `signOut` in the test helpers to open the Profile tab and use the links or buttons on `/profile` (`app/tests/helpers/helpers.ts`). Verify: `rg -n "getByRole\\('link', \\{ name: 'Profile' \\}\\)" app/tests/helpers/helpers.ts | wc -l | tr -d ' '` prints `2`.
- [ ] T011 Update the phone frame test to reach Downloads through the Profile tab and links and to assert the new phone tab bar (`app/tests/whole-app/phone.spec.ts`). Verify: `rg -q "name: 'Profile'" app/tests/whole-app/phone.spec.ts && echo ok` prints `ok`.
- [ ] T012 Remove the Manage sheet audit block and update the comment in the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `! rg -q 'Manage sheet|name: /\^Manage/' app/tests/whole-app/phone-audit.spec.ts && echo clean` prints `clean`.
- [ ] T013 Add the phone tab bar assertion for the five labels and that no Manage or More tab exists, without changing the count of waiting requests (`app/tests/whole-app/appframe.spec.ts`). Verify: `rg -q "name: 'Profile'" app/tests/whole-app/appframe.spec.ts && echo ok` prints `ok`.
- [ ] T014 Update the approver phone path to open Requests from `/profile` (`app/tests/requests/asking.spec.ts`). Verify: `! rg -q 'name: /\^Manage/' app/tests/requests/asking.spec.ts && rg -q "Profile" app/tests/requests/asking.spec.ts && echo ok` prints `ok`.
- [ ] T015 Update the phone path to Recent alerts to open it from `/profile` (`app/tests/requests/decisions.spec.ts`). Verify: `! rg -q 'Manage\\|More' app/tests/requests/decisions.spec.ts && rg -q 'Recent alerts' app/tests/requests/decisions.spec.ts && echo ok` prints `ok`.
- [ ] T016 Update the phone menu step to open the place list on `/profile` through the Profile tab (`app/tests/plugins/plugins.spec.ts`). Verify: `! rg -q 'name: /\^Manage/' app/tests/plugins/plugins.spec.ts && rg -q "name: 'Profile'" app/tests/plugins/plugins.spec.ts && echo ok` prints `ok`.
- [ ] T017 Write the phone Manage browser spec with parity for owner, approver, member and Kid, plugin section and page, two-tap links, Recent alerts, appearance, Switch account, Sign out, light and dark, no sideways scroll and `axe` (`app/tests/profile/manage.spec.ts`). Verify: `rg -n 'test\(' app/tests/profile/manage.spec.ts | wc -l | tr -d ' '` prints `5` or more.
- [ ] T018 Update the design system profile page doc, recapture the four profile pictures and update `pictures.json` (`design-system/pages/profile/README.md`, `design-system/pages/profile/screenshots/`, `design-system/pictures.json`). Verify: `rg -q 'ProfileManage' design-system/pages/profile/README.md && test "$(ls design-system/pages/profile/screenshots/*.png | wc -l | tr -d ' ')" = 4 && echo ok` prints `ok`.
- [ ] T019 Update the frontend routes reference of the code skill for the Manage block, `PROFILE_PLACES` and the phone tab bar rule, with a source tag (`fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -q 'PROFILE_PLACES' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && echo ok` prints `ok`.
- [ ] T032 Reach Requests through `/profile` where a spec pressed the Requests tab (`app/tests/music/music.spec.ts`, `shows/shows.spec.ts`, `requests/asking.spec.ts`). Rollback: revert the commit. Verify: `(! rg -q "nav.tabbar'\)\.getByRole\('link', \{ name: 'Requests'" app/tests && echo clean)` prints `clean`.
- [ ] T030 Add the browser cases for the tab dot and for a person who must set up two-step sign-in (`app/tests/profile/manage.spec.ts`). Verify: `rg -q 'mustTwoFactor|two-step' app/tests/profile/manage.spec.ts && echo ok` prints `ok`.
- [ ] T035 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T020 Build the web app from a path without spaces and run the word check (`app/frontend`). Verify: `npm --prefix app/frontend run build` prints `word check: clean` and exits 0.
- [ ] T021 Run the type check, lint and unit tests including navigation structure and UI usage checks (`app/frontend`). Verify: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test` exits 0.
- [ ] T022 Run the profile browser project so `manage.spec.ts` and the existing profile specs pass (`app/tests/profile`). Verify: `npm --prefix app/frontend run e2e -- --project=profile` exits 0 and lists `manage.spec.ts` as passed.
- [ ] T023 Run the updated phone, requests, appframe and accounts projects (`app/tests`). Verify: `npm --prefix app/frontend run e2e -- --project=phone && npm --prefix app/frontend run e2e -- --project=requests && npm --prefix app/frontend run e2e -- --project=appframe && npm --prefix app/frontend run e2e -- --project=accounts` exits 0.
- [ ] T024 Run the plugin browser project so the phone place list and pinned page steps pass (`app/tests/plugins/plugins.spec.ts`). Verify: `npm --prefix app/frontend run test:e2e:plugins` exits 0.
- [ ] T025 Run the phone audit so `/profile` and every page keep phone layout coverage with no Manage sheet step (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] T033 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T026 Run the design system check after the profile pictures and `pictures.json` update (`design-system`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [ ] T027 Run the code skill checks (`fork/sk-code--holyarrs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] At phone width the Profile tab opens `/profile`, the bar reads Home, Watch, Lists, Calendar, Profile, no Manage or More tab or sheet exists, and every former sheet entry is on `/profile` with the profile, phone, requests, appframe, accounts and plugin tests and the phone audit passing
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-personal-profile/research/research.md`
- **Predecessor**: See `../010-level-and-badges/spec.md`
<!-- /ANCHOR:cross-refs -->

---

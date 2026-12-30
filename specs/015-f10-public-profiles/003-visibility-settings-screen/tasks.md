---
title: "Tasks: Phase 3: visibility-settings-screen"
description: "Task Format: T### with optional marker, Description, file path. Verify: command prints expected output"
trigger_phrases:
  - "visibility settings screen tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: visibility-settings-screen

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

- [ ] T040 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the visibility API routes are present (`app/backend/internal/profiles/routes_visibility.go`). Verify: `(rg -c 'profile-visibility' app/backend/internal/profiles/routes_visibility.go)` prints `11` or more.
- [ ] T002 Confirm the design system check script is present (`design-system/scripts/check.mjs`). Verify: `(test -f design-system/scripts/check.mjs && echo present)` prints `present`.
- [ ] T003 Confirm the profiles frontend module and route are absent (`app/frontend/src`). Verify: `(test ! -d app/frontend/src/lib/profiles && test ! -d app/frontend/src/routes/settings/profile-visibility && echo absent)` prints `absent`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add the audience, part, visibility, list and owner switch types (`app/frontend/src/lib/profiles/types.ts`). Verify: `(rg -o "'(only_me|this_server|followers|everyone)'" app/frontend/src/lib/profiles/types.ts | sort -u | wc -l | tr -d ' ')` prints `4`.
- [ ] T005 Add the eleven typed API wrappers (`app/frontend/src/lib/profiles/api.ts`). Verify: `(rg -c 'profile-visibility' app/frontend/src/lib/profiles/api.ts)` prints `9` or more.
- [ ] T006 Add the runes state store with load, suggest, check, save, level, options, audience, owner switch, go private, show people and reset (`app/frontend/src/lib/profiles/visibility.svelte.ts`). Verify: `(rg -n 'export (const|async function|function).*?(loadVisibility|suggestHandle|checkHandle|saveHandle|setLevel|setOptions|setPartAudience|setListAudience|setOwnerSwitch|goPrivate|showPeople|resetVisibility)' app/frontend/src/lib/profiles/visibility.svelte.ts | wc -l | tr -d ' ')` prints `12`.
- [ ] T007 Add the four-choice audience picker (`app/frontend/src/lib/profiles/AudiencePicker.svelte`). Verify: `(rg -o "'only_me'|'this_server'|'followers'|'everyone'" app/frontend/src/lib/profiles/AudiencePicker.svelte | wc -l | tr -d ' ')` prints `4`.
- [ ] T008 Add the handle field with suggestion, refresh, validation, save and keep-private actions (`app/frontend/src/lib/profiles/HandleField.svelte`). Verify: `(test -f app/frontend/src/lib/profiles/HandleField.svelte && echo present)` prints `present`.
- [ ] T009 Add the level view with the three cards, private facts, operator warning, show-people switch and owner switch (`app/frontend/src/lib/profiles/VisibilityCard.svelte`). Verify: `(rg -q 'profiles.visibility.operatorNotice' app/frontend/src/lib/profiles/VisibilityCard.svelte && echo notice)` prints `notice`.
- [ ] T032 Add the public section with both switches, the part rows, lists sheet, bio and disabled publish button (`app/frontend/src/lib/profiles/PublicProfilePanel.svelte`). Verify: `(rg -o "profiles\.parts\.(profile|watched|ratings|favourites|lists|title_follows|totals)" app/frontend/src/lib/profiles/PublicProfilePanel.svelte | sort -u | wc -l | tr -d ' ')` prints `7`.
- [ ] T033 Add the "How others see you" card (`app/frontend/src/lib/profiles/ProfileCardPreview.svelte`). Verify: `(rg -c 'coverUrl|avatarUrl|handle' app/frontend/src/lib/profiles/ProfileCardPreview.svelte)` prints a number of `3` or more.
- [ ] T010 Add the module entry file exporting the screen parts, state and API (`app/frontend/src/lib/profiles/index.ts`). Verify: `(rg -n "VisibilityCard|HandleField|AudiencePicker|visibilityState" app/frontend/src/lib/profiles/index.ts | wc -l | tr -d ' ')` prints a number of `4` or more.
- [ ] T011 Add the thin route page with loading, private start, handle step, parts state, go-private confirmation, feature-off and Kid states (`app/frontend/src/routes/settings/profile-visibility/+page.svelte`). Verify: `(test -f app/frontend/src/routes/settings/profile-visibility/+page.svelte && echo present)` prints `present`.
- [ ] T012 Add the English message keys for settings, visibility including `profiles.visibility.operatorNotice`, handle, parts, audiences, lists, go private and errors (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `(node -e "const m=require('./app/frontend/src/lib/core/i18n/messages/en/profiles.json'); console.log(['profiles.settings.label','profiles.settings.about','profiles.visibility.private','profiles.visibility.operatorNotice','profiles.parts.profile'].every(k=>k in m)?'keys ok':'missing')")` prints `keys ok`.
- [ ] T013 Register the module at layer 10 and map the settings and profiles routes (`app/frontend/src/structure-graph.ts`). Verify: `(rg -n 'profiles: 10' app/frontend/src/structure-graph.ts)` prints one line.
- [ ] T014 Add the Profile visibility entry under the Profile settings group (`app/frontend/src/lib/core/settings.ts`). Verify: `(rg -n 'profile-visibility' app/frontend/src/lib/core/settings.ts)` prints one line.
- [ ] T015 Add the screen owner row as Core (`app/backend/internal/core/parts/table_screens.go`). Verify: `(rg -n '"/settings/profile-visibility"' app/backend/internal/core/parts/table_screens.go)` prints one line.
- [ ] T016 Add `/settings/profile-visibility` to the audited phone pages (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(rg -n "'/settings/profile-visibility'" app/tests/whole-app/phone-audit.spec.ts)` prints one line.
- [ ] T017 Add the `profiles` Playwright project matching `**/profiles/*.spec.ts` (`app/frontend/playwright.config.ts`). Verify: `(rg -n "name: 'profiles'" app/frontend/playwright.config.ts)` prints one line.
- [ ] T018 Write the visibility browser tests for level cards, operator database notice, both switches, handle dialog, parts, lists, go private, Kid notice, feature off and light and dark phone layout (`app/tests/profiles/visibility.spec.ts`). Verify: `(test -f app/tests/profiles/visibility.spec.ts && echo present)` prints `present`.
- [ ] T019 Add the design system page README, the four named PNG screenshots, page row and picture entries (`design-system/pages/settings/profile-visibility/README.md`, `screenshots/`, `pages/pages.json`, `pictures.json`). Verify: `(test -f design-system/pages/settings/profile-visibility/README.md && test -d design-system/pages/settings/profile-visibility/screenshots && echo present)` prints `present`.
- [ ] T020 Update the frontend route, testing and router skill files with the profile visibility screen rule (`fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`, `fork/sk-code--holyarrs/ROUTER.md`). Verify: `(rg -l 'profile-visibility' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md fork/sk-code--holyarrs/references/frontend/testing-and-checks.md | wc -l | tr -d ' ')` prints `2`.
- [ ] T036 Add the browser cases `failed save keeps the old choice`, `second tab`, handle `check` on typing, Lists sheet limits and the keyboard behaviour of the level cards from "Behaviour of the Controls" in `plan.md` (`app/tests/profiles/visibility.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T039 Change the toast after a saved score when others can see scores, with its message key and a test (`app/frontend/src/lib/requests/RatingSheet.svelte`, `ratings.test.ts`). Verify: `(cd app/frontend && npx vitest run ratings)` passes.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T021 Run Svelte type checks. Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T022 Run lint and the banned word check. Verify: `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T023 Run frontend unit and structure tests. Verify: `(npm --prefix app/frontend run test)` prints `ok` and exits 0.
- [ ] T024 Build the frontend from a path without spaces. Verify: `(npm --prefix app/frontend run build)` exits 0.
- [ ] T025 Run the profiles browser project. Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` passes and exits 0.
- [ ] T026 Run the phone audit. Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` passes and exits 0.
- [ ] T037 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T027 Run the design system check. Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T028 Run the skill citation checker self-test. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` prints `self-test: ok (8 cases)`.
- [ ] T029 Run the skill citation checker. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T031 Replace the switches that say what others see in the feature 8 Edit profile sheet with a link to `/settings/profile-visibility`, keep `saveProfileSettings` for the cover with the five stored booleans unchanged, and keep the edit spec on name, avatar and cover (`app/frontend/src/lib/profile/ProfileEdit.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profile.json`, `app/frontend/src/lib/profile/profile-settings.ts`, `app/frontend/src/lib/profile/profile-settings.test.ts`, `app/tests/profile/edit.spec.ts`). Verify: `(rg -q 'profile-visibility' app/frontend/src/lib/profile/ProfileEdit.svelte && rg -q 'saveProfileSettings' app/frontend/src/lib/profile/profile-settings.ts && echo link)` prints `link`.
- [ ] T034 Turn "Visible to" into a link to `/settings/profile-visibility`, take the chip and privacy note from the `watched` part and update the month browser spec (`app/frontend/src/lib/mediaservers/VisibleTo.svelte`, `app/frontend/src/lib/mediaservers/visibility.svelte.ts`, `app/frontend/src/lib/mediaservers/ViewingActivity.svelte`, `app/frontend/src/lib/core/i18n/messages/en/mediaservers.json`, `app/tests/mediaservers/month.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=month)` passes.
- [ ] T035 Replace the note on `/profile` with a line and a link to the new page (`app/frontend/src/lib/profile/ProfileView.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profile.json`, `app/tests/profile/profile.spec.ts`). Verify: `(! rg -q 'profile\.note\.private' app/frontend/src/lib/profile/ProfileView.svelte && echo gone)` prints `gone`.
- [ ] T038 Draw the Calendar line under the owner switch, also in the feature-off state, and add the browser case `owner switch says what happens to Calendar names` (`app/frontend/src/lib/profiles/VisibilityCard.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json`, `app/tests/profiles/visibility.spec.ts`). Verify: `(rg -q 'profiles.visibility.ownerSwitchCalendar' app/frontend/src/lib/profiles/VisibilityCard.svelte && npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T030 Verify the screen calls no preview, publish or hosted copy route. Verify: `(rg -n '/preview|/publish|public-copy' app/frontend/src/lib/profiles app/frontend/src/routes/settings/profile-visibility | wc -l | tr -d ' ')` prints `0`.
- [ ] T041 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/settings/profile-visibility` opens with the private start, shows every text of the four pictures, saves level, handle and audiences, goes back to private, passes the phone audit, and the design system page and skill references pass their checks
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Research**: See `../001-research-public-profiles/research/research.md`
- **Previous phase**: See `../002-visibility-settings-api/spec.md`
- **Next phase**: See `../004-same-server-profiles/spec.md`
<!-- /ANCHOR:cross-refs -->

---

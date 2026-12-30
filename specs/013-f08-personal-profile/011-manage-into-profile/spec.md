---
title: "Feature Specification: Phase 11: manage-into-profile"
description: "On a phone, most places sit behind a Manage or More tab that opens a sheet. This phase moves all of its entries onto /profile, removes the tab and its sheet, and sets the phone tabs to Home, Watch, Lists, Calendar and Profile without losing one entry."
trigger_phrases:
  - "manage into profile"
  - "move manage into profile"
  - "phone manage sheet to profile"
  - "phase 11 manage into profile"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 11: manage-into-profile

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 11 of 13 |
| **Predecessor** | 010-level-and-badges |
| **Successor** | 012-my-tv-shows-page |
| **Handoff Criteria** | At phone width the bar reads Home, Watch, Lists, Calendar, Profile. `/profile` holds Explore, Library, Search, Requests and every entry of the old sheet. `manage.spec.ts` and the updated frame tests pass, and the design system and code skill checks exit 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Personal profile specification.

**Scope Boundary**: Frontend only. Move the entries of the phone Manage or More sheet onto `/profile`, remove that tab and its sheet, set the phone tabs of shared decision 102, and update the tests, the design system profile page and the code skill. No backend route, table, migration, permission, scope or part owner changes.

**Dependencies**:
- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for `/profile`, `lib/profile/index.ts`, `messages/en/profile.json`, the `frame.nav.profile` key and the `profile` Playwright project.
- `specs/008-f03-up-next/002-up-next-backend/` and `003-watch-page-list-view/` for `/watch` and its nav row, and `specs/009-f04-watchlist-and-lists/006-lists-and-list-page/` for `/lists` and its nav row.
- Shared decision 102, the choice of the owner for the phone tabs. It settles decision 68, so nothing waits.
- `specs/013-f08-personal-profile/008-edit-profile-screen/` for the profile page layout and actions that `ProfileManage` follows.
- `specs/012-f07-personal-ratings/005-still-to-rate/` for the profile links and sections that stay above `ProfileManage`.
- `specs/002-holyarrs-design-system/` for the design system folder, the four page pictures, `pictures.json` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for the frontend references and the citation check of the code skill.
- `specs/context/decisions/shared-decisions.md` decision 31, the move of Manage into Profile, and decision 102, the phone tabs.

**Deliverables**:
- New `lib/profile/profile-manage.ts`, `lib/profile/ProfileManage.svelte` and `lib/profile/ProfileShortcuts.svelte`.
- Updated `lib/profile/index.ts`, `routes/profile/+page.svelte`, `routes/+layout.svelte`, `routes/(frame)/TabBar.svelte` and `messages/en/profile.json`.
- New `app/tests/profile/manage.spec.ts` and updated helper, phone, phone audit, frame, request and plugin specs.
- Updated design system profile page doc, four profile pictures and `pictures.json`, plus the frontend routes reference of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
On a phone, the Manage or More tab is the only way to reach most places in HolyArrs, recent alerts and the account actions, and it opens a sheet that repeats the whole menu. Shared decision 31 says the phone tab and its sheet go once every entry is on the profile page. Shared decision 102 says which tabs stay.

### Purpose
Move every entry of the phone Manage or More sheet onto `/profile`, set the phone tabs to Home, Watch, Lists, Calendar and Profile, and lose no entry and at most one tap.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n "frame\.nav\.manage|frame\.layout\.more" app/frontend/src/routes/+layout.svelte
ls app/frontend/src/lib/profile/ProfileManage.svelte 2>&1
rg -n "name: /\^Manage/|name: /\^\(More\|Manage\)/" app/tests -g '*.ts'
373:		list.push({ label: manager ? t('frame.nav.manage') : t('frame.layout.more'), icon: manager ? 'inbox' : 'more', current: elsewhere, dot: tabReasons.some((r) => r.tone === 'fail') ? 'bad' : tabReasons.length > 0, onclick: () => (moreOpen = true) });
686:	<Sheet bind:open={moreOpen} title={manager ? t('frame.nav.manage') : t('frame.layout.more')} size="sm">
ls: app/frontend/src/lib/profile/ProfileManage.svelte: No such file or directory
app/tests/helpers/helpers.ts:170:	await page.locator('.ui-tabbar').getByRole('button', { name: /^Manage/ }).click();
app/tests/helpers/helpers.ts:330:	await page.locator('.ui-tabbar').getByRole('button', { name: /^(More|Manage)/ }).click();
app/tests/requests/asking.spec.ts:140:	const tab = own.locator('nav.tabbar').getByRole('button', { name: /^Manage/ });
app/tests/plugins/plugins.spec.ts:1604:		const openMenu = async () => { if (phone) await page.getByRole('button', { name: /^Manage/ }).click(); };
app/tests/whole-app/phone.spec.ts:42:	await tabs.getByRole('button', { name: /^Manage/ }).click();
app/tests/whole-app/phone.spec.ts:45:	await expect(tabs.getByRole('button', { name: /^Manage/ })).toHaveClass(/active/);
app/tests/whole-app/phone.spec.ts:46:	await tabs.getByRole('button', { name: /^Manage/ }).click();
app/tests/whole-app/phone-audit.spec.ts:132:		await page.locator('nav.tabbar').getByRole('button', { name: /^Manage/ }).click();
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `lib/profile/profile-manage.ts` with the `PROFILE_PLACES` context symbol and its types, so `ProfileManage` lists every section from `buildNav`, including plugin sections and pinned plugin pages.
- Add `lib/profile/ProfileManage.svelte` and render it on `/profile` below the existing profile sections. It lists every former sheet entry for the signed-in person, adds rows for Library and Search, shows the red dot reasons when any, opens Recent alerts, shows the Account and Support links, plugin pages, the Appearance control, and the Switch account and Sign out buttons. Home and Requests are already rows of the menu sections.
- Set `PROFILE_PLACES` in `routes/+layout.svelte` from the full `sections` list. Remove the Manage or More tab, its sheet, `moreOpen` state and unused imports from that file.
- The phone bar is Home, Watch, Lists, Calendar and Profile for every signed-in person (shared decision 102). Explore, Library, Search and Requests leave the bar and stand on `/profile`. A tab whose part is off is left out. The Profile tab also shows the dot when a member has unread request news.
- Add `ProfileShortcuts.svelte`: at phone width, right under the profile header, four links `Explore`, `Library`, `Search` and `Requests`, so that the four places that left the bar need no scrolling. `Requests` shows only to a person who may ask, while its part is on, with its unread or waiting number.
- Keep the red dot: the Profile tab carries the same dot as the Manage tab did, from the same `tabReasons` list, with the screen reader words `frame.tabs.attention`. `routes/(frame)/TabBar.svelte` draws it on a link tab and drops its button branch.
- Keep `Switch account` and `Sign out` reachable on a phone for a person who must set up two-step sign-in. That person can open only `/account` (`pageAllowed` in `+layout.svelte`) and the top bar is hidden on a phone, so the layout draws the two buttons under the page while `session.s.mustTwoFactor` holds.
- Add `profile.manage.title` and `profile.manage.note` to `messages/en/profile.json` and export `ProfileManage` with its context types from `lib/profile/index.ts`.
- Add `app/tests/profile/manage.spec.ts` for phone width and update the helpers and specs that opened the Manage or More sheet.
- Update the design system profile page doc, recapture its four pictures and update `pictures.json`, and update the frontend routes reference of the code skill, in the same commit.

### Out of Scope
- Backend work of any kind. No route, table, migration, permission, scope, part owner or screen owner changes. `/profile` keeps its Core owner from phase 003.
- The desktop sidebar. Its Activity and System sections stay in `nav.ts` as today, so `nav.ts`, `nav.test.ts` and `AppShell.svelte` need no change even though the earlier phase list named them.
- The profile sections and menu rows owned by other phases, such as favourites, shows, Edit profile, level and badges, Still to rate, Up next, Lists, Your month and Following. They stay where those phases put them and appear in the list through `buildNav` when they exist.
- Account settings fields, language and start page. The Account link opens `/account` as before.
- Public or hosted profiles, following, and the online service. Those belong to topic 015.
- New shared UI parts or tokens. Use existing parts from `#lib/ui/` and existing tokens in `tokens.css`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/profile/profile-manage.ts` | Create | Context symbol `PROFILE_PLACES`, `ProfilePlaceSection` and `ProfilePlaces` types |
| `app/frontend/src/lib/profile/ProfileManage.svelte` | Create | Phone Manage block with all former sheet entries and actions |
| `app/frontend/src/lib/profile/ProfileShortcuts.svelte` | Create | Explore, Library, Search and Requests under the profile header on a phone |
| `app/frontend/src/lib/profile/index.ts` | Modify | Export `ProfileManage` and the manage context types |
| `app/frontend/src/routes/profile/+page.svelte` | Modify | Render `ProfileManage` below the profile sections |
| `app/frontend/src/routes/+layout.svelte` | Modify | Set `PROFILE_PLACES`, remove the Manage or More tab, `moreOpen` state and sheet, set the new tabs |
| `app/frontend/src/routes/(frame)/TabBar.svelte` | Modify | Link tabs only, with the dot marker on a link |
| `app/frontend/src/lib/core/i18n/messages/en/profile.json` | Modify | Add `profile.manage.title` and `profile.manage.note` |
| `app/tests/profile/manage.spec.ts` | Create | Phone browser tests for the Profile tab, entry parity and actions |
| `app/tests/helpers/helpers.ts` | Modify | `openRequests` and `signOut` use the Profile tab and page |
| `app/tests/whole-app/phone.spec.ts` | Modify | Reach Downloads through Profile and assert the new phone tab bar |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Remove the Manage sheet audit block |
| `app/tests/whole-app/appframe.spec.ts` | Modify | Assert the tab bar labels and that no Manage or More tab exists. The count of waiting requests stays |
| `app/tests/requests/asking.spec.ts` | Modify | Approver opens Requests from `/profile` on a phone |
| `app/tests/requests/decisions.spec.ts` | Modify | Open Recent alerts from `/profile` on a phone |
| `app/tests/plugins/plugins.spec.ts` | Modify | Phone menu is the place list on `/profile` instead of the Manage sheet |
| `app/tests/music/music.spec.ts` | Modify | Reach Requests on a phone through `/profile` |
| `app/tests/shows/shows.spec.ts` | Modify | Reach Requests on a phone through `/profile` |
| `design-system/pages/profile/README.md` | Modify | Document the Manage block and the phone tab bar change |
| `design-system/pages/profile/screenshots/` | Modify | Recapture the four profile page PNG pictures at desktop and phone width |
| `design-system/pictures.json` | Modify | Update the source and image hashes for the profile page pictures |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Record the phone tab bar rule and the Profile tab as the hub |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | At phone width there is no Manage or More button and no Manage sheet, and the bar reads Home, Watch, Lists, Calendar, Profile. | `manage.spec.ts` checks the five labels for an owner and a member and opens `/profile` from the bar. `rg -n 'frame\.nav\.manage' app/frontend/src/routes/+layout.svelte` and `rg -n 'moreOpen' app/frontend/src/routes/+layout.svelte` print no line. |
| REQ-002 | `ProfileManage` on `/profile` lists every entry that the phone Manage or More sheet held for that person. The entries are the full `sections` list from `buildNav`, including plugin sections and pinned plugin pages, then Library and Search, then Recent alerts, Account, Support when `session.can('manage_library')`, non-pinned plugin pages for non-owners, Appearance, Switch account and Sign out. Each row is a link to the same address as before. The Profile row itself is left out on this page. | `manage.spec.ts` checks the full label set for an owner, an approver, a member and a Kid, checks a plugin section heading and pinned page, and opens Home, Library, Search, Requests, Downloads and Account from `/profile`. |
| REQ-003 | The Appearance control on `/profile` is the existing `SegmentedControl` with Light, Dark and System, shows `theme.choice`, and calls `setTheme` when changed. | `manage.spec.ts` switches to Dark and back to Light on `/profile` and checks the theme changes for the page. |
| REQ-004 | Recent alerts opens the existing alerts panel. Switch account logs out and opens `/login`. Sign out logs out and shows `frame.layout.signedOut`, and a failed logout shows `frame.layout.signOutFail`. | `manage.spec.ts` opens Recent alerts, switches account and signs out from `/profile`. The updated `decisions.spec.ts` reaches Recent alerts from `/profile`. |
| REQ-005 | The tests and helpers that opened the Manage or More sheet use the Profile tab and the links or buttons on `/profile` instead. The phone audit no longer opens a Manage sheet. | `npm --prefix app/frontend run e2e -- --project=profile` and the phone, requests, appframe, accounts and plugins projects exit 0. `npm --prefix app/frontend run test:e2e:phone-audit` exits 0. |
| REQ-006 | Every former sheet entry and every tab that left the bar stays reachable in at most one more tap. Explore, Library, Search and Requests are visible on `/profile` without scrolling at 390 by 844. | `manage.spec.ts` taps Profile and then each of the four and Downloads, two taps each. |
| REQ-013 | Mockups approved: the owner approved the newest version of the mockups of this phase before a screen of it is built (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | The Profile tab shows the dot whenever the Manage tab would have, in the same colour, with the attention words for screen readers. | `manage.spec.ts` stubs a waiting decision and sees the dot and the words on the Profile tab, and a failed setting shows the red one. |
| REQ-011 | A person who must set up two-step sign-in can switch account and sign out on a phone. | `manage.spec.ts` signs in such a person at 390 wide on `/account`, sees both buttons and signs out. |
| REQ-007 | New text lives in `messages/en/profile.json` under `profile.manage.*`. Entry labels reuse the existing `frame.*` keys. The new values avoid banned words, em dashes and semicolons. | `rg -n '"profile\.manage\.title"' app/frontend/src/lib/core/i18n/messages/en/profile.json` prints one line and `rg -n '"profile\.manage\.note"' app/frontend/src/lib/core/i18n/messages/en/profile.json` prints one line. The frontend build prints `word check: clean`. |
| REQ-008 | The Manage block works in light and dark, on desktop and phone, and right to left. It is shown at phone width only, below 768 px, where the sidebar is hidden. It uses `SettingsCard`, `SettingsLinks`, `SegmentedControl`, `Button` and `DotList` from existing modules, existing tokens and logical CSS properties. No new token, shared part, route or table is added. | `manage.spec.ts` checks 390 wide with `noSidewaysScroll` and `axe`, and checks both themes. `npm --prefix app/frontend run test` passes `structure.test.ts` and `ui-usage.test.ts`. |
| REQ-012 | With a part off, its tab and its shortcut are left out and the other tabs keep their order. A person who may not ask sees three shortcuts. | `manage.spec.ts` stubs a part off and a person without the wishlist right. |
| REQ-009 | The design system profile page doc, its four PNG pictures and `pictures.json` and the frontend routes reference of the code skill update in the same commit as the screen. | `rg -q 'ProfileManage' design-system/pages/profile/README.md` prints one line, `node design-system/scripts/check.mjs` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`.
- **SC-002**: `(npm --prefix app/frontend run check)`, `lint` and `test` exit 0.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 and runs `manage.spec.ts`.
- **SC-004**: The phone, requests, appframe, accounts and plugins browser projects and the phone audit exit 0.
- **SC-005**: `(node design-system/scripts/check.mjs)` exits 0, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/013-f08-personal-profile/003-own-profile-first-cut/` for `/profile`, the message file and the `profile` Playwright project | The Manage block has no page to render in | Build phase 003 first. Recheck the tab list and page shell before editing. |
| Dependency | `specs/013-f08-personal-profile/008-edit-profile-screen/` and `specs/012-f07-personal-ratings/005-still-to-rate/` for the profile page sections and links | `ProfileManage` could shift or duplicate sections owned by those phases | Render `ProfileManage` as a new block after the existing profile content and change no section owned by them. |
| Dependency | `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` scaffolds | The doc, picture and citation commands fail before those folders exist | Run those topics first or concurrently. Recapture the profile pictures with the topic 002 capture script after the screen change. |
| Risk | Entries from the old sheet go missing, especially plugin sections that `SIDEBAR_ROWS` leaves out | A phone user loses a page or action | Pass the full `sections` list through a new `PROFILE_PLACES` context, not `SIDEBAR_ROWS`. Test owner, approver, member and Kid label sets and a plugin section heading. |
| Risk | Existing specs and helpers still click the Manage or More tab or its sheet | The frame, phone, request and plugin projects fail | Update the listed helpers and specs in the same commit and run every affected project. |
| Risk | The profile page becomes long on a phone and the new rows are too small to tap | The phone audit or axe fails | Use the shared link and button parts with their 48 px rows, keep the block flat with no folded rows, and run the audit at 360 and 390 wide. |
| Risk | A newer release moves the tab bar code or the phone sheet code | Rebase conflicts in `+layout.svelte` and `TabBar.svelte` | Keep each edit small. Rebase with `fork/repin.sh`, keep the newer release code and reapply the tabs and the dot, context line, sheet removal, two-step buttons and tab bar change. No generated API file changes because there is no route. |
| Risk | The new text uses a banned word such as Activity | The word check fails | Put only new words in `profile.manage.*` and reuse existing `frame.*` labels for menu entries. Run the build word check. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- What counts as an entry that stands under Manage? Decision: every row and action in the phone Manage or More sheet, which is all sidebar sections, plugin sections and pages, Recent alerts, Account, Support, Appearance, Switch account and Sign out. They move in the same order.
- Does the Profile tab replace Manage for members too? Decision: yes. The Manage or More tab and its sheet go for every signed-in person, so `ProfileManage` carries the account actions for members and managers in the same way.
- Which tabs stay on a phone? Decision of the owner (102): Home, Watch, Lists, Calendar and Profile.
- Does the desktop sidebar lose its Activity and System sections? Decision: no. Only the phone tab and its sheet go, as decision 31 says. `nav.ts` and `nav.test.ts` stay unchanged.
- Is `ProfileManage` shown on desktop? Decision: no. It is shown below 768 px only, where the sidebar and account footer are hidden. Desktop and tablet keep the sidebar and account menu.
<!-- /ANCHOR:questions -->

---

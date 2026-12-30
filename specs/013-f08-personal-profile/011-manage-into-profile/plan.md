---
title: "Implementation Plan: Phase 11: manage-into-profile"
description: "Move every entry of the phone Manage or More sheet onto /profile in a new ProfileManage component, pass the full navigation sections through a Svelte context, and remove the Manage or More tab and its sheet. Prove it with phone browser tests, the updated frame tests, the phone audit, the design system check and the code skill validator."
trigger_phrases:
  - "manage into profile plan"
  - "move manage sheet into profile"
  - "profile manage block plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: manage-into-profile

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 with runes, TypeScript 6 and Vite 8 in `app/frontend` |
| **Framework** | SvelteKit static app under the HolyArrs app frame |
| **Storage** | No new storage. No table, column or migration. Reads client stores already filled by the frame |
| **Testing** | Vitest unit tests, Playwright `profile`, `phone`, `requests`, `appframe`, `accounts` and plugin projects, the phone audit, the design system check and the code skill checks |

### Overview
Add `ProfileManage.svelte` under `lib/profile` and render it at the bottom of `/profile` at phone width. It reads the full navigation sections from a new `PROFILE_PLACES` context set by `routes/+layout.svelte`, then shows every former sheet entry and its actions. Add the four shortcuts under the header, remove the Manage or More tab and its sheet, set the phone tabs of shared decision 102, turn `TabBar.svelte` into links with the dot, update the tests that opened that sheet, and update the design system profile page and code skill in the same commit.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] Phase 003 `/profile`, `lib/profile/index.ts`, `messages/en/profile.json` and `frame.nav.profile` exist
- [ ] `/watch` and `/lists` of topics 008 and 009 exist
- [ ] Shared decision 102 is read: Home, Watch, Lists, Calendar, Profile
- [ ] Phase 008 edit controls and the Still to rate link from `012-f07-personal-ratings/005-still-to-rate` exist on `/profile`
- [ ] The design system profile page and the code skill routes reference exist from topics 001 and 002

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0
- [ ] `(npm --prefix app/frontend run check)`, `lint` and `test` exit 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 and runs `manage.spec.ts`
- [ ] The `phone`, `requests`, `appframe` and `accounts` projects and `npm --prefix app/frontend run test:e2e:plugins` exit 0
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other: thin SvelteKit page with a module-owned view and frame-provided context.

### Key Components
- **`lib/profile/profile-manage.ts`**: New file. Exports `ProfilePlaceSection` and `ProfilePlaces` types and the `PROFILE_PLACES` context symbol. `ProfilePlaceSection` is `{ id: string, label: string | null, items: { href: string, label: string, badge?: number, badgeLabel?: string }[] }`. `ProfilePlaces` is `() => ProfilePlaceSection[]`.
- **`lib/profile/ProfileManage.svelte`**: New component with no props. It reads `getContext<ProfilePlaces | undefined>(PROFILE_PLACES)` and renders the Manage block for phone widths. It is shown below 768 px with a local media query and hidden at 768 px and wider, where the desktop sidebar is shown.
- **`lib/profile/ProfileShortcuts.svelte`**: New component with no props, shown below 768 px under the profile header. Four equal links of at least 44 px in one row: `/explore` (`compass`), `/library` (`library`), `/search` (`search`) and `/requests` (`requests`). Labels are the existing `frame.nav.explore`, `frame.nav.library`, `frame.layout.search` and `frame.nav.requests`. Requests needs `session.can('wishlist')` and its part on, and draws the same number as its menu row. Explore is left out when its part is off.
- **`lib/profile/index.ts`**: Exports `ProfileManage`, `PROFILE_PLACES` and the manage types for the frame and the page.
- **`routes/profile/+page.svelte`**: Renders `ProfileShortcuts` under the header and `ProfileManage` below the existing profile content from phases 003, 005, 006, 008, 009, 010 and the Still to rate link from `012-f07-personal-ratings/005-still-to-rate`.
- **`routes/+layout.svelte`**: Sets `PROFILE_PLACES` beside the existing `SIDEBAR_ROWS` context from the full `sections` list. Removes the Manage or More tab push, `moreOpen`, `elsewhere`, the `Sheet` block, the `more-*` CSS and unused imports. `tabs` becomes `/`, `/watch`, `/lists`, `/calendar` and `/profile`, with the labels and icons of Home and of their nav rows, leaving out a tab whose part is off. The Profile tab is current on `/profile` and on every page that no other tab covers, as the Manage tab was. The Profile tab gets `dot` from `tabReasons`, as the Manage tab did, and also when a person who is not a manager has `inbox.unread` above 0. Draws `Switch account` and `Sign out` under the page below 768 pixels while `session.s.mustTwoFactor`, with the same handlers the sheet used. Keeps the account menu, the bell and `settingsReasons`.
- **`routes/(frame)/TabBar.svelte`**: `Tab` becomes `{ label: string, icon: IconName, href: string, current?: boolean, badge?: number, dot?: boolean | 'bad' }`. It renders links only, moves the `.dot` marker and the `frame.tabs.attention` words into the link branch and drops the button branch.
- **`messages/en/profile.json`**: Adds `profile.manage.title` and `profile.manage.note`. Entry labels reuse existing `frame.*` keys.

### Tables, routes, permissions and Kid rule

| Item | Value |
|------|-------|
| Tables and columns | None. This phase adds no table, column, index or migration. |
| Route methods | None added or changed. This phase adds no HTTP route and changes no backend file. |
| Request and answer fields | None new. `ProfileManage` reads client stores already loaded by the frame. `session.logout()` is the existing sign-out call used by Switch account and Sign out. The context carries section `id`, `label` and item `href`, `label`, optional `badge` and `badgeLabel`. `pagesNow.list` uses `plugin`, `id`, `title` and `pinned`. |
| Permission | No new permission. Every link opens an existing page that keeps its own permission. Support shows only when `session.can('manage_library')`. |
| Scope | No new API scope. |
| Part owner | No new route or part owner. `/profile` keeps its Core screen owner from phase 003 in `app/backend/internal/core/parts/table_screens.go`. |
| Kid rule | No new Kid check. The list reads `sections` built by `buildNav` in the frame with `kid: session.kid`, so Music and hidden parts stay out for a Kid. `ProfileManage` adds no backend read of its own. |

### What ProfileManage shows

In the same order as the old phone sheet:

1. `DotList` with the red dot reasons when there are any. Compute them with `dotReasons` from `#lib/alerts/index.ts` using `settingsNow` items when `session.can('settings')`, `decisions.count` from `#lib/downloads/index.ts`, `inbox.waiting` and `unseen` from `toasts.unseen()` in `#lib/core/toasts.svelte.ts`, and `manager` when `session.can('manage_library')`, `session.can('approve')` or `session.can('settings')`. The box is a card, as in the old sheet.
2. Every section from `PROFILE_PLACES` in order, with its heading when it has one. Each section lists its links with `SettingsLinks` from `#lib/ui/SettingsLinks.svelte` and each link uses `to(href)` from `#lib/core/paths.ts`. This includes plugin sections and pinned plugin pages that the `SIDEBAR_ROWS` context leaves out. It leaves out the row whose address is `/profile`, because that is the page itself. Each section heading is an `h2`, so a screen reader can jump between the groups. The block is in the page from the start and needs no request, so it has no loading or error state of its own and still works when the reads above it fail or the phone is offline.
3. A list with Library (`/library`, label `frame.nav.library`) and Search (`/search`, label `frame.layout.search`), which have no row in `buildNav`.
4. A Recent alerts button that sets `alertsPanel.open = true`, using `alertsPanel` from `#lib/core/toasts.svelte.ts`.
5. A You block: Account link to `/account` with `frame.layout.accountName`, Support link to `/health?tab=support` when `session.can('manage_library')`, non-pinned plugin pages for a non-owner from `pagesNow.list` with `refreshPluginPages()` state already loaded by the frame, the Appearance `SegmentedControl` bound to `theme.choice` with `setTheme` from `#lib/accounts/index.ts`, then Switch account and Sign out `Button`s.

Switch account and Sign out do the same as the old sheet. Switch account awaits `session.logout()`, pushes `frame.layout.signOutFail` on failure and calls `goto(to('/login'))`. Sign out awaits `session.logout()`, pushes `frame.layout.signedOut` on success and `frame.layout.signOutFail` on failure.

The one long list with group headings, account rows at the end, follows what hub tabs in other apps do (YouTube, You tab; Disney+, profile page). The decisions set the entries and the order.

Use `SettingsCard` for the outer block with the title and description from `profile.manage.*`. Use `SettingsLinks`, `SegmentedControl`, `Button`, `DotList` and `Icon` from existing shared modules. Use existing tokens and logical CSS properties only. No new token and no new `lib/ui` part.

### Upstream files edited and release-move conflicts

New files do not conflict on a release move: `lib/profile/profile-manage.ts`, `lib/profile/ProfileManage.svelte` and `app/tests/profile/manage.spec.ts`.

Edited upstream app files:
- `app/frontend/src/routes/+layout.svelte`
- `app/frontend/src/routes/(frame)/TabBar.svelte`
- `app/frontend/src/routes/profile/+page.svelte`
- `app/frontend/src/lib/profile/index.ts`
- `app/frontend/src/lib/core/i18n/messages/en/profile.json`
- `app/tests/helpers/helpers.ts`
- `app/tests/whole-app/phone.spec.ts`
- `app/tests/whole-app/phone-audit.spec.ts`
- `app/tests/whole-app/appframe.spec.ts`
- `app/tests/requests/asking.spec.ts`
- `app/tests/requests/decisions.spec.ts`
- `app/tests/plugins/plugins.spec.ts`
- `app/tests/music/music.spec.ts`
- `app/tests/shows/shows.spec.ts`

Edited design system and skill files:
- `design-system/pages/profile/README.md`
- `design-system/pages/profile/screenshots/`
- `design-system/pictures.json`
- `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`

Conflict rule on a move to a newer release: run `fork/repin.sh` as usual. If it reports a conflict, keep the newer release code, then reapply only this phase's small edits. In `+layout.svelte` keep the newer frame code, set the five tabs as this phase does, set `PROFILE_PLACES` from `sections`, and remove the Manage or More tab and sheet again. In `TabBar.svelte` keep the newer link rendering and reapply the dot. In `profile/+page.svelte` keep the newer sections and append `<ProfileManage />`. In the tests keep every newer case and change only the old Manage or More sheet steps to the Profile tab and `/profile` links. In `profile.json` keep both sides and add `profile.manage.*` once. Recapture the four profile pictures with the topic 002 tool and update `pictures.json` hashes. No generated API file changes because this phase adds no route.

### Existing files that stay unchanged

`routes/(frame)/nav.ts` and `routes/(frame)/nav.test.ts` keep the desktop sidebar sections and ordering. `AppShell.svelte` keeps its tab bar slot. `app/backend/internal/core/parts/table_screens.go` keeps the `/profile` Core owner from phase 003. No table, store, route, scope or plugin allowlist changes.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile` at phone width with the four shortcuts and the Manage block.
- The phone tab bar with Home, Watch, Lists, Calendar and Profile, with and without the red dot.
- `/profile` on desktop, to show that it stays as it was.
- States: owner, member, Kid, a part that is off, plugin pages, and a person who must still set up two-step sign-in.

Example screens, what to take from each:

- `context/inspiration/phone/Plex - Account - 02.webp`: every account entry in one list with icons.
- `context/inspiration/phone/Twitch - Settings - 01.webp`: grouped rows under the profile header.
- `context/inspiration/phone/HBO Max - Logging out - 01.webp`: Sign out at the end of the list.
- `context/inspiration/phone/Hulu - Logging out - 01.webp`: the dot on the profile tab and on its row.
- `context/inspiration/phone/YouTube - Settings - 01.webp`: shortcuts right under the name.
- `context/inspiration/phone/Spotify - Settings - 01.webp`: a short menu with a dot for news.
- `context/inspiration/phone/Goodreads - Settings - 01.webp`: a grid of places as a second choice.
- `context/inspiration/desktop/Deezer - Settings - 02.webp`: the same entries in a desktop menu.
- `context/inspiration/desktop/HBO Max - Logging out - 01.webp`: an account menu that stays on desktop.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the profile and skill scaffolds and the old Manage tab state. Implementation adds the context, the shortcuts, the Manage component, the message keys, the page and frame wiring, the link-only tab bar, the test updates, and the design system and code skill updates. Verification runs the build, type check, lint, unit tests, browser projects, phone audit, design system check and code skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run the frontend commands from the repository root on a clone path without spaces, as the review notes require. Run the build before `e2e` because the Playwright server serves `app/frontend/dist`.

1. `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
2. `(npm --prefix app/frontend run check)`, `lint` and `test` exit 0.
3. `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 and runs `manage.spec.ts`.
4. `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
5. The updated browser projects exit 0: `--project=phone`, `--project=requests`, `--project=appframe`, `--project=accounts`, `--project=music`, `--project=shows` and `npm --prefix app/frontend run test:e2e:plugins`.
6. `(node design-system/scripts/check.mjs)` exits 0.
7. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.

`manage.spec.ts` runs at 390 px wide. It checks that the tab bar has no Manage or More button and reads Home, Watch, Lists, Calendar, Profile (decision 102), that `/profile` lists every former sheet entry for an owner, an approver, a member and a Kid, that a plugin section heading and page show, that Explore, Library, Search, Downloads and Requests open in two taps, that Recent alerts opens the alerts dialog, that Appearance changes the theme, that Switch account opens `/login`, that Sign out ends the session, and that the page has no sideways scroll and passes `axe` in light and dark. The updated frame tests cover the phone tab bar, Downloads through Profile, the approver Requests path, Recent alerts from Profile and the plugin place list. The profile, phone and updated frame checks together prove no entry was lost.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for `/profile`, `lib/profile/index.ts`, `messages/en/profile.json` and the `profile` Playwright project.
- `specs/008-f03-up-next/003-watch-page-list-view/` for `/watch` and `specs/009-f04-watchlist-and-lists/006-lists-and-list-page/` for `/lists`.
- Shared decision 102.
- `specs/013-f08-personal-profile/008-edit-profile-screen/` for the profile page layout and edit actions.
- `specs/012-f07-personal-ratings/005-still-to-rate/` for the Still to rate link on `/profile`.
- `specs/002-holyarrs-design-system/` for `design-system/`, the profile page doc and pictures, `pictures.json` and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/` for `fork/sk-code--holyarrs/`, the local skill link and the citation check.
- Existing packages only. No new npm package, no new Go package, no new token and no new shared UI part.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the Manage block loses an entry, the Profile tab is missing on a phone, a frame or phone test cannot reach a former Manage or More entry, the word check fails on new messages, or the design system check or a code skill check rejects the updated docs. Revert the phase commit. That removes `profile-manage.ts`, `ProfileManage.svelte` and `manage.spec.ts`, removes the `profile.manage.*` keys, restores the Manage or More tab and its sheet in `+layout.svelte` and the old `TabBar.svelte`, restores the old helper and spec steps, and restores the design system profile doc, pictures, `pictures.json` and code skill files. No database or API change needs a rollback because this phase adds none.
<!-- /ANCHOR:rollback -->

---

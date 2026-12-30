---
title: "Implementation Plan: Phase 3: visibility-settings-screen"
description: "Add the profiles frontend module and the /settings/profile-visibility page with private start, handle, audience and go-private states. Register the route, project, phone audit, design system page and skill references, then prove it with frontend and browser tests."
trigger_phrases:
  - "visibility settings screen plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: visibility-settings-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript, Svelte 5 runes, SvelteKit routes |
| **Framework** | HolyArrs frontend with `#lib/ui` parts and `#lib/core` i18n and api client |
| **Storage** | None in the browser beyond the backend API from phase 002 |
| **Testing** | Vitest structure and unit tests, Playwright `profiles` project and phone audit, design system check |

### Overview
Create `app/frontend/src/lib/profiles/` with types, API wrappers, a runes state store and three screen parts. Add `src/routes/settings/profile-visibility/+page.svelte` and the settings entry, then register the module and screen in the graph, screen owner table, phone audit and a new Playwright `profiles` project. Prove it with check, lint, unit tests, build, browser tests, phone audit, design system check and skill checks.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/frontend/src/structure-graph.ts`: add `profiles: 10` to `LAYER` and add a `ROUTES` regex for `routes/settings/profile-visibility` and `routes/profiles` mapped to `profiles`.
- `app/frontend/src/lib/core/settings.ts`: add one section entry under the `profile` group with `href: '/settings/profile-visibility'`, `need: 'self'` and `profiles.settings.label` and `profiles.settings.about` message keys.
- `app/backend/internal/core/parts/table_screens.go`: add one row `"/settings/profile-visibility": Core` so `TestEveryScreenHasAPart` passes. This row is not in the short file list in `phases.json`, and the code test proves it is needed.
- `app/frontend/src/lib/profile/{ProfileEdit.svelte,ProfileView.svelte}` (made by feature 8) and `app/frontend/src/lib/mediaservers/{VisibleTo.svelte,visibility.svelte.ts,ViewingActivity.svelte}` (made by feature 9): the old choices become links to the new page.
- `app/frontend/playwright.config.ts`: add one `profiles` project with `testMatch: '**/profiles/*.spec.ts'` and dependency `setup`.
- `app/tests/whole-app/phone-audit.spec.ts`: add `'/settings/profile-visibility'` to the audited `pages` list.
- `design-system/pages/pages.json` and `design-system/pictures.json`: add the page and its screenshots. The design system folder is inside the fork, so a move to a newer release never touches it.

New files are the whole `src/lib/profiles/` module for this screen, the route page, `messages/en/profiles.json`, the Playwright spec and the design system page folder. The skill files live in `fork/sk-code--holyarrs/`, a folder that HolyArrs does not have, so a move to a new release does not collide with them.

On a move to a newer release, `fork/repin.sh` stops and names the edited files. Keep the upstream route map, settings list, screen owner map, phone audit list and Playwright project as they are. Reapply the one layer line, one route regex, one settings entry, one screen owner row, one page entry and one project entry. Keep both rows if upstream adds one in the same place. Regenerate screenshots with the design system capture script rather than merging pictures.

### Components and Message Files

| Component or file | Role |
|---|---|
| `src/lib/profiles/types.ts` | `Audience = 'only_me' | 'this_server' | 'followers' | 'everyone'`, `ProfilePart = 'profile' | 'watched' | 'ratings' | 'favourites' | 'lists' | 'title_follows' | 'totals'`, `Level = 'private' | 'server' | 'public'`, `ProfileVisibility`, `ListAudience`, `HandleSuggestion`, `OwnerSwitch` |
| `src/lib/profiles/api.ts` | `getVisibility()`, `suggestHandle()`, `checkHandle(handle)`, `putHandle(handle)`, `putLevel(level)`, `putOptions(options)`, `putPartAudience(part, audience)`, `putListAudience(listId, audience)`, `deleteVisibility()`, `getOwnerSwitch()`, `putOwnerSwitch(enabled)` using the `#lib/core/api.ts` client |
| `src/lib/profiles/visibility.svelte.ts` | Runes state `visibilityState` with `loading`, `error`, `featureOn`, `canPublish`, `isKid`, `enabled`, `handle`, `parts`, `lists`, `ownerSwitch`, `busy`, `errorCode`, `notice`, plus `loadVisibility()`, `suggestHandle()`, `checkHandle()`, `saveHandle()`, `setLevel()`, `setOptions()`, `setPartAudience()`, `setListAudience()`, `setOwnerSwitch()`, `goPrivate()`, `showPeople()` and `resetVisibility()` |
| `src/lib/profiles/AudiencePicker.svelte` | Props `value: Audience`, `label: string`, `disabled?: boolean`, `busy?: boolean`. Renders a `SegmentedControl` with four options in order Only me, This server, Followers, Everyone and emits `change` with the picked audience |
| `src/lib/profiles/HandleField.svelte` | Props `value: string`, `suggestion: string`, `busy: boolean`, `error: string`, `saved: boolean`. Shows the `@` prefix, a refresh suggestion button, a free mark only after a successful save, and emits `input`, `suggest` and `save` |
| `src/lib/profiles/VisibilityCard.svelte` | Props `visibility: ProfileVisibility`, `ownerSwitch: OwnerSwitch | null`, `busy: boolean`. Renders the three level cards, the private facts, the operator warning (`profiles.visibility.operatorNotice`), the "Show other people in HolyArrs" switch and, for the owner, "Allow profiles on this server". Emits `level` and `showPeople` |
| `src/lib/profiles/PublicProfilePanel.svelte` | Props `visibility: ProfileVisibility`, `busy: boolean`. The two switches, the part rows with `AudiencePicker` (`everyone` disabled at level `server`), the Lists row and its sheet (first the `lists` part picker, then one per list, choices wider than the part disabled), the bio field, the disabled publish button and the "Never public" line. A `watchlist` list shows `requests.personalLists.watchlist` |
| `src/lib/profiles/ProfileCardPreview.svelte` | Props `name: string`, `handle: string`, `avatarUrl: string | null`, `coverUrl: string | null`, `bio: string`, `lists: {name: string, count: number}[]`. Renders "How others see you" |
| `src/lib/profiles/index.ts` | Exports the types, API functions, state store and screen parts for the route page |
| `src/routes/settings/profile-visibility/+page.svelte` | Thin page. Calls `loadVisibility()` on mount. Shows `PageHeader`, `VisibilityCard`, `HandleField`, the go-back-private question with `ask()` or `Sheet`, the Kid notice and the feature-off `EmptyState` |
| `src/lib/core/i18n/messages/en/profiles.json` | English keys under `profiles.settings.*`, `profiles.visibility.*` (including `profiles.visibility.operatorNotice`), `profiles.handle.*`, `profiles.parts.*`, `profiles.audience.*`, `profiles.lists.*`, `profiles.goPrivate.*` and `profiles.errors.*` |

Shared parts reused from `#lib/ui`: `LoadError`, `Skeleton`, `PageHeader`, `SettingsCard`, `SettingsGroup`, `SettingRow`, `SegmentedControl`, `Field`, `Button`, `Sheet`, `ask()` of `ask.svelte.ts`, `Badge`, `EmptyState`, `Icon` and `Avatar`. Tokens come from `src/lib/core/tokens.css`. No new token name and no new file under `lib/core`.

### Screen Texts

Each text is one key in `profiles.json`. "Phone" marks what differs there.

| View | Texts and controls |
|---|---|
| `s-lvl` | Breadcrumb "Profile", title "Who can see you". Card "Private", badge "Default", "Nobody can find you. None of your data leaves your server." Card "This server only", "People you share this server with see the parts you choose. None of it leaves your server." Card "Public", "People elsewhere can find you. Every part still starts at Only me." Heading "What still works in private": "Track everything you watch", "Open public profiles and lists", "Keep your own lists and scores". Line "None of your data leaves your server now." Switch "Show other people in HolyArrs", "Off hides following, public lists and people everywhere" |
| `s-on` | Title "Make your profile public?" (phone page title "Public profile"). "Others can find you by @handle" / "They see a name, a picture and what you open next." "Your server stays private" / "Never shared: your library, downloads, requests, address, email or sign-in name." "You check it first" / "Every part starts at Only me, and you see your page before it goes public." Field "Your handle" with mark "Free". "A made-up handle keeps your real name out." "Publishing is not available yet." Buttons "Keep it private", "Continue" |
| `s-setp` | Title "Public profile". Switch "Public profile", "Goes public after you check it". Switch "Approve each follower", "People ask before they follow you". Group "Who can see it": "Name, picture and bio", "Part of every public profile", "Always shown". "Favourites", "Shows and movies with a heart". "Totals and level", "Episodes, movies and hours". "What you watched", "Title and day, a day later". "Scores", "Your scores on titles". "Shows you follow", "Followers see them in Calendar". "Lists", "You choose for each list", button "{n} of {m} public". Choices "Only me", "This server", "Followers", "Everyone". Card "How others see you". Button "Check and make public" (phone: eye button in the header). "Never public: your library, downloads and requests." |
| `s-off` | Title "Make your profile private again?". "Your public copy is deleted" / "Your page, lists and handle disappear from the HolyArrs service." "Following stops" / "Your followers lose access, and you stop following others." "Your own data stays" / "History, lists and scores on your server don't change." "Someone may have saved a picture of your page. We can't delete that." Buttons "Stay public", "Make private". At level `server` the title is the same, the buttons read "Keep sharing" and "Make private" and the first line says "Nothing on this server is shown to others any more" |

### Screen States

| State | What shows | API calls |
|---|---|---|
| Loading and error | Skeleton rows, then `LoadError` with Try again on a failed load | `GET /my/profile-visibility` |
| Private | `s-lvl` with Private selected, and for the owner the second switch | `GET /my/profile-visibility`, owner: `GET /settings/profile-visibility` |
| This server only | Card selected, the part rows below with `everyone` disabled | `PUT .../level`, `PUT .../parts/{part}`, `PUT .../lists/{list_id}`, `PUT .../options` |
| Handle dialog | `s-on` | `GET .../handle/suggestion`, `GET .../handle/check`, `PUT .../handle`, then `PUT .../level` with `public` |
| Public | `s-setp`, publish button disabled with "Not available yet" | as above |
| Go back to private | `s-off` | `DELETE /my/profile-visibility` |
| Feature off | `EmptyState` says the owner switched profiles off. No controls, the owner keeps the owner switch with its Calendar line | Any route answering 404 `feature_off` |
| Kid account | Notice that a Kid account cannot have a profile. No other control | `GET /my/profile-visibility` with `can_publish:false` |

Every state works in light and dark, desktop and phone, and right to left. CSS uses logical properties such as `margin-inline-start`, `padding-inline` and `inset-inline-end`. Motion respects `prefers-reduced-motion`.

### Behaviour of the Controls

| Control | Behaviour |
|---|---|
| Card "This server only" | From Private or Public it calls `PUT .../level` with `server` at once. From Public the server lowers every `everyone` choice, so a toast says "Choices for Everyone are now This server." |
| Card "Public" | From Private or This server it opens the handle step. Nothing is saved before "Continue". |
| Card "Private", "Public profile" switch off | Open the go-private dialog. The card and the switch keep their old state until `DELETE` answers 204. Closing the dialog changes nothing. |
| Switch "Allow profiles on this server" (owner) | Saves with `PUT /api/v1/settings/profile-visibility`. Under it, always drawn and set as its `aria-describedby`: "While this is on, the Calendar shows a follower's name only after that person shares 'Shows you follow'. While it is off, it shows names as before." Key `profiles.visibility.ownerSwitchCalendar`. The behaviour is that of `TitleFollowsVisible` (phase 004, shared decision 100). |
| Handle step | Opens with the saved handle, else with a suggestion. Typing calls `check` 400 ms after the last key, and only the answer for the current text is used. "Free" shows only then. "That handle is taken." or "Use 3 to 32 letters, numbers or hyphens. Your real name can't be in it." shows under the field. "New suggestion" (icon button with that name) fills a fresh one. "Continue" is disabled unless the text is free. If `PUT level` fails after `PUT handle` worked, the step stays open and "Continue" sends both again. |
| Audience picker | Saves at once. While it saves, all four segments are disabled. |
| Bio | A `textarea` with `maxlength=160`, saved with its own "Save" button that is enabled only when the text changed. Label "Bio". Unsaved text stays when another write redraws the page. |
| "n of m public" | n counts lists at `everyone`, m counts all own lists. At level `server` the button reads "n of m shared" and n counts lists not at Only me. With no list the row says "You have no lists yet" and has no button. |
| Lists sheet | Title "Who can see each list". One row per list with its own picker, in the order of the answer, scrolling inside the sheet. Choices wider than the `lists` part are disabled, with one line on top: "A list can't be wider than Lists. Change Lists first to open more." That line needs a picker for the `lists` part itself, so the sheet starts with the row "All lists, at most". |

The Lists sheet takes from Letterboxd (updating list visibility) a short choice made in place with one plain line about what it means.

**A control must never show a choice the server does not hold.** `SegmentedControl` sets its own `value` on a press (`lib/ui/SegmentedControl.svelte`, `pick`), and a native checkbox keeps its new tick. A failed write leaves the parent value unchanged, so the control would keep showing the wrong audience. `AudiencePicker` therefore binds a local value and sets it back to the server value after every write, and each switch sets `input.checked` back the same way.

A failed write shows the toast "Couldn't save. Nothing changed." with `toasts.push(..., 'fail')`. A 400 `level_private`, `public_required` or `audience_wider_than_part`, or a 404 for a list, means this page is stale: reload the visibility answer and show "This was changed somewhere else. Check your choices." The page also reloads when it becomes visible again (`visibilitychange`), so a second tab or a phone does not leave old choices on screen. While a reload runs, the old answer stays on screen.

A failed first load shows `LoadError` with `hasData={false}` and Try again, not an `EmptyState`. This also covers no connection.

### Layout, Keyboard and Screen Readers

- At level `private`: desktop has the three cards and the switches in the main column and "What still works in private" with the lock line in a right column. A phone stacks them in that order.
- At level `public` the cards stay on top, the public section follows, and the right column holds "How others see you", the publish button and "Never public". A phone puts the card after the part rows, and the publish button is the eye button in the header with the accessible name "Check and make public, not available yet".
- At level `server` the section has no "Public profile" switch, no publish button and no "Never public" line. It has "Approve each follower", the part rows and the preview card.
- Below 700 px each part row puts its picker under its text, four equal segments, as in the phone picture. At 360 px a label may wrap to two lines: pass `wrap` to `SegmentedControl` when the four words do not fit.
- The three cards are one `radiogroup` with the name "Who can see you". Arrow keys only move focus. Space or Enter chooses, because a choice saves or opens a dialog.
- Each picker's accessible name is its row title ("Favourites, who can see it"). Disabled publish has its reason "Publishing is not available yet." linked with `aria-describedby`.
- The handle step and both sheets use `Sheet` (full page on a phone for the handle step), trap focus, close with Escape and give focus back to the control that opened them. The go-private dialog puts first focus on "Stay public".

### Backend Contract Used by the Screen

| Call | Request | Answer |
|---|---|---|
| `GET /api/v1/my/profile-visibility` | none | `ProfileVisibility` from phase 002 |
| `GET /api/v1/my/profile-visibility/handle/suggestion` | none | `{"handle":"nightowl"}` |
| `GET /api/v1/my/profile-visibility/handle/check?handle=nightowl` | none | `{"handle":"nightowl","available":true,"code":""}` |
| `PUT /api/v1/my/profile-visibility/level` | `{"level":"server"}` | `ProfileVisibility` or 400 `bad_level` |
| `PUT /api/v1/my/profile-visibility/options` | `{"approve_followers":false,"show_people":true,"bio":""}` | `ProfileVisibility` or 400 `bad_bio` |
| `PUT /api/v1/my/profile-visibility/handle` | `{"handle":"nightowl"}` | `ProfileVisibility` or 400 `bad_handle` or 409 `handle_taken` |
| `PUT /api/v1/my/profile-visibility/parts/{part}` | `{"audience":"this_server"}` | `ProfileVisibility` or 400 `bad_part`, `bad_audience`, `level_private`, `public_required` |
| `PUT /api/v1/my/profile-visibility/lists/{list_id}` | `{"audience":"this_server"}` | `ProfileVisibility` or 404 for an unowned list or 400 `audience_wider_than_part` when wider than the `lists` part |
| `DELETE /api/v1/my/profile-visibility` | none | 204 |
| `GET /api/v1/settings/profile-visibility` | none, owner only | `{"enabled":true}` |
| `PUT /api/v1/settings/profile-visibility` | `{"enabled":true}`, owner only | `{"enabled":true}` |

The screen never calls `/preview`, `/publish` or `/public-copy`. The publish button stays disabled in this phase.

### Privacy Rules Kept in This Phase

| ID | Rule | Test |
|---|---|---|
| PR-04 | "Switching off deletes the public copy." | `visibility.spec.ts` go-back-private test, local reset in this phase. Hosted delete copy arrives in `../010-hosted-copy-and-outbox/`. |
| PR-05 | "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." | `visibility.spec.ts` Kid notice and owner switch tests |
| PR-06 | "Private is the normal state, and it isn’t a lesser version." | `visibility.spec.ts` private start test |
| PR-07 | "Nobody can find you, and none of your data leaves your server." | `visibility.spec.ts` private wording test |
| PR-08 | "Every part starts at Only me." | `visibility.spec.ts` part rows test |
| PR-09 | "If you do go public, you choose for each part who sees it: Only me, This server, Followers or Everyone." | `visibility.spec.ts` audience picker test |
| PR-18 | "Nothing is public yet after this step." | `visibility.spec.ts` handle step wording test |
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase `../002-visibility-settings-api/` is complete and `(go test ./app/backend/internal/profiles)` passes.
- [ ] `specs/014-f09-activity-and-wrapped/003-your-month-screen/` and `specs/013-f08-personal-profile/008-edit-profile-screen/` are complete.
- [ ] `design-system/scripts/check.mjs` exists from `specs/002-holyarrs-design-system/`.
- [ ] `app/frontend/src/lib/profiles/` and `app/frontend/src/routes/settings/profile-visibility/` are absent.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(node design-system/scripts/check.mjs)` exits 0 and the skill citation checker exits 0.
- [ ] Docs updated (spec/plan/tasks) and the design system page and skill references updated.
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered SvelteKit frontend with a module folder, a thin route page and shared `lib/ui` parts.

### Key Components
- **`profiles/visibility.svelte.ts`**: the only state owner for the screen. It holds the loaded visibility answer, the owner switch, loading and error flags, and busy state. Every write updates the store from the server answer. `resetVisibility()` returns the store to the private start.
- **`profiles/api.ts`**: thin typed wrappers over `api.get`, `api.put` and `api.del` from `#lib/core/api.ts`. It maps `ApiError` status and code into a small `VisibilityError` with `code` and `message` for the screen.
- **`profiles/VisibilityCard.svelte` and `PublicProfilePanel.svelte`**: render the level view and the public section. They emit events and never call the API themselves.
- **`profiles/AudiencePicker.svelte`**: one `SegmentedControl` with the four audience values, labels from `profiles.audience.*`, disabled state while a write is in flight, and the reset to the saved value described under Behaviour of the Controls. Switches are the native `<label class="switch">` of `routes/settings/appearance/+page.svelte`, as there is no switch component.
- **`profiles/HandleField.svelte`**: input with the `@` prefix, refresh suggestion, format hint, inline error and free mark after save.
- **`routes/settings/profile-visibility/+page.svelte`**: reads `session` for owner and Kid state, calls `loadVisibility()` on mount, opens the handle step and go-private confirmation, and keeps the page to layout and wiring only.
- **`settings.ts` entry**: `{ href: '/settings/profile-visibility', group: 'profile', tint: 'purple', label: t('profiles.settings.label'), about: t('profiles.settings.about'), icon: 'eye', need: 'self' }`.
- **`table_screens.go` row**: `"/settings/profile-visibility": Core`.
- **Feature 8 old switches**: `lib/profile/ProfileEdit.svelte` replaces the switches that say what others see with one link to `/settings/profile-visibility`, with its label in `messages/en/profile.json`. Only the switches go. `lib/profile/profile-settings.ts` keeps `saveProfileSettings`, because `PUT /api/v1/my/profile-settings` is the only way to save the cover. The sheet sends back the five booleans it got from `GET`, unchanged. `tests/profile/edit.spec.ts` keeps name, avatar and cover, and `profile-settings.test.ts` checks the unchanged booleans.
- **Note on `/profile`**: `lib/profile/ProfileView.svelte` replaces the `profile.note.private` text with a new key that says the person chooses what others see, with a link to `/settings/profile-visibility`. `tests/profile/profile.spec.ts` follows.
- **"Visible to" of feature 9**: `lib/mediaservers/VisibleTo.svelte` keeps its pill and phone chip, which now link to `/settings/profile-visibility`. `visibility.svelte.ts` reads the `watched` part from `GET /api/v1/my/profile-visibility` and writes nothing. The pill says "only you" for `only_me` and names the audience else. The privacy note in `ViewingActivity.svelte` follows the same value and keeps the line about the owner and admins. `tests/mediaservers/month.spec.ts` follows.

### Data Flow
The route page mounts and calls `loadVisibility()`. `api.ts` fetches `GET /api/v1/my/profile-visibility`. The store fills the screen. A person opens the handle dialog, `suggestHandle()` fills the field, `saveHandle()` calls the PUT route, and the store updates to the parts state. Each audience change calls its PUT route and replaces the answer. Confirming go private calls the DELETE route and resets the store to the private start. For an owner the page also loads and saves the owner switch. Any `feature_off` answer moves the page to the unavailable state. A `can_publish:false` answer for a Kid moves it to the Kid notice.

### Styling and Accessibility Rules

- Reuse tokens from `src/lib/core/tokens.css` only. No new token names.
- Cards use the existing card radius and border tokens.
- The screen uses logical properties for left and right so right-to-left works without a second layout.
- Buttons, radio choices and inputs meet the 24 pixel tap target rule in the phone audit.
- Every mode card and audience choice has an accessible name from the message file.
- The disabled publish button has a short reason line.
- No motion beyond the app's standard transitions and none under `prefers-reduced-motion`.

### Design System Page and Skill Files

Design system files in `design-system/`:
- `pages/settings/profile-visibility/README.md`: title, one line summary, main picture, fact table, What you can do, Layout, States table for the states, Rules for private default, handle and audience wording.
- `pages/settings/profile-visibility/screenshots/`: the four named PNG files `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` covering the screen states.
- `pages/pages.json`: one row `{"folder":"settings/profile-visibility","name":"Profile visibility","code":["VisibilityCard.svelte","PublicProfilePanel.svelte","ProfileCardPreview.svelte","HandleField.svelte","AudiencePicker.svelte","+page.svelte"],"screenshots":[...]}`.
- `pictures.json`: entries for the new screenshots.

Skill files in `fork/sk-code--holyarrs/`, outside the code of HolyArrs:
- `references/frontend/routes-and-guards.md`: record the settings page route, `need: 'self'` entry and module layer rule.
- `references/frontend/testing-and-checks.md`: record the `profiles` Playwright project, phone audit page entry and the design system check.
- `ROUTER.md`: add the profile visibility screen intent and point to those references.

Review note 001 removed the per-feature recipe `recipes/frontend/feature-10-public-profiles.md` named in the research file list. This phase adds what it teaches to the three existing skill files above instead. The screen also replaces the old switches in feature 8 `ProfileEdit.svelte` with a link to `/settings/profile-visibility`.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/003`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- "Who can see you" with the three level cards, the person switch and, for the owner, the server switch with the Calendar and database warnings. States: loading, error, private, this server, public, feature off, Kid.
- "Make your profile public?" with the handle field: free, taken, checking.
- "Public profile" section with the part rows and audience picker.
- "Make your profile private again?".
- The changed Edit profile sheet, Viewing activity "Visible to" link and the note on the profile page.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Plex - Editing profile privacy - 02.webp`: each part has its own audience.
- `context/inspiration/phone/Plex - Editing profile privacy - 03.webp`: audience sheet with icon and tick per level.
- `context/inspiration/phone/Apple Music - Switching to private profile - 02.webp`: level choice above the switches for parts.
- `context/inspiration/phone/Spotify - Sharing listening activity - 02.webp`: one plain sentence per switch on who sees what.
- `context/inspiration/phone/Apple Music - Editing profile - 02.webp`: picture, name and username with who may follow.
- `context/inspiration/phone/Goodreads - Privacy - 03.webp`: grouped choices with a short explanation each.
- `context/inspiration/phone/Apple Music - Editing profile - 03.webp`: a tick per shared list.
- `context/inspiration/desktop/Deezer - Editing profile name - 02.webp`: what others see is kept apart from what is private.
- `context/inspiration/desktop/TIDAL - Editing profile - 06.webp`: confirm before a change that breaks links.
- `context/inspiration/desktop/YouTube - Creating a new playlist - 04.webp`: visibility menu with one line per choice.
- `context/inspiration/desktop/Netflix - Editing privacy & data settings - 03.webp`: privacy switches with longer explanation.
- `context/inspiration/desktop/Spotify - Profile - 02.webp`: Only visible to you beside the content.

<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the backend routes and the design system scripts are present. Implementation adds the profiles frontend module, the page, messages, registrations, browser tests, design system page and skill updates. Verification runs check, lint, unit tests, build, browser tests, phone audit, design system check and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repo root, from a path without spaces:
- `(npm --prefix app/frontend run check)` must exit 0.
- `(npm --prefix app/frontend run lint)` must exit 0 and include the banned word check.
- `(npm --prefix app/frontend run test)` must print `ok` and pass structure tests for the new module and screen parts.
- `(npm --prefix app/frontend run build)` must exit 0.
- `(npm --prefix app/frontend run e2e -- --project=profiles)` must pass the visibility spec cases: level cards, show-people and owner switches, handle suggestion, check, save and keep private, part rows and four audiences, approve followers and bio, list audiences, go-back-private confirmation, Kid notice and feature off.
- `(npm --prefix app/frontend run e2e -- --project=month)` must pass with the link and note cases.
- `(npm --prefix app/frontend run test:e2e:phone-audit)` must pass with the new page in the audited list at 360 and 390 pixels.
- `(node design-system/scripts/check.mjs)` must exit 0.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` must print `self-test: ok (8 cases)`.
- `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` must exit 0.

The browser spec creates a fresh app and signs in as the owner and as a member. It sets the owner switch off and on, sets a Kid limit for the Kid case, and checks the wording in both themes where the app supports a theme toggle.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the eleven routes, owner switch and answer fields.
- `specs/002-holyarrs-design-system/` for the design system folder, screenshots pipeline and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill/004-frontend-references/` and the frontend recipe phases for the named skill files.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api/` for list ids and names returned in the visibility answer.
- `specs/013-f08-personal-profile/008-edit-profile-screen/` for `ProfileEdit.svelte`, where the old switches become a link to this page.
- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for `ProfileView.svelte`.
- `specs/014-f09-activity-and-wrapped/003-your-month-screen/` for `VisibleTo.svelte` and its store.
- Node, npm and the existing Playwright browser setup. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the screen shows a state that does not match the backend, calls a preview or publish route early, fails the phone audit, or breaks light, dark, phone or right-to-left layout. Revert the phase commit with `git revert <commit>`. Remove the `profiles` layer entry, route mapping, settings entry, screen owner row, phone audit entry, Playwright project and design system page in the same revert. No database change is rolled back because this phase touches no table.
<!-- /ANCHOR:rollback -->

---

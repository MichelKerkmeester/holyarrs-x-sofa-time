---
title: "Implementation Plan: Phase 8: edit-profile-screen"
description: "Build /profile/edit with picture, name, cover picker and five switches, and add the button and cover to /profile."
trigger_phrases:
  - "edit profile screen plan"
  - "profile cover crop plan"
  - "phase 8 edit profile screen plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 8: edit-profile-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 with runes, TypeScript |
| **Framework** | HolyArrs frontend, one Go screen owner row |
| **Storage** | Through the routes of phase 007 and the existing picture and name routes |
| **Testing** | Vitest, Playwright `profile`, phone audit |

### Overview
A thin page renders `ProfileEdit`, which holds drafts and saves them in one press.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] The phase 007 routes exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Frontend, parts, design system, phone audit and code skill checks exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin page with module-owned form

### Key Components
- **`routes/profile/edit/+page.svelte`**: `setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.edit.title'))`, `PageHeader` with the title and, from 768 px up, `Save` in its actions; below 768 px an `IconButton` back link to `/profile` before the title. Renders `ProfileEdit`.
- **`ProfileEdit.svelte`**: one `<form>` with drafts for name, picture blob, cover and five switches. Switches use the global `.switch` markup (`<input type="checkbox" role="switch">` and `.sw`, as `PluginPagesLinks.svelte` does); there is no switch component. A snippet prop `actions` lets phase 009 add its button. It renders `SaveBar` with `variant="pinned"` below 768 px and `variant="guard"` from 768 px up.
- **`lib/ui/SaveBar.svelte`**: gains `variant?: 'bar' | 'pinned' | 'guard'`. `bar` is today's behaviour and the default. `pinned` also shows the bar while nothing changed, with `Save` off and no `Discard`. `guard` draws no bar and keeps only the leave sheet. No other caller changes.
- **`ProfileCover.svelte`**: props `url`, `choices`, `value`, `onpick`. Without `choices` it only draws the picture.
- **`profile-settings.ts`**: `loadProfileSettings()`, `saveProfileSettings(draft)`, `changed(draft, saved)`.
- **`ProfileView.svelte`**: draws `ProfileCover` with `cover_url` full width behind the header (a rounded card on a phone), with a scrim so the name stays readable; without a cover the header is as before. The `Edit profile` button from 768 px up, and the gear points to `/profile/edit` below it.
- **`routes/+layout.svelte`**: on the path `/profile/edit` it renders no `TabBar` and sets `--tabbar` to `0px`, so the bar and the page padding sit at the bottom edge.

### Layout
Desktop: two columns as the picture shows. Start: picture with `Change picture`, `Name`, `Cover, from your favourites`. End: `What others on this server can see`, a `fieldset` whose legend is that title. Header: `Save` (phase 009 puts its button before it). Phone: one column in the same order, `Save` pinned at the bottom.

### Controls
- `Change picture` opens the file chooser (`accept` JPEG, PNG, WebP). Another type shows the toast `accounts.account.picNotSupported`, over 5 MB `accounts.account.picBig`, as Account does. A good file opens `AvatarCrop` in a `Sheet`; done puts the crop in the draft and shows it, cancel changes nothing, a crop failure shows its toast. Focus returns to the button. Preview addresses are revoked when replaced.
- `Name`: `maxlength` 64, `displayNameError` under the field, placeholder the sign-in name. When empty the line `nameEmpty` stands under it, because others then see no name. Enter saves.
- Cover: native radio buttons drawn as thumbnails of at least 96 by 54, in one sideways scrolling row with lazy pictures. Under it `coverDelay`, or `coverNone` with no choices. Picking previews at once and stores on `Save`.
- `Save` is a `submit` of the form, off while `changed` is false, while the name has an error and while saving (busy). After success the toast `saved` shows and the page stays.

### States
Loading: skeletons for picture, field, row and switches, `Save` off. Load failed or offline: `LoadError` with retry and no form. A 401 follows the app's sign-in handling. Sign-out clears the drafts.

### Save order
1. Name when changed (`saveDisplayName`), after `displayNameError`.
2. Picture when changed (`PUT /api/v1/account/avatar`, as Account does).
3. `PUT /api/v1/my/profile-settings` with the five switches and the cover.
On a failure stop and show the toast for that step with the server words as its body. Steps that worked are now the saved state, so a second `Save` sends only what is left. Offline fails at the first step. Picture and name also update the session picture and name, so the menu follows.

### Words

| Key (`profile.edit.`) | English |
|-----------------------|---------|
| `button`, `title` | `Edit profile` |
| `changePicture`, `name`, `cover` | `Change picture`, `Name`, `Cover, from your favourites` |
| `nameEmpty` | `Others see no name until you set one.` |
| `coverNone` | `Add a favourite to pick a cover.` |
| `coverDelay` | `A new favourite shows to others after a day.` |
| `others` | `What others on this server can see` |
| `favourites`, `favouritesText` | `Favourites`, `Shows and movies with a heart` |
| `lists`, `listsText` | `Shared lists`, `Only with the people you picked` |
| `totals`, `totalsText` | `Totals and level`, `Episodes, movies and hours` |
| `activity`, `activityText` | `Viewing activity`, `Which days you watched` |
| `scores`, `scoresText` | `Scores`, `Your own ratings, never your notes` |
| `save`, `saved` | `Save`, `Saved` |
| `failed`, `failedName`, `failedPicture` | `Could not save your settings`, `Could not save your name`, `Could not save your picture` |

Screens that shaped the choices: Spotify (Sharing listening activity, one switch and one plain line per choice), Hypelist (Editing my profile and Adding a cover, picture, name and cover on one page) and Apple Music (Editing profile, one save for the whole page). The HolyArrs pictures decide the layout.

Upstream files edited: `lib/accounts/index.ts` (four export lines), `lib/ui/SaveBar.svelte` (one optional prop), `routes/+layout.svelte` (the tab bar line), `table_screens.go`, `phone-audit.spec.ts`. Reapply them after a release move.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile/edit`, phone and desktop, with picture, name, cover choices, the five switches and Save.
- The picture crop, the leave question, and `/profile` with the cover and the Edit button.
- States: loading, load failed, offline, nothing changed, changed, half saved, no favourite for a cover and a Kid.

Example screens, what to take from each:

- `context/inspiration/phone/Fable - Editing profile - 05.webp`: picture, fields and Save in the header.
- `context/inspiration/phone/Hypelist - Editing my profile - 03.webp`: one Save button fixed at the bottom.
- `context/inspiration/phone/Spotify - Sharing listening activity - 02.webp`: switches with one line each.
- `context/inspiration/phone/Plex - Editing profile privacy - 02.webp`: a list of what others can see.
- `context/inspiration/phone/Letterboxd - Adding four favorite films - 04.webp`: picking pictures from favourites.
- `context/inspiration/phone/Netflix - Changing a profile icon - 01.webp`: picture with a change mark over a form.
- `context/inspiration/phone/Fable - Editing profile - 06.webp`: the message after a save.
- `context/inspiration/desktop/SoundCloud - Updating profile information - 04.webp`: the desktop form beside the picture.
- `context/inspiration/desktop/Spotify - Editing profile - 05.webp`: a saved message and Cancel beside Save.
- `context/inspiration/desktop/Twitch - Updating profile picture - 03.webp`: the crop dialog.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Vitest covers the draft rules. `edit.spec.ts` stubs the routes and checks defaults, save, reload, cover pick by keyboard, no choices, `Save` off when clean, the leave question, both failed saves, the failed load, a refused picture, a Kid and the phone layout without tab bar. The other `SaveBar` pages keep their tests green. Run from the root of the repository.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `013/profile-edit-view-api`, `013/own-profile-first-cut`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the phase commit. The page, button and cover go. Saved settings stay.
<!-- /ANCHOR:rollback -->

---

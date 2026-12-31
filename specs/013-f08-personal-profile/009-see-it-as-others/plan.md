---
title: "Implementation Plan: Phase 9: see-it-as-others"
description: "Build /profile/[id] from the profile answer, with preview, share button and an owner link on shared lists."
trigger_phrases:
  - "see it as others plan"
  - "profile preview plan"
  - "phase 9 see it as others plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: see-it-as-others

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 with runes, TypeScript |
| **Framework** | HolyArrs frontend, one Go screen owner row |
| **Storage** | None. Reads the routes of phase 007 and feature 4 |
| **Testing** | Vitest, Playwright `profile`, parts test |

### Overview
The server decides what is visible. The page draws what arrives.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 007 route, phase 008 page and the list routes exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] Frontend, parts, design system and code skill checks exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin page with module-owned parts

### Key Components
- **`routes/profile/[id]/+page.svelte`**: reads `GET /api/v1/users/{id}/profile?tz=` again whenever `id` changes and drops a late reply, renders `ProfileOther`, the not-found `EmptyState` (404, or an id that is not a positive number) or `LoadError` (anything else). When the id is your own it calls `setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.other.asOthers'))` and draws the banner. On a phone a `.topbar` registered with `registerPageTopbar` holds a back button and the name; back goes one step in history, else to `/profile`.
- **`ProfileOther.svelte`**: cover as a rounded card with `Avatar` and the name (`h1`) inside; then favourite grids of `PosterCard` (no heart, no `Download`), `ProfileLists`, totals, to which phase 010 adds the level from the `level` field of the answer, days, scores. A part that is absent or empty draws no heading.
- **`ProfileLists.svelte`**: rows, each one link: `ListCover` of feature 4 (imported from `lib/requests/index.ts`, where `009/sharing-order-covers` exports it, shared decision 91), the list name through `listName`, `items_count` and a chevron. No new cover code.
- **`profile-other.ts`**: `listsOf(lists, ownerId)`, which keeps lists with that `owner_id`; in the preview it keeps your own shared lists (`owner_id` 0 and `shared`). `bannerWords(people)`, which skips empty names. An empty `name` in the answer is headed with `profile.other.noName`.
- **`ProfileEdit.svelte`**: passes `See it as others do` into its `actions` snippet.
- **`ProfileView.svelte`**: share button in the header and in the phone top bar. It builds the full address with `to()` and `location.origin`, calls `navigator.share` when present and ignores `AbortError`, else copies with `lib/ui/clipboard.ts` and shows `linkCopied`; a failed copy shows the address in the toast.
- **`ListHero.svelte`**: owner name becomes a link to `/profile/{owner_id}` when `owner_id` is above 0.

The level line in the totals block is added by phase 010, from the field `level` that phase 010 adds to the route.

### States
- Loading: skeleton cover, picture, name and one poster row. `Close preview` works at once.
- No part in the answer: `nothing` for another person, `nothingOwn` in the preview.
- Lists read: it runs only when `shared_lists` is true. While it runs, or when it fails, or when it finds none, there is no lists block.
- Days: 30 small day cells, newest at the end, with the heading `daysTitle`; the cells are hidden from screen readers, which get `daysCount`.
- Scores: rows of name, `Season {n}` when above 0, and `{score}/10`. `Show all ({n})` opens the rest in place.
- The banner is a `role="note"` with an eye icon that is decoration. `Close preview` goes to `/profile/edit` when the person came from there, else to `/profile`.

### Words

| Key (`profile.other.`) | English |
|------------------------|---------|
| `preview` | `See it as others do` |
| `asOthers` | `As others see you` |
| `banner` | `This is what {names} see.` |
| `bannerDelay` | `What you added in the last day is not shown yet.` |
| `others` / `othersCount` | `other people on this server` / `{names} and {n} others` |
| `close` | `Close preview` |
| `noName` | `Someone on this server` |
| `lists`, `listCount`, `listCountOwn` | `Shared lists`, `{n} titles, shared with you`, `{n} titles` |
| `daysTitle`, `daysCount` | `Watched in the last 30 days`, `{n} of the last 30 days` |
| `scores`, `season`, `showAll` | `Scores`, `Season {n}`, `Show all ({n})` |
| `notFoundTitle`, `notFoundText`, `notFoundLink` | `This profile is not available`, `It may not exist, or it is not shared with you.`, `Back to your profile` |
| `nothing`, `nothingOwn` | `Nothing else is shared.`, `You share your name and picture only.` |
| `share`, `linkCopied` | `Share your profile`, `Link copied. It opens for people signed in to this server.` |

The shelf titles and `On server` words are the keys of phase 005.

Screens that shaped the choices: Spotify (Preview profile, a bar that says this is what others see with a way back), Letterboxd (Member profile, favourites as posters under the name) and Plex (Friend profile, only the shared parts are drawn). The HolyArrs pictures decide the layout.

Upstream files edited: `table_screens.go`, `phone-audit.spec.ts`. `ListHero.svelte` is a fork file of feature 4. Reapply the rows after a release move.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile/[id]` of another person, phone and desktop, with every part open.
- The preview of your own page with its banner, the not found page and the shared list owner link.
- States: loading, load failed, not found, nothing shared, only some parts, large lists, no display name and a Kid.

Example screens, what to take from each:

- `context/inspiration/phone/Spotify - Preview profile - 03.webp`: the banner that says this is what others see.
- `context/inspiration/phone/Letterboxd - Member profile - 02.webp`: cover, picture and favourites in order.
- `context/inspiration/phone/Plex - Friend profile - 02.webp`: cover, name and totals.
- `context/inspiration/phone/Plex - Friend profile - 03.webp`: the days watched and scores as parts.
- `context/inspiration/phone/Apple Music - Blocking a user - 04.webp`: a page that shows nothing and says why in one line.
- `context/inspiration/phone/Fable - User detail - 02.webp`: an empty state for another person.
- `context/inspiration/phone/Spotify - User profile detail - 02.webp`: shared lists as rows with a chevron.
- `context/inspiration/desktop/Spotify - Profile - 02.webp`: what only you see is labelled.
- `context/inspiration/desktop/TIDAL - Profile - 04.webp`: a cover band across a wide page.
- `context/inspiration/desktop/TIDAL - Profile - 05.webp`: parts as separate shelves.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow `tasks.md`.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Vitest covers the list filter and banner words. `other.spec.ts` stubs the routes and covers parts on and off, nothing shared, loading, not found, a 500 with retry, preview, share with a cancelled share sheet, long scores and the owner link. Run from the root of the repository.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `013/profile-edit-view-api`, `013/edit-profile-screen`, `013/open-favourites-screen`, `009/lists-and-list-page`, `009/sharing-order-covers`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Revert the phase commit. The page, buttons and link go. No data changes.
<!-- /ANCHOR:rollback -->

---

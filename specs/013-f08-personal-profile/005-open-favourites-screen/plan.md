---
title: "Implementation Plan: Open Favourites screen"
description: "Add the /profile/favourites route page, the ProfileFavourites component and the profile-favourites helper over the phase 004 favourites store, link it from /profile, and update the screen owner, phone audit, messages, design system and code skill."
trigger_phrases:
  - "open favourites screen plan"
  - "profile favourites page plan"
  - "phase 5 open favourites screen plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: open-favourites-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 runes in the frontend, Go screen-owner map edit only |
| **Framework** | SvelteKit route page and shared `lib/ui` components |
| **Storage** | No table. Reads `GET /api/v1/my/favourites` from phase 004, which already names titles outside the Library. |
| **Testing** | Vitest, Playwright `profile` project, phone audit, Go parts test, design system check, code skill checks |

### Overview
Add a thin `/profile/favourites` page that renders `ProfileFavourites` from the `profile` module. The component reads the favourites list from the phase 004 store exported by `#lib/mediafiles/index.ts`, turns each entry into a card with `profile-favourites.ts` and draws a grid of `PosterCard`s or an `EmptyState`, and a shelf variant that `/profile` draws below the profile summary. Add the screen owner in `table_screens.go`, the phone audit entry, message keys, browser tests, the design system profile and profile/favourites folders and the general code skill recipe.

### Upstream Edits and Newer Release Conflicts

Upstream files edited:
- `app/backend/internal/core/parts/table_screens.go`: add one `screenOwners` row `"/profile/favourites": Core` beside the `/profile` row from phase 003.
- `app/tests/whole-app/phone-audit.spec.ts`: add `'/profile/favourites'` to the `pages` list beside `'/profile'`.
- `app/backend/internal/core/parts/table_screens.go` and `phone-audit.spec.ts` are the only existing upstream files. The route page, profile module files, message keys, design system page folder and general code skill recipe are fork files from phases 003, 002 and 001.

On a move to a newer release, `fork/repin.sh` can stop on the `table_screens.go` map row or the phone audit list. Reapply the one row beside the current `"/profile"` row and the one string in `pages`. Then rerun `(go test ./app/backend/internal/core/parts/... && npm --prefix app/frontend run test:e2e:phone-audit)` and `node design-system/scripts/check.mjs`. Recheck that upstream still has no `/profile` or `/profile/favourites` route before keeping the new files.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented.
- [ ] Success criteria measurable.
- [ ] Dependencies identified.
- [ ] `(test -f app/frontend/src/routes/profile/+page.svelte && test -f app/frontend/src/lib/profile/index.ts && test -f app/frontend/src/lib/core/i18n/messages/en/profile.json && echo ready)` prints `ready`.
- [ ] `(test -f app/frontend/src/lib/mediafiles/favourites.svelte.ts && rg -q '/api/v1/my/favourites' app/backend/internal/mediafiles/routes_favourites.go && echo ready)` prints `ready`.
- [ ] `(test ! -e app/frontend/src/routes/profile/favourites/+page.svelte && test ! -e app/frontend/src/lib/profile/ProfileFavourites.svelte && echo absent)` prints `absent`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `(npm --prefix app/frontend run build)` exits 0.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] `(npm --prefix app/frontend run e2e -- --project=profile && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] `(go test ./app/backend/internal/core/parts/... && node design-system/scripts/check.mjs)` exits 0.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Layered SvelteKit module with a thin route page and shared UI parts.

### Key Components
- **`routes/profile/favourites/+page.svelte`**: Thin route page. Imports `ProfileFavourites` from `#lib/profile/index.ts`, calls `setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.favourites.title'))` from `#lib/core/top-crumbs.svelte.ts` (desktop `Profile > Favourites`), draws `PageHeader` with the title, and mounts the component. `PageHeader` draws no back control (its `back` prop is not rendered), so on a phone the page draws an `IconButton` back link to `/profile` before the title.
- **`lib/profile/ProfileFavourites.svelte`**: Reads the phase 004 store and calls `refreshFavourites()` on mount. Props: `variant: 'page' | 'shelf'` (default `page`) and `kind?: 'show' | 'movie'`. Page mode draws the hint line, `FilterChips` `TV shows {count}` and `Movies {count}` whose choice is written to `?kind=show|movie` with `replaceState` (no new history entry; a missing or wrong value means `show`), and a grid of `PosterCard`: 3 columns on a phone, 6 on a wide desktop, `auto-fill` between, newest first. Each card passes the heart through the `action` snippet of `PosterCard` (top right, at least 44 by 44, `aria-pressed="true"`, label `profile.favourites.remove`), so the heart is never inside the card link. Tab order is heart and link per card in reading order. Shelf mode draws one `Shelf` for its `kind` with `href`/`seeAll` set to `View all ({count})`, and renders nothing while loading, after a failed first load or when the kind is empty.
- **`lib/profile/ProfileDownload.svelte`**: Props `kind`, `tmdbId`, `ref`, `name`, `year`, `poster`. It draws a small pill button under the card, labelled `Download`, with `aria-label` `Download {name}`. It builds the `ExploreCard` of `lib/ui/title-cards.ts` itself (`key`, `kind`, `name`, `year`, `ref: 'tmdb:{tmdbId}'`, `badges: []`, `image`), because `QuickAsk` works on that shape. A manager of the Library gets `Download`: a movie loads its details with `loadDetails` and opens `AddMovieDialog` with `{ oneTap: true }` from `007-f02-title-page-buttons/003-movie-download-add-sheet`; a show goes through `QuickAsk.open(card, 'add')`. A member who may ask gets `QuickAsk.open(card, 'ask')`. A `ref` only show is looked up with `GET /api/v1/shows/lookup` and passed to `QuickAsk.openShow`. Anyone else sees the plain words `Not on the server`. One `QuickAsk` and one add dialog are mounted for the whole grid, not one per card. While details load the pressed button is busy; a failure shows a toast and the button is ready again. After an add the button stays until the next list refresh. Both sheets are imported from `#lib/requests/index.ts`. Read `lib/requests/QuickAsk.svelte` first and pass the dialogs what it passes.
- **`lib/profile/profile-favourites.ts`**: Pure card model over the list answer. Named below.
- **`lib/profile/index.ts`**: Exports `ProfileFavourites` and the helper values used by tests and pages.
- **`routes/profile/+page.svelte`**: Adds the `Favourite TV shows` and `Favourite movies` shelves below the profile summary through `ProfileFavourites` in shelf mode.
- **`messages/en/profile.json`**: Adds the `profile.favourites.*` keys.
- **`core/parts/table_screens.go`**: Adds `"/profile/favourites": Core` so `GET /api/v1/parts` and the screen tests know the owner.

### Routes and Screen Owner

| Method and path | Used by | Permission | Scope | Part owner | Request fields | Answer fields | Kid rule |
|-----------------|---------|------------|-------|------------|----------------|---------------|----------|
| `GET /api/v1/my/favourites` | `ProfileFavourites.svelte` through the phase 004 store | `NeedSignedIn` | `read` | `Media` | None | `{favourites:[{kind,tmdb_id,ref,title_id?,name?,year?,poster?,on_server,created_at}]}` | Server filters above-limit and unknown-rated titles and hidden-part rows, keeps the row and returns `created_at DESC` order |
| Screen `/profile/favourites` | `table_screens.go` `screenOwners` | Signed-in app page | None | `Core` | None | None | Kid accounts reach the page and only see the Kid-filtered list |

Download sheets use the existing add and ask routes of HolyArrs. No route is added or changed in this phase. The screen owner is not an API route and has no scope or permission entry.

### Data Model in `profile-favourites.ts`

```ts
import { favouriteKey, type Favourite } from '#lib/mediafiles/index.ts'

export type FavouriteCard = {
  key: string
  kind: 'movie' | 'show'
  tmdbId: string
  ref: string
  title: string
  year?: number
  poster: string | null
  onServer: boolean
  href: string | null
  owned?: { state: 'available', label: string }
}

export function favouriteCard(
  f: Favourite,
  t: (key: string, vars?: Record<string, string | number>) => string
): FavouriteCard
```

Rules in the helper:
- `key` is `favouriteKey(f)`. The type and the key function are phase 004's and are not written twice.
- `title` is `name`, else `profile.favourites.unnamed` with `tmdb_id`, else `ref`. `poster` is `poster` or null.
- `href` is `/library/${title_id}` when `title_id` is present, else `detailPath(kind, tmdb_id)` when `tmdb_id` is non-empty, else null.
- `owned` is `{ state: 'available', label: t('profile.favourites.onServer') }` when `on_server` is true. Else it is absent. A card with no `title_id` then holds `ProfileDownload`. A card with a `title_id` and `on_server` false is in the Library and waits for its file: it shows the words `Not on the server` and no button, because an add sheet would only say it is already there. Its link opens the Library page.

### Message File and Keys

File: `app/frontend/src/lib/core/i18n/messages/en/profile.json`

| Key | English value | Use |
|-----|---------------|-----|
| `profile.favourites.title` | `Favourites` | Page heading |
| `profile.favourites.shelfShows` | `Favourite TV shows` | Shelf title |
| `profile.favourites.shelfMovies` | `Favourite movies` | Shelf title |
| `profile.favourites.viewAll` | `View all ({count})` | Shelf link |
| `profile.favourites.tabShows` | `TV shows {count}` | Tab |
| `profile.favourites.tabMovies` | `Movies {count}` | Tab |
| `profile.favourites.hint` | `Press a heart to take a title off.` | Desktop page line |
| `profile.favourites.remove` | `Take {name} off your favourites` | Heart button label |
| `profile.favourites.download` | `Download` | Card button |
| `profile.favourites.emptyTitle` | `No favourites yet` | Empty state heading |
| `profile.favourites.emptyText` | `Tap the heart on a movie or show to keep it here.` | Empty state text |
| `profile.favourites.emptyLibrary` | `Open the Library` | Empty state link to `/library` |
| `profile.favourites.emptyProfile` | `Back to profile` | Empty state link to `/profile` |
| `profile.favourites.onServer` | `On server` | Card mark when `on_server` is true |
| `profile.favourites.notOnServer` | `Not on the server` | Under the card for a person who may neither add nor ask, and for a Library title without a file |
| `profile.favourites.unnamed` | `TMDB {id}` | Card title when the answer has no name |
| `profile.favourites.downloadName` | `Download {name}` | Button name for screen readers |
| `profile.favourites.removed` | `{name} is off your favourites` | Toast after a removal |
| `profile.favourites.undo` | `Undo` | Toast button |
| `profile.favourites.removeFailed` | `Could not change your favourites` | Toast after a failed call |
| `profile.favourites.emptyShows` | `No favourite TV shows yet` | Selected chip with no card while the other kind has cards |
| `profile.favourites.emptyMovies` | `No favourite movies yet` | Same, movies |

The keys use the `profile.favourites.` prefix and avoid the banned words in `app/backend/cmd/holyarrs/words_test.go`.

### Data Flow
1. `/profile/favourites` mounts `ProfileFavourites`.
2. `ProfileFavourites` calls the phase 004 store refresh once and reads its current list from `#lib/mediafiles/index.ts`.
3. `favouriteCard` turns each entry into a card. No further request is made.
4. Each card renders as `PosterCard` with `title`, `subtitle` (the year when set), `image`, `href`, `owned` and the heart as `action`. A selected kind with no card shows `EmptyState` compact with `emptyShows` or `emptyMovies`. Both kinds empty shows the `EmptyState` with both links.
5. A heart press calls `toggleFavourite`. On success the card leaves and `toasts.push(removed, 'info', { action: { label: undo, run } })` shows. `run` calls `toggleFavourite` with the same key. On failure the card stays and `removeFailed` shows.
6. Two tabs or devices: every mount reads the list again. Removing a title that another tab already removed succeeds, because `DELETE` is idempotent, and the same holds for `PUT` on Undo. Offline, the last loaded cards stay, and a press fails with the toast above.
7. `/profile` renders the two shelves below the totals and download row. An empty kind hides its shelf.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile/favourites` with both tabs, phone and desktop, with hearts and the server marks.
- The two favourite shelves on `/profile`, phone and desktop.
- The Undo after a removed heart and the add sheet behind Download.
- States: loading, load failed, offline, one empty kind, nothing at all, a Kid and a person who may only ask.

Example screens, what to take from each:

- `context/inspiration/phone/Letterboxd - Filtering films (profile) - 05.webp`: a plain poster grid of the films of one person.
- `context/inspiration/phone/Tubi - My Stuff - 06.webp`: two shelves of liked titles.
- `context/inspiration/phone/Tubi - Adding a channel to favorites - 02.webp`: an empty state with one clear way on.
- `context/inspiration/phone/IMDb - Profile - 09.webp`: an empty favourites block with a button.
- `context/inspiration/phone/Audible - Removing a recommendation - 05.webp`: a toast that gives Undo.
- `context/inspiration/phone/Letterboxd - Profile - 05.webp`: a shelf of four favourites on the profile.
- `context/inspiration/phone/Letterboxd - Member profile - 02.webp`: favourites as the first shelf.
- `context/inspiration/desktop/SoundCloud - Switching view to list - 01.webp`: tabs above a poster grid.
- `context/inspiration/desktop/Spotify - Removing a liked song - 02.webp`: empty state with one way on and a removal message.
- `context/inspiration/desktop/TIDAL - My Collection - 02.webp`: a quiet empty state with a heart.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms phases 003 and 004 exist. Implementation adds the helper, component, route page, profile link, message keys, screen owner, phone audit entry and browser tests. Verification runs the frontend checks, profile browser project, phone audit, Go parts test, design system check and code skill checks, and updates the design system folder and code skill in its own task.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Unit tests in `profile-favourites.test.ts` run with `(npm --prefix app/frontend run test)` and cover:
- `favouriteCard` for a Library entry with `on_server` true and a non-Library entry with `on_server` false.
- An outside title with name, year and poster from the answer.
- The fallbacks without a name: `TMDB {id}`, then `ref`, with no poster.
- A removed Library title with `on_server` false keeps its name and poster, has no `owned` mark and links by TMDB id.

Browser tests in `app/tests/profile/profile.spec.ts` run with `(npm --prefix app/frontend run e2e -- --project=profile)` after build and cover:
- `/profile` shows both shelves with a hearted card, its mark and `View all (n)`, which opens the matching tab.
- `/profile` hides the shelf of an empty kind. The page shows tabs and counts, a heart takes a card off, and `Download` opens the add or ask sheet.
- A hearted Library title appears on both the profile shelf and `/profile/favourites` with its name, poster and `On server` mark.
- A hearted non-Library title appears with its name and poster and `Download`, with no metadata request.
- Loading, failed load, heart focus, Undo and the failed removal (REQ-011, REQ-014).
- The empty state appears with no favourites and both links work.
- A Kid view hides an above-limit favourite returned out of the list.
- The page works on a phone width and in right-to-left.

The phone audit runs with `(npm --prefix app/frontend run test:e2e:phone-audit)` and loads every page in `pages`, including `/profile/favourites`, at 360 and 390 width. The Go parts test runs with `(go test ./app/backend/internal/core/parts/...)`. The design system check runs with `(node design-system/scripts/check.mjs)`. The code skill checks are `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/013-f08-personal-profile/003-own-profile-first-cut/` for the `/profile` page, `lib/profile` module, `profile` Playwright project, `profile.json` and `/profile` phone audit row.
- `specs/013-f08-personal-profile/004-favourites-api-store/` for `GET /api/v1/my/favourites`, its answer shape, the Kid filter and the exported favourites store.
- `specs/002-holyarrs-design-system/` for the `design-system` folder, `pages/pages.json`, `pictures.json` and `check.mjs`.
- `specs/001-holyarrs-code-skill/` for the skill root, the citation check and the general recipe.
- Existing shared components from `#lib/ui/`: `PageHeader`, `PosterCard`, `Shelf`, `FilterChips`, `EmptyState`, `LoadError`, `Skeleton`, `IconButton` and `Button`. `toasts` from `#lib/core/toasts.svelte.ts` and `setTopCrumbs` from `#lib/core/top-crumbs.svelte.ts`.
- Existing path helper from `#lib/core/paths.ts`: `detailPath`.
- Screens that shaped the choices: the liked and saved grids of Netflix (My list, Removing from My List, for the toast with Undo), TIDAL (Liking an artist) and Tubi (My Stuff, empty state with a way forward), and Letterboxd (Member profile, favourites as posters on the profile). The HolyArrs picture decides the layout.
- No new npm package and no new Go module.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the page shows wrong or hidden titles, the Kid list is bypassed, the `/profile` link breaks, or the phone audit or profile browser project fails after merge.

Rollback steps:
1. Revert the phase 005 build commit with `git revert <commit>`.
2. Remove the `"/profile/favourites": Core` row from `table_screens.go` and the `'/profile/favourites'` string from `phone-audit.spec.ts` in the same revert.
3. Restore `routes/profile/+page.svelte` to the phase 003 shelf-free and link-free state and remove the new route, module files and message keys. Restore the profile page docs and pictures to the phase 003 state.
4. Restore the design system profile/favourites folder, `pages.json`, `pictures.json` and the general recipe to the phase 003 state.
5. Rerun `(npm --prefix app/frontend run build && npm --prefix app/frontend run check && npm --prefix app/frontend run test && go test ./app/backend/internal/core/parts/...)` and `node design-system/scripts/check.mjs`.
<!-- /ANCHOR:rollback -->

---

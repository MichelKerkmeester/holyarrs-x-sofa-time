---
title: "Implementation Plan: Phase 3: own-profile-first-cut"
description: "Build the /profile page and one totals read, add the sidebar and phone entries, filter Kid totals on the server, and record the screen in the design system and code skill."
trigger_phrases:
  - "own profile first cut plan"
  - "holyarrs profile page plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: own-profile-first-cut

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Svelte 5 with runes, TypeScript 6 and Vite 8 in `app/frontend` |
| **Framework** | SvelteKit static app under the HolyArrs app frame, plus one Go read route and one screen owner row |
| **Storage** | No new storage. Reads existing `/api/v1/my/profile`, `/api/v1/downloads/view`, the new `/api/v1/my/profile-totals` and `GET /api/v1/my/ratings/still?limit=1` from phase `012/005-still-to-rate` |
| **Testing** | Vitest unit tests, Playwright `profile` project, phone audit, Go parts tests and the structure check |

### Overview
Create `lib/profile` with a small totals read and a download state, then render it on `/profile` together with the Still to rate link and its count. Add the Profile entry to the sidebar, which the phone menu sheet also lists, and to the account menu. Use the existing session and English message files for all text. Update the design system page doc, pictures and general code skill recipes and references in the same commit.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] `specs/006-f01-watched-history/005-synced-join-and-dedupe` is built and exports `ProfilePlays` (shared decision 45)
- [ ] Design system folder and code skill files from topics 001 and 002 exist

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run build)` prints `word check: clean`
- [ ] `(npm --prefix app/frontend run check)` and `lint` and `test` exit 0
- [ ] `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0 after a build
- [ ] `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0
- [ ] `(go test ./app/backend/internal/core/parts/...)` exits 0
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Thin page with module-owned view and pure helpers

### Key Components
- **`routes/profile/+page.svelte`**: Thin page that imports `ProfileView` from `#lib/profile/index.ts` and renders it. No text of its own.
- **`lib/profile/ProfileView.svelte`**: Loads `/my/profile`, `/my/profile-totals` and `/my/ratings/still?limit=1` on mount, each on its own, so one slow or failed read never holds back the others. It runs `pollVisible(refreshProfileDownload, 5000)` from `#lib/core/loader.ts` while mounted. It draws its own identity header (not `PageHeader`, whose phone mini bar cannot hold buttons), `Avatar`, `SettingsCard` tiles, the download card, the privacy note, the Still to rate link and `EmptyState` for the zero states. Layout and states are below. All text uses `t` from `messages/en/profile.json`. Uses existing tokens only and logical CSS properties for right to left.
- **`lib/profile/profile-totals.ts`**: `ProfileTotals` type, `loadProfileTotals()` and `totalTimeWords(minutes)` that turns minutes into days and hours.
- **`lib/profile/profile-download.svelte.ts`**: `profileDownload` `$state`, `currentDownload(rows)` pure selector, `refreshProfileDownload()` and `resetProfileDownload()`. Registers `onSignedOut(resetProfileDownload)` from `#lib/core/session.svelte.ts`.
- **`lib/profile/index.ts`**: Public surface for the page and later phases. Exports `ProfileView`, `loadProfileTotals`, `totalTimeWords`, `currentDownload`, `profileDownload`, `refreshProfileDownload`, `resetProfileDownload` and the totals and download types.
- **`lib/core/i18n/messages/en/profile.json`**: New message file with the `profile.` prefix, auto-loaded by the existing `import.meta.glob('./messages/en/*.json')`.
- **`lib/core/i18n/messages/en/frame.json`**: Adds `frame.nav.profile` only.
- **`lib/downloads/index.ts`**: Adds `export { nowPhases } from './downloaders.ts'`. The profile download helper uses the same active phase set as the sidebar badge and the Downloads Now list.
- **`routes/(frame)/nav.ts`**: Adds `{ href: '/profile', label: t('frame.nav.profile'), icon: 'user', need: null }` in the `yours` section after Calendar and before Requests. Every signed-in person sees it, including Kids. The row is Core. The phone menu sheet draws every section, so it shows the row without a second edit.
- **`routes/+layout.svelte`**: Adds Profile before Account in `accountItems`. The `pageAllowed` default already allows `/profile`. The phone tab bar and the Manage or More sheet do not change until phase `011-manage-into-profile` (shared decision 68).
- **`lib/profile/profile-download.test.ts`** and **`lib/profile/profile-totals.test.ts`**: Vitest suites for the pure helpers and the download state reset.
- **`app/tests/profile/profile.spec.ts`**: Playwright spec for navigation, identity, totals, current download, the empty states and Kid totals.
- **`design-system/pages/profile/README.md`** and **`screenshots/`**: Page doc and four captured pictures in the shape required by topic 002.
- **`fork/sk-code--holyarrs/recipes/` and `references/frontend/`**: The general recipes `frontend/add-a-page.md`, `frontend/add-a-module.md`, `frontend/add-messages.md`, `frontend/add-test.md` and `add-a-route-and-permission.md` gain what this page teaches, with source tags, and so do the three listed reference files (shared decision 76).

### Layout

- Desktop (from 768 px): a header row with the picture in an accent ring, the name as the page `h1`, the role line with its shield, and the bell and settings buttons at the end of the row. Under it one row of cards: totals, then the download card. Phase `010` puts the level card first in this row. Under the row the Still to rate link and the privacy note. Phases 005 and 006 add the two columns: favourite shelves at the start, My TV shows and the note at the end.
- Phone: bell at the top start, settings at the top end. Picture, name and role line are centred. Cards are stacked. When the name scrolls out of view a `.topbar` registered with `registerPageTopbar` shows the bell, the name and the settings button.
- Each button is an `IconButton` of at least 44 by 44 with its words as the accessible name. Reading and tab order: bell, name, settings, totals, download, Still to rate, note.
- The three totals tiles are one list, so a screen reader hears each number with its label. Numbers use the grouping of the app language.

### States

| Part | Loading | Failed |
|------|---------|--------|
| Name and picture | `Skeleton` for the name until `/my/profile` answers | The session name and picture |
| Totals | Three skeleton tiles | `LoadError` with `profile.loadFailed` and retry. After a first success the numbers stay |
| Download | Skeleton card | No card. After a first success the last row stays. A 403 or 404 (no rights or the part is off) removes the card |
| Still to rate | Nothing | No link |

Offline is the failed case. No read starts again by itself except the download poll. The picture and name on this page follow `session.s.avatar` and are read again on each visit, so a change in another tab shows on the next visit.

### Download card

The whole card is one link to `/downloads` with a chevron. It reads `Downloading now`, then the row `title`, followed by `· Season {n}` when every entry of the row `episodes` has the same season above 0, then a `ProgressBar` with the percent in text beside it. The poster comes from `titleArtOf([title_id])`; a row without `title_id` draws the placeholder. With more than one active row only the first is drawn. The bar has the accessible name of the card title.

### Words

| Key (`profile.`) | English |
|------------------|---------|
| `title` | `Profile` |
| `totals.title` | `What you watched` |
| `stats.episodes`, `stats.movies`, `stats.time` | `Episodes`, `Movies`, `Total time` |
| `stats.estimate` | `estimate` |
| `stats.timeValue` | `{days} d {hours} h` |
| `stats.hoursValue` | `{hours} h` (under one day) |
| `role.owner`, `role.admin`, `role.member` | `Owner of this server`, `Admin of this server`, `Member of this server` |
| `note.private` | `People on this server see your name, picture and favourites. Your viewing activity and scores stay private unless you share them.` |
| `button.alerts`, `button.settings` | `Alerts`, `Settings` |
| `download.title` | `Downloading now` |
| `download.none` | `Nothing is downloading` |
| `download.open` | `Open Downloads` |
| `download.season` | `Season {season}` |
| `still.link`, `still.count` | `Still to rate`, `{count}` |
| `empty.offTitle`, `empty.offText` | `Watch history is off`, `Your numbers appear here once this server keeps watch history.` |
| `empty.linkTitle`, `empty.linkText` | `No server account linked`, `Link your media server account in Account to count what you watch there.` |
| `empty.noneTitle`, `empty.noneText` | `Nothing watched yet`, `Movies and episodes you watch are counted here.` |
| `loadFailed` | `Could not load your numbers` |

### Routes and exact fields used

This phase adds `GET /api/v1/my/profile-totals` and reads three existing routes:

| Route and method | Permission and scope | Part owner | Request fields | Answer fields used | Kid rule |
|------------------|----------------------|------------|----------------|--------------------|----------|
| `GET /api/v1/my/profile` | `NeedSignedIn` at `accounts/scopes.go:312`, scope read at `accounts/scope_routes.go:317` | Core at `core/parts/table.go:305` | No body or query | `display_name` string, `username` string | Own person only. Kids allowed. |
| `GET /api/v1/my/profile-totals` (new) | `NeedSignedIn` in `accounts/scopes_profile_totals.go`, read scope | Media in `core/parts/table_fork.go` | No body or query | `enabled`, `linked` booleans, `movies`, `shows`, `episodes`, `rewatches`, `minutes` numbers | Own person only. The route filters with the Kid limit before it counts. |
| `GET /api/v1/downloads/view` | `NeedSignedIn` at `accounts/scopes.go:525`, scope read through `ReadRoutes` | Core at `core/parts/table.go:396` | Query `limit=100&rest=0` | `downloads` array. Each row: `phase`, `title`, `name`, `progress` number from 0 to 1, `speed`, `text` | The existing handler answers a non-manager with only their own rows and removes hidden parts. |
| `GET /api/v1/my/ratings/still` | `NeedSignedIn`, read scope | Media at `core/parts/table_fork.go`, from phase `012/005-still-to-rate` | Query `limit=1` | `enabled` boolean, `linked` boolean, `items` array, `total` number, `complete` boolean. Used fields: `total`, `complete` | Defined by `specs/012-f07-personal-ratings/005-still-to-rate/`: the server filters items for the signed-in person's Kid view and `total` counts only allowed items. |

The screen owner in `app/backend/internal/core/parts/table_screens.go` gains `"/profile": Core`.

### Empty state rules

1. Totals above zero show even if `enabled` or `linked` is false (shared decision 37).
2. Zero totals and `enabled` false: `EmptyState` with `profile.empty.offTitle` and `profile.empty.offText`.
3. Zero totals, `enabled` true and `linked` false: `profile.empty.linkTitle` and `profile.empty.linkText`.
4. Zero totals, `enabled` true and `linked` true: `profile.empty.noneTitle` and `profile.empty.noneText`.

When the totals read fails, the page shows the failed state of the table above and no number.

### Totals route

`mediaservers/routes_profile_totals.go` holds `func (h *Handlers) myProfileTotals`. `routes.go` registers it beside the month route of feature 9, before the `h.Vault == nil` return, so it works without a vault. It exports `func (h *Handlers) TotalsOf(ctx, userID, max, before)` so phase 007 reuses the rules. A `before` time that is not zero leaves out later plays. The own route passes the zero time.

1. Call `ProfilePlays` of phase `006/synced-join-and-dedupe` in the form that phase defines (shared decisions 57 and 69) and drop rows with `Hidden`. Own, synced, imported and owner Kodi rows are the reader's job (shared decision 45). This route merges nothing. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds), and `loc` and `title` nil.
2. Kid: keep a play only when its title is allowed. A Library title goes through `AllowedTitleIDs`. A title outside the Library goes through the rating of the title lookup. An unknown rating hides it.
3. `movies` counts distinct movie keys. `episodes` counts distinct (show key, season, episode) with season above 0. `shows` counts distinct show keys with such an episode. `rewatches` counts rows beyond the first of each movie key or episode.
4. `minutes` sums every kept row, season 0 included: `items.runtime` of the matched Library episode, else `titles.runtime_minutes`, else the TMDB running time from the title lookup, else 0. Library rows are read through `mediafiles.LoadTitle` and `mediafiles.EpisodesOfTitle`.
5. `enabled` is the watch history switch and `linked` is set as `WatchedBy` sets it at `mediaservers/watched_mine.go:35-77`.

The title lookup is a function field `h.ProfileTitle(ctx, kind, tmdbID)` set in `cmd/holyarrs/routes.go`. It returns name, year, poster, backdrop, rating, status, running minutes and episodes with season, number, air day and running minutes, from the metadata provider and its cache. A failed lookup adds no minutes and never fails the request. It is safe to call several at once and it stops when `ctx` ends, because `014/month-read-api` calls it that way. `KidMax` and `AllowedTitleIDs` are the fields phase `008-f03-up-next/002-up-next-backend` adds. This phase adds them only when they are not there yet.

`GET /downloads/view?limit=100&rest=0` fills `profileDownload.row` with the first row whose `phase` is in `nowPhases`: `waiting`, `downloading`, `stalled`, `paused`, `waiting_to_import` or `importing`. When the row is null, the card shows `profile.download.none`. When the read fails, the last row stays.

`GET /my/ratings/still?limit=1` fills the Still to rate count from `total`. `ProfileView` renders a link to `/profile/ratings` using `profile.still.link` and shows the number with `profile.still.count` only when `complete` is true, because `total` can be too low while it is false. While `complete` is false it asks again up to five times, as the list of `012/005-still-to-rate` does, and the link shows without a number until then or when the last answer is still not complete. When the read fails, the link is hidden and the other cards still render. A complete answer shows its `total`, including 0.

### Component names, screen owner and message files

- Components: `ProfileView` plus reused shared parts `IconButton`, `Avatar`, `SettingsCard`, `ProgressBar`, `Skeleton`, `LoadError` and `EmptyState`. No new shared part and no new token.
- Page: `/profile`. Screen owner: Core in `table_screens.go`. Menu rows: sidebar `yours` row after Calendar and before Requests, phone menu sheet and account menu.
- Message files: new `app/frontend/src/lib/core/i18n/messages/en/profile.json` with the 27 keys of the Words table. Edited `messages/en/frame.json` with `frame.nav.profile` set to `Profile`. No new message file in `server-lines.json`.
- Layer and route map: `profile: 9` in `LAYER` and `[/^routes\/profile\b/, 'profile']` in `ROUTES` in `structure-graph.ts`. The module imports only `core`, `ui` and lower numbered modules through their `index.ts`. It imports `#lib/downloads/index.ts` (layer 5).
- Playwright: add `{ name: 'profile', testMatch: '**/profile/*.spec.ts', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] }` to `playwright.config.ts`. Add `/profile` to `pages` in `phone-audit.spec.ts`.
- Design system and code skill: add `design-system/pages/profile/README.md` and four pictures in `design-system/pages/profile/screenshots/` named as topic 002 requires, add the `/profile` entries to `design-system/pages/pages.json` and `design-system/pictures.json`, add to the five general recipes above, update `routes-and-guards.md`, `i18n-and-messages.md` and `testing-and-checks.md`. Run `node design-system/scripts/check.mjs` from the repository root, the citation check of the code skill and the two `rg` checks on `SKILL.md`.

### Upstream files edited and release-move conflicts

Edited upstream files: `app/frontend/src/structure-graph.ts`, `app/frontend/src/routes/(frame)/nav.ts`, `app/frontend/src/routes/(frame)/nav.test.ts`, `app/frontend/src/routes/+layout.svelte`, `app/frontend/src/lib/core/i18n/messages/en/frame.json`, `app/frontend/src/lib/downloads/index.ts`, `app/frontend/playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts` and `app/backend/internal/core/parts/table_screens.go`.

Keep every edit small and additive: one `LAYER` row, one route regex, one nav row, one account menu item, one frame key, one export line, one Playwright project, one phone-audit page entry, one screen owner row, the updated expected Your stuff arrays in `nav.test.ts` with `Profile` after Calendar and before Requests. On a move to a newer release, `fork/repin.sh` runs `git rebase --onto <new> <old> sofa-time` and aborts on a conflict. Keep the newer release code, reapply these lines in their new positions, rebuild, rerun the profile e2e, the frame tests and the phone audit, and refresh the page pictures if the layout changed. Also edited: `mediaservers/routes.go`, `cmd/holyarrs/routes.go`, `plugin_scopes.json`, `openapi.json`, `route-table.txt` and `docs/dev/api-routes.md`. Regenerate the last three, do not hand-merge them. `appframe.spec.ts` is not edited, because its number counts waiting requests (shared decision 27).

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/profile-totals`. Why: it only reads.

### Mockups

Made before the build, in the live artifact of shared decision 132, with the design system, real parts of HolyArrs and made-up data. Each one in phone and desktop, light and dark. The concept pictures are the start.

- `/profile`, phone and desktop, with picture, name, role, totals, the download card and the Still to rate link.
- The phone top bar after scrolling.
- States: loading, totals failed, nothing watched, nothing downloading, a long name and a Kid.

Example screens, what to take from each:

- `context/inspiration/phone/Plex - Profile - 03.webp`: cover, picture, name and three totals.
- `context/inspiration/phone/Plex - Friend profile - 02.webp`: large totals that read at a glance.
- `context/inspiration/phone/Letterboxd - Member stats - 03.webp`: totals with their labels, hours included.
- `context/inspiration/phone/YouTube - Profile - 02.webp`: name first, then shelves and links.
- `context/inspiration/phone/Audible - Profile - 01.webp`: a plain header with a settings button.
- `context/inspiration/phone/IMDb - Profile - 03.webp`: counts that double as links.
- `context/inspiration/desktop/SoundCloud - Updating profile information - 01.webp`: header band with picture and counts.
- `context/inspiration/desktop/YouTube - History - 01.webp`: a desktop page of name and shelves.
- `context/inspiration/desktop/TIDAL - Editing profile - 01.webp`: an empty profile that says what to do.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the dependencies, the existing profiles and counts and the missing route. Implementation adds the helpers, the view, the messages, the navigation entries, the screen owner, the tests and the design system and code skill updates. Verification runs build, check, lint, unit tests, profile e2e, phone audit, Go checks, design system check and code skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run the frontend commands from the repository root on a clone path without spaces, as the review notes require. Run `npm --prefix app/frontend run build` before `e2e` because the Playwright server serves `app/frontend/dist`.

1. `(npm --prefix app/frontend run build)` prints `word check: clean` and exits 0.
2. `(npm --prefix app/frontend run check)`, `lint` and `test` exit 0.
3. `(npm --prefix app/frontend run e2e -- --project=profile)` exits 0.
4. `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and audits `/profile` at 360 and 390 wide.
5. `(go test ./app/backend/internal/core/parts/... ./app/backend/internal/mediaservers ./app/backend/internal/accounts ./app/backend/cmd/holyarrs)` exits 0.
6. `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
7. `(node design-system/scripts/check.mjs)` exits 0.
8. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.

The profile e2e covers: sidebar row under Your stuff and the phone menu sheet row open `/profile`, display name and username fallback with the avatar placeholder, totals and total time from a stubbed totals answer, the role line, bell, settings button and privacy note, one downloading row chosen over a done row, the Still to rate link with its stubbed `total`, no number while `complete` is false, and its target `/profile/ratings` or a hidden link on a failed read, watch-history-off and password-only empty states, and a failed totals read with its retry. It also covers skeletons while the answers are held, the season line on the download card, the progress change on a second poll and the phone top bar after a scroll. The Go tests cover totals, season 0, rewatches, running time, history off and the Kid filter. The unit tests cover the time words and the download selector and reset. The phone audit handles the light and dark and 360 and 390 wide layouts and the layout uses logical properties for right to left.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/013-f08-personal-profile/002-profile-tables-cleanup` for phase order and the tables used by features 2 and 10.
- `specs/006-f01-watched-history/005-synced-join-and-dedupe` for `ProfilePlays`.
- `specs/012-f07-personal-ratings/005-still-to-rate/` for `GET /api/v1/my/ratings/still` and the `total` count.
- `specs/002-holyarrs-design-system` for `design-system/` and the page doc shape, capture tool and `node design-system/scripts/check.mjs`.
- `specs/001-holyarrs-code-skill` for `fork/sk-code--holyarrs`, the local skill link, the citation check and the general recipes.
- Screens that shaped the choices: Letterboxd (Member profile, picture and name first, one scroll), Plex (Profile, watched totals in one card that says what they are). The HolyArrs pictures decide the layout.
- Existing Go packages `core/parts` and JavaScript packages already in `app/frontend/package.json`. No new package, no new token and no new shared part.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: `/profile` breaks the app frame tests, the phone audit, the word check or the structure check, or the design system check rejects the page doc or pictures. Revert the phase commit. This removes the page, module, message file, Playwright project, profile e2e, screen owner row, design system profile folder and its manifest entries, restores the edited frame files and skill references, and removes the totals route and leaves the database untouched because this phase adds no table.
<!-- /ANCHOR:rollback -->

---

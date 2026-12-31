---
title: "Implementation Plan: Hide a title"
description: "Add hidden-title routes and store helpers over the public_profile_hidden_titles table from phase 002, filter hidden titles from every other-person view, and place a HideTitleButton on the title page through the feature 2 seam. Add a watch-history-off hook in mediaservers and shared privacy helpers with tests."
trigger_phrases:
  - "hide title plan"
  - "phase 6 hide title plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Hide a title

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27 backend and Svelte 5 with SvelteKit and TypeScript frontend |
| **Framework** | HolyArrs `internal/profiles` handlers on `net/http`, `lib/ui` parts and the named title page places owned by feature 2 |
| **Storage** | Existing SQLite table `public_profile_hidden_titles` created by `002-visibility-settings-api`. No new migration in this phase |
| **Testing** | Go `testing` with `httptest`, Vitest, Playwright profiles project, phone audit, design-system check and skill checks |

### Overview
Add three `NeedSelf` routes in `routes_visibility.go` over `store_visibility.go` for per-person hidden title keys. Add one shared filter and privacy helpers in `service.go` so every same-server read, the mediafiles other-person profile view, and later preview or publish builders omit hidden titles. Add one watch-history-off hook in `mediaservers` and a `HideTitleButton.svelte` passed through the named `titleActions` place from feature 2. Prove the work with profile, mediafiles and accounts tests, snapshot and OpenAPI checks, frontend checks, the profiles browser project and the design and skill checks.
<!-- /ANCHOR:summary -->

### Behaviour of the Controls

| Case | What happens |
|---|---|
| Who sees them | A non-Kid person while the owner switch is on, also while private, so a title can be hidden before anything is shared. A Kid and a feature that is off see no button, menu item, chip or banner, and the client sends no request |
| Title page button | "Hide from others", or "Show to others" when hidden. The same words as the history menu. It is drawn only after the hidden list loaded, so it never flips |
| Press | The button or menu item is busy until the answer. Then the toast "Hidden from others" or "Others can see this again" with Undo, which sends the opposite request |
| Failure | The old state stays. Toast "Couldn't save. Nothing changed." |
| A show | A hide covers the whole show, also from an episode row. The second line of the menu item reads "Hides the whole show. It stays in your own history." and every row of the show gets "Only you". A movie keeps "It stays in your own history" |
| Banner | "Followers see a title one day later, so you have time to hide it." Only while the `watched` part is not at Only me |
| Two tabs or devices | `PUT` and `DELETE` are idempotent. `loadHiddenTitles()` reads once per session into the store, updates it from each write, and reads again on `visibilitychange`. Title pages share that one list |
| Keyboard and screen reader | The menu item opens with the row menu and its two lines are its accessible name. "Only you" is text, not only a lock icon. Focus stays on the button after a press |

The toast with Undo follows YouTube (hiding a channel from recommendations): no question before an act that is easy to take back.

### Both Title Addresses

`routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/LibraryTitlePage.svelte` draw the same `TitlePage`. Both pass the `titleActions` and `titleExtras` snippets of this phase. The browser test opens a Library title at each address.

### Watched History Page

`lib/mediafiles` does not import `lib/profiles`. The route page `routes/settings/watched-history/+page.svelte` loads the hidden titles and the watched audience and passes down: `HistoryDay` and `HistoryEntry` get `hidden?: boolean` (draws the chip), `EntryMenu` gets `extra?: {label: string, note: string, run: () => void}`. The banner is in the page. Keys: `profiles.hideTitle.banner`, `profiles.hideTitle.onlyYou`, `profiles.hideTitle.fromOthers`, `profiles.hideTitle.keepsHistory`, `profiles.hideTitle.toOthers`, passed to the parts as plain strings.

Dependency: `specs/006-f01-watched-history/009-watched-history-page/`.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] The `public_profile_hidden_titles` table exists in the phase 002 fork migration and today's absence of the route and button is recorded

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused')` prints `ok`
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec, plan, tasks, design-system title page doc, code skill references)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Module service and store with route handlers and shared visibility helpers.

### Key Components
- **`profiles/store_visibility.go`**: SQL for hidden rows over `public_profile_hidden_titles`. Functions `ListHiddenTitles`, `HideTitle`, `UnhideTitle` and `HiddenTitleKeys`. All SQL stays in the store file and owns only profiles tables.
- **`profiles/service.go`**: validation of `kind` in `movie` or `show` and a key with `tmdb_id` or `ref`, plus the shared helpers `HiddenTitleKeys`, `HiddenTitlesOfPeople`, `FilterVisiblePlays`, `PublicDay`, `PreviewPayload`, `PreviewHash`, `CanPublish`, `ClearPublishedWatched`, `MarkTitleRemoved` and the injected `QueueRefresh` callback seam for the later hosted phase.
- **`profiles/routes_visibility.go`**: three handlers and route registration. Each checks the owner feature switch and refuses a Kid with 403.
- **`mediaservers/store_watch.go`**: exported hook registry `SetWatchHistoryOffHook` and `runWatchHistoryOffHooks`. This is the only watch-history-off hook in the topic. Phase 012 registers into this same registry and adds no second hook variable. Existing `SetWatchHistory` behavior stays unchanged.
- **`mediaservers/routes_watch.go`**: after `SetWatchHistory(false)` commits in `putWatchHistory`, runs the registered profile hook so stored previews are dropped.
- **`HideTitleButton.svelte`**: props `{ kind: string, tmdbId?: string, ref?: string, name?: string }`. Reads and writes the hidden-title list through `api.ts` and `visibility.svelte.ts`, shows Hide from others or Show to others, and shows a toast with Undo.
- **`profiles/visibility.svelte.ts`**: adds `hiddenTitles`, `isHidden(kind, tmdbId, ref)`, `loadHiddenTitles()`, `hideTitle(key)` and `showTitle(key)`.
- **Title page place**: feature 2 owns `TitlePage.svelte` and its hero actions. `specs/007-f02-title-page-buttons/002-download-labels-check-releases` adds the named `titleActions` place. Pass `HideTitleButton` from `routes/title/[kind]/[tmdb]/+page.svelte` into `titleActions`. Do not edit `TitlePage.svelte`. Keep the browsing Hide sheet and its `hidden` table untouched.
- **`mediafiles/routes_profile_view.go` and `cmd/holyarrs/routes.go`**: add `HiddenKeys` on `mediafiles.Handlers`. `getProfileView` checks each favourite row, each score row and the cover title, chosen or fallback, and drops hidden ones. It does not query once per row: the callback is `HiddenKeys func(ctx context.Context, q database.Lister, userID int64) (map[string]bool, error)`, keyed `kind|tmdb_id|ref`, called once per request. A hidden or too young favourite is never used as cover. `cmd/holyarrs/routes.go` sets it to `profiles.HiddenTitleKeys` beside the other `a.mf` callbacks, and its days and scores functions drop hidden titles before they count. The totals come already summed from `mediaservers.TotalsOf` of `013/own-profile-first-cut`, so this phase widens it in `mediaservers/routes_profile_totals.go` to `TotalsOf(ctx, userID, max, before, hidden map[string]bool)`, with the same `kind|tmdb_id|ref` keys. It drops those `ProfilePlays` rows before it sums. The wiring passes the keys of `HiddenTitleKeys` for that person, and the own totals route passes nil. `TestTotalsOfDropsHiddenTitles` in `routes_profile_totals_test.go` proves it. Days use `FilterNewActivity` and `PublicDay`. Totals use plays, scores use `updated_at` and favourites use `CreatedAt` at least 24 hours old (shared decisions section 7.81). The answer for the own id gets the same filters. Older code builds no hidden-title work in advance.
- **`discover/calendar.go`**: only while the owner switch is on (decision 100). After `profiles.TitleFollowsVisible`, a follower is named only when that person did not hide the title and the follow row is at least 24 hours old (`created_at` of `follows` or `tmdb_follows`). Else the follower counts in `followers_hidden`. A month of dates holds many titles and people, so it reads the hidden keys of all followers in one query per request (`profiles.HiddenTitlesOfPeople(ctx, q, ids)`), never one per date. `calendar_waiting.go` uses the same helper. The viewer's own name always shows.

### Table Used (Created by Phase 002)
No new table is defined in this phase. The table is created by `specs/015-f10-public-profiles/002-visibility-settings-api` in `migrations/fork/<next>_f10_profiles.sql` and must have these columns and types.

| Column | Type | Constraint | Notes |
|--------|------|------------|-------|
| `user_id` | `INTEGER` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | The person who hides the title |
| `kind` | `TEXT` | `NOT NULL CHECK (kind IN ('movie', 'show'))` | Title kind |
| `tmdb_id` | `TEXT` | `NOT NULL DEFAULT ''` | TMDB id when known |
| `ref` | `TEXT` | `NOT NULL DEFAULT ''` | Feature 1 title key for a show without a TMDB id |
| `hidden_at` | `TEXT` | `NOT NULL` | UTC time written on hide or refresh |
| primary key | | `(user_id, kind, tmdb_id, ref)` | One hidden row per person and key |
| check | | `tmdb_id <> '' OR ref <> ''` | At least one key part must be present |

Person delete cleanup for this table belongs to `002-visibility-settings-api`. Title delete needs no row cleanup because rows hold `kind`, `tmdb_id` and `ref`, not `title_id`.

### Routes

| Method | Path | Permission | Scope | Part owner | Kid rule |
|--------|------|------------|-------|------------|----------|
| `GET` | `/api/v1/my/profile-visibility/hidden-titles` | `NeedSelf` | `read` through `ReadRoutes` | `Core` | 403 |
| `PUT` | `/api/v1/my/profile-visibility/hidden-titles` | `NeedSelf` | `write` | `Core` | 403 |
| `DELETE` | `/api/v1/my/profile-visibility/hidden-titles` | `NeedSelf` | `write` | `Core` | 403 |

All three routes are added to the closed list in `accounts/plugin_scopes.json`. When the owner feature switch `this_app/public_profiles` is off, all three return 404 code `feature_off` through the shared profiles gate.

### Request and Answer Fields
- `GET`: no body and no query. Answer 200 `{"titles":[{"kind":"movie","tmdb_id":"411","ref":"","hidden_at":"2026-12-29T10:00:00Z"}]}`. An empty list answers `{"titles":[]}`.
- `PUT`: JSON body `{"kind":"movie","tmdb_id":"411","ref":""}`. `kind` must be `movie` or `show`. At least one of `tmdb_id` or `ref` must be non-empty. Body over 4 KiB returns 413. Answer 200 `{"hidden":true,"kind":"movie","tmdb_id":"411","ref":"","hidden_at":"2026-12-29T10:00:00Z"}`. Repeated PUT updates `hidden_at` and still answers 200.
- `DELETE`: JSON body `{"kind":"movie","tmdb_id":"411","ref":""}` with the same validation. Answer 200 `{"hidden":false,"kind":"movie","tmdb_id":"411","ref":""}` whether or not the row existed.
- Invalid `kind`, empty key or bad JSON answers 400 with a plain message. A signed-in person only reads and writes their own rows and no route accepts a `user_id` field.

### Other-Person Filter and Privacy Helpers
- `HiddenTitleKeys(ctx, q, userID)` is read once by every same-server profile read in `routes_public.go` through `service.go`: favourites, cover, totals, watched rows, Watching now, overlap and list items. The same builder takes the 24 hour rule of phase 004 from `PublicDay` and `FilterNewActivity`.
- `FilterVisiblePlays` removes only rows whose key is hidden. It keeps imported plays and titles that left the Library, which are marked not on the server (section 7.56). `FilterNewActivity` additionally drops plays with `Imported` true (PR-03) and is used only by lists of new activity. Plays come from `mediaservers.ProfilePlays`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`. Each caller passes its own `from`, `to` and `loc`.
- `PublicDay(t, now time.Time, viewer *time.Location) (string, bool)` returns the day `YYYY-MM-DD` in the viewer's time zone, only when `now.Sub(t) >= 24*time.Hour` (PR-02, section 7.46). It never returns a clock time.
- `PreviewPayload` builds only opened parts with no library, download, request, server address, email or sign-in name field (PR-10).
- `PreviewHash` hashes the canonical JSON of `PreviewPayload`. `CanPublish` returns false unless `public_profiles.preview_hash` equals the current hash and `preview_at` is set (PR-17). Later hosted publishing must call this check. Phase 010 calls `PreviewHash` and `CanPublish`. Phase 012 extends `PreviewPayload` for the opened profile parts and calls `PreviewHash` and `CanPublish`. No later phase adds a second payload builder, hash function or publish comparison.
- `ClearPublishedWatched` runs from the watch-history-off hook and clears every stored preview hash. It changes no audience, because a person's own plays do not depend on watch history. Phase 012 registers its hosted delete or refresh on the same phase 006 hook and adds no second hook variable.
- `MarkTitleRemoved(kind, tmdbID, ref)` clears matching preview hashes and calls the injected `QueueRefresh` callback for each affected list or profile. In this phase the callback may be nil. The test injects a fake and checks the call (keeps `TestRemovedTitleMarkedOffServerAndRefreshQueued`).
- All helpers are covered by tests in `public_test.go` with the exact names named in the privacy rules.

### Component Names and Message Files
- Components: `HideTitleButton.svelte` in `app/frontend/src/lib/profiles/`, existing `Button`, `Menu` and `Sheet` from `lib/ui`, existing `toasts` from `lib/core/toasts.svelte.ts`.
- Messages live in `app/frontend/src/lib/core/i18n/messages/en/profiles.json` under `profiles.hideTitle.*` with keys for label, hide action, show action, hidden state, saved toast, removed toast and error. Avoid banned words.
- Test ids: `hide-title-button` and `hide-title-state` for Playwright.

### Upstream Files Edited and Newer Release Conflicts
Upstream files edited: `app/backend/internal/mediaservers/store_watch.go`, `app/backend/internal/mediaservers/routes_watch.go`, `app/backend/internal/mediafiles/routes_profile_view.go`, `app/backend/internal/mediafiles/routes_profile_view_test.go`, `app/backend/cmd/holyarrs/routes.go`, `app/backend/internal/discover/calendar.go`, `app/backend/internal/discover/calendar_waiting.go`, `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/tests/whole-app/phone-audit.spec.ts`, `app/tests/profiles/other.spec.ts`, plus generated `openapi.json`, `route-table.txt`, `json-keys.txt` and `docs/dev/api-routes.md`. Fork files from earlier phases edited: `profiles/routes_visibility.go`, `profiles/store_visibility.go`, `profiles/service.go`, `profiles/public_test.go`, `accounts/scopes_profiles.go`, `accounts/plugin_scopes.json`, `core/parts/table_fork.go`, `messages/en/profiles.json`, `lib/profiles/api.ts`, `types.ts`, `visibility.svelte.ts`, `index.ts`.

On a newer release, run `fork/repin.sh`. If the mediaservers hook, the mediafiles callback or the title page place conflicts, keep the new upstream file and re-apply the small hook call, callback or `titleActions` use. If feature 2 changed the place name, use the defined place and keep one button. Regenerate snapshots, OpenAPI and API docs with `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`. Do not hand-merge generated files. Rerun all profile, mediaservers, accounts, structure, OpenAPI and frontend checks after the repin.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/my/profile-visibility/hidden-titles`. Why: it only reads.
- `settings`: `PUT /api/v1/my/profile-visibility/hidden-titles`. Why: it changes a setting of the person, so Settings is meant here.
- `delete`: `DELETE /api/v1/my/profile-visibility/hidden-titles`. Why: it takes something away.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/006`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Title page with the hide button: shown, hidden, saving, failed. Both title addresses.
- Watched history with the banner, the "Only you" chip and the row menu (bottom sheet on the phone). Kid: none of this.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Netflix - Hiding a movie from watch history - 02.webp`: Hide in the menu of a title.
- `context/inspiration/phone/Hulu - Removing content from watch history - 02.webp`: a single title action in a menu.
- `context/inspiration/desktop/YouTube - Hiding a channel from recommendations - 02.webp`: hiding happens at once and the toast has Undo.
- `context/inspiration/desktop/Netflix - Viewing activity - 02.webp`: a hide control per history row.
- `context/inspiration/phone/Spotify - Turning on a private session - 04.webp`: a label that stays while something is hidden.
- `context/inspiration/desktop/Prime Video - TV shows detail - 02.webp`: where title actions sit on desktop.
- `context/inspiration/phone/Paramount+ - Movie detail - 02.webp`: small square actions under the main button.
- `context/inspiration/phone/Hypelist - Item options - 02.webp`: item sheet with several actions.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms the missing route and button and reads the table shape from phase 002. Implementation adds store and service helpers, routes, permissions, part owners, snapshots, the mediaservers hook, the hide button and state store, the title page seam use and tests. Verification runs the profile, mediaservers, accounts, structure, OpenAPI, frontend, browser, design-system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a clone path with no spaces.

- `go test ./app/backend/internal/profiles -run 'TestHiddenTitle'` must print `ok`.
- `go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused'` must print `ok`.
- `go test ./app/backend/internal/mediaservers/... ./app/backend/internal/mediafiles/... ./app/backend/internal/accounts/...` must print `ok`.
- `go test ./app/backend/internal/discover -run 'TestCalendarHiddenTitleFollowerNotNamed|TestCalendarFollowerHiddenWhenPrivate'` must print `ok`.
- `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` must print `ok`.
- `go test -tags structure ./app/backend/tools/structurecheck` must print `ok`.
- `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run build` must exit 0.
- `npm --prefix app/frontend run e2e -- --project=profiles` must pass `public-profile.spec.ts`.
- `npm --prefix app/frontend run test:e2e:phone-audit` must exit 0.
- `node design-system/scripts/check.mjs` must exit 0.
- From the repository root, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` must exit 0.

Regeneration commands: `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`. Do not edit `testdata/baseline-migrations.txt` because this phase adds no migration and the structure check hashes only main and events migrations.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go standard library and existing `internal/profiles`, `internal/mediaservers`, `internal/accounts`, `internal/core/webserver` and `internal/core/database` packages. No new Go package.
- Existing `lib/ui` parts and `lib/core/api.ts`, `lib/core/toasts.svelte.ts` and `lib/core/paths.ts`. No new npm package.
- `specs/015-f10-public-profiles/002-visibility-settings-api`, `specs/015-f10-public-profiles/004-same-server-profiles`, `specs/013-f08-personal-profile/007-profile-edit-view-api`, `specs/007-f02-title-page-buttons/002-download-labels-check-releases`, `specs/007-f02-title-page-buttons/009-phone-bar-and-polish`, `specs/006-f01-watched-history/003-plays-and-hidden-tables`, `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system`.
- `specs/012-f07-personal-ratings/004-score-tile-and-sheet/` for `LibraryTitlePage.svelte`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a hidden title still appears in another person's view, a route lacks the Kid or feature-switch check, or the title page seam breaks feature 2. Roll back by reverting the phase commit on `sofa-time`. The `public_profile_hidden_titles` rows are harmless without the route. The table itself belongs to phase 002 and stays. Re-run the structure and OpenAPI checks after the revert and regenerate snapshots if the route removal changes them.
<!-- /ANCHOR:rollback -->

---

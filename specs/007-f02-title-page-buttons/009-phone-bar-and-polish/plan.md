---
title: "Implementation Plan: Phase 9: phone-bar-and-polish"
description: "Add a fixed phone title bar with Download and secondary icon actions after scroll past, show Where to watch as plain names from the metadata answer, and update the board and docs for the final checks."
trigger_phrases:
  - "phone bar and polish plan"
  - "title page phone bar implementation"
  - "where to watch title page plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: phone-bar-and-polish

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | TypeScript and Svelte 5 runes in the frontend, Go metadata route read only |
| **Framework** | SvelteKit title page and app frame components |
| **Storage** | No new table and no database read. Calls existing metadata and earlier title action routes. |
| **Testing** | Vitest unit tests, Playwright projects `titlebuttons`, `phone`, `a11y` and `phone-audit`, Go structurecheck, design system check |

### Overview
Create `TitlePhoneBar.svelte` and mount it on phone title pages through `TitleHeroActions.svelte`. The bar replaces the tab bar, shows Download first and adds the watched, lists and favourite icons after the hero action row scrolls past. Show Where to watch in `TitlePage.svelte` from the existing metadata `streaming` names. Prove it with unit tests, e2e at phone and desktop widths, axe, the phone audit and the design system check.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(npm --prefix app/frontend run e2e -- --project=titlebuttons && npm --prefix app/frontend run e2e -- --project=phone && npm --prefix app/frontend run e2e -- --project=a11y && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0
- [ ] `(node design-system/scripts/check.mjs)` exits 0 and the code skill recipe and reference name `TitlePhoneBar` and Where to watch
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Fixed phone bar over shared title state

### Key Components
- **`TitlePhoneBar.svelte`**: New fixed bottom `nav` component with `data-testid="title-phone-bar"`. Props are `anchor` with default `[data-title-actions]`, `titleKey`, `download` snippet, optional `watched`, `lists` and `favourite` snippets, and `label`. It observes the anchor with `IntersectionObserver` and keeps `past` false until the anchor leaves the viewport above. It shows `download` full width when `past` is false. It shows `download` plus the three secondary snippets in one capsule when `past` is true. CSS shows it only at `max-width: 767px`. On mount it sets `data-title-phone-bar` on the `.ui-shell` element and on `<html>`, and on destroy it removes both. It adds `scroll-padding-bottom` of its own height to the page while it is there, so a focused control scrolls clear of it. The bar holds its height when the secondary controls appear, so the page does not jump.
- **`TitleHero.svelte`**: Wraps `{@render actionRow?.()}` in a `div` with `data-title-actions` and the same flex, wrap, align and gap rules as `.actions`, so the anchor exists without changing the hero layout.
- **`TitleHeroActions.svelte`**: Renders the labelled controls in the hero row and renders `TitlePhoneBar` with snippets that wrap the same Download, Mark watched, Lists and Favourite controls and the same props and shared state. It passes `titleKey` as `kind:tmdb`. The bar's copies are the compact `phone` form of each control (`TitleWatchedButton` gets that prop here, the other two have it from phase 008), with test ids ending in `-phone`. They read the shared stores, so they add no request, and only the pressed copy opens its popover or sheet. At 767px and narrower, CSS hides the hero row's first action while the bar is there, so Download never shows twice.
- **What shaped this**: `t-show-p`, `t-after-p`, `t-more-d`, `t-more-p` and `t-board-d`. From inspiration: a titled ways-to-watch block with one card per service and a short line under its name (Apple TV, movie detail). The bottom bar follows the concept pictures only.
- **Side panel states**: an empty section is left out with its heading. With no crew there are no tabs, only the cast. The tabs are a `tablist` with arrow keys, and `See all` keeps today's full list.
- **`TitleSidePanel.svelte`**: New. `Where to watch` shows one card per service of `info.streaming` with its plain name and the word `Subscription`, because that list holds only subscription services. No logo and no extra request. On desktop the side column holds `Where to watch`, `Cast and crew` as a list with photo, name and role and a `See all` link, and `Related links` as cards for IMDb, The Movie Database, Trakt and Simkl (and Letterboxd where the page links it today). `Related titles` with name, year and an `On server` badge, and `Videos`, follow in the main column. On phone the order is `Cast | Crew` tabs with round photos, names and roles, `Related titles`, `Videos` and `Related links` as a row that scrolls. The cast, related titles and videos come from the parts the page already has. The link chips move into `Related links`. The Simkl address form is not used in HolyArrs today, so the builder checks it in the Simkl documentation.
- **`TitlePage.svelte`**: Places `TitleSidePanel` and adds bottom room for the phone bar with `.tp:has(.title-phone-bar)`. Cast shelf and link chips move into the panel, so the file stays under 800 lines.
- **`TitleDownloadButton.svelte`**: While a show downloads and no season is left to download, its button reads `Downloading {percent}%` with a fill from `titlePercent()` of phase 004's `title-downloads.svelte.ts`, and then `On server`, as the movie button of phase 003 does. It adds no read of its own.
- **`ToastList.svelte`**: one phone rule, `:global(html[data-title-phone-bar]) .toasts`, moves the stack from under the top bar to just above the phone bar, safe area included. Other pages keep the toasts at the top.
- **`AppShell.svelte`**: Adds one phone CSS rule that hides the tab bar while a title phone bar is present. `TitlePhoneBar.svelte` sets `data-title-phone-bar` on the `.ui-shell` element and removes it when it goes away. The rule targets `.ui-shell[data-title-phone-bar] :global(.ui-tabbar)` inside `@media (max-width: 767px)`, because the `nav.ui-tabbar` markup lives in `TabBar.svelte`. The rule uses no `:has` selector, so the existing `topbar-state.test.ts` check that forbids `.ui-shell...:has(` in `AppShell.svelte` passes unchanged. No tabbar markup or navigation changes and `TabBar.svelte` is not edited.
- **`discover/index.ts`**: Exports `TitlePhoneBar`.
- **Earlier controls**: `TitleDownloadButton.svelte`, `TitleMovieDownloadButton.svelte`, `TitleWatchedButton.svelte`, `TitleListButton.svelte` and `TitleFavouriteButton.svelte` keep their own logic and shared stores. The phone bar wraps them and adds no second action implementation.

### Tables, Columns and Types

This phase defines no table and no migration. It reads no SQL table directly. Its action controls reuse routes owned by earlier features. The tables behind those routes are listed here so the action contract is exact.

`user_plays` owned by feature 1 in `specs/006-f01-watched-history/003-plays-and-hidden-tables/`:

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `season` | INTEGER NOT NULL DEFAULT 0 |
| `episode` | INTEGER NOT NULL DEFAULT 0 |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `watched_at` | TEXT NOT NULL |
| `import_run_id` | INTEGER NULL, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL |

Checks: `tmdb_id <> '' OR ref <> ''`, movie has season 0 and episode 0, show has episode greater than 0 and season at least 0.

`user_unwatched` owned by feature 1:

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `season` | INTEGER NOT NULL DEFAULT 0 |
| `episode` | INTEGER NOT NULL DEFAULT 0 |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `hidden_before` | TEXT NOT NULL |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL |

Unique key `(user_id, kind, tmdb_id, ref, season, episode)`.

`user_lists` owned by feature 4 in `specs/009-f04-watchlist-and-lists/002-list-tables-store/`:

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `name` | TEXT NOT NULL CHECK (length(trim(name)) > 0) |
| `kind` | TEXT NOT NULL CHECK (kind IN ('watchlist','personal')) |
| `shared` | INTEGER NOT NULL DEFAULT 0 CHECK (shared IN (0,1)) |
| `cover_kind` | TEXT NOT NULL DEFAULT '' CHECK (cover_kind IN ('','movie','show')) |
| `cover_tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `cover_ref` | TEXT NOT NULL DEFAULT '' |
| `sort` | INTEGER NOT NULL DEFAULT 0 |
| `import_run_id` | INTEGER nullable, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL |

`user_list_items` owned by feature 4:

| Column | Type and rule |
|---|---|
| `id` | INTEGER PRIMARY KEY |
| `list_id` | INTEGER NOT NULL REFERENCES `user_lists(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `title_id` | INTEGER REFERENCES `titles(id)` ON DELETE SET NULL |
| `position` | INTEGER NOT NULL |
| `added_at` | TEXT NOT NULL |
| `import_run_id` | INTEGER nullable, no default, no foreign key, `NULL` for rows added by hand |
| `created_at` | TEXT NOT NULL |
| `created_by` | TEXT NOT NULL |
| `updated_at` | TEXT NOT NULL |
| `updated_by` | TEXT NOT NULL |

Checks: `tmdb_id <> '' OR ref <> ''` and `UNIQUE (list_id, kind, tmdb_id, ref)`.

`favourites` owned by feature 8 in `specs/013-f08-personal-profile/`:

| Column | Type and rule |
|---|---|
| `user_id` | INTEGER NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT NOT NULL CHECK (kind IN ('movie','show')) |
| `tmdb_id` | TEXT NOT NULL DEFAULT '' |
| `ref` | TEXT NOT NULL DEFAULT '' |
| `created_at` | TEXT NOT NULL |

Primary key `(user_id, kind, tmdb_id, ref)` and `CHECK (tmdb_id <> '' OR ref <> '')`.

### Routes Called, Not Defined

| Method and path | Request fields | Answer fields used | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|---|---|
| `GET /api/v1/metadata/{kind}/{tmdb_id}?region={ISO}` | Query `region` two-letter country code from `serviceRegion(defaultRegion())` in `TitleRows.svelte`. Existing call from the page and rows. | `streaming: [{id, name, logo?, priority?}]` and the rest of the metadata details answer used by the page. Where to watch reads `streaming[].name` only. | `webserver.NeedSignedIn` in `accounts/scopes.go:209` | read | `Media` in `route-table.txt:212` | Existing title rule. An above-limit title gets 403 from the title metadata route and `TitlePage.svelte:91,531-532` shows the blocked empty state. No change here. |
| Feature 1 play actions called by Mark watched | `POST /api/v1/my/plays` with `kind`, `tmdb_id` or `ref`, `season` and `episode` for one episode or an `episodes` list for a season or show, and a date choice, plus `import_run_id` on an Undo of an imported play. `PUT /api/v1/my/plays/{id}` with `{watched_at}`. `DELETE /api/v1/my/plays/{id}` with no body. | POST answers 201 with `ids`, `title_id` and `watched_at`. PUT answers 200 with `id` and `watched_at`. DELETE answers 204 with no body. Phase 006 and 007 read through feature 1's plays store. | `webserver.NeedSignedIn` | read or write by method | `Media` | Own rows only. Kid reads filtered. Own plays count when watch history is off. |
| Feature 4 list actions called by Lists | `GET /api/v1/my/lists/for-title` query `kind`, `tmdb_id`, `ref`. `GET /api/v1/my/lists/{id}` with no body. `POST /api/v1/my/lists` body `{name}`. `POST /api/v1/my/lists/{id}/items` body `{kind, tmdb_id, ref}`, plus `position` and `import_run_id` on an Undo. `DELETE /api/v1/my/lists/{id}/items/{itemId}` with no body. | Per membership `list_id, name, kind, present, item_id, owner_id, owner_display_name`. Per item `id, kind, position, import_run_id`. DELETE answers 204. | `webserver.NeedSignedIn` | read or write by method | `Media` | Own and shared lists. Over-limit or unrated adds answer 403 `metadata.AboveLimit`. |
| Feature 8 favourite actions called by Favourite | `GET /api/v1/my/favourites` with no body. `PUT /api/v1/my/favourites` and `DELETE /api/v1/my/favourites` with body `{kind, tmdb_id, ref}`. | `{favourites: [{kind, tmdb_id, ref, title_id?, name?, year?, poster?, on_server, created_at}]}` on GET. Writes read 2xx and the shared store. | `webserver.NeedSignedIn` | read or write by method | `Media` | List filtered by `KidMax`. PUT refuses above-limit title with 404. Own DELETE allowed. |
| Download and Check releases actions | `PUT /api/v1/titles/{id}/seasons/{number}` with `{keep_up_to_date, other_names}` and `POST /api/v1/titles/{id}/search` with `{choose, slot_id, item_id, season, version_id, album_id, words}` from earlier phases. Member ask routes keep their existing bodies. | Existing labels and states from `title-owned.svelte.ts` and the download buttons. | `manage_library` for downloads, ask permission for members | write | `shows` or `Media` as set in 1.4.26 | Download stays manager-only. Members see Request. Save to device never shows for a Kid. |

This phase adds no row to `RoutePerms`, `ReadRoutes`, `routeOwners` or `openapi.json`. The metadata route's `streaming` field comes from `metadata/details.go:102-104,422` and `metadata/watch_services.go:14-18`. `title-info.ts:94-97` maps `raw.streaming` into `InfoService` values with `id`, `name` and `logo`. The current title page already calls this metadata route through `TitleRows.svelte` and binds `info`. It passes `band={false}` at `TitlePage.svelte:669`, which hides the existing band in `TitleRows.svelte:165-172`.

### Component Names and Message Files

- New component: `TitlePhoneBar.svelte` under `app/frontend/src/lib/discover/`, with `TitlePhoneBar.test.ts` beside it.
- Edited components and state: `TitleHero.svelte`, `TitleHeroActions.svelte`, `TitlePage.svelte`, `AppShell.svelte` and `discover/index.ts`.
- Reused parts: `ActionButton.svelte`, `Icon.svelte`, `TitleDownloadButton.svelte`, `TitleMovieDownloadButton.svelte`, `TitleWatchedButton.svelte`, `TitleListButton.svelte`, `TitleFavouriteButton.svelte` and the existing `tokens.css` tokens.
- Message file: only `app/frontend/src/lib/core/i18n/messages/en/discover.json`. Add `discover.phoneBar.label` `Title actions` and `discover.titlePage.whereToWatch` `Where to watch`, plus the side panel headings and `Subscription` under `discover.titlePage.*`. Reuse the earlier button messages for the secondary controls. No new message file.

### Upstream Files Edited and Newer Release Moves

Upstream 1.4.26 files edited by this phase:

- `app/frontend/src/lib/discover/TitlePage.svelte`
- `app/frontend/src/lib/ui/TitleHero.svelte`
- `app/frontend/src/routes/(frame)/AppShell.svelte`
- `app/frontend/src/lib/discover/index.ts`
- `app/frontend/src/routes/(frame)/ToastList.svelte`
- `app/frontend/src/lib/core/i18n/messages/en/discover.json`
- `app/tests/whole-app/phone-audit.spec.ts`

`TitleHeroActions.svelte`, `TitleSidePanel.svelte`, `TitleDownloadButton.svelte`, `TitlePhoneBar.svelte`, `app/tests/discover/title-page-buttons.spec.ts`, the design system files and the code skill files are fork-owned. `TitlePage.svelte` is 794 lines in 1.4.26 and must stay under the 800-line cap enforced by `TestFileSizeCap`. `app/frontend/src/routes/(frame)/TabBar.svelte` and `app/frontend/src/routes/(frame)/topbar-state.test.ts` are not edited. The existing `topbar-state.test.ts` selector check stays as it is and passes with the shell data attribute rule.

When `fork/repin.sh` moves to a newer release, a conflict on one of the seven upstream files stops the move and restores the branch. Open both copies, keep `TitlePhoneBar.svelte` and the other new files intact, reapply the small changes as appended markup or message rows, then run `npm --prefix app/frontend run build`, `check`, `lint`, `test`, the `titlebuttons`, `phone`, `a11y` projects and `npm --prefix app/frontend run test:e2e:phone-audit` from a checkout path without spaces. Recapture the title page design system screenshots after the rebase. Do not edit `app/backend/tools/structurecheck/testdata/route-table.txt` or `openapi.json` because this phase adds no route.

### Data Flow
`TitlePage.svelte` loads the title details and passes `kind` and `tmdb` to `TitleHeroActions.svelte`, which renders the labelled action row and the phone bar with the same props and shared state. `TitleHero.svelte` marks the action row with `data-title-actions`. `TitlePhoneBar` observes that box. Before it leaves the viewport the bar shows only the Download snippet. After it leaves the viewport above, the bar adds the watched, lists and favourite snippets. `TitleSidePanel.svelte` gets `info.streaming` from the existing metadata answer through `TitlePage.svelte`. `TitlePhoneBar.svelte` sets `data-title-phone-bar` on `.ui-shell` while it is mounted, and `AppShell.svelte` hides the tab bar only while that attribute is present on a phone.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

### Mockups

Make these before the build, in light and dark, with made-up data and real parts of HolyArrs. Start from the concept pictures and `specs/context/holyarrs/`. The approved mockup is the picture that counts.

- The phone bar before and after the action row has scrolled past, with Download, the three icons and a downloading state. Messages above the bar.
- Where to watch, Cast and crew with its phone tabs and Related links. Phone and desktop side column.
- The finished title board in light, dark and right to left, and a person with no action (no bar, tab bar stays). Phone and desktop.

Examples to learn from, in this folder:

- `context/inspiration/phone/Apple TV - Movie detail (Apple TV) - 04.webp`: services as one row each with cast below
- `context/inspiration/phone/Apple TV - Movie detail (Home) - 05.webp`: related titles and ways to watch near the end of the page
- `context/inspiration/phone/HBO Max - Movie detail - 06.webp`: a details list in short labelled blocks
- `context/inspiration/phone/Letterboxd - Film detail - 02.webp`: a compact head with one action strip
- `context/inspiration/phone/Letterboxd - Film detail - 03.webp`: tabs for cast, crew and details
- `context/inspiration/phone/Tubi - Movie detail (2) - 05.webp`: a plain two column block of credits
- `context/inspiration/desktop/Disney+ - Movie detail - 06.webp`: a desktop page with progress on the main button
- `context/inspiration/desktop/HBO Max - Movie detail - 03.webp`: desktop extras and similar titles below the header
- `context/inspiration/phone/Netflix - Downloading a show - 04.webp`: a part filled circle and the word Downloading on the button
- `context/inspiration/phone/Google TV - Downloading a movie - 03.webp`: a ring on the button while it downloads
- `context/inspiration/desktop/YouTube - Downloading a video - 03.webp`: a desktop button state with a corner message
- `context/inspiration/phone/YouTube Music - Removing playlist from library - 02.webp`: a message just above the bottom bar
- `context/inspiration/phone/Apple TV - TV show detail - 05.webp`: bonus, related and cast in order on a phone
- `context/inspiration/desktop/Paramount+ - Series detail - 04.webp`: a desktop grid under the title actions
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run commands from the root of the repository. The web build and e2e tests must run from a clone path without a space, because `app/frontend/scripts/precompress.mjs` and the server word check read an encoded path there.

- Unit test: `npm --prefix app/frontend run test -- src/lib/discover/TitlePhoneBar.test.ts` prints `Test Files  1 passed` and exits 0.
- Type, lint and unit suite: `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` exit 0.
- Build and word check: `npm --prefix app/frontend run build` exits 0 and runs `check-words.mjs`.
- End to end: `npm --prefix app/frontend run e2e -- --project=titlebuttons`, `npm --prefix app/frontend run e2e -- --project=phone` and `npm --prefix app/frontend run e2e -- --project=a11y` exit 0.
- Phone audit: `npm --prefix app/frontend run test:e2e:phone-audit` exits 0 and the title page test in `phone-audit.spec.ts` reports no sideways scroll and no small tap targets.
- Structure check: `go test -tags structure ./app/backend/tools/structurecheck` exits 0. No Go file changes in this phase. If a Go file change is later added, also run `go build ./...`, `go vet ./...` and `make test` with its 25 minute limit.
- Design system and citations: `node design-system/scripts/check.mjs` exits 0 from the repository root. `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Same topic phase `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` supplies `TitleHeroActions.svelte` and the Download labels.
- Same topic phase `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` supplies the movie Download button used in the bar.
- Same topic phase `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/` supplies the season rows on the page.
- Same topic phase `specs/007-f02-title-page-buttons/005-watched-progress-episode-ticks/` supplies watched progress and ticks.
- Same topic phases `006-mark-watched-sheet` and `007-change-watched-date` supply the Mark watched and Watched controls.
- Same topic phase `specs/007-f02-title-page-buttons/008-lists-and-favourite-buttons/` supplies the Lists pill and Favourite heart.
- `specs/002-holyarrs-design-system/011-page-docs-main/` supplies the title page design system README, screenshots and `pictures.json`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` supplies the UI part recipe and the `ui-tokens-rtl-a11y.md` reference.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the phone bar covers page content, hides the tab bar on a page without the bar, shows the wrong secondary actions, or Where to watch names the wrong services. Revert the single phase commit. This removes `TitlePhoneBar.svelte`, its test, the `data-title-actions` anchor, the shell `data-title-phone-bar` attribute handling, the AppShell rule, the Where to watch block, the message rows, the e2e changes and the docs updates. No table, migration, route or stored data changes, so no data rollback is needed.
<!-- /ANCHOR:rollback -->

---

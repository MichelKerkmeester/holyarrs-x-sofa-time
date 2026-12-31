---
title: "Feature Specification: Phase 9: phone-bar-and-polish"
description: "Add a phone Download bar that replaces the tab bar on title pages and show plain service names in Where to watch, then finish the title page button board, docs and checks."
trigger_phrases:
  - "phone bar and polish"
  - "title page phone download bar"
  - "where to watch title page"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: phone-bar-and-polish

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
| **Phase** | 9 of 11 |
| **Predecessor** | 008-lists-and-favourite-buttons |
| **Successor** | 010-aired-count-everywhere |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `TitlePhoneBar.test.ts` passes, the `titlebuttons`, `phone`, `a11y` and `phone-audit` checks pass, `node design-system/scripts/check.mjs` exits 0, and no table, route or permission is added. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Mark watched, lists and Download on every title page specification.

**Scope Boundary**: Add the phone title page bar, show Where to watch as plain service names, finish the title page button board and docs, and run the final light, dark, phone, right-to-left and accessibility checks. This phase adds no table, migration, backend route, permission, scope, part owner entry or Kid rule.

**Dependencies**:
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for `TitleHeroActions.svelte`, the Download labels, the Check releases button and the three `TitlePage.svelte` snippet places.
- `specs/007-f02-title-page-buttons/003-movie-download-add-sheet/` for the movie Download button.
- `specs/007-f02-title-page-buttons/004-season-cards-episode-rows/` for the season cards and episode rows on the title page.
- `specs/007-f02-title-page-buttons/005-watched-progress-episode-ticks/` for the progress panel and watched dates.
- `specs/007-f02-title-page-buttons/006-mark-watched-sheet/` for the Mark watched control and movie and show states.
- `specs/007-f02-title-page-buttons/007-change-watched-date/` for the green Watched state and date.
- `specs/007-f02-title-page-buttons/008-lists-and-favourite-buttons/` for the lists pill and favourite heart.
- `specs/002-holyarrs-design-system/011-page-docs-main/` for the title page design system folder and its check.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` for the general UI part recipe and frontend references in the code skill.

**Deliverables**:
- `TitlePhoneBar.svelte` with its unit test.
- Phone bar wiring in `TitleHero.svelte`, `TitleHeroActions.svelte`, `TitlePage.svelte`, `AppShell.svelte`, `discover/index.ts` and `discover.json`.
- `TitleSidePanel.svelte` with `Where to watch`, `Cast and crew` and `Related links`, and the show Download progress fill.
- Extended `app/tests/discover/title-page-buttons.spec.ts` and `app/tests/whole-app/phone-audit.spec.ts`.
- Updated design system title page README, screenshots, `pictures.json`, `guides/controls.md`, code skill recipe and `ui-tokens-rtl-a11y.md` in the same commit.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
On a phone the title page keeps the main tab bar at the bottom and the labelled title actions scroll out of reach. The page also hides Where to watch by passing `band={false}` to `TitleRows`, so the streaming service names already in the metadata answer never show. The title page button work has no single board that shows every before and after state in light, dark, phone, right-to-left and accessible form.

### Purpose
Keep Download and the watched, lists and favourite actions in reach at the bottom of every phone title page, show Where to watch as plain service names, and close the title page feature with a passing board and docs.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ (rg -n 'TitlePhoneBar' app/frontend/src/lib/discover app/frontend/src/routes/'(frame)'/AppShell.svelte || echo "rg exit 1")
rg exit 1
$ (rg -n -o 'TitleRows[^>]*band=\{false\}' app/frontend/src/lib/discover/TitlePage.svelte)
669:TitleRows kind={d.kind} tmdb={d.tmdb} complete={!d.partial} bind:info band={false}
$ (rg -n -o 'ui-tabbar \{ display: flex; \}' app/frontend/src/routes/'(frame)'/TabBar.svelte)
35:ui-tabbar { display: flex; }
$ (wc -l app/frontend/src/lib/discover/TitlePage.svelte | awk '{print $1}')
794
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `TitlePhoneBar.svelte`, a fixed bottom bar shown only at phone widths on the title page. It replaces the tab bar, shows the Download action full width before the labelled hero row scrolls past, and adds Mark watched, Lists and Favourite icon controls after that row scrolls past.
- Mark the hero action row anchor in `TitleHero.svelte` and let `TitlePhoneBar.svelte` observe it with `IntersectionObserver`. Reset the state when the title changes.
- Render the phone bar from `TitleHeroActions.svelte` with the same action props and shared state as the labelled controls, and hide the app tab bar on phone title pages in `AppShell.svelte` only while the phone bar is present. `TitlePhoneBar` sets a shell data attribute and `AppShell` hides `TabBar.svelte`'s `.ui-tabbar` with a plain CSS rule and no `:has` selector.
- `Where to watch` shows one card per service of `info.streaming` with its plain name and the word `Subscription`, because that list holds only subscription services. No logo and no extra request.
- On desktop the side column holds `Where to watch`, `Cast and crew` as a list with photo, name and role and a `See all` link, and `Related links` as cards for IMDb, The Movie Database, Trakt and Simkl (and Letterboxd where the page links it today). `Related titles` with name, year and an `On server` badge, and `Videos`, follow in the main column. On phone the order is `Cast | Crew` tabs with round photos, names and roles, `Related titles`, `Videos` and `Related links` as a row that scrolls. The cast, related titles and videos come from the parts the page already has. The link chips move into `Related links`. The Simkl address form is not used in HolyArrs today, so the builder checks it in the Simkl documentation.
- While a show downloads and no season is left to download, its button reads `Downloading {percent}%` with a fill, and then `On server`, as the movie button of phase 003 does. With seasons still missing it keeps `Download seasons {range}` from phase 002, as `t-show-d` shows beside a season at 62%. The percentage comes from `titlePercent()` of phase 004, with no second read.
- The Simkl card appears only when the Simkl documentation gives a stable address for a TMDB id. Without one, leave the card out and say so in the README.
- On phone, toasts stand just above the phone bar, as `t-after-p` shows.
- Add discover messages, extend the title page e2e and phone audit, update the design system title page docs and code skill references, and run the final light, dark, phone, right-to-left and accessibility checks.

### Out of Scope
- New backend tables, migrations, routes, permissions, scopes, part owners or Kid rules - the metadata route and earlier action routes already exist and keep their rules.
- Changing `TabBar.svelte`, its entries or the main phone navigation - the entries change only in `013/manage-into-profile` (shared decisions section 7.68). Here `AppShell.svelte` only hides the bar while `TitlePhoneBar` is on a phone title page, as the concept picture shows.
- Rebuilding Download, Mark watched, Lists or Favourite logic - the bar reuses the controls and shared stores from phases 002 to 008.
- Adding an icon path to `Icon.svelte` or a new design token - use existing icons and existing `tokens.css` tokens.
- A new board route or page in the app - the before and after board lives in the design system title page README and the e2e state checks.
- Changing `/api/v1/watch-services` or the `WatchOn` cache - the title page already receives `streaming` in its metadata details answer.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/lib/discover/TitlePhoneBar.svelte` | Create | Fixed phone bar with Download and secondary icon controls after scroll past. |
| `app/frontend/src/lib/discover/TitlePhoneBar.test.ts` | Create | Unit tests for phone visibility, past states, callbacks and targets. |
| `app/frontend/src/lib/discover/TitlePage.svelte` | Modify | Place the side panel, order the sections and reserve room for the phone bar. |
| `app/frontend/src/lib/discover/TitleSidePanel.svelte` | Create | Where to watch, cast and crew and related links. |
| `app/frontend/src/lib/discover/TitleSidePanel.test.ts` | Create | Unit tests for the panel and its phone tabs. |
| `app/frontend/src/lib/discover/TitleDownloadButton.svelte` | Modify | Percentage and fill while downloading. |
| `app/frontend/src/lib/discover/TitleHeroActions.svelte` | Modify | Render the phone bar with the same action props and shared state. |
| `app/frontend/src/lib/discover/TitleWatchedButton.svelte` | Modify | Compact `phone` form for the bar. |
| `app/frontend/src/routes/(frame)/ToastList.svelte` | Modify | Put toasts above the phone bar on title pages. |
| `app/frontend/src/lib/discover/index.ts` | Modify | Export `TitlePhoneBar`. |
| `app/frontend/src/lib/ui/TitleHero.svelte` | Modify | Add the `data-title-actions` anchor around the hero action row. |
| `app/frontend/src/routes/(frame)/AppShell.svelte` | Modify | Hide the phone tab bar when a title phone bar is present. |
| `app/frontend/src/lib/core/i18n/messages/en/discover.json` | Modify | Messages for the phone bar label, the side panel and the download words. |
| `app/tests/discover/title-page-buttons.spec.ts` | Modify | Playwright checks for the phone bar, Where to watch, light, dark, RTL and a11y. |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Audit the title page with a fake metadata answer and the phone bar. |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Record the phone bar, Where to watch and the before and after board. |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/*.png` | Modify | Recapture title page screenshots in light, dark, phone and RTL. |
| `design-system/pictures.json` | Modify | Update title page picture entries. |
| `design-system/guides/controls.md` | Modify | Record the phone bar and button state rules. |
| `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md` | Modify | Add the phone bar and side panel patterns to the UI part recipe. |
| `sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Modify | Record the phone bar safe area, touch target and RTL rules. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | On phone widths up to 767px a title page shows `TitlePhoneBar` fixed at the bottom with safe-area padding and hides the main tab bar through a shell data attribute set by `TitlePhoneBar` and a plain CSS rule in `AppShell.svelte` with no `:has` selector. The bar shows only Download before the hero action row scrolls past. After the row scrolls past it also shows Mark watched, Lists and Favourite icon controls. Desktop shows no phone bar and keeps the normal tab bar behavior on other phone pages. | `TitlePhoneBar.test.ts` proves both past states and the shell attribute set and removed. The existing `topbar-state.test.ts` passes with no `.ui-shell` `:has` rule in `AppShell.svelte`. The `titlebuttons` e2e project at 360 and 390 width sees `[data-testid="title-phone-bar"]` visible, `nav.tabbar` hidden, the secondary controls absent before scroll and visible after scroll. All bar buttons are at least 44 by 44. |
| REQ-002 | The phone bar Download, Mark watched, Lists and Favourite controls call the same actions and reflect the same state as the labelled hero controls. A control whose dependency is absent is not rendered. | `TitlePhoneBar.test.ts` proves each callback fires. The `titlebuttons` e2e project opens the same sheet from the bar and sees the bar heart state follow a hero toggle. |
| REQ-003 | `Where to watch` shows one card per service of `info.streaming` with its plain name and the word `Subscription`, because that list holds only subscription services. No logo and no extra request. It is hidden when the list is empty and has an accessible heading. | The `titlebuttons` e2e project intercepts the metadata answer with two services and sees both names and `Subscription` inside `[data-testid="title-where"]` with no `img`. |
| REQ-004 | The final title page passes light, dark, desktop, phone, right-to-left, keyboard focus, reduced motion and axe WCAG checks. No sideways scroll occurs at 360 or 390 width and no banned app words appear. | `npm --prefix app/frontend run e2e -- --project=a11y`, `--project=phone`, `--project=titlebuttons` and `npm --prefix app/frontend run test:e2e:phone-audit` exit 0. The `titlebuttons` spec scans the title page with axe in both themes and in RTL. |
| REQ-011 | Mockups approved. No screen is built before the owner approved the newest version of every mockup of round feature-02 (shared decision 132). The approved mockup counts as the picture of decision 41. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | The bar's main slot holds the first action of the hero row, whatever it is (Download, Request, a movie state, Allow again). While the bar is there, the hero row does not show that action at 767px and narrower. A person with no such action gets no bar and keeps the tab bar. The bar's controls use the shared stores, so pressing one opens one sheet and every copy shows the same state. The bar is a `nav` named `Title actions`, comes after the page content in focus order, and a focused control is never hidden under it. | `TitlePhoneBar.test.ts` and the `titlebuttons` project check a manager, a member and a person with no action, one dialog after a press in the bar, and Tab to the last link with the link fully visible. |
| REQ-005 | The design system title page README, screenshots, `pictures.json`, `guides/controls.md`, code skill recipe and `references/frontend/ui-tokens-rtl-a11y.md` change in the same commit as the screen and rules. The README records the before and after board for Mark watched, Lists, Favourite and Download. | `(node design-system/scripts/check.mjs)` exits 0 and the recipe and reference name `TitlePhoneBar`, Where to watch and the safe area and 44px touch target rules. |
| REQ-006 | `TitlePage.svelte` stays under the 800-line cap. This phase adds no table, migration, route or permission and leaves the route table and OpenAPI unchanged. | `(go test -tags structure ./app/backend/tools/structurecheck)` exits 0. `(wc -l < app/frontend/src/lib/discover/TitlePage.svelte)` prints a number below 800. |
| REQ-007 | Build, type check, lint, unit tests, e2e projects and the citation checker pass. | `npm --prefix app/frontend run build`, `check`, `lint`, `test`, `e2e -- --project=titlebuttons`, `e2e -- --project=phone`, `e2e -- --project=a11y`, `test:e2e:phone-audit` and the citation check all exit 0. |
| REQ-008 | On desktop the side column holds `Where to watch`, `Cast and crew` as a list with photo, name and role and a `See all` link, and `Related links` as cards for IMDb, The Movie Database, Trakt and Simkl (and Letterboxd where the page links it today). `Related titles` with name, year and an `On server` badge, and `Videos`, follow in the main column. On phone the order is `Cast | Crew` tabs with round photos, names and roles, `Related titles`, `Videos` and `Related links` as a row that scrolls. The cast, related titles and videos come from the parts the page already has. The link chips move into `Related links`. The Simkl address form is not used in HolyArrs today, so the builder checks it in the Simkl documentation. | `TitleSidePanel.test.ts` exits 0 and the `titlebuttons` project checks the order at desktop and phone width. |
| REQ-009 | While a show downloads and no season is left to download, its button reads `Downloading {percent}%` with a fill, from phase 004's `titlePercent()`, and then `On server`, as the movie button of phase 003 does. | `TitleDownloadButton.test.ts` covers the percentage. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: At 360 and 390 width a title page shows the bottom bar with full-width Download at the top of the page, then Download with the three icon controls after scrolling past the hero actions, and the main tab bar is hidden.
- **SC-002**: Where to watch shows the plain service names from the metadata answer and no logo images. It stays hidden when the list is empty.
- **SC-003**: `TitlePhoneBar.test.ts` passes. The `titlebuttons`, `phone`, `a11y` and `phone-audit` Playwright checks pass in light and dark, desktop and phone, and right-to-left.
- **SC-004**: `node design-system/scripts/check.mjs` exits 0 and the title page README and controls guide hold the before and after board.
- **SC-005**: `go test -tags structure ./app/backend/tools/structurecheck` exits 0 and `TitlePage.svelte` is under 800 lines.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Earlier title page phases `002` to `008` in `specs/007-f02-title-page-buttons/` | The phone bar has no Download, watched, lists or favourite controls to mirror. | Build this phase last in the topic. Each bar control comes from the same props and shared state as the hero control, and an absent dependency is not rendered. |
| Dependency | Design system pages and code skill from `specs/002-holyarrs-design-system/011-page-docs-main/` and `specs/001-holyarrs-code-skill/007-frontend-recipes/` | The doc and skill update has no files to edit. | The phase updates only existing files from those phases, in the same change. |
| Risk | The `IntersectionObserver` marks past on the wrong element or keeps stale state when the title changes. | Medium | Add one stable `data-title-actions` wrapper in `TitleHero.svelte`. Re-create the observer when `kind` or `tmdb` changes. Reset `past` to false. Unit tests cover both states and reset. |
| Risk | Hiding the tab bar leaks to other phone pages or hides it when the bar fails to render. | Medium | `TitlePhoneBar` sets `data-title-phone-bar` on `.ui-shell` on mount and removes it on destroy. AppShell hides `:global(.ui-tabbar)` only under `.ui-shell[data-title-phone-bar]` at phone width, with no `:has` selector, no global route class and no change to `TabBar.svelte`. |
| Risk | `TitlePage.svelte` passes the 800-line cap. | Medium | Keep the bar in its own component and the Where to watch block to a few lines in `TitlePage.svelte`. Run `TestFileSizeCap`. |
| Risk | The bar covers content or breaks right-to-left and light and dark contrast. | Medium | Use logical CSS properties, `inset-inline`, existing `tokens.css` tokens, `env(safe-area-inset-bottom)` and bottom padding on the title page. Cover desktop, phone, RTL and both themes in e2e and axe. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does the phone bar replace the tab bar before the hero actions scroll past? Decision: yes. On phone title pages the Download bar is always at the bottom. Only the watched, lists and favourite icons wait until the labelled hero row scrolls past.
- Which action opens the sheets from the bar? Decision: the bar renders the same controls from `TitleHeroActions` with the same props and shared stores. State stays in step between the hero control and the bar control.
- Where does Where to watch get its names? Decision: from `info.streaming` in the existing `GET /api/v1/metadata/{kind}/{tmdb_id}?region=` answer. The page does not call `GET /api/v1/watch-services`, which returns a region service list rather than a title's providers.
- Are new icons or tokens added? Decision: no. Use the existing `download`, `check`, `list` and `heart` icons from `Icon.svelte` and current tokens from `tokens.css`.
- How is the title page audited when the phone audit has no metadata fakes? Decision: the audit test intercepts the metadata routes with a small fixture for one title page and keeps `/title/[kind]/[tmdb]` in `notAudited` with a reason that names that audit.
<!-- /ANCHOR:questions -->

---

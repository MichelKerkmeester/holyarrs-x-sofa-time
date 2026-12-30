---
title: "Implementation Plan: Settings page documentation and theme, route and picture guides"
description: "Write 42 Settings page READMEs from source, verify four real pictures per page and author the themes, routes and pictures guides."
trigger_phrases:
  - "settings page docs plan"
  - "page docs settings implementation"
  - "themes routes pictures guides plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 12: page-docs-settings

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown documents, Node.js ESM check scripts, PNG screenshots and Svelte 5 source read only |
| **Framework** | HolyArrs SvelteKit web app, Playwright capture pipeline and the design system scripts |
| **Storage** | Real files under `design-system/pages/settings/` and `design-system/guides/` |
| **Testing** | `check-readme-shape.mjs`, `component-links.mjs --check`, `check-pages.mjs` and `check.mjs` |

### Overview
Write one README for each of the 42 Settings route files from the Settings layout, search index, settings map and page source. Verify the four real pictures per page from the phase 5 capture pipeline. Write the themes, routes and pictures guides from the current code and prove all docs with the shape, link, route and driver checks.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `node design-system/scripts/check-pages.mjs` exits 0 after phase `011-page-docs-main`.
- [ ] `ls design-system/scripts/check.mjs design-system/scripts/check-readme-shape.mjs design-system/scripts/component-links.mjs design-system/scripts/capture-screenshots.mjs` prints four paths.
- [ ] `ls design-system/pages/README.md design-system/guides/tokens.md` prints both paths.
- [ ] `find app/frontend/src/routes/settings -name '+page.svelte' | wc -l` prints `42`.

### Definition of Done
- [ ] All 42 Settings page READMEs exist at their mapped folder paths.
- [ ] Each Settings page folder has `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`.
- [ ] `guides/themes.md`, `guides/routes.md` and `guides/pictures.md` exist.
- [ ] `node design-system/scripts/check-readme-shape.mjs` prints `issues 0`.
- [ ] `node design-system/scripts/component-links.mjs --check` exits 0.
- [ ] `node design-system/scripts/check-pages.mjs` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0.
- [ ] `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Source-driven documentation with checked real pictures and cross-page guides

### Key Components
- **Settings route map**: Maps the 42 Settings route files to `design-system/pages/settings/`.
- **Settings page READMEs**: Use the same page template as main pages, with Settings-specific facts and states.
- **Themes guide**: `guides/themes.md` explains token source versus theme overrides, schema choices, stored picks and switches.
- **Routes guide**: `guides/routes.md` explains how routes are derived, the full route list, folder mapping and `pages.json`.
- **Pictures guide**: `guides/pictures.md` explains the capture set, throwaway install, source hashes and recapture.
- **Checks**: `check-readme-shape.mjs`, `component-links.mjs`, `check-pages.mjs` and `check.mjs`.

### Data and API Contract
No database table, backend route, request field or answer field is added or changed.

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Tables for the ten features belong to the feature topics in `specs/context/decisions/shared-decisions.md`. This phase defines none. |
| Table columns and types | None. No SQL file is edited. |
| Route methods | None new. The 42 existing frontend routes under `/settings` are documented. No backend GET, POST, PUT, DELETE or PATCH route is added or changed. |
| Request and answer fields | None new. Page docs quote current fields read from source only. |
| Permission | None new. Settings docs record the existing `mayOpen` rules from `app/frontend/src/lib/core/settings.ts`: `self` for the signed-in person, `users` for the users permission, `owner` for the owner role, `library` for settings or manage_library, default `settings`, and `feature` for held-back switches. No rule changes. |
| Scope | None new. Existing permissions and API scopes stay as in HolyArrs 1.4.26. |
| Part owner | Page docs are owned by `specs/002-holyarrs-design-system`. Each Settings section owner stays the module named in `app/frontend/src/lib/core/settings.ts` and `docs/dev/modules.md`. No ownership changes. |
| Kid rule | None new. Settings docs record existing Kid and session behavior read-only. No Kid rule is added or changed. |
| Component names | Existing Settings shell and parts: `settings/+layout.svelte`, the `(home)` helpers, `SettingsCard`, `SettingsGroup`, `SettingRow`, `SettingGroup`, `SettingPick`, `SettingsTile`, `SettingsLinks`, `PageHeader`, `SaveBar`, `Confirm`, `Sheet`, `Field`, `SegmentedControl`, `FilterChips`, `Table` from accounts, `StatusCard`, `StatusPill`, `EmptyState`, `LoadError`, `Button`, `Menu`, `TagInput`, `FolderField`, `FolderBrowse`, `FolderPopup`, `VersionRoutingFields`, `VersionRows`, `ThemePicker`, `ThemeAdmin`, `LanguagePicker` and `GroupArt`. |
| Password question | On 1.4.26 a pressed button asks for the password in a `Sheet` pop-up that holds `Confirm` and keeps the page and its edits. A page that could not load shows the box in its place and loads again after. Page docs that ask for the password say which of the two they show (`app/frontend/src/routes/settings/+layout.svelte`). |
| Message files | None changed. Docs read existing English files under `app/frontend/src/lib/core/i18n/messages/en/`: the 36 `settings-*.json` files including `settings-layout.json`, `settings-home.json` and `settings-index.json`, plus `core.json`, `accounts.json`, `ui.json`, `frame.json`, `alerts.json`, `health.json`, `metadata.json`, `downloads.json`, `sources.json`, `subtitles.json`, `music.json`, `migrate.json` and `plugins.json`. |

### Settings Route Map
`/settings` uses `pages/settings/README.md`. Every other `/settings/...` route maps to `pages/settings/<route>/README.md`, where `<route>` is the path after `/settings/`. Dynamic segments keep brackets.

| Route URL | Page folder under `design-system/pages/settings/` |
|---|---|
| `/settings` | `README.md` at `pages/settings/` |
| `/settings/[group]` | `[group]/` |
| `/settings/account` | `account/` |
| `/settings/ai` | `ai/` |
| `/settings/alerts` | `alerts/` |
| `/settings/api` | `api/` |
| `/settings/appearance` | `appearance/` |
| `/settings/backups` | `backups/` |
| `/settings/cleanup` | `cleanup/` |
| `/settings/danger` | `danger/` |
| `/settings/download-apps` | `download-apps/` |
| `/settings/download-handling` | `download-handling/` |
| `/settings/downloaders` | `downloaders/` |
| `/settings/email` | `email/` |
| `/settings/health` | `health/` |
| `/settings/home-explore` | `home-explore/` |
| `/settings/library-folders` | `library-folders/` |
| `/settings/logs` | `logs/` |
| `/settings/media-servers` | `media-servers/` |
| `/settings/move` | `move/` |
| `/settings/music` | `music/` |
| `/settings/my-alerts` | `my-alerts/` |
| `/settings/naming` | `naming/` |
| `/settings/outside-lists` | `outside-lists/` |
| `/settings/parts` | `parts/` |
| `/settings/pick-rules` | `pick-rules/` |
| `/settings/pick-rules/[id]` | `pick-rules/[id]/` |
| `/settings/remote-access` | `remote-access/` |
| `/settings/request-apps` | `request-apps/` |
| `/settings/requests` | `requests/` |
| `/settings/schedules` | `schedules/` |
| `/settings/search` | `search/` |
| `/settings/security` | `security/` |
| `/settings/sign-in` | `sign-in/` |
| `/settings/sources` | `sources/` |
| `/settings/sources/[id]` | `sources/[id]/` |
| `/settings/storage` | `storage/` |
| `/settings/subtitles` | `subtitles/` |
| `/settings/this-app` | `this-app/` |
| `/settings/title-defaults` | `title-defaults/` |
| `/settings/tmdb` | `tmdb/` |
| `/settings/users` | `users/` |

The `[group]` route renders the eight group landing pages for `libraries`, `downloads`, `quality`, `access`, `apps`, `notifications`, `system` and `profile`. Its one README describes all eight.

### Settings Page README Shape
Each Settings page README uses the page template from phase `011-page-docs-main`.

| Part | Exact content |
|---|---|
| Front matter | The keys required by `check-readme-shape.mjs`, with the page title, a one-line description and the route. |
| Opening | One H1 title, a one-line description and one relative picture link before the first section. |
| Facts table | Two columns, `Fact` and `Value`. Rows: `Route`, `Opens from`, `Group`, `Requires`, `Main code`, `Parts`, `Pictures`, `Words`. |
| Fixed sections | `What you can do`, `Layout`, `Window width`, `States`, `Rules`, `Keyboard and screen reader`, `Change this page`, `More about this page`. The last four may be omitted when the page has nothing to record for them. |
| Settings facts | Every doc states the group from `groups` in `settings.ts`, the `need` or `feature` permission, whether the page is hidden, and the save behavior. |
| Shape limits | Sentence at most 22 words, paragraph 2 to 40 words, bullet 2 to 35 words, table cell at most 25 words, at most 8 bullets under one heading, heading depth at most 3, no semicolons and no em dashes. |

### Guide Shapes
| Guide | Required headings and content |
|---|---|
| `guides/themes.md` | `What a theme changes`, `Token source and overrides`, `Theme file fields and limits`, `Built-in and test themes`, `Picked theme and stored keys`, `Theme switches and state hooks`, `Change a theme safely`. Covers `lib/core/tokens.css` as the single token source, `theme-file.ts` fields, `themes/schema.json` limits and fixed choices, `holyarrs` as the only built-in, five fixtures in `lib/accounts/test-themes/`, `ThemePick`, `holyarrs-theme-v2`, `theme-apply.ts` `FLAGS` and the state hooks that are not theme axes. |
| `guides/routes.md` | `How routes are found`, `The 89 routes`, `The 42 Settings route files`, `Route groups and dynamic segments`, `Page folder map`, `pages.json`, `Add or remove a route`. Contains the line `89 routes` and explains the 47 main plus 42 Settings split, the `+page.svelte`, `+page.ts` and `+layout.svelte` counts, and the `/plugins/[...rest]` redirect. |
| `guides/pictures.md` | `Where pictures live`, `The four-picture set`, `Throwaway demo install`, `Source hashes`, `Recapture one page`, `Staleness and the older report`. Covers the exact picture names, real files, the demo seed commands, `app/tests/setups/design-system.mjs`, `capture-screenshots.mjs`, `pictures.json` hashes, light and dark modes, desktop and phone widths, and `component-links.mjs --older`. |

### Upstream Files and Release Conflict
- Upstream files edited in this phase: none. All page docs and guides live under `design-system/`, which is fork-owned.
- The only optional edit outside that folder is `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` or another skill reference when a theme or route rule changes. That folder is also fork-owned.
- A move to a newer release therefore has no expected merge conflict in this phase. If upstream changes a Settings route, theme schema, token, part or screenshot script, rerun `check-pages.mjs`, `capture-screenshots.mjs`, `check.mjs` and `component-links.mjs --older`, then rewrite the affected page docs and guide text from the new source. Never copy old theme values or route lists into the new release.
### The `States` section
Every page answers the same seven questions, one bullet each, in this order. A state the page cannot have still gets its line, such as `- Offline: same as load failed.` or `- Part off: does not happen.` So a reader can tell "none" from "forgotten".

| Bullet | It records |
|---|---|
| `Loading:` | The stand-in or loader that shows |
| `Empty:` | The words shown and the action offered |
| `Load failed:` | What stays on screen and how to retry |
| `Offline:` | What shows when the server cannot be reached |
| `No permission:` | What a person without the right sees, or where they are sent |
| `Kid account:` | What differs for a Kid |
| `Part off:` | What shows when the part or feature is switched off |

`Rules` also records what the page does with a long list (all at once, pages or windowing) and what is kept in the address. `Keyboard and screen reader` records where focus goes after an action and what is announced. Words shown to people are quoted from the English message files with their key. UNKNOWN is written when the source does not settle a point. Shaped by these screens: Netflix, Download information failure, and Disney+, Watchlist empty.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the 42 Settings routes and scripts. Implementation writes the 42 page READMEs, verifies four pictures per page, writes the three guides and records any code skill sync. Verification runs the shape, link, route and driver checks.

The last task, T025, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository.

| Command | Expected result |
|---|---|
| `node --test design-system/scripts/test_check_readme_shape.mjs design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs` | Exits 0. |
| `node design-system/scripts/check-readme-shape.mjs` | Prints `issues 0` and exits 0. |
| `node design-system/scripts/component-links.mjs --check` | Exits 0. |
| `node design-system/scripts/check-pages.mjs` | Exits 0. |
| `node design-system/scripts/check.mjs` | Exits 0. |
| `node design-system/scripts/component-links.mjs --older` | Exits 0. It may list pages whose code changed after their picture for inspection. |

The full Go and web suites are not needed for a docs-only change. Build and test from a path without spaces because the HolyArrs web build rejects spaces in the folder path.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Earlier design system phases `005-capture-screenshots`, `006-links-and-pages` and `010-icons-guides-front-pages` for scripts, page skeleton and guides.
- Predecessor phase `011-page-docs-main` for the proven page README shape and picture set.
- The throwaway demo setup `app/tests/setups/design-system.mjs` and Chromium installed with `npx --prefix app/frontend playwright install chromium`.
- The source files read for facts: `app/frontend/src/lib/core/settings.ts`, `app/frontend/src/lib/core/tokens.css`, `app/frontend/src/lib/accounts/theme-file.ts`, `theme.svelte.ts`, `theme-apply.ts`, `themes/schema.json`, `themes/holyarrs.json`, `lib/accounts/test-themes/` and `app/frontend/src/lib/ui/Icon.svelte`.
- The code skill folder `fork/sk-code--holyarrs/` for the sync rule and frontend references.
- No new npm package, Go module, Python package or database change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Settings page doc records wrong permission, a picture shows a secret or real user detail, a guide gives a wrong theme or route rule, or a check fails in a way that blocks a later phase before it is repaired. Revert the commit or commits of this phase with `git revert <commit>`. If only one page or guide is wrong, restore that file and its pictures from the previous commit. No app code, table, route or database row changes, so no data rollback is needed. The code skill edit, if any, is part of the same commit, so that revert covers it.
<!-- /ANCHOR:rollback -->

---

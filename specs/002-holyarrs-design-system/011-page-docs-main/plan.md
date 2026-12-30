---
title: "Implementation Plan: Main page documentation for the HolyArrs design system"
description: "Write 47 main page READMEs from source and capture four real pictures per page with the earlier Playwright pipeline."
trigger_phrases:
  - "main page docs plan"
  - "page docs main implementation"
  - "main page picture plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 11: page-docs-main

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown documents, Node.js ESM check scripts, PNG screenshots and Svelte 5 source read only |
| **Framework** | HolyArrs SvelteKit web app, Playwright capture pipeline and the design system scripts |
| **Storage** | Real files under `design-system/pages/<route>/` and picture metadata in `design-system/pictures.json` |
| **Testing** | `check-readme-shape.mjs`, `component-links.mjs --check`, `check-pages.mjs` and `check.mjs` |

### Overview
Write 47 page READMEs from the current route source, layouts, shared parts and English message files. Check the four pictures that phase 005 captured for each page, and recapture only a stale or wrong one. Prove the work with the shape, link, route and driver checks.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `node design-system/scripts/check-pages.mjs` exits 0 on the tree after phase `010-icons-guides-front-pages`.
- [ ] `ls design-system/scripts/check.mjs design-system/scripts/check-readme-shape.mjs design-system/scripts/component-links.mjs design-system/scripts/capture-screenshots.mjs` prints four paths.
- [ ] `ls design-system/pages/README.md design-system/scripts/README.md` prints both paths.
- [ ] `find app/frontend/src/routes -name '+page.svelte' -not -path '*/settings/*' | wc -l` prints `47`.

### Definition of Done
- [ ] All 47 main page READMEs exist at their mapped folder paths.
- [ ] Each page folder has `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`.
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
Source-driven documentation with checked real pictures

### Key Components
- **Page folder map**: Maps each of the 47 main SvelteKit routes to `design-system/pages/<route>/`.
- **Page README template**: Uses the front matter, title, description, picture, facts table and fixed sections defined by phases `006-links-and-pages` and `007-shape-words-and-driver`.
- **Capture pipeline**: `design-system/scripts/capture-screenshots.mjs` from phase `005-capture-screenshots` logs in to a throwaway demo install and writes page pictures and hashes.
- **Checks**: `check-readme-shape.mjs`, `component-links.mjs`, `check-pages.mjs` and the driver `check.mjs`.

### Data and API Contract
No database table, backend route, request field or answer field is added or changed.

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Tables for the ten features belong to the feature topics in `specs/context/decisions/shared-decisions.md`. This phase defines none. |
| Table columns and types | None. No SQL file is opened for edit. |
| Route methods | None new. The 47 existing frontend routes are read. No GET, POST, PUT, DELETE or PATCH backend route is added or changed. |
| Request and answer fields | None new. Page docs quote no new request or answer schema. |
| Permission | None new. Page docs record existing `session` and `can` checks from source and do not alter them. |
| Scope | None new. Existing session and API scopes stay as in HolyArrs 1.4.26. |
| Part owner | Documentation is owned by `specs/002-holyarrs-design-system`. The running app module named under `app/frontend/src/lib/<module>/` remains the code owner. No part or module ownership changes. |
| Kid rule | None new. Page docs record existing Kid behavior from source and tests only. No Kid rule is added or changed. |
| Component names | Docs name existing parts only. Frame parts: `AppShell`, `Sidebar`, `SidebarItem`, `TopBar`, `TabBar`, `Toast`, `ToastList`, `Theater`, `PosterWall`, `MiniShell`, `ReconnectPill`, `AskHost`. Shared `lib/ui` parts include `PageHeader`, `PageLoader`, `EmptyState`, `LoadError`, `PosterCard`, `WideCard`, `TitleHero`, `TitleTabs`, `TitleRows`, `TitleCast`, `TitleReviews`, `TitleInfoMenu`, `TrailerPlayer`, `Shelf`, `ProgressBar`, `StatusPill`, `StatusDot`, `StatusCard`, `SaveBar`, `Confirm`, `Sheet`, `Menu`, `Field`, `SegmentedControl`, `FilterChips`, `FolderBrowse`, `FolderField`, `FolderPopup`, `FolderSeen`, `PluginCards`, `SettingsCard`, `SettingsLinks`, `SettingsTile`, `SettingsGroup`, `SettingRow`, `SettingPick`, `Table` from accounts, and sign-in parts `SigninBackdrop`, `SigninBrand`, `SigninCode`, `SigninFace`, `SigninForgot`, `SigninHelp`, `SigninLoginForm`, `SigninPerson`, `SigninPortals`, `SigninRecent`, `SigninServerForm`, `SigninTheme`, `SigninTiles`, `SigninWait`. |
| Message files | None changed. Page docs read existing English files under `app/frontend/src/lib/core/i18n/messages/en/`: `home.json`, `discover.json`, `library.json`, `mediafiles.json`, `movies.json`, `shows.json`, `music.json`, `downloads.json`, `sources.json`, `requests.json`, `plugins.json`, `alerts.json`, `health.json`, `metadata.json`, `mediaservers.json`, `subtitles.json`, `core.json`, `frame.json`, `ui.json`, `accounts.json`, `welcome.json`, `setup.json`, `arrupi.json`, `migrate.json`, and matching `settings-*.json` files when a page links a setting. |

### Page Folder Map
The route URL loses its leading slash. A group folder such as `(home)` is not part of the URL. The root URL `/` maps to `pages/home`. Dynamic segments keep their brackets.

| Route URL | Page folder under `design-system/pages/` |
|---|---|
| `/` | `home/` |
| `/account` | `account/` |
| `/activity/playback` | `activity/playback/` |
| `/add-ons` | `add-ons/` |
| `/add-ons/[plugin]/[page]` | `add-ons/[plugin]/[page]/` |
| `/add-ons/indexers` | `add-ons/indexers/` |
| `/add-ons/languages` | `add-ons/languages/` |
| `/add-ons/themes` | `add-ons/themes/` |
| `/ai` | `ai/` |
| `/ai/approve` | `ai/approve/` |
| `/calendar` | `calendar/` |
| `/dev/ui` | `dev/ui/` |
| `/downloads` | `downloads/` |
| `/downloads/decide` | `downloads/decide/` |
| `/downloads/groups` | `downloads/groups/` |
| `/downloads/history` | `downloads/history/` |
| `/downloads/turned-down` | `downloads/turned-down/` |
| `/explore` | `explore/` |
| `/health` | `health/` |
| `/invite/[token]` | `invite/[token]/` |
| `/library` | `library/` |
| `/library/[id]` | `library/[id]/` |
| `/library/[id]/albums/[album]` | `library/[id]/albums/[album]/` |
| `/library/collections/[id]` | `library/collections/[id]/` |
| `/library/copies` | `library/copies/` |
| `/library/deleted` | `library/deleted/` |
| `/library/held` | `library/held/` |
| `/library/import` | `library/import/` |
| `/library/import-files` | `library/import-files/` |
| `/library/leaving-soon` | `library/leaving-soon/` |
| `/library/missing-subtitles` | `library/missing-subtitles/` |
| `/library/rename` | `library/rename/` |
| `/library/stats` | `library/stats/` |
| `/library/turned-down` | `library/turned-down/` |
| `/login` | `login/` |
| `/music/[kind=musicpage]/[slug]` | `music/[kind=musicpage]/[slug]/` |
| `/music/album/[mbid]` | `music/album/[mbid]/` |
| `/music/artist/[mbid]` | `music/artist/[mbid]/` |
| `/music/genre/[slug]` | `music/genre/[slug]/` |
| `/people/[id]` | `people/[id]/` |
| `/plex-done` | `plex-done/` |
| `/popular` | `popular/` |
| `/requests` | `requests/` |
| `/requests/reports` | `requests/reports/` |
| `/search` | `search/` |
| `/title/[kind]/[tmdb]` | `title/[kind]/[tmdb]/` |
| `/welcome` | `welcome/` |

The redirect-only route `/plugins/[...rest]` has a `+page.ts` file and no screen. It gets no page README in this phase and stays out of `pages.json`, documented only in `guides/routes.md`.

### Page README Shape
Each page README uses the page template from phases `006-links-and-pages` and `007-shape-words-and-driver`.

| Part | Exact content |
|---|---|
| Front matter | The keys required by `check-readme-shape.mjs`, with the page title, a one-line description and the route. |
| Opening | One H1 title, a one-line description and one relative picture link before the first section. |
| Facts table | Two columns, `Fact` and `Value`. Rows: `Route`, `Opens from`, `Module`, `Main code`, `Parts`, `Pictures`, `Words`. |
| Fixed sections | `What you can do`, `Layout`, `Window width`, `States`, `Rules`, `Keyboard and screen reader`, `Change this page`, `More about this page`. The last four may be omitted when the page has nothing to record for them. |
| Code links | Relative links into `code/README.md` and the page source files linked there. |
| Shape limits | Sentence at most 22 words, paragraph 2 to 40 words, bullet 2 to 35 words, table cell at most 25 words, at most 8 bullets under one heading, heading depth at most 3, no semicolons and no em dashes. |

### Redirect pages
`/account`, `/downloads/decide`, `/downloads/groups` and `/downloads/turned-down` only send the person on. Their page doc names the target and the states bullets say `does not happen` where they do not apply. Their pictures show the target.

### Picture Set
| File | State | Target viewport |
|---|---|---|
| `screenshots/desktop-light.png` | Desktop at 1440 by 900 in light mode | `1440x900` |
| `screenshots/desktop-dark.png` | Desktop at 1440 by 900 in dark mode | `1440x900` |
| `screenshots/phone-light.png` | Phone at 390 by 844 in light mode | `390x844` |
| `screenshots/phone-dark.png` | Phone at 390 by 844 in dark mode | `390x844` |

The capture script owns the final encode and stores the source hashes and exact viewport in `pictures.json`. Each page README shows at least the desktop light picture near the top and links the other three under `More about this page` or the picture links.

### Upstream Files and Release Conflict
- Upstream files edited in this phase: none. All document and picture files live under `design-system/pages/`, which is fork-owned.
- The only optional edit outside that folder is `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` or another skill reference when a page rule changes. That folder is also fork-owned.
- A move to a newer release therefore has no expected merge conflict in this phase. If upstream adds, removes or renames a route, rerun `check-pages.mjs`, add or archive the affected page folder, recapture its pictures and rewrite its facts from the new source. Never copy old page facts onto a changed page.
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

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the 47 routes and the scripts. Implementation writes the 47 page READMEs, captures four pictures per page and records any code skill sync. Verification runs the shape, link, route and driver checks.

The last task, T021, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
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

- Earlier design system phases `005-capture-screenshots`, `006-links-and-pages` and `007-shape-words-and-driver` for the scripts and page skeleton.
- Phase `010-icons-guides-front-pages` for the page README shape and index links.
- The throwaway demo setup `app/tests/setups/design-system.mjs` and Chromium installed with `npx --prefix app/frontend playwright install chromium`.
- No new npm package, Go module, Python package or database change.
- The code skill folder `fork/sk-code--holyarrs/` for the sync rule and frontend references.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a page README records wrong behavior, a picture shows real library data, or a check fails in a way that blocks a later phase before it is repaired. Revert the commit or commits of this phase with `git revert <commit>`. If only one page is wrong, restore its `design-system/pages/<route>/README.md` and four pictures from the previous commit. No app code, table, route or database row changes, so no data rollback is needed. The code skill edit, if any, is part of the same commit, so that revert covers it.
<!-- /ANCHOR:rollback -->

---

---
title: "Implementation Plan: Maker pages"
description: "Add a read-only maker route in the plugins module and a signed-in maker page built from cached signed plugin and theme lists. Public manifest and theme fields only, a Core route with read scope, maker links on plugin and theme views, and tests plus design-system and skill docs."
trigger_phrases:
  - "maker pages plan"
  - "phase 5 maker pages plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Maker pages

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27 backend and Svelte 5 with SvelteKit and TypeScript frontend |
| **Framework** | HolyArrs `internal/plugins` handlers on `net/http` and SvelteKit routes with `lib/ui` parts |
| **Storage** | None new. Reads cached signed plugin list, cached signed theme list, installed manifests and installed theme files |
| **Testing** | Go `testing` with `httptest`, Vitest, Playwright plugins config, design-system `check.mjs` and skill citation checker |

### Overview
Add `MakerHandlers` in `app/backend/internal/plugins/routes_makers.go` and a read-only catalog builder in `makers.go`. It matches a valid GitHub login against cached plugin manifests and known theme files without fetching anything on the request. Add a Svelte maker page and link maker names from `PluginInfo.svelte` and `ThemeHub.svelte`, then prove the route, the page, the snapshots and the docs with Go, Playwright and design-system checks.
<!-- /ANCHOR:summary -->

### Maker Page States

| State | What shows |
|---|---|
| Loading | Skeleton rows under the header |
| Found | Picture (`devPicture(login)`), the login as the heading, "{p} plugins, {t} themes", "Open on GitHub" (`devLink(login)`, new tab), then the two lists. An empty list is left out |
| 404 | `EmptyState` "Nothing from {login} is listed here", with "Open on GitHub" |
| 404 `feature_off` | `EmptyState` "Profiles are switched off on this server", with "Open on GitHub" |
| 503, other error, no connection | `LoadError` with Try again |

The heading is the page title for screen readers. Rows are a list, one column on a phone.

### Links from Plugin and Theme Views

`PluginInfo.svelte` `devLinks` and `ThemeHub.svelte` `profileOf` link to GitHub today. The name now goes to the maker page, and a small icon button named "Open {login} on GitHub" beside it keeps the outside link. A project theme or plugin (`isProject`) keeps its link as today. A theme links only when `profileOf` gives a link today, with `it.file.github`, never with the author text. `PluginInfo` is a dialog that must fit 1366 x 768 without scrolling, so the "Made by" card is compact, stands in the chips column, and shows only when `developers(p)` has exactly one login. With several, the names link and there is no card.

### Screen Owners

Add `/add-ons/makers/[login]` as `Core` to the screen owner table `app/backend/internal/core/parts/table_screens.go`, because `TestEveryScreenHasAPart` walks every page.

### Made By Card

`MadeByCard.svelte` takes `login: string`. It reads `GET /api/v1/makers/{login}` once, shows the GitHub picture that `PluginInfo.svelte` already uses, the login, the counts through `tn`, and "Open profile" to `/add-ons/makers/{login}`. It renders nothing while loading, on any error and on 404, so the dialog never jumps to an error. Keys: `plugins.maker.madeBy`, `plugins.maker.counts`, `plugins.maker.openProfile`.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified
- [ ] The plugin and theme list entry points exist and no maker route is present today

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(go test ./app/backend/internal/plugins -run TestMaker)` prints `ok`
- [ ] `(npm --prefix app/frontend run test:e2e:plugins)` prints `ok`
- [ ] `(node design-system/scripts/check.mjs)` exits 0
- [ ] Docs updated (spec, plan, tasks, design-system page, code skill recipe)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Modular monolith with route and store split.

### Key Components
- **`MakerHandlers`** in `app/backend/internal/plugins/routes_makers.go`: owns `GET /api/v1/makers/{login}` and calls the maker catalog. It holds `FeatureOn func(ctx context.Context, q database.Querier) (bool, error)`. Registered from `app/backend/cmd/holyarrs/router.go` next to `plugins.Handlers` and `plugins.ThemePackHandlers`, with `FeatureOn: profiles.OwnerSwitchOn` because `plugins` sits below `profiles`.
- **`makers.go`**: validates the login with `loginRe` from `manifest.go:50`, reads only cached list files and installed data, matches plugins by `Details.Developers`, or by `Author` only when `Developers` is empty (the rule of `developers()` in `lib/plugins/view.ts`), and themes by `ThemeFile.GitHub` only. A theme author name never counts, because anyone can write it (`ThemeHub.svelte`, `isOurs`). Under the login `HolyArrs` only rows of the signed lists appear, never a file added by hand or an unsigned one. It and builds `Maker`, `MakerPlugin` and `MakerTheme`. No SQL and no outbound call.
- **`scope_makers.go`**: sets `RoutePerms["GET /api/v1/makers/{login}"] = webserver.NeedSignedIn` and `ReadRoutes["GET /api/v1/makers/{login}"] = true`. The route is also added to the closed list in `accounts/plugin_scopes.json`.
- **`table_fork.go`**: sets `routeOwners["GET /api/v1/makers/{login}"] = Core` in `init()` like `table_themes.go:4-14`.
- **`MakerPage.svelte`** in `app/frontend/src/lib/plugins/`: fetches the maker route with `api`, renders maker login, plugin rows and theme rows, and shows the states of Maker Page States. Plugins and Themes are two headed lists of rows with name, description, version and, when known, downloads and "Installed". A row links to `/add-ons` or `/add-ons/themes` only for the owner, because those pages show "owner only" to everyone else.
- **Route page** `app/frontend/src/routes/add-ons/makers/[login]/+page.svelte`: reads `page.params.login`, wraps `MakerPage` in a keyed block like the title route page.
- **`PluginInfo.svelte` and `ThemeHub.svelte`**: maker names and avatars link internally with `to('/add-ons/makers/' + encodeURIComponent(login))` when a GitHub login exists, and keep a separate external GitHub link.

### Data Flow
A signed-in browser opens `/add-ons/makers/{login}`. `MakerPage.svelte` calls `GET /api/v1/makers/{login}`. The handler validates the login, asks `makers.go` for cached list payloads, installed manifests and known theme files, filters rows where the maker login matches case-insensitively, and writes only public fields. No outbound request, no SQL write and no local account lookup occurs. The route table and OpenAPI generator read the registered route, permission, scope and part owner.

### Response Types and Fields

| Type | Field | Go Type | JSON | Notes |
|------|-------|---------|------|-------|
| `Maker` | `Login` | `string` | `login` | Canonical login from the path |
| `Maker` | `Plugins` | `[]MakerPlugin` | `plugins` | Always an array, empty when none |
| `Maker` | `Themes` | `[]MakerTheme` | `themes` | Always an array, empty when none |
| `MakerPlugin` | `ID` | `string` | `id` | Plugin id |
| `MakerPlugin` | `Name` | `string` | `name` | Manifest name |
| `MakerPlugin` | `Version` | `string` | `version` | Newest listed or installed version |
| `MakerPlugin` | `Author` | `string` | `author` | Manifest author text, may be empty |
| `MakerPlugin` | `Description` | `string` | `description` | Manifest short description |
| `MakerPlugin` | `Icon` | `string` | `icon` | Inline icon data URL, omitted when empty |
| `MakerPlugin` | `IconURL` | `string` | `icon_url` | Robot icon path, omitted when empty |
| `MakerPlugin` | `Updated` | `string` | `updated` | Manifest day, omitted when empty |
| `MakerPlugin` | `Category` | `string` | `category` | Manifest category, omitted when empty |
| `MakerPlugin` | `Repo` | `string` | `repo` | Manifest https repo, omitted when empty |
| `MakerPlugin` | `Licence` | `string` | `licence` | Manifest licence, omitted when empty |
| `MakerPlugin` | `Downloads` | `*int64` | `downloads` | Public stats number, omitted when unknown |
| `MakerTheme` | `ID` | `string` | `id` | Theme file or listed pack id |
| `MakerTheme` | `Name` | `string` | `name` | Theme name or listed name |
| `MakerTheme` | `Version` | `string` | `version` | Theme version |
| `MakerTheme` | `Author` | `string` | `author` | Theme author text |
| `MakerTheme` | `GitHub` | `string` | `github` | Matched GitHub login |
| `MakerTheme` | `Description` | `string` | `description` | Theme description, omitted when empty |
| `MakerTheme` | `Installed` | `bool` | `installed` | True when the pack or plugin theme is installed |

Never put `access`, `grants`, `owner_hosts`, `installed_access`, `resources`, `scope_groups`, `install_error`, `steps`, `dev_dir`, user ids, emails, sign-in names, library data or server addresses in these types.

### Route

| Method | Path | Permission | Scope | Part owner | Kid rule |
|--------|------|------------|-------|------------|----------|
| `GET` | `/api/v1/makers/{login}` | `NeedSignedIn` | `read` through `ReadRoutes` | `Core` | Allowed. Returns plugin and theme metadata only. Feature switch off returns 404 code `feature_off` |

### Request and Answer
- Request path: `login` must be 1 to 39 letters, digits or hyphens, start with a letter or digit, and pass the login check in `manifest.go:50`. No body and no query parameters.
- Answer 200: `{"login":"CoderLuii","plugins":[],"themes":[]}` with the fields in the type table.
- Answer 404: standard `webserver.Fail` body when the login is invalid or no plugin or theme matches it.
- Answer 404 code `feature_off` when `FeatureOn` reports the owner switch is off.
- Answer 503: standard `webserver.Fail` body when the plugin engine is not set up.
- Answer fields are built only from the signed plugin manifest fields allowed in `manifest.go:59-114` and `accounts.ThemeFile` fields from `theme_file.go:72-108`.
- No comments, reactions, like counts or write routes exist.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `see`: `GET /api/v1/makers/{login}`. Why: it only reads.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/005`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Maker page. States: loading, error, filled, no add-ons, feature off, maker without GitHub login.
- Plugin page with the "Made by" card and the linked maker name on plugin and theme views.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Audible - Author detail - 02.webp`: picture and short bio above a count of works.
- `context/inspiration/phone/Tubi - Director detail - 02.webp`: creator page that lists the work under a short bio.
- `context/inspiration/phone/Plex - Cast detail - 02.webp`: large portrait with name and jobs.
- `context/inspiration/phone/IMDb - Cast detail - 03.webp`: a few known works before the full list.
- `context/inspiration/phone/Spotify - Artist detail - 02.webp`: header with tabs for kinds of work.
- `context/inspiration/desktop/Spotify - Artist detail - 02.webp`: wide header with a numbered list.
- `context/inspiration/desktop/SoundCloud - Artist detail - 02.webp`: side column with outside links beside the work.
- `context/inspiration/desktop/Apple Music - Artist detail - 02.webp`: wide desktop page of one maker.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup confirms today's missing route and existing list entry points. Implementation adds the read-only maker catalog, route, permissions, part owner, snapshots, page, links, messages and tests. Verification runs the backend, frontend, e2e, design-system and skill checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a clone path with no spaces.

- `go test ./app/backend/internal/plugins -run TestMaker` must print `ok`.
- `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` must print `ok`.
- `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` must print `ok`.
- `go test -tags structure ./app/backend/tools/structurecheck` must print `ok`.
- `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run build` must exit 0.
- `npm --prefix app/frontend run test:e2e:plugins` must pass `makers.spec.ts`.
- `node design-system/scripts/check.mjs` must exit 0.
- From the repository root, `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` must exit 0.

Regeneration commands after adding the route:
- `go test -tags structure ./app/backend/tools/structurecheck -update`
- `go generate ./app/backend/cmd/holyarrs`
- `go run ./app/backend/tools/apidoc`

The plugin e2e suite uses `app/tests/setups/plugins.config.ts` through `npm --prefix app/frontend run test:e2e:plugins`. Extend the first project's `testMatch` array to include `**/plugins/makers.spec.ts`. Do not use `--project=plugins` on the main `playwright.config.ts`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go standard library and existing `internal/plugins`, `internal/accounts` and `internal/core/webserver` packages. No new Go package.
- SvelteKit, existing `lib/ui` parts (`Avatar`, `Badge`, `Button`, `EmptyState`, `PageHeader`) and `lib/core/api.ts`, `lib/core/paths.ts` and `lib/plugins/view.ts`. No new npm package.
- `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` for skill and design-system docs and checks.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for `profiles.OwnerSwitchOn`, the owner switch reader passed to `FeatureOn`.
- Existing signed lists at `Engine.List` and `ThemePacks.List` for data shape only. The maker route reads cached files and installed items, so it adds no outbound call.

### Upstream Files Edited and Newer Release Conflicts
Upstream files edited: `app/backend/cmd/holyarrs/router.go` (one registration line with the feature switch callback), `app/backend/internal/accounts/plugin_scopes.json` (one closed entry), `app/frontend/src/lib/plugins/PluginInfo.svelte`, `app/frontend/src/lib/plugins/ThemeHub.svelte`, `app/frontend/src/lib/plugins/index.ts`, `app/frontend/src/lib/core/i18n/messages/en/plugins.json`, `app/tests/whole-app/phone-audit.spec.ts`, `app/tests/setups/plugins.config.ts`, plus generated `openapi.json`, `route-table.txt`, `json-keys.txt` and `docs/dev/api-routes.md`.

On a newer release, run `fork/repin.sh` on branch `sofa-time`. If a conflict appears, keep the new upstream file whole and re-apply the small maker link change or registration line by hand. Never hand-merge generated files. Regenerate them with the three commands in Testing Strategy. Rerun `TestMaker`, `TestEveryGETHasAnExplicitScope`, `TestEveryRouteHasAPart`, `TestOpenAPIGenerated`, `TestRouteTableUnchanged` and `npm --prefix app/frontend run build` after the repin.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the maker route leaks non-public fields, breaks route or snapshot checks, or the page fails on phone or dark mode. Roll back by reverting the phase commit on `sofa-time`. No migration exists, so no data cleanup is needed. Regenerate `route-table.txt`, `json-keys.txt`, `openapi.json` and `docs/dev/api-routes.md` after the revert and rerun the structure checks and frontend build.
<!-- /ANCHOR:rollback -->

---

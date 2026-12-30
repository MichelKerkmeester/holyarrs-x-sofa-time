---
title: "Feature Specification: Maker pages"
description: "Plugin and theme pages link each maker name to GitHub today, with no in-app page that gathers all add-ons by that maker. This phase adds a signed-in maker page built only from the existing signed plugin and theme lists, with no local account tie and no verified mark."
trigger_phrases:
  - "maker pages"
  - "add-on maker page"
  - "phase 5 maker pages"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Maker pages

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
| **Phase** | 5 of 15 |
| **Predecessor** | 004-same-server-profiles |
| **Successor** | 006-hide-title |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and `/add-ons/makers/[login]` opens from signed plugin and theme lists with no verified mark. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Public profiles and following specification.

**Scope Boundary**: This phase reads the existing signed plugin and theme lists and shows one maker page per GitHub login. It adds no table, no local account link and no hosted service call.

**Dependencies**:
- `specs/001-holyarrs-code-skill` for the private HolyArrs skill and its validation commands.
- `specs/002-holyarrs-design-system` for the design-system page doc, pictures and `node design-system/scripts/check.mjs`.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for the owner switch `this_app/public_profiles` reader.
- Upstream 1.4.26 plugin and theme list code in `app/backend/internal/plugins` and `app/backend/internal/accounts/theme_file.go`.

**Deliverables**:
- `GET /api/v1/makers/{login}` in the `plugins` module with its permission, scope, part owner and Kid rule.
- `/add-ons/makers/[login]` page with `MakerPage.svelte` and local maker links on plugin and theme views.
- Route snapshot, OpenAPI, API route doc, messages, plugin e2e test, design-system page and code skill recipe updates.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Plugin and theme views show a maker name only as an external GitHub link, and HolyArrs has no page that gathers all plugins and themes by one maker from the signed lists. A signed-in person cannot see what else a maker published in the app without leaving for GitHub, and there is no maker route in today's route table.

### Purpose
Give every maker with a GitHub login one signed-in page at `/add-ons/makers/[login]` built only from the existing signed plugin and theme lists.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ ls app/frontend/src/routes/add-ons
[plugin]
+page.svelte
AddOnsTabs.svelte
indexers
languages
themes
$ rg -n "GET /api/v1/makers" app || echo "no maker route"
no maker route
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `GET /api/v1/makers/{login}` to list one maker's plugins and themes from cached signed lists and installed add-ons, with no outbound fetch on the request. The route is gated by the owner switch `this_app/public_profiles` and returns 404 code `feature_off` when off.
- Add the page `/add-ons/makers/[login]` with `MakerPage.svelte`, using existing `lib/ui` parts and tokens in light and dark, desktop and phone, and right to left.
- Link maker names on plugin and theme views to `/add-ons/makers/[login]` when a GitHub login exists, keeping an external GitHub link and showing no verified mark.
- Register the route permission in `accounts/scope_makers.go` and the Core part owner in `core/parts/table_fork.go`, then refresh the route snapshot, OpenAPI file and API route doc.
- Update messages, the phone-audit page list, the separate plugins e2e config and spec, the design-system page doc and the code skill page recipe.
- Keep privacy rule PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." with tests `TestMakerKidMayOpen` and `TestMakerHiddenWhenFeatureOff`, PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." with test `TestMakerNeverSendsPrivateFields`, and PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." with test `TestMakerHasNoSocialFields`.
- A "Made by" card on the plugin page, as the picture `s-plug` shows: the maker picture and name, "{p} plugin, {t} theme" counted from the maker answer, and "Open profile", which opens the maker page. The line "Plugin by {name}" keeps linking to the maker.

### Out of Scope
- Linking a maker to a local HolyArrs account or showing local account data - no such association exists in 1.4.26 and this phase does not add one.
- A blue verified mark or GitHub account check - `sso_links.kind` allows only `oidc` and `forward_auth` in `0041_sso_links.sql`, so verification waits for a later decision.
- New tables, migrations, signed list format changes or outbound calls - the page reads existing cached lists and installed items only.
- Hosted public pages or cross-server maker pages - maker pages are served by the signed-in home server only.
- The blue tick, "HolyArrs checked that this maker owns the GitHub account behind the plugin." and the "Following" button on the "Made by" card and on `s-plug`. HolyArrs has no GitHub sign-in, so it cannot check the owner, and a maker is only a GitHub login with no link to a person who could be followed.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/plugins/makers.go` | Create | Read-only maker catalog builder, login match and public response types |
| `app/backend/internal/plugins/routes_makers.go` | Create | `GET /api/v1/makers/{login}` handler and route registration |
| `app/backend/internal/plugins/makers_test.go` | Create | Route, field, Kid and not-found tests |
| `app/backend/internal/accounts/scope_makers.go` | Create | Permission and read scope for the maker route |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the maker route to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Core part owner for the maker route |
| `app/backend/cmd/holyarrs/router.go` | Modify | Register the maker handler with the engine, theme packs and `profiles.OwnerSwitchOn` callback |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Generated OpenAPI entry for the maker route |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Route snapshot for the new maker route |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | JSON key snapshot for new response fields |
| `docs/dev/api-routes.md` | Modify | Generated route doc via `go run ./app/backend/tools/apidoc` |
| `app/frontend/src/routes/add-ons/makers/[login]/+page.svelte` | Create | Signed-in maker route page |
| `app/frontend/src/lib/plugins/MakerPage.svelte` | Create | Maker header, plugin rows and theme rows with loading and empty states |
| `app/frontend/src/lib/plugins/PluginInfo.svelte` | Modify | Maker name and avatar link locally to the maker page when a login exists |
| `app/frontend/src/lib/plugins/ThemeHub.svelte` | Modify | Theme maker name links locally to the maker page when a login exists |
| `app/frontend/src/lib/plugins/index.ts` | Modify | Export `MakerPage` and its types |
| `app/frontend/src/lib/core/i18n/messages/en/plugins.json` | Modify | English strings for the maker page in `plugins.maker.*` |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add the maker route to `notAudited` or `pages` with a reason |
| `app/tests/setups/plugins.config.ts` | Modify | Include `makers.spec.ts` in the plugins `testMatch` |
| `app/tests/plugins/makers.spec.ts` | Create | Browser test for maker page and links at desktop and phone width |
| `design-system/pages/add-ons/makers/[login]/README.md` | Create | Page doc for the maker page |
| `design-system/pages/add-ons/makers/[login]/screenshots/` | Create | Desktop and phone pictures for the maker page |
| `design-system/pages/pages.json` | Modify | Register the maker route and code and screenshot globs |
| `design-system/pictures.json` | Modify | Register maker page picture hashes |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Record the maker page recipe and route |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Add the signed-in maker route rule |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Route the maker page recipe entry |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row for `/add-ons/makers/[login]` as `Core` |
| `app/frontend/src/lib/plugins/MadeByCard.svelte` | Create | The "Made by" card of the plugin page |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `GET /api/v1/makers/{login}` returns one maker's plugin and theme rows for a valid GitHub login and returns 404 for an invalid or unknown login. | `(go test ./app/backend/internal/plugins -run TestMaker)` prints `ok` and covers 200, 404 and empty results. |
| REQ-002 | The maker answer carries only public catalog fields for plugins and themes and never includes local account, library, server or sign-in fields. It keeps PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." with `TestMakerNeverSendsPrivateFields` and PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." with `TestMakerHasNoSocialFields`. | `makers_test.go` rejects unexpected fields, comments, reactions, likes and local account keys in the answer. |
| REQ-003 | The maker route needs `NeedSignedIn`, has read scope through `ReadRoutes`, has part owner `Core`, is in the plugin closed list, and may be opened by a Kid as plugin and theme metadata only. It is gated by the owner switch `this_app/public_profiles` and returns 404 code `feature_off` when the switch is off. It keeps PR-05 "Kid accounts can’t have a public profile, and the server owner can switch the whole feature off." with `TestMakerKidMayOpen` and `TestMakerHiddenWhenFeatureOff`. | `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins'` and `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` exit 0. |
| REQ-004 | The route `/add-ons/makers/[login]` renders the maker login, plugin rows and theme rows, has loading, empty and not-found states, works in light and dark, desktop and phone and right to left, and links from maker names on plugin and theme views without a verified mark. | `(npm --prefix app/frontend run check)` exits 0 and `npm --prefix app/frontend run test:e2e:plugins` exits 0. |
| REQ-010 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-005 | The route snapshot, `openapi.json` and `docs/dev/api-routes.md` match the new route, the design-system maker page doc and pictures pass the design check, and the code skill recipe passes citation checks. | `go test -tags structure ./app/backend/tools/structurecheck` exits 0, `node design-system/scripts/check.mjs` exits 0, and the skill citation checker and citation checker exit 0. |
| REQ-006 | Every new page has a screen owner row: `/add-ons/makers/[login]` as `Core` in `core/parts/table_screens.go`. | `(go test ./app/backend/internal/core/parts)` prints `ok`. |
| REQ-007 | The plugin page shows the "Made by" card with picture, name, the plugin and theme counts and "Open profile". Installed, About, "What it may reach", downloads, version and updated day stay as `PluginInfo.svelte` already draws them. | `(npm --prefix app/frontend run test:e2e:plugins)` passes with the case `made by card`. |
| REQ-008 | A theme is matched to a maker only by its `github` field, a plugin by `developers` or else its author login, and under `HolyArrs` only signed rows appear. | `(go test ./app/backend/internal/plugins -run TestMakerMatch)` passes with a hand-added theme that names another login as author. |
| REQ-009 | A person who is not the owner sees no link that leads to an owner-only page. | `makers.spec.ts` case `member sees no add-on links`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `go test ./app/backend/internal/plugins -run TestMaker` prints `ok`.
- **SC-002**: `go test ./app/backend/internal/accounts -run TestEveryGETHasAnExplicitScope` prints `ok`.
- **SC-003**: `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` prints `ok`.
- **SC-004**: `go test -tags structure ./app/backend/tools/structurecheck` prints `ok`.
- **SC-005**: `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run build` exit 0 from a clone whose path has no spaces.
- **SC-006**: `npm --prefix app/frontend run test:e2e:plugins` prints `ok` and opens `/add-ons/makers/[login]` from a plugin and a theme.
- **SC-007**: `node design-system/scripts/check.mjs` exits 0 and `check-citations.cjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Signed plugin list and theme list caches from `plugins.Engine` and `plugins.ThemePacks` (`engine.go:275`, `theme_packs.go:153`). | No listed rows when caches are empty or offline. | Read only cached list files and installed data, test with fake list caches and no network, and show the empty state. |
| Dependency | `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` for page docs and checks. | The design or skill checks cannot run if those topics are missing. | Build after those folders exist and record UNKNOWN in the task note if a check cannot run. |
| Risk | A listed theme row in `ThemePackRow` stores a display author from `stats.json` and no GitHub login (`theme_packs.go:110-131`). | A maker page could miss a listed theme or match a display name wrongly. | Match the login only from a known theme file `github` field or an author value that exactly matches the GitHub login regex, and never guess. |
| Risk | A maker request could fetch the plugin or theme list if it calls `Engine.List` or `ThemePacks.List` directly. | A signed-in visitor could trigger outbound calls. | Use new read-only helpers over cached list files and installed items, and test that the route makes no outbound call. |
| Risk | Upstream edits to `router.go`, `PluginInfo.svelte`, `ThemeHub.svelte`, `plugins/index.ts`, `plugins.json`, phone audit and plugin e2e config can conflict on a newer release. | Repin conflicts and stale snapshots. | Keep edits small, put logic in new files, run `fork/repin.sh`, then regenerate snapshots, OpenAPI and API docs with the documented commands. |
| Risk | `npm --prefix app/frontend run build` fails on a folder path with a space (`app/frontend/scripts/precompress.mjs` and `server-words`). | Local build and e2e checks fail for the wrong reason. | Build and test from a clone whose path has no spaces until that upstream fault is repaired. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- How should a listed theme with no theme file and no valid GitHub login in its author field appear? Decision: it has no maker link and the maker page lists only rows matched by GitHub login.
- Should the maker page show the built-in HolyArrs themes under the `HolyArrs` login? Decision: no, it lists signed plugin and theme rows whose maker login matches the path login only.
- Should the owner feature switch for public profiles hide maker pages? Decision: yes. The maker route reads the same `this_app/public_profiles` switch through a callback supplied in `cmd/holyarrs/router.go` and returns 404 code `feature_off` when off. Maker pages stay hidden while the whole feature is off.
<!-- /ANCHOR:questions -->

---

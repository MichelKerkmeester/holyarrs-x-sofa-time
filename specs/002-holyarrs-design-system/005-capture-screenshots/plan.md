---
title: "Implementation Plan: Phase 5: Capture screenshot pipeline"
description: "Add a Playwright capture script, a throwaway demo setup and a hash ledger so every route has light, dark, desktop and phone pictures that can be checked for staleness."
trigger_phrases:
  - "capture screenshots plan"
  - "holyarrs screenshot pipeline implementation"
  - "pictures.json schema and capture script"
  - "phase 5 capture screenshots plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: Capture screenshot pipeline

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM `.mjs` scripts, Playwright Chromium and PNG files. Go is used only to build and seed the throwaway app. |
| **Framework** | HolyArrs SvelteKit app in a temporary throwaway install, with the fake services of `app/tests/fakes`. |
| **Storage** | `design-system/pictures.json` and real PNG files under `design-system/pages/`. No database table is added. |
| **Testing** | `node --test design-system/scripts/test_capture_screenshots.mjs`, `node design-system/scripts/capture-screenshots.mjs --check` and the single page check. |

### Overview
Add `app/tests/setups/design-system.mjs` to start a throwaway demo app with fake outside services and the plugin test server. Add `capture-screenshots.mjs` to capture four viewport pictures per route, then write `pictures.json` with source and image hashes. Prove the work with Node tests and a read-only `--check` run.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls design-system/scripts` lists `tokens-export.mjs`, `build-manifest.mjs` and `component-pages.mjs`.
- [ ] `ls app/tests/setups` lists the existing setup servers and no `design-system.mjs` yet.
- [ ] Chromium is installed with `npx --prefix app/frontend playwright install chromium`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [ ] `node design-system/scripts/capture-screenshots.mjs --check` exits 0.
- [ ] `node design-system/scripts/capture-screenshots.mjs --only home --check` prints `pictures 4 ok`.
- [ ] `pictures.json` holds 356 page pictures.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Throwaway-app capture with a hash ledger

### Key Components
- **`app/tests/setups/design-system.mjs`**: A Node ESM script and module. It uses `app/tests/.tmp-design-system/` for config and media, never a real library. It builds `app/backend/cmd/holyarrs` and starts the binary once to create the database. It stops it, runs `go run ./app/backend/tools/demo seed -config <tmp>/config -init-lab`, then runs `seed -config <tmp>/config -media <tmp>/media -downloads <tmp>/downloads -app-url "" -force`. It imports `startFakes`, `metadataEnv` and the fake ports from `../fakes/index.mjs` and `../fakes/ports.mjs`. It starts the binary with the same environment and held-back flags as `app/tests/setups/server.mjs`, so no page calls a live service. It creates one owner through `POST /api/v1/auth/setup`, calls `POST /api/v1/auth/setup/done` and makes one invite. It also starts `plugin-page-stream-server.mjs` on `HOLYARRS_E2E_PORT=18796` and sets up that second app the way `app/tests/plugins/plugin-page-stream.spec.ts` does. It listens on `127.0.0.1:${HOLYARRS_DS_PORT:-18798}`, so it does not take the port of the browser tests. The fake services use fixed ports, so do not run it beside those tests. It prints one JSON line with `url`, `pluginUrl`, `user`, `password` and `samples`, one sample URL for every route with a parameter, and writes the same line to `run.json` in its temp folder. As a module it exports `startThrowawayApp()`.
- **`design-system/scripts/capture-screenshots.mjs`**: CLI with `--apply`, `--check`, `--only <page folder>` and `--help`. It resolves the repo root from its own path and scans `app/frontend/src/routes/**/+page.svelte` for the 89 routes. It uses `createRequire` from `app/frontend/package.json` to import `@playwright/test` Chromium, and `startThrowawayApp` from `../../app/tests/setups/design-system.mjs`. With `HA_URL`, `HA_USER` and `HA_PASS` it uses an app that `node app/tests/setups/design-system.mjs` already runs, else `--apply` starts one. It reads the samples from `app/tests/.tmp-design-system/run.json`, and exits 2 when that file is missing or names another `url`. It refuses a non-loopback `HA_URL` with exit 2. It logs in as `app/frontend/scripts/theme-card-shots.mjs` does, switches mode through `PUT /api/v1/my/theme`, waits for `document.fonts.ready` and uses `reducedMotion: 'reduce'`. `/login` and `/invite/[token]` use a fresh signed-out context with `colorScheme` set to the mode. `/plex-done` adds an init script that stubs `window.close` and waits for its note. After the page has settled, the address must equal the sample path, or the target in `REDIRECTS` (table below). Any other address exits 1 with the route name. `--check` starts no browser and needs no server. Exit codes are 0 for success, 1 for a stale or missing picture or capture fault and 2 for bad usage or an unsafe URL.
- **`design-system/pictures.json`**: The picture ledger. It is sorted by `kind`, `name`, `file` and has one entry per real PNG file.
- **`design-system/scripts/test_capture_screenshots.mjs`**: Node test file using `node:test`. It covers the source hash format, the import walk, JSON schema, sorting, missing file, stale source, stale image, the address check with every redirect, the ready rule with a stand-in that stays, a route without pictures, the `--only` filter and the unsafe URL guard with temporary fixtures.
- **`design-system/scripts/README.md`**: Adds the two commands, the four picture names, the signed-out routes, the redirects, the manual recapture after a layout change, the throwaway folder, the hash rule and the 2 MB limit.

### Redirects

| Route | Expected address after settling |
|---|---|
| `/account` | `/settings/account` |
| `/settings/logs` | `/health?tab=logs` |
| `/downloads/decide` | `/downloads?show=problems.decide` |
| `/downloads/groups` | `/downloads/history?tab=groups` |
| `/downloads/turned-down` | `/library/turned-down` |

The last three redirect from the page itself with `goto`, so they happen after the first load. Compare the path and the query parameters named here. Extra parameters are allowed. A new entry is added only after reading the route that redirects.

### When a page is ready

Fonts alone are not enough: the app draws loading stand-ins first. Before each picture, wait until all of these hold, then wait 500 ms more.

- `#main` has no `aria-busy="true"`.
- No element with the class `sk` or `orbit` is in the document. `/dev/ui` is exempt, because it shows a skeleton on purpose.
- Every image that stands in the window has `complete` set.

After 20 seconds the capture exits 1 with `not settled <route>` and writes no picture for that route. Phone pictures use a context with `isMobile` and `hasTouch`, so touch sizes show. Both widths use a scale factor of 1. A failed run keeps the pictures and ledger entries of the routes that finished, so `--only` can finish the rest.

### What `--check` compares

It scans the routes again. A route without its four entries is reported as `missing <route>`. An entry whose route is gone is `unknown <file>`. A changed source or picture is `stale <file>`. It prints every fault, then exits 1. On success it prints `pictures <n> ok`, counted from the ledger. No total is written in the script.

### Data Contract

Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid rule: none. Component names: none added or changed. Message files: none. This phase defines no table from `specs/context/decisions/shared-decisions.md`.

`design-system/pictures.json` top-level fields:

| Field | Type | Rule |
|-------|------|------|
| `schema` | number | Always `1`. |
| `description` | string | One sentence naming this file as the picture ledger. |
| `sourceSets` | object | Each source path stored once. `shared` is an array of the paths every route uses. Any other set is an object `{ includes, paths }` where `includes` names other sets and `paths` lists its own. A page folder also names a set that includes the sets its routes need. |
| `pictures` | array | Sorted by `kind`, `name`, `file`. 356 entries here, 447 after phase 014. |

Each entry in `pictures`:

| Field | Type | Rule |
|-------|------|------|
| `kind` | string | `page` here. Phase 014 adds `part`. |
| `name` | string | Page folder. |
| `route` | string or null | Route pattern. `null` only for a part entry of phase 014. |
| `file` | string | Path relative to `design-system/`, such as `pages/settings/account/screenshots/desktop-light.png`. |
| `mode` | string | `light` or `dark`. Phase 014 uses `both`. |
| `viewport` | string | `1440x900` or `390x844`. Phase 014 uses `both`. |
| `sources` | string | The name of a set in `sourceSets`. The full list is that set's own paths plus the paths of every set it includes, sorted. The script exports `sourcesOf(sourceSets, name)` for a reader that needs the list. |
| `sourceHash` | string | `sha256:` plus 64 lowercase hex characters over each path and content byte with a length prefix. |
| `imageHash` | string | `sha256:` plus 64 lowercase hex characters over the PNG bytes. |
| `width` | number | PNG pixel width read from the IHDR chunk. |
| `height` | number | PNG pixel height read from the IHDR chunk. |

Phase 014 owns the part entries and writes them into the same file with the same fields.

Page entries come in sets of four for each route. `file` is `pages/<folder>/screenshots/desktop-light.png`, `desktop-dark.png`, `phone-light.png` or `phone-dark.png`. `viewport` is `1440x900` for desktop and `390x844` for phone. The source list starts with every non-test `.svelte`, `.ts` and `.svelte.ts` file directly in the route directory. It adds every non-test file of those kinds that they import, at any depth, through `#lib/` or a relative path. It adds `app/frontend/src/lib/core/tokens.css`. Layout files and message JSON are not followed. `route` is the URL pattern with a leading slash. Folder mapping is `design-system`, route path without a leading slash and the root `/` maps to `home`. Group folders such as `(home)` are skipped. Dynamic segments keep their literal brackets. Each entry's `sources` names the set that holds this list, so the file stays small: paths used by the same folders share one set, and `shared` holds the paths every route uses.

### Upstream Files and Release Conflict
No existing upstream file is edited. `app/tests/setups/design-system.mjs` is a new file inside the upstream repo, and all other files live under `design-system/`, which is fork-owned. If a newer release adds a file at `app/tests/setups/design-system.mjs`, keep the upstream file and move our setup to `app/tests/setups/design-system-capture.mjs`, then update the import in `capture-screenshots.mjs` and `scripts/README.md`. On a newer release, rerun `capture-screenshots.mjs --check`, update route samples and rerun `--apply` for every stale target. Never copy old hashes onto new code.

### Data Flow
`design-system.mjs` builds and seeds the throwaway app and starts the fakes and the plugin test server. `capture-screenshots.mjs --apply` opens each page route in Chromium at 1440x900 and 390x844 in light and dark mode, signed in or signed out as the route needs. Chromium writes PNG bytes. The script reads PNG dimensions, hashes the matched source files and the PNG bytes, writes each real PNG file and rewrites the sorted `pictures.json`. `--check` reads the manifest, hashes the current sources and image bytes and compares them with the stored hashes.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the 89 routes and capture tools. Implementation adds the throwaway setup, the capture script and tests, captures route pictures, and updates the script README and code skill pointer. Verification runs the tests, the full check and the single page check.

The last task, T013, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `node --test design-system/scripts/test_capture_screenshots.mjs` | Exits 0 and runs the hash, schema, stale and filter tests. |
| `node design-system/scripts/capture-screenshots.mjs --check` | Prints `pictures 356 ok` and exits 0. |
| `node design-system/scripts/capture-screenshots.mjs --only home --check` | Prints `pictures 4 ok` and exits 0. |
| `node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.filter(x=>x.kind==='page').length)"` | Prints `356`. |

The full Go and web suites are not needed for this tooling change. A real capture is checked once with `node design-system/scripts/capture-screenshots.mjs --apply` against the throwaway setup before the committed `--check` run. The single command is `node design-system/scripts/check.mjs` from the repository root. This phase edits no `package.json`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Node.js 24 and `@playwright/test` from `app/frontend/package.json`, the fakes in `app/tests/fakes` and the plugin test server in `app/tests/setups/plugin-page-stream-server.mjs`.
- The Chromium browser installed with `npx --prefix app/frontend playwright install chromium`.
- Go and the existing demo tool `app/backend/tools/demo`, plus the build steps in `docs/dev/setup.md`.
- Earlier phases `specs/002-holyarrs-design-system/002-scaffold-planned-list/`, `003-token-export-and-guide/` and `004-manifest-and-part-pages/`.
- The code skill pointer file `sk-code--holyarrs/references/browser-tests.md` from `specs/001-holyarrs-code-skill/005-build-test-repin-references/`.
- No new npm package, Go module or database change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a picture shows a real library, a hash check gives a false pass, the throwaway setup touches a non-temp folder, or a later phase cannot run `--check`. Revert the single phase commit with `git revert <commit>`. This removes the two scripts, `pictures.json`, the setup file, the captured PNG files, the README update and the code skill pointer. The pointer is part of the same commit. Delete `app/tests/.tmp-design-system/` if a stopped test run left it. Git already ignores it. No database, route, screen or message file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

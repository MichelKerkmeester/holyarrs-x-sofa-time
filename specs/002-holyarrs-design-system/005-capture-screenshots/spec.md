---
title: "Feature Specification: Phase 5: Capture screenshot pipeline"
description: "Capture light, dark, desktop and phone pictures of every route from a throwaway demo install, and record source hashes in pictures.json so stale pictures can be found."
trigger_phrases:
  - "capture screenshots"
  - "holyarrs design system pictures"
  - "process of taking page screenshots"
  - "phase 5 capture screenshots"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 5: Capture screenshot pipeline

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
| **Phase** | 5 of 14 |
| **Predecessor** | 004-manifest-and-part-pages |
| **Successor** | 014-part-gallery-pictures |
| **Handoff Criteria** | `design-system/pictures.json` lists 356 page pictures with hashes, and every Verify line in `tasks.md` passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 5** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Add the Playwright capture script, its tests, `pictures.json`, the throwaway setup in `app/tests/setups/design-system.mjs` and route pictures. The part preview and the part pictures belong to phase 014. Update `design-system/scripts/README.md` and the code skill pointer. Do not write page READMEs, code links, shape checks or the driver.

**Dependencies**:
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` for the `design-system/` scripts folder and its README.
- `specs/002-holyarrs-design-system/003-token-export-and-guide/` for the token guide and token source context.
- `specs/002-holyarrs-design-system/002-scaffold-planned-list/` for the folder scaffold and `version.json`.
- `specs/001-holyarrs-code-skill/` for the code skill pointer under `fork/sk-code--holyarrs/references/browser-tests.md`. This phase depends on `001/build-test-repin-references`, which creates that file.
- No dependency on feature topic folders `specs/006-f01-watched-history/` through `specs/015-f10-public-profiles/`. This phase defines no table owned by those topics.

**Deliverables**:
- `design-system/scripts/capture-screenshots.mjs` and `design-system/scripts/test_capture_screenshots.mjs`.
- `design-system/pictures.json` with source and image hashes.
- `app/tests/setups/design-system.mjs` for a throwaway demo install with fake outside services and a test plugin.
- Four PNG pictures per route.
- Updated `design-system/scripts/README.md` and code skill pointer.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has 89 route pages, but no pictures for the design system. Some routes need a signed-out visitor, some redirect, and some need an outside service or a plugin. A picture can also go stale when a route, a module it imports or `tokens.css` changes, with no recorded hash to prove it.

### Purpose
Capture every route in light and dark at desktop and phone width from a throwaway demo install, and store hashes so a later check can prove whether a picture is current.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls design-system/scripts/capture-screenshots.mjs app/tests/setups/design-system.mjs design-system/pictures.json 2>&1
rg -c "from '#lib/ui/" app/frontend/src/routes/dev/ui/+page.svelte
find app/frontend/src/lib/ui -name '*.svelte' | wc -l | tr -d ' '
find app/frontend/src/routes -name '+page.svelte' | wc -l | tr -d ' '
ls: app/tests/setups/design-system.mjs: No such file or directory
ls: design-system/pictures.json: No such file or directory
ls: design-system/scripts/capture-screenshots.mjs: No such file or directory
20
91
89
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `design-system/scripts/capture-screenshots.mjs` with `--apply`, `--check`, `--only <name>` and `--help`.
- Add `design-system/scripts/test_capture_screenshots.mjs` with Node tests for hashing, the import walk, the schema, stale pictures, the final address check and the `--only` filter.
- Add `app/tests/setups/design-system.mjs` to start a throwaway app in `app/tests/.tmp-design-system`, seed demo data and start the fake outside services of `app/tests/fakes`.
- Start the plugin test server of `app/tests/setups/plugin-page-stream-server.mjs` for the one plugin route.
- Capture `/login` and `/invite/[token]` without a sign-in, and fail when the address after loading is not the expected one.
- Store four PNG pictures per route at `pages/<route>/screenshots/desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`.
- Record `sourceHash`, `imageHash`, `sources`, `mode`, `viewport`, `width` and `height` for every picture in `pictures.json`.
- Update `design-system/scripts/README.md` and the code skill pointer when a capture rule changes.

### Out of Scope
- The part preview and the part pictures - owned by `014-part-gallery-pictures`.
- Part and page READMEs, `pages.json` and code symlinks - owned by `006-links-and-pages`.
- The README shape checker, banned-word checker and `check.mjs` driver - owned by `007-shape-words-and-driver`.
- Edits to `app/frontend/package.json` or `docs/dev` - review note 002 forbids upstream edits.
- App source, tokens, routes, messages, tables or API routes - this phase only reads them and writes inside `design-system/` plus one new setup file.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/capture-screenshots.mjs` | Create | Playwright capture and hash check script |
| `design-system/scripts/test_capture_screenshots.mjs` | Create | Node tests for the capture script |
| `design-system/pictures.json` | Create | Picture manifest with source and image hashes |
| `app/tests/setups/design-system.mjs` | Create | Throwaway demo install, fake services and plugin test server |
| `design-system/pages/<route>/screenshots/*.png` | Create | Four real pictures per route |
| `design-system/scripts/README.md` | Modify | Document capture commands, sign-in states, redirects and hash rules |
| `fork/sk-code--holyarrs/references/browser-tests.md` | Modify only when a capture rule changes | Keep the code skill pointer in step |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `app/tests/setups/design-system.mjs` starts a throwaway HolyArrs in `app/tests/.tmp-design-system`, seeds demo data, creates one owner and starts the fakes of `app/tests/fakes` with the environment of `app/tests/setups/server.mjs`. It also starts the plugin test server. | `node --check app/tests/setups/design-system.mjs` exits 0, and `rg -n 'startFakes|plugin-page-stream-server' app/tests/setups/design-system.mjs` prints both names. |
| REQ-002 | `capture-screenshots.mjs` writes pictures in `--apply` mode and checks them in `--check` mode without writing or starting a server. It accepts `--only <page folder>`, rejects an unknown name with exit 2 and refuses a non-loopback `HA_URL` in capture mode with exit 2. | `node design-system/scripts/capture-screenshots.mjs --only home --check` prints `pictures 4 ok`, and `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0. |
| REQ-003 | `/login` and `/invite/[token]` are captured in a fresh signed-out browser context. The capture exits 1 and names the route when the address after loading is not the expected one. The only expected redirects are the five in `plan.md`. | The test file passes a matching address, the five listed redirects and fails a redirect of `/login` to `/`. |
| REQ-004 | Every route has four real PNG pictures named `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` under `pages/<route>/screenshots/`. | `node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.filter(x=>x.kind==='page').length)"` prints `356`, and `find design-system/pages -path '*/screenshots/desktop-light.png' | wc -l` prints `89`. |
| REQ-005 | `pictures.json` records a `sha256` source hash and a `sha256` image hash for every picture. `sources` follows the local imports of the route files. `--check` exits 1 and names a target when a hash is stale or a file is missing. | `node --test design-system/scripts/test_capture_screenshots.mjs` passes the imported module change, stale image and missing file cases. `node design-system/scripts/capture-screenshots.mjs --check` exits 0 on the committed tree. |
| REQ-006 | Page pictures use viewport `1440x900` for desktop and `390x844` for phone, in light and dark. | `node -e "const p=require('./design-system/pictures.json'); const v=new Set(p.pictures.filter(x=>x.kind==='page').map(x=>x.viewport)); console.log([...v].sort().join(','))"` prints `1440x900,390x844`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | `pictures.json` parses, holds `schema: 1`, `description` and a sorted `pictures` array, and every entry has the exact fields from `plan.md`. | `node -e "const p=require('./design-system/pictures.json'); if(p.schema!==1||!Array.isArray(p.pictures)) throw Error('shape'); console.log(p.pictures.length)"` prints `356`. |
| REQ-008 | `design-system/scripts/README.md` and the code skill pointer document the capture commands, the sign-in states, the redirects, the throwaway install and the hash rule. | `rg -n 'capture-screenshots.mjs' design-system/scripts/README.md` prints at least one line, and `rg -n 'capture-screenshots' fork/sk-code--holyarrs/references/browser-tests.md` does too. |
| REQ-009 | The capture never touches a real media library or a remote server. | `rg -n '127\\.0\\.0\\.1|localhost|tmp-design-system' app/tests/setups/design-system.mjs design-system/scripts/capture-screenshots.mjs` prints the local-only guards. |
| REQ-010 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T013 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
| REQ-011 | No picture shows a loading stand-in. A page that does not settle within 20 seconds fails with its route name. | The capture test gives the ready rule a document that keeps a `.sk` element and sees `not settled`. A person looks at all pictures once and `implementation-summary.md` records it. |
| REQ-012 | `--check` also fails on a route that has no pictures and on an entry whose route is gone. | The capture test adds and removes a route in a fixture tree and sees `missing` and `unknown` with exit 1. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `pictures.json` holds 356 page pictures.
- **SC-002**: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- **SC-003**: `node design-system/scripts/capture-screenshots.mjs --check` and `node design-system/scripts/capture-screenshots.mjs --only home --check` exit 0 on the captured tree.
- **SC-004**: A changed route source, imported module, `tokens.css` or picture makes `--check` exit 1 and name the target.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` for the scripts folder | The script and its README row have no home | Wait for phase 004 to land. |
| Dependency | Playwright Chromium from `app/frontend/node_modules` and a built HolyArrs binary | Capture cannot start without the browser or a built app | Run `npx --prefix app/frontend playwright install chromium`. Build from a clone path without spaces, per review note 001. The setup builds the Go binary and reports missing browser text. |
| Risk | Following imports through a module index makes many pictures stale at once | Extra recaptures | Accept it, because a missed change is worse. |
| Risk | A capture points at a real library or a remote server | Pictures could leak real media data or change a real install | The setup uses only `app/tests/.tmp-design-system`. The script refuses a non-loopback `HA_URL` in capture mode and refuses to run when the temp folder is missing. |
| Risk | Dynamic routes need real ids and states | Missing or 404 pictures for routes such as `title/[kind]/[tmdb]` or `settings/sources/[id]` | `design-system.mjs` prints one sample URL per dynamic route. Library samples come from the demo seed, outside titles, people and music from ids the fakes serve, the invite from a new invite and the plugin page from the test server. Capture fails with the route name when a sample is missing. |
| Risk | A layout or shell change does not show in a page hash | A picture looks current but is stale | Sources follow the route imports and `tokens.css`. The scripts README says that a layout or shell change needs a manual recapture. |
| Risk | PNG files make the repo large | Clone and check become slow | Keep page pictures at viewport size with no 2x scale. Print sizes and fail a picture over 2 MB. |
| Risk | A new upstream release moves a part or route | Capture has stale paths | Rerun `--check`, update route scan and rerun `--apply` for changed targets. Do not reuse old pictures. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which routes need a special state? Decision: `/login` and `/invite/[token]` are signed out. `/plex-done` stubs `window.close` so the note can draw. `/account`, `/settings/logs`, `/downloads/decide`, `/downloads/groups` and `/downloads/turned-down` show their redirect target. All other routes use the owner.
- Who draws the parts? Decision: phase 014. `/dev/ui` imports only 20 of the 91 parts.
- How is the plugin route captured? Decision: from the plugin test server in `plugin-page-stream-server.mjs`, sample `/add-ons/player/player`, after the same two setup calls as `app/tests/plugins/plugin-page-stream.spec.ts`. The demo seed installs no plugin.
- Which source files should a hash cover? Decision: the route files, every local `.svelte` and `.ts` file they import through `#lib/` or a relative path, and `tokens.css`. Layout files are left out.
- Should `--check` need a running app? Decision: no. `--check` reads files and hashes only, so it runs in the driver without a server.
<!-- /ANCHOR:questions -->

---

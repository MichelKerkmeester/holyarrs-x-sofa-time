---
title: "Implementation Plan: Phase 6: Folder links and route coverage"
description: "Add folder and symlink checks, fill pages.json with all 89 routes, create page folders from the phase 5 pictures and record the folder rules."
trigger_phrases:
  - "links and pages plan"
  - "holyarrs page folders implementation"
  - "pages.json route coverage"
  - "phase 6 links and pages plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: Folder links and route coverage

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM `.mjs` scripts and tests, JSON, Markdown, PNG files and relative symlinks. No app code. |
| **Framework** | Node.js 24 file system and git history against the HolyArrs repo tree. |
| **Storage** | `design-system/pages/pages.json`, `design-system/pages/` folders and `design-system/components/<layer>/<part>/` links. No database. |
| **Testing** | `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs`, `component-links.mjs --check`, `check-pages.mjs` and `component-links.mjs --older`. |

### Overview
Fill `pages.json` from a walk of `app/frontend/src/routes/**/+page.svelte` and compare both directions with a route check. Add `component-links.mjs` to create and check real READMEs and pictures, relative code symlinks and generated folder lists. Prove the result with fixture tests, the folder check, the route check and the older-picture list.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.length)"` from the repository root prints `447`.
- [ ] `node -e "const c=require('./design-system/components.json'); console.log(c.components.length)"` from the repository root prints `91`.
- [ ] `find app/frontend/src/routes -name '+page.svelte' | wc -l` from the repository root prints `89`.
- [ ] `ls design-system/scripts/capture-screenshots.mjs` prints the path.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs` exits 0.
- [ ] `node design-system/scripts/component-links.mjs --check` exits 0.
- [ ] `node design-system/scripts/check-pages.mjs` prints `routes 89 pages 89 ok` and exits 0.
- [ ] `node design-system/scripts/component-links.mjs --older` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Manifest-driven folder layout with relative symlinks

### Key Components
- **`design-system/scripts/component-links.mjs`**: CLI with `--check` as the default, `--apply`, `--older` and `--root <dir>` for tests. It reads `components.json` and `pages/pages.json`. It rejects an unknown flag with exit 2. It prints one line per issue and exits 1 on a fault. On success `--check` prints `links ok`. `--apply` prints `applied <N> changes` and exits 0. `--older` prints one line `picture <path> drawn <date>, code changed <date>` per older picture, prints `no older pictures` when none is older and exits 0. It exits 2 when git is missing.
- **`design-system/scripts/check-pages.mjs`**: CLI with `--root <dir>` for tests and `--write` to fill `pages.json` from the route walk. `--write` keeps `name`, `code` and `screenshots` of an existing entry. A new entry takes its name from the last fixed segment in sentence case, such as `Turned down`. A name that holds a banned word is reported for a person to replace. `/activity/playback` is `Playback`. Default mode is read only. It derives routes from every `+page.svelte` under `app/frontend/src/routes`. It ignores `(group)` folders in the URL. It maps `/` to folder `home`. It prints `routes <R> pages <P> ok` and exits 0 on a match, or issue lines and `routes <R> pages <P> issues <I>` and exits 1 on a fault. It also rejects a `code` or `screenshots` pattern with no matching file, a duplicate folder, a duplicate route and an empty pattern list.
- **`design-system/pages/pages.json`**: Existing top-level keys from phase 002 stay: `description`, `holyarrsVersion` and `pages`. The `pages` array holds 89 entries sorted by `route`.
- **Page folders**: `design-system/pages/<folder>/` holds a real `README.md`, a real `screenshots/README.md`, a real `code/README.md`, the four real PNG files created by phase 005 capture and relative symlinks under `code/`. The folder is the route path without the leading slash. `/` uses `home`. Dynamic brackets stay literal.
- **Part folders**: Each `components.json` component entry with a `file` gets a relative symlink in its `components/<layer>/<part>/` folder named after the source file basename, such as `Button.svelte`. The target is the source file under `app/frontend/src/lib/ui/`. `README.md` and `<gallery>.png` stay real files.
- **Generated folder READMEs**: `component-links.mjs --apply` writes `screenshots/README.md` and `code/README.md` for each page and the page table in `pages/README.md`. Each generated list sits between `<!-- component-pages:folder-list:start -->` and `<!-- component-pages:folder-list:end -->`. Hand prose outside the markers stays. `--check` compares the whole generated file text and reports a stale README.
- **Page skeleton README**: `component-links.mjs --apply` writes a missing page README only. It never overwrites an existing README. The skeleton has front matter keys `title`, `description` and `route`, one H1, one description line, one picture link `screenshots/desktop-light.png`, a two-column facts table with `Fact` and `Value`, and the eight page sections with short factual lines. The picture stands before the first section.
- **`design-system/scripts/README.md`**: Documents `component-links.mjs --check`, `--apply` and `--older`, `check-pages.mjs`, `--write`, the page folder map, the code pattern rule, the symlink rule and the symlink clone note.

### Data Contract

Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid rule: none. Component names: the phase reads the 91 existing `lib/ui` Svelte parts and adds no component. Message files: none. This phase defines no table from `specs/context/decisions/shared-decisions.md`.

`design-system/pages/pages.json` top-level keys:

| Key | Type | Rule |
|-----|------|------|
| `description` | string | One sentence naming this file as the page manifest. Kept from phase 002. |
| `holyarrsVersion` | string | `"1.4.26"`. Kept from phase 002. |
| `pages` | array | 89 entries sorted by `route`. |

Each entry in `pages`:

| Field | Type | Rule |
|-------|------|------|
| `folder` | string | Path under `design-system/pages/` without a leading or trailing slash. Example `settings/account` or `title/[kind]/[tmdb]`. Root `/` uses `home`. |
| `name` | string | Human page name. Must avoid the banned words from `app/backend/cmd/holyarrs/words_test.go`. Example `Playback` for `/activity/playback`. |
| `route` | string | URL pattern with a leading slash. Example `/settings/account` or `/title/[kind]/[tmdb]`. |
| `code` | string array | Non-empty glob patterns relative to `app/frontend/src/routes`. Only `*` and `**` are wildcards. Brackets are literal. Matches exclude `*.test.ts`. |
| `screenshots` | string array | Non-empty file-name patterns relative to `pages/<folder>/screenshots/`. The default is the four exact names `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png`. |

Code pattern default for a route directory is `<dir>/*.svelte` and `<dir>/*.ts`, only the files directly in it. `**` is not used by default: `settings/**` would link the files of every Settings page into `/settings`. For the root route the directory is `(home)`. Example patterns for `/settings/account` are `settings/account/*.svelte` and `settings/account/*.ts`.

### Page Folder Map Rule

| Route example | `route` | `folder` | `pages/` path |
|---|---|---|---|
| `/` | `/` | `home` | `pages/home/README.md` |
| `/explore` | `/explore` | `explore` | `pages/explore/README.md` |
| `/settings` | `/settings` | `settings` | `pages/settings/README.md` |
| `/settings/account` | `/settings/account` | `settings/account` | `pages/settings/account/README.md` |
| `/title/[kind]/[tmdb]` | `/title/[kind]/[tmdb]` | `title/[kind]/[tmdb]` | `pages/title/[kind]/[tmdb]/README.md` |
| `/music/[kind=musicpage]/[slug]` | `/music/[kind=musicpage]/[slug]` | `music/[kind=musicpage]/[slug]` | `pages/music/[kind=musicpage]/[slug]/README.md` |

### Checks in Detail

`component-links.mjs --check` reports these faults:
- A part folder without a real `README.md` or a real gallery PNG.
- A part code path that is a real file instead of a symlink, or a symlink that points to a path other than the exact relative target.
- A missing source for any code symlink.
- A page folder without a real `README.md`.
- A page with no `screenshots` pattern or no real matching picture.
- A real PNG in a page screenshots folder that no pattern matches.
- A real or linked file in `code/` that no `code` pattern matches.
- A stale generated `code/README.md`, `screenshots/README.md` or `pages/README.md` list.
- A missing README in a folder that must have one: each `pages.json` page folder with its `code/` and `screenshots/` folders, each part folder from `components.json` and each layer folder. A parent folder that only holds subfolders, such as `pages/activity/` or `pages/title/[kind]/`, needs none and must not get one.
- Two page entries with the same folder or route.
- A README or picture reached through a symlink where a real file belongs.

`component-links.mjs --older` compares the commit that first held a picture's present bytes with the latest commit of the source files from `pictures.json` `sources` for that picture. A moved picture keeps its older date. A code change without a new picture is a list to inspect and not a failure.

`--apply` only creates missing files, rewrites generated lists and removes or replaces symlinks. It never deletes a real file or folder. A real file where a link belongs is replaced only when its text equals the link target, which is how Git writes a link without symlink support.

The number of routes is counted on every run. Later feature phases add routes, so no script or test holds 89 as an expected value.

### Upstream Files and Release Conflict
No upstream file is edited. Every created or changed file lives under `design-system/`, which is fork-owned. The code symlinks point into `app/frontend/src/routes` and `app/frontend/src/lib/ui` with relative paths. On a move to a newer release, an upstream rename or removal breaks a symlink and `component-links.mjs --check` names it. Run `component-links.mjs --apply` to remove stale links and add links for new source files, update `pages.json` with `check-pages.mjs --write`, then recapture pictures with `capture-screenshots.mjs`. Archive a page folder when a route is gone. No merge conflict is expected because no upstream file is touched.

### Data Flow
`check-pages.mjs` walks `app/frontend/src/routes` for `+page.svelte` files, maps each route to a folder and compares the set with `pages.json`. It checks every code and screenshot pattern against the real files. `component-links.mjs` reads both manifests, computes the wanted link and generated README maps, compares them with the tree and reports or repairs differences. `--older` reads git history for each picture path and its listed source files.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the 89 routes, the 91 parts and the pictures of phases 005 and 014. Implementation writes both scripts and tests, fills `pages.json`, builds the page folders and part symlinks, and updates the README and code skill pointer. Verification runs both test files, the folder check, the route check and the older list.

The last task, T017, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `node --test design-system/scripts/test_component_links.mjs design-system/scripts/test_check_pages.mjs` | Exits 0. |
| `node design-system/scripts/component-links.mjs --check` | Prints `links ok` and exits 0. |
| `node design-system/scripts/check-pages.mjs` | Prints `routes 89 pages 89 ok` and exits 0. |
| `node design-system/scripts/component-links.mjs --older` | Exits 0 and prints `no older pictures` on a fresh capture. |

The fixture tests use `--root <temp>` and a small tree with a route folder, a page manifest, a part manifest and a picture. The `--older` test creates a temporary git repo with two commits. The full Go and web suites are not needed for this tooling change.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Node.js 24 with built-in `node:test`, `node:fs`, `node:path`, `node:crypto` and `node:child_process`.
- Git for `--older`.
- Earlier phases `specs/002-holyarrs-design-system/002-scaffold-planned-list/`, `004-manifest-and-part-pages/`, `005-capture-screenshots/` and `014-part-gallery-pictures/`.
- The code skill pointer file `fork/sk-code--holyarrs/references/generated-files.md` from `specs/001-holyarrs-code-skill/005-build-test-repin-references/`.
- No new npm package, Go module or database change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a folder check gives a false pass, `--apply` overwrites a hand-written README or picture, or a page link points to the wrong source. Revert the single phase commit with `git revert <commit>`. This removes both scripts and tests, restores the starter `pages/pages.json` and `pages/README.md` from phase 002, removes the page folders and the part code symlinks, and reverts the README. The code skill pointer is part of the same commit. No app code, database, route or message changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

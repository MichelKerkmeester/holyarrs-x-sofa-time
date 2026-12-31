---
title: "Implementation Plan: Phase 14: part-gallery-pictures"
description: "Add a local Vite preview for every lib/ui part with fixtures and stubs, and extend the capture script to store one gallery picture per part."
trigger_phrases:
  - "part gallery pictures plan"
  - "phase 14 part gallery pictures plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 14: part-gallery-pictures

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM scripts, TypeScript fixtures, PNG files |
| **Framework** | Vite and `svelte/mount` from `app/frontend/node_modules`, Playwright Chromium |
| **Storage** | `design-system/pictures.json` and one PNG per part folder. No database table. |
| **Testing** | `node --test`, `part-preview.mjs --list` and `capture-screenshots.mjs --check` |

### Overview
`part-preview.mjs` serves one `lib/ui` part at a time with sample content and stubs. `capture-screenshots.mjs` takes four shots of it and joins them into one sheet. Source and picture hashes go into the ledger of phase 5.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 356 ok`.
- [ ] `node design-system/scripts/component-pages.mjs --check` exits 0.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [ ] `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 447 ok`.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Fixture-driven local preview

### Key Components
- **`design-system/scripts/part-preview.mjs`**: Exports `startPartPreview()` and `listParts()`. It starts Vite with no config file, `root` at `design-system/preview`, `publicDir` at `app/frontend/static`, host `127.0.0.1` and port `HOLYARRS_DS_PARTS_PORT`, default 18931. It resolves packages from `app/frontend/node_modules`, also for files under `preview/`. Aliases map `#lib` to `app/frontend/src/lib` and the three `$app` names to the stubs. `--list [--layer <name>]` compares `components.json` with the fixtures and prints `parts <n> fixtures <n>`, or one line per missing or extra name and exit 1.
- **`design-system/preview/main.ts`**: Reads `?part=<Component>&theme=<light|dark>`. It imports `app/frontend/src/app.css`, sets `data-theme` on the root, finds the part file named in `components.json`, and mounts it with `svelte/mount`. It turns each named snippet into `createRawSnippet` with plain text. It replaces `window.fetch`, answers from the fixture's `api` map and records any other call as an error.
- **Stubs**: `app-navigation.ts` exports no-op forms of the names the parts and `lib/core` import. `app-state.ts` exports `page` with `url`, `params` and `state`. `app-paths.ts` exports `resolve`, `base` and `assets`.
- **Fixtures**: one object per layer file, keyed by component name. Fields are `props` object, `snippets` map of name to text, `frame` `content` or `viewport`, `api` map of method and path to answer, and `empty` boolean. All names, titles and pictures are invented. Pictures are `data:` gradients, as `/dev/ui` makes them.
- **`capture-screenshots.mjs`**: For a part it starts the preview, blocks every request outside `127.0.0.1`, fixes the clock and uses `reducedMotion: 'reduce'` with disabled animations. It shoots `1440x900` and `390x844` in light and dark. A `content` frame is cropped to the part's box with 16px around it. A `viewport` frame keeps the whole window. A second page lays the four shots out, light above dark, desktop left of phone, and is shot at scale 1. `--parts` selects all parts. `--only` takes a component name or a page folder. `--check` also reports a part of `components.json` without an entry as `missing <Component>`, and an entry without a part as `unknown <file>`. All totals are counted, so a later feature part only needs a fixture.

### Data Contract

Tables: none. Routes, permissions, scopes, part owners and Kid rules: none, because no app route is added. Message files: none changed. The preview shows the English texts the parts load.

Each part entry in `pictures.json`:

| Field | Type | Value |
|-------|------|-------|
| `kind` | string | `part` |
| `name` | string | Component name |
| `route` | null | `null` |
| `file` | string | `components/<layer>/<part>/<gallery>.png` |
| `mode` | string | `both` |
| `viewport` | string | `both` |
| `sources` | string array | The part file, its local imports at any depth, `tokens.css`, `app.css` and the layer's fixture file |
| `sourceHash`, `imageHash` | string | As phase 5 defines them |
| `width`, `height` | number | Read from the PNG |

### Upstream Files and Release Conflict
No file under `app` changes. On a newer release, run `part-preview.mjs --list`, fix the fixtures, then `capture-screenshots.mjs --check` and recapture what is stale. A new `$app` import in a part fails the capture by name, and its stub grows.

### Data Flow
`components.json` names the parts. The fixtures give their content. The preview mounts one. Chromium shoots it. The script joins the shots, writes the PNG and the sorted ledger.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup checks phases 4 and 5. Implementation writes the preview, the fixtures and the gallery capture. Verification runs the tests, the list, the hash check and one look at every picture.

The last task, T017, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `node --test design-system/scripts/test_part_preview.mjs design-system/scripts/test_capture_screenshots.mjs` | Exits 0. |
| `node design-system/scripts/part-preview.mjs --list` | Prints `parts 91 fixtures 91`. |
| `node design-system/scripts/capture-screenshots.mjs --check` | Prints `pictures 447 ok`. |
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`vite`, `@sveltejs/vite-plugin-svelte`, `svelte` and `@playwright/test` from `app/frontend/package.json`, with Chromium installed by `npx --prefix app/frontend playwright install chromium`. Node.js 24. No new package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a gallery shows a part wrongly, the preview reaches outside the machine, or phase 5 page checks break. Revert this phase's commit with `git revert <sha>`, which also holds the pointer in the code skill. This removes the preview, the galleries and the part entries. Page pictures stay. No app file or data changes.
<!-- /ANCHOR:rollback -->

---

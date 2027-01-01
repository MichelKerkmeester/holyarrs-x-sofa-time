---
title: "Recipe: add a module"
description: "Copy-ready steps for a new HolyArrs frontend module. It names the module folder, the index.ts border, the LAYER row, the routeModule mapping, the message file and the test folder."
trigger_phrases:
  - "holyarrs add a module"
  - "holyarrs new frontend module recipe"
  - "holyarrs lib module steps"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: add a module

Replace `<module>` with the real name. The rules behind the steps live in [architecture and modules](../../frontend/architecture-and-modules.md). This recipe lists the files to touch and the checks to run.

---

## 1. OVERVIEW

### Purpose

A reader adds a frontend module that the structure test and the lint zones accept, with its border file, layer row and message file in place.

### When to Use

- A feature needs its own module under `app/frontend/src/lib`.
- A structure test fails on a missing `index.ts` or a layer climb.
- A module needs its message file or browser test folder.

---

## 2. CREATE THE FOLDER AND ITS `index.ts`

Create `app/frontend/src/lib/<module>/` with an `index.ts` inside. Every module folder has one, and the structure test fails without it [SOURCE: app/frontend/src/lib/core/structure.test.ts:89]. The `index.ts` is the only door into the module. Pages and other modules reach the module only through it [SOURCE: app/frontend/eslint.config.js:23].

---

## 3. ADD A `LAYER` ROW

Add `<module>` to `LAYER` in `app/frontend/src/structure-graph.ts` with a number from 1 to 9 [SOURCE: app/frontend/src/structure-graph.ts:10]. A module imports only modules with a lower number, and only through their `index.ts`. The structure test fails an import that climbs the layers [SOURCE: app/frontend/src/lib/core/structure.test.ts:35].

---

## 4. MAP THE ROUTES WHEN PAGES EXIST

Add a row to `ROUTES` in `app/frontend/src/structure-graph.ts` [SOURCE: app/frontend/src/structure-graph.ts:79]. `routeModule` maps each route file to its module through that table [SOURCE: app/frontend/src/structure-graph.ts:105]. See [add-a-page](./add-a-page.md) for the page side of the same rows.

---

## 5. DO NOT EDIT THE LINT CONFIG

`app/frontend/eslint.config.js` reads the module folders itself [SOURCE: app/frontend/eslint.config.js:11]. A new folder takes part in the import zones without an edit.

---

## 6. ADD THE MESSAGE FILE

Create `app/frontend/src/lib/core/i18n/messages/en/<module>.json`. English text lives in one file per module, and the app merges the files by glob [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-122]. See [add-messages](./add-messages.md) for keys and checks.

---

## 7. ADD BROWSER TESTS WHEN THEY EXIST

Put Playwright specs for the module in `app/tests/<module>/`. The Playwright config points at that root with `testDir` [SOURCE: app/frontend/playwright.config.ts:10]. A new spec does not run until a project names it in `testMatch`. The test recipe `add-test.md` in this folder covers the spec side.

---

## 8. RESPECT THE BORDERS

- `lib/core` imports no module [SOURCE: app/frontend/eslint.config.js:15]. It holds at most 41 code files [SOURCE: app/frontend/src/lib/core/structure.test.ts:4], and only the `i18n` and `trailer` subfolders may exist there [SOURCE: app/frontend/src/lib/core/structure.test.ts:75-80]. Put new shared code in a module folder, not in core.
- `lib/ui` imports only `lib/core` [SOURCE: app/frontend/eslint.config.js:16]. A part sits there only when two or more modules use it [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:14].

---

## 9. NAME THE FILES

Component files start with a capital letter and end in `.svelte`. TypeScript files use lowercase words joined by hyphens [SOURCE: app/frontend/src/lib/core/structure.test.ts:14-16].

---

## 10. RUN THE CHECKS

From the repository root:

```bash
npm --prefix app/frontend run check
npm --prefix app/frontend run lint
npm --prefix app/frontend run test
```

The structure test runs inside `npm run test`. It reads `LAYER`, the `index.ts` borders and the core cap.

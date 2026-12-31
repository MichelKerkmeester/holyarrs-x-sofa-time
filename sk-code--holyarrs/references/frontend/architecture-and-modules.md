---
title: "Frontend architecture and modules"
description: "How the HolyArrs web app is shaped: the SPA setup, the module layers, the index.ts borders, the lib/ui and lib/core rules, naming and route test folders."
trigger_phrases:
  - "holyarrs frontend architecture"
  - "holyarrs frontend modules"
  - "holyarrs lib core cap"
  - "holyarrs index.ts border"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Frontend architecture and modules

Rules for the SvelteKit web app in `app/frontend`. Every rule cites the file and lines that enforce it at release 1.4.26.

---

## 1. OVERVIEW

### Purpose

A reader can place new frontend code in the right folder and keep every import inside its border. The structure tests enforce each rule named here.

### When to Use

- A change adds a page, a module or a shared part and needs its folder.
- An import fails the structure test and the border it crossed must be named.
- A release move shifts the cited line numbers.

---

## 2. APP SHAPE

The app is a single page app. Server rendering and prerendering are both off, and URLs carry no trailing slash [SOURCE: app/frontend/src/routes/+layout.ts:1-3].

The app runs Svelte 5 with SvelteKit 3. The versions sit in the package file [SOURCE: app/frontend/package.json:24-33].

---

## 3. FOLDER MAP

The architecture guide maps the folders [SOURCE: docs/dev/architecture.md:31-34]. The parts that matter here:

- `app/frontend/src/routes/<page>/` holds thin pages that combine module parts.
- `app/frontend/src/lib/<module>/` holds one module's web code.
- `app/frontend/src/lib/ui/` holds parts used by two or more modules, and nothing else.
- `app/frontend/src/lib/core/` holds the server client, app state and helpers.

---

## 4. MODULE LAYERS

`LAYER` lists the modules from the bottom up. A module imports only modules with a lower number [SOURCE: app/frontend/src/structure-graph.ts:9-33]. The structure test reads this map and fails an import that climbs the layers [SOURCE: app/frontend/src/lib/core/structure.test.ts:22-37].

---

## 5. BORDERS BETWEEN MODULES

Every module folder has an `index.ts` [SOURCE: app/frontend/src/lib/core/structure.test.ts:89-93]. A module reaches another module only through that file, and a page reaches a module only through its `index.ts` [SOURCE: app/frontend/eslint.config.js:14-24]. The same zones say that `lib/core` imports no module and that `lib/ui` imports only `lib/core` [SOURCE: app/frontend/eslint.config.js:15-16].

---

## 6. THE `lib/ui` RULE

`lib/ui` holds only parts used by two or more modules [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:13-16]. The test counts the modules that import each part and fails a part with fewer than two users [SOURCE: app/frontend/src/lib/ui/ui-usage.test.ts:4-11]. Put a part in `lib/ui` only when a second module will use it.

---

## 7. THE `lib/core` CAP

`lib/core` holds at most `MAX_CORE_FILES` code files. The cap is 41 [SOURCE: app/frontend/src/lib/core/structure.test.ts:4]. Only two subfolders may exist there, `i18n` and `trailer`, and the test fails any other subfolder [SOURCE: app/frontend/src/lib/core/structure.test.ts:75-81]. New core code goes into an existing core file or into the module that owns the feature.

---

## 8. NAMING

Component files start with a capital letter and end in `.svelte`. TypeScript files use lowercase words joined by hyphens [SOURCE: app/frontend/src/lib/core/structure.test.ts:12-16]. Route folders keep the SvelteKit names such as `+page.svelte`.

---

## 9. ROUTE TEST FOLDERS

Tests beside routes live only in `routes/(home)/`, `routes/(frame)/` and `routes/settings/(home)/` [SOURCE: app/frontend/src/lib/core/structure.test.ts:5]. A test in any other route folder fails the structure test [SOURCE: app/frontend/src/lib/core/structure.test.ts:65-69].

---

## 10. WHAT `routeModule` DOES

`ROUTES` in `structure-graph.ts` maps a route file to the module whose page it is. It exists only to count which modules use a shared part [SOURCE: app/frontend/src/structure-graph.ts:78-108]. It guards nothing. Permission checks live in the pages and the layout, see `routes-and-guards.md`.

---

## 11. SOURCES

- app/frontend/src/routes/+layout.ts, lines 1-3
- app/frontend/package.json, lines 24-33
- docs/dev/architecture.md, lines 31-34
- app/frontend/src/structure-graph.ts, lines 9-33 and 78-108
- app/frontend/src/lib/core/structure.test.ts, lines 4-5, 12-16, 22-37, 65-69, 75-81 and 89-93
- app/frontend/eslint.config.js, lines 14-24
- app/frontend/src/lib/ui/ui-usage.test.ts, lines 4-16

---
title: "Add a page and its browser test"
description: "Copy-ready steps for a new route page in the HolyArrs fork at release 1.4.26: the thin page, the module import, the message file, the route map, the screen owner row, the Playwright project, the phone audit and the accessibility checks."
trigger_phrases:
  - "holyarrs page and browser test recipe"
  - "holyarrs new page playwright"
  - "holyarrs phone audit new page"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Add a page and its browser test

Every command runs from the root of the repository. The rules behind these steps stand in [the frontend references](../frontend/architecture-and-modules.md), [the browser test reference](../browser-tests.md) and [the testing reference](../testing.md). This recipe only assembles them.

---

## 1. OVERVIEW

### Purpose

A reader adds a route page and the browser tests that guard it, from the thin page to the phone audit.

### When to Use

- A feature needs a new page in the web app.
- A page must appear in the phone audit and the browser tests.
- A screen or a shared rule changed and the design system must stay in sync.

---

## 2. ADD THE THIN PAGE

A page lives under `app/frontend/src/routes/<page>/` and stays thin. It combines module parts [SOURCE: docs/dev/architecture.md:31]. The module's web code lives in `app/frontend/src/lib/<module>/` [SOURCE: docs/dev/architecture.md:32]. Cross a module border through the module's `index.ts`, imported as `#lib/<module>/index.ts` [SOURCE: AGENTS.md:13]. The import map names `#lib/*` [SOURCE: app/frontend/package.json:39].

---

## 3. PUT THE PAGE TEXT IN ITS MESSAGE FILE

New app text goes in the English message files under `app/frontend/src/lib/core/i18n/messages/en/`, not in the page itself [SOURCE: AGENTS.md:15]. Follow [the strings recipe](./add-strings.md) for the helpers and the word checks.

---

## 4. MAP THE ROUTE TO ITS MODULE

Add a row to `ROUTES` in `app/frontend/src/structure-graph.ts`, so the route file maps to the module whose page it is [SOURCE: app/frontend/src/structure-graph.ts:79-103]. The layer order between modules stands in `LAYER` [SOURCE: app/frontend/src/structure-graph.ts:9-33]. The structure tests build their graph from these files [SOURCE: app/frontend/src/lib/core/structure.test.ts:4-8].

---

## 5. ADD A MENU ENTRY WHEN THE PAGE GETS ONE

Menu entries stand in `app/frontend/src/routes/(frame)/nav.ts`, built by `buildNav` [SOURCE: app/frontend/src/routes/(frame)/nav.ts:73]. Each entry is a `NavItem` with an `href`, a label key, an icon and a permission need [SOURCE: app/frontend/src/routes/(frame)/nav.ts:9-22]. Update `nav.test.ts` in the same change. Its `buildNav` tests pin the sections and their entries [SOURCE: app/frontend/src/routes/(frame)/nav.test.ts:10].

---

## 6. GIVE THE SCREEN ITS PART OWNER ROW

Every page of the web app has an owner in `screenOwners` in `app/backend/internal/core/parts/table_screens.go`. A test fails for a page file or a menu entry missing there [SOURCE: app/backend/internal/core/parts/table_screens.go:10-13]. Check the package with:

```sh
go test ./app/backend/internal/core/parts
```

`app/backend/internal/core/parts/table.go` stands at the 800-line cap that the structure check enforces [SOURCE: app/backend/tools/structurecheck/structure_test.go:324-325]. The allow list for oversized files stays empty [SOURCE: app/backend/tools/structurecheck/allow.go:3]. Put a new fork-owned row in a new file of the same package, not in `table.go`.

---

## 7. ADD A PLAYWRIGHT PROJECT

Add a project with an explicit `testMatch` to `projects` in `app/frontend/playwright.config.ts` [SOURCE: app/frontend/playwright.config.ts:38-42]. Name the spec file it matches. A project that depends on another runs it first [SOURCE: docs/dev/testing.md:78].

---

## 8. COVER THE PAGE IN THE PHONE AUDIT

Add the page address to `pages` in `app/tests/whole-app/phone-audit.spec.ts` [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14-28]. When the page is left out on purpose, add it to `notAudited` with the reason [SOURCE: app/tests/whole-app/phone-audit.spec.ts:31-58]. The coverage test fails when a page stands in neither list [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-80].

---

## 9. WRITE THE BROWSER TEST

In the spec, scan the settled page with `axe`. It fails on serious and critical WCAG 2.2 AA problems [SOURCE: app/tests/helpers/axe.ts:15-23]. Call `noSidewaysScroll` to fail when the page is wider than the screen [SOURCE: app/tests/helpers/helpers.ts:334-335]. Never call a real outside service. Add a stand-in under `app/tests/fakes` [SOURCE: docs/dev/testing.md:96].

Every screen works in light and dark, on desktop and phone, and right to left [SOURCE: specs/context/decisions/shared-decisions.md:37]. Check all four.

---

## 10. RUN THE CHECKS

From the root of the repository:

```sh
npm --prefix app/frontend run check
npm --prefix app/frontend run lint
npm --prefix app/frontend run test
go test -tags structure ./app/backend/tools/structurecheck
npm --prefix app/frontend run e2e -- --project=<area>
npm --prefix app/frontend run test:e2e:phone-audit
```

The web check, lint and unit test scripts stand in `app/frontend/package.json` [SOURCE: app/frontend/package.json:11-13]. The structure check command stands in the testing docs [SOURCE: docs/dev/testing.md:45]. Run the browser project for the area you touched [SOURCE: docs/dev/testing.md:56]. The phone audit command builds the web app first [SOURCE: app/frontend/package.json:16] [SOURCE: docs/dev/testing.md:83].

---

## 11. BUILD FROM A PATH WITHOUT SPACES

Build and test from a clone whose folder path has no spaces. The web build fails on a path with a space, because `app/frontend/scripts/precompress.mjs` and the server-words check read an encoded path [SOURCE: specs/context/decisions/review-notes.md:9]. The precompress script reads `dist` through a URL pathname [SOURCE: app/frontend/scripts/precompress.mjs:10]. On a path without spaces both pass. Keep to such a clone until that is repaired.

---

## 12. KEEP THE DESIGN SYSTEM IN SYNC

When a screen or a rule changes, update `design-system/` and this code skill in the same piece of work. Then run `node design-system/scripts/check.mjs` from the root of the repository [SOURCE: specs/context/decisions/review-notes.md:22]. The [skill README](../../README.md) states the same rule in its design system sync section. Do not rename the folder or the command here.

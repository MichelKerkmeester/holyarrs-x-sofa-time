---
title: "Recipe: add a page"
description: "Copy-ready steps for a new HolyArrs frontend page. It names the thin page file, the route map row, the screen owner, the phone audit row, the message file and the four states every page owes its user."
trigger_phrases:
  - "holyarrs add a page"
  - "holyarrs new page recipe"
  - "holyarrs frontend page steps"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: add a page

Replace `<page>` and `<module>` with the real names. The rules behind the steps live in [routes and guards](../../frontend/routes-and-guards.md), [architecture and modules](../../frontend/architecture-and-modules.md) and [i18n and messages](../../frontend/i18n-and-messages.md). This recipe lists the files to touch and the checks to run.

---

## 1. OVERVIEW

### Purpose

A reader adds a frontend page with its route row, screen owner, four states and audit rows in place.

### When to Use

- A feature needs a new page in `app/frontend/src/routes`.
- A page fails the screen owner test or the phone audit coverage test.
- A page needs its menu entry, message keys or focus handling.

---

## 2. CREATE THE THIN PAGE

Create `app/frontend/src/routes/<page>/+page.svelte`. A page combines module parts. It does not reimplement module logic [SOURCE: docs/dev/architecture.md:31].

Import module code only through the module `index.ts`, with the `#lib` alias [SOURCE: app/frontend/package.json:39]. The root layout shows the pattern [SOURCE: app/frontend/src/routes/+layout.svelte:30]. The lint zones let a page reach a module only through its `index.ts` [SOURCE: app/frontend/eslint.config.js:23]. Core files and `lib/ui` parts import directly, such as `#lib/ui/Words.svelte` [SOURCE: app/frontend/src/routes/settings/tmdb/+page.svelte:2].

When the page only sends the reader elsewhere, put a `load` redirect in `app/frontend/src/routes/<page>/+page.ts`. The account page is the example [SOURCE: app/frontend/src/routes/account/+page.ts:6-7].

---

## 3. MAP THE ROUTE TO ITS MODULE

Add a row to `ROUTES` in `app/frontend/src/structure-graph.ts` [SOURCE: app/frontend/src/structure-graph.ts:79]. `routeModule` reads that table [SOURCE: app/frontend/src/structure-graph.ts:105]. The map only counts which modules use a shared part. It guards nothing.

---

## 4. ADD A MENU ENTRY WHEN THE PAGE GETS ONE

Add an entry to `app/frontend/src/routes/(frame)/nav.ts`. An entry carries a `need` field that says who may see it [SOURCE: app/frontend/src/routes/(frame)/nav.ts:112]. Update `app/frontend/src/routes/(frame)/nav.test.ts` in the same change.

A settings page instead joins the `sections` list in `app/frontend/src/lib/core/settings.ts` [SOURCE: app/frontend/src/lib/core/settings.ts:49].

---

## 5. NAME THE SCREEN OWNER

Add a row to `screenOwners` in `app/backend/internal/core/parts/table_screens.go` [SOURCE: app/backend/internal/core/parts/table_screens.go:13]. Every page belongs to a part or is marked core. The test `TestEveryScreenHasAPart` fails when a page has no row [SOURCE: app/backend/internal/core/parts/screens_test.go:17]. Run it from the repository root:

```bash
go test ./app/backend/internal/core/parts
```

---

## 6. GIVE THE PAGE ITS FOUR STATES

Every page owes its user four states: loading, empty, error and content. The downloads page shows all four under one heading [SOURCE: app/frontend/src/routes/downloads/+page.svelte:662].

- Loading: pass a `loading` flag to the part that draws the list [SOURCE: app/frontend/src/routes/downloads/+page.svelte:681].
- Empty: draw `EmptyState` with an icon, a title and a text [SOURCE: app/frontend/src/routes/downloads/+page.svelte:671].
- Error: draw `LoadError` with a `message` and an `onretry` that loads again [SOURCE: app/frontend/src/routes/downloads/+page.svelte:667]. The retry is the way to try again.
- Content: the list itself.

Keep one heading in every state, for screen readers [SOURCE: app/frontend/src/routes/downloads/+page.svelte:662]. Set the page title in `svelte:head` [SOURCE: app/frontend/src/routes/downloads/+page.svelte:660].

---

## 7. RETURN FOCUS AFTER A SHEET CLOSES

A sheet that opens from a control gives focus back when it closes. Keep a focus target beside the sheet state and apply it in the close handler. The Take back flow is the example [SOURCE: app/frontend/src/lib/requests/take-back.svelte.ts:10-11] [SOURCE: app/frontend/src/lib/requests/take-back.svelte.ts:44-48]. `Popover` closes the same way, with `close(returnFocus = true)` focusing the button that opened it [SOURCE: app/frontend/src/lib/ui/Popover.svelte:102-105].

---

## 8. ADD THE PHONE AUDIT ROW

The phone audit walks a `pages` list at 360 and 390 pixels wide [SOURCE: app/tests/whole-app/phone-audit.spec.ts:8] [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14]. Put the new page in that list in `app/tests/whole-app/phone-audit.spec.ts`. When the page is left out on purpose, put it in `notAudited` with a reason [SOURCE: app/tests/whole-app/phone-audit.spec.ts:31]. The coverage test fails until the page stands in one of the two [SOURCE: app/tests/whole-app/phone-audit.spec.ts:73-74].

---

## 9. PUT THE TEXT IN THE MESSAGE FILE

Add the page keys to `app/frontend/src/lib/core/i18n/messages/en/<module>.json`. New app text goes in the English message files, not in the page [SOURCE: AGENTS.md:15]. The files merge per module [SOURCE: app/frontend/src/lib/core/i18n/i18n.svelte.ts:122]. See [add-messages](./add-messages.md) for keys, plurals and the word checks.

---

## 10. RUN THE CHECKS

From the repository root:

```bash
npm --prefix app/frontend run check
npm --prefix app/frontend run lint
npm --prefix app/frontend run test
go test ./app/backend/internal/core/parts
npm --prefix app/frontend run test:e2e:phone-audit
```

The phone audit script builds the app and runs Playwright [SOURCE: app/frontend/package.json:16]. The browser tests serve the built app from `app/frontend/dist`, so build first [SOURCE: app/frontend/playwright.config.ts:7-8].

When the page changes a screen or a shared rule, update `design-system/` and this skill in the same piece of work. Run the design system check from the repository root [SOURCE: specs/context/decisions/review-notes.md:22]:

```bash
node design-system/scripts/check.mjs
```

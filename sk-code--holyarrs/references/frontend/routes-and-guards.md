---
title: "Frontend routes and guards"
description: "How HolyArrs pages, redirects, permission checks, navigation and settings sections work, and why no guard hook exists."
trigger_phrases:
  - "holyarrs frontend routes"
  - "holyarrs page permissions"
  - "holyarrs session.can"
  - "holyarrs phone audit pages"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Frontend routes and guards

Rules for pages and access checks in `app/frontend/src/routes`. Every rule cites the file and lines that show it at release 1.4.26.

---

## 1. OVERVIEW

### Purpose

A reader can add a page, check its access in the right place and register its owner and phone audit row. The reference also says what `ROUTES` does not do.

### When to Use

- A change adds a page, a redirect or a navigation entry.
- An access check must move, or a new permission need appears.
- A page fails the screen owner test or the phone audit coverage test.

---

## 2. THIN PAGES

A page folder holds a thin page that combines module parts [SOURCE: docs/dev/architecture.md:31]. The page does not reimplement module logic. It calls the module.

The root layout imports module code through each module's `index.ts`, using the `#lib/<module>/index.ts` alias [SOURCE: app/frontend/src/routes/+layout.svelte:26-36]. Pages follow the same border, see `architecture-and-modules.md`.

---

## 3. REDIRECTS

A redirect lives in the `load` function of a `+page.ts` file. The account page is the example. It sends `/account` to `/settings/account` and keeps the query string [SOURCE: app/frontend/src/routes/account/+page.ts:6-8].

---

## 4. PERMISSION CHECKS

There is no guard hook. `hooks.client.ts` holds only the error handler [SOURCE: app/frontend/src/hooks.client.ts:1-10]. `hooks.server.ts` holds only a font preload [SOURCE: app/frontend/src/hooks.server.ts:1-10]. Access is checked in the layout and in the pages.

The root layout maps each need to a check. It reads `session.can` for permissions and `session.s.role` for the owner and admin roles [SOURCE: app/frontend/src/routes/+layout.svelte:88-97].

A page derives its own checks from the session. The requests page derives who may approve from `session.can('approve')` [SOURCE: app/frontend/src/routes/requests/+page.svelte:37]. Use `$derived` so the check updates when the session changes.

---

## 5. NAVIGATION AND SETTINGS ENTRIES

A navigation entry carries a `need` field. The frame navigation shows or hides each entry by it [SOURCE: app/frontend/src/routes/(frame)/nav.ts:98-114].

Settings sections are declared in one list in `lib/core/settings.ts` [SOURCE: app/frontend/src/lib/core/settings.ts:49]. Each section may carry a `need` field that says who may open it [SOURCE: app/frontend/src/lib/core/settings.ts:18]. Add a new settings page to that list.

---

## 6. A NEW PAGE BELONGS TO A PART

Every `+page.svelte` belongs to a part or is marked core. The `screenOwners` map in `app/backend/internal/core/parts` names the owners [SOURCE: app/backend/internal/core/parts/table_screens.go:13]. The Go test `TestEveryScreenHasAPart` fails when a page belongs to no part [SOURCE: app/backend/internal/core/parts/screens_test.go:15-17].

---

## 7. A NEW PAGE NEEDS A PHONE AUDIT ROW

The phone audit checks every page at 360 and 390 pixels wide [SOURCE: app/tests/whole-app/phone-audit.spec.ts:8-9]. It walks a list of pages [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14-29]. Pages left out on purpose sit in `notAudited` with a reason [SOURCE: app/tests/whole-app/phone-audit.spec.ts:31]. The coverage test fails until a new page is in one of the two [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-80].

---

## 8. WHAT `ROUTES` DOES NOT DO

`ROUTES` in `structure-graph.ts` maps a route file to a module. It only counts which modules use a shared part [SOURCE: app/frontend/src/structure-graph.ts:78-108]. It is not a guard and it decides no access.

---

## 9. SOURCES

- docs/dev/architecture.md, line 31
- app/frontend/src/routes/+layout.svelte, lines 26-36 and 88-97
- app/frontend/src/routes/account/+page.ts, lines 6-8
- app/frontend/src/routes/requests/+page.svelte, line 37
- app/frontend/src/routes/(frame)/nav.ts, lines 98-114
- app/frontend/src/lib/core/settings.ts, lines 18 and 49
- app/frontend/src/hooks.client.ts, lines 1-10
- app/frontend/src/hooks.server.ts, lines 1-10
- app/backend/internal/core/parts/table_screens.go, line 13
- app/backend/internal/core/parts/screens_test.go, lines 15-17
- app/tests/whole-app/phone-audit.spec.ts, lines 8-9, 14-29, 31 and 70-80
- app/frontend/src/structure-graph.ts, lines 78-108

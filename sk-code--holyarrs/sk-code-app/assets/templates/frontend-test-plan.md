---
title: "Template: frontend test plan"
description: "Copy-ready plan for testing a frontend change on the HolyArrs fork at release 1.4.26: unit test, browser spec, explicit Playwright project, phone audit row, axe, noSidewaysScroll, themes, directions and commands."
trigger_phrases:
  - "holyarrs frontend test plan template"
  - "holyarrs page test plan"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Template: frontend test plan

Copy this plan and fill every slot for a frontend change.

---

## 1. OVERVIEW

### Purpose

One copy-ready plan lists every check a frontend change owes, from the unit test to the build path. Each slot names its command.

### Usage

Copy the plan into your work note and fill every slot with the names of your change. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. UNIT TEST

- [ ] A Vitest file beside the page or module file, named `name.test.ts` [SOURCE: docs/dev/testing.md:90-94].
- [ ] Command: `npm --prefix app/frontend run test` [SOURCE: app/frontend/package.json:13].

---

## 3. BROWSER TEST

- [ ] A Playwright spec under `app/tests/<module>/` [SOURCE: docs/dev/testing.md:94].
- [ ] An explicit project entry with `testMatch` in `app/frontend/playwright.config.ts`. A spec without one is not picked up [SOURCE: app/frontend/playwright.config.ts:38-49]. Shape: `assets/templates/playwright-project-snippet.ts`.
- [ ] The build runs first. The tests drive the built app from `app/frontend/dist` [SOURCE: app/frontend/playwright.config.ts:7-8].
- [ ] Command: `npm --prefix app/frontend run e2e -- --project=<area>` [SOURCE: app/frontend/package.json:14].

---

## 4. PHONE

- [ ] The page stands in `pages` or in `notAudited` of the phone audit [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14-28] [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30-58].
- [ ] `noSidewaysScroll` runs at phone width [SOURCE: app/tests/helpers/helpers.ts:334-335].
- [ ] Command: `npm --prefix app/frontend run test:e2e:phone-audit` [SOURCE: app/frontend/package.json:16].

---

## 5. ACCESSIBILITY

- [ ] `axe` runs on the settled page [SOURCE: app/tests/helpers/axe.ts:15-31].
- [ ] The page is used by keyboard only. The focus ring stays visible.

---

## 6. THEMES AND DIRECTIONS

- [ ] Light and dark are checked.
- [ ] Desktop and phone are checked.
- [ ] Right to left is checked [SOURCE: specs/context/decisions/shared-decisions.md:37].

---

## 7. BUILD PATH

- [ ] Build and test from a clone on a path without spaces [SOURCE: specs/context/decisions/review-notes.md:9].

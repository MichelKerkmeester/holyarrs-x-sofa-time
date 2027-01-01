---
title: "Checklist: frontend verify"
description: "Short tick list for proving a frontend change on the HolyArrs fork at release 1.4.26: the npm checks, the explicit Playwright project, the phone audit, axe, noSidewaysScroll, themes, directions and the build path."
trigger_phrases:
  - "holyarrs frontend verify checklist"
  - "holyarrs phone audit checklist"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Checklist: frontend verify

Tick every box before you call a frontend change proven.

---

## 1. OVERVIEW

### Purpose

One list proves a frontend change works in the browser. It collects the npm checks, the Playwright project, the phone audit and the accessibility checks in the order a run needs them.

### Usage

Run each command from the root of the repository and tick its box when it passes. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. COMMANDS

- [ ] `npm --prefix app/frontend run check` [SOURCE: app/frontend/package.json:12].
- [ ] `npm --prefix app/frontend run lint` [SOURCE: app/frontend/package.json:11].
- [ ] `npm --prefix app/frontend run test` [SOURCE: app/frontend/package.json:13].
- [ ] `npm --prefix app/frontend run build` runs before the Go checks that serve the app [SOURCE: app/frontend/package.json:9] [SOURCE: docs/dev/testing.md:108-110].
- [ ] `npm --prefix app/frontend run e2e -- --project=<area>` runs the browser project of the changed area [SOURCE: app/frontend/package.json:14].
- [ ] `npm --prefix app/frontend run test:e2e:phone-audit` runs the phone audit [SOURCE: app/frontend/package.json:16].

---

## 3. BROWSER PROJECT

- [ ] Every spec has an explicit project entry with `testMatch` in `playwright.config.ts`. A spec without one is not picked up [SOURCE: app/frontend/playwright.config.ts:38-49].
- [ ] The build runs first. The tests drive the built app from `app/frontend/dist` [SOURCE: app/frontend/playwright.config.ts:7-8].
- [ ] Project shape: `assets/templates/playwright-project-snippet.ts`. Test plan shape: `assets/templates/frontend-test-plan.md`.

---

## 4. PHONE AND ACCESSIBILITY

- [ ] A new page stands in `pages` or in `notAudited` of the phone audit [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14-28] [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30-58]. The coverage test fails until it stands in one [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-80].
- [ ] `axe` runs on the settled page [SOURCE: app/tests/helpers/axe.ts:15-31].
- [ ] `noSidewaysScroll` runs at phone width [SOURCE: app/tests/helpers/helpers.ts:334-335].
- [ ] Light and dark, desktop and phone, and right to left are checked [SOURCE: specs/context/decisions/shared-decisions.md:37].
- [ ] The page is used by keyboard only. The focus ring stays visible. Rules: `references/frontend/ui-tokens-rtl-a11y.md`.
- [ ] The loading, empty, error and Kid states are checked. Rules: `references/frontend/testing-and-checks.md`.

---

## 5. BUILD PATH AND SYNC

- [ ] Build and test from a clone on a path without spaces [SOURCE: specs/context/decisions/review-notes.md:9].
- [ ] When a screen or a rule changed, `node design-system/scripts/check.mjs` runs from the repository root [SOURCE: specs/context/decisions/shared-decisions.md:70].

---
title: "HolyArrs Frontend Testing and Checks"
description: "The package scripts, the Vitest and Playwright setup, the phone audit, the build order and the path-with-space warning for HolyArrs 1.4.26."
trigger_phrases:
  - "holyarrs frontend tests"
  - "holyarrs playwright projects testmatch"
  - "holyarrs phone audit"
  - "holyarrs vitest node tests"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Frontend Testing and Checks

Open this before you run or add a frontend check.

---

## 1. OVERVIEW

### Purpose

A reader can run every frontend check in the right order and add a new one that the setup picks up. The counts of test files are pinned with the commands that print them.

### When to Use

- A change adds or runs a frontend check.
- A browser spec does not run and its project entry must be named.
- A release move shifts the cited counts and line numbers.

---

## 2. PACKAGE SCRIPTS

Run them from `app/frontend` with npm. [SOURCE: app/frontend/package.json:8-16]

- `npm run dev` packs the languages and starts the dev server.
- `npm run build` builds the app and then runs the word check and the precompress step.
- `npm run check` runs svelte-check on the app and on the tests.
- `npm run lint` runs eslint on `src`.
- `npm run test` runs the Vitest node tests.
- `npm run e2e` runs the Playwright projects.
- `npm run test:e2e:phone-audit` builds the app and runs the phone audit. [SOURCE: app/frontend/package.json:16]

---

## 3. COUNTS AT RELEASE 1.4.26

- 514 Vitest files. Counted with `find app/frontend/src -name '*.test.ts' | wc -l`.
- 111 Playwright specs. Counted with `find app/tests -name '*.spec.ts' | wc -l`.

Recount both after a release move.

---

## 4. VITEST

Vitest runs the `*.test.ts` files under `src` in a node environment. [SOURCE: app/frontend/vite.config.ts:42-43]

---

## 5. PLAYWRIGHT

- The specs live in `app/tests`. The config sets `testDir: '../tests'`. [SOURCE: app/frontend/playwright.config.ts:10]
- One worker and no retries. [SOURCE: app/frontend/playwright.config.ts:12-13]
- Every project names its specs with an explicit `testMatch`. [SOURCE: app/frontend/playwright.config.ts:38-42]
- The `setup` project runs the first-run test alone. Every other project depends on it. [SOURCE: app/frontend/playwright.config.ts:39-42]
- A new spec does not run until a project names it in `testMatch`. `npm run e2e` does not pick up an unregistered spec.

---

## 6. PHONE AUDIT

- The phone audit has its own config with one `phone-audit` project. [SOURCE: app/tests/setups/phone-audit.config.ts:23]
- It visits every page at 360 and 390 wide and checks sideways scroll, the bottom menu and tap targets. [SOURCE: app/tests/whole-app/phone-audit.spec.ts:8-10]
- The `pages` list and the `notAudited` map name every route. [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14-58]
- The coverage test fails until a new page stands in `pages` or `notAudited`. [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30] [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-80]

---

## 7. BUILD ORDER

Build the web app before the Go tests and the browser tests. They read `dist`.

- The browser tests serve the built app from `app/frontend/dist`. Run `npm run build` first. [SOURCE: app/frontend/playwright.config.ts:7-8]
- The Go server embeds `dist`. [SOURCE: app/frontend/embed.go:16-17]
- The Go tests fail on missing pages until the web app is built. [SOURCE: docs/dev/testing.md:108-110]

---

## 8. CI AND THE PATH-WITH-SPACE WARNING

- CI does not run these tests. It builds and scans the image, so run them yourself. [SOURCE: docs/dev/testing.md:48]
- The web build fails on a clone path that holds a space. `precompress.mjs` and the server-words check read a URL-encoded path. [SOURCE: app/frontend/scripts/precompress.mjs:10] [SOURCE: app/frontend/scripts/server-words.mjs:13-14]
- Build and test from a clone path with no spaces.

---

## 9. DESIGN SYSTEM CHECK

- The fork keeps its design system docs in `design-system`. One command runs every design system check from the root of the repository: `node design-system/scripts/check.mjs`. [SOURCE: design-system/scripts/check.mjs:24-32]
- The driver runs seven steps in a fixed order and stops at the first failure. It names the failed step and exits with the step code. A step whose script is missing fails that step. [SOURCE: design-system/scripts/check.mjs:24-32]
- The last step checks the shape, the links and the banned words of the design system Markdown. Run it alone with `node design-system/scripts/check-readme-shape.mjs`. [SOURCE: design-system/scripts/check-readme-shape.mjs:1-12]
- The shape rules, the section lists and the step order stand in `design-system/scripts/README.md`. [SOURCE: design-system/scripts/README.md:161-193]
- No npm script wraps the driver. Review note 002 forbids an edit to `app/frontend/package.json`, so the one command is the node call above.

---

## 10. SOURCES

All paths are from the root of the repository at release 1.4.26.

- `app/frontend/package.json` lines 8-16
- `app/frontend/vite.config.ts` lines 42-43
- `app/frontend/playwright.config.ts` lines 7-8, 10, 12-13, 38-42
- `app/tests/setups/phone-audit.config.ts` line 23
- `app/tests/whole-app/phone-audit.spec.ts` lines 8-10, 14-58, 30, 70-80
- `app/frontend/embed.go` lines 16-17
- `docs/dev/testing.md` lines 48, 108-110
- `app/frontend/scripts/precompress.mjs` line 10
- `app/frontend/scripts/server-words.mjs` lines 13-14
- `design-system/scripts/check.mjs` lines 24-32
- `design-system/scripts/check-readme-shape.mjs` lines 1-12
- `design-system/scripts/README.md` lines 161-193

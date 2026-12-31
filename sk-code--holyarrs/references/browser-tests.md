---
title: "Browser tests"
description: "The Playwright projects, the setup servers, the stand-in fakes, the phone audit and the design system pictures, with the config lines that pin them."
trigger_phrases:
  - "holyarrs browser test"
  - "playwright project holyarrs"
  - "phone audit run"
  - "setup server e2e"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Browser tests

Open this file when a browser test is written or a Playwright run fails on HolyArrs 1.4.26. Every command runs from the root of the repository.

---

## 1. OVERVIEW

### Purpose

The file gives the Playwright projects, the setup servers, the fakes, the phone audit, the helpers and the design system pictures, so a browser run starts the right servers and fails for a real reason. It holds rules and commands only. Copy-ready recipes stand in `references/recipes/`.

### When to Use

- A Playwright project or a spec file is added or changed.
- A browser test fails and the servers or the fakes are suspect.
- Design system pictures must be captured again.

---

## 2. THE MAIN CONFIG

The projects are named in `app/frontend/playwright.config.ts` [SOURCE: docs/dev/testing.md:78]. Each project names its spec files with an explicit `testMatch`, for example the `setup` project [SOURCE: app/frontend/playwright.config.ts:40]. The config runs one worker and no retries [SOURCE: app/frontend/playwright.config.ts:12-13]. The base port is 18741, read from `HOLYARRS_E2E_PORT` when that is set [SOURCE: app/frontend/playwright.config.ts:3].

---

## 3. SETUP SERVERS

The config starts its servers before the tests [SOURCE: app/frontend/playwright.config.ts:19-21]. `app/tests/setups/server.mjs` starts a throwaway HolyArrs with a fresh config folder in `e2e/.tmp` [SOURCE: app/tests/setups/server.mjs:1-3]. It listens on 127.0.0.1 at port 18741 [SOURCE: app/tests/setups/server.mjs:18]. It builds the program from this repo before it starts [SOURCE: app/tests/setups/server.mjs:26]. `app/tests/setups/urlbase-server.mjs` serves the same app under a path behind a small reverse proxy [SOURCE: app/frontend/playwright.config.ts:28-31]. Its proxy port is 18735 [SOURCE: app/tests/setups/urlbase-server.mjs:18].

---

## 4. THE SETUP PROJECT

The `setup` project runs the first-run test alone, and every other project builds on it [SOURCE: app/frontend/playwright.config.ts:39-40]. The docs say the same [SOURCE: docs/dev/testing.md:62]. A project that depends on another runs it first [SOURCE: docs/dev/testing.md:78].

---

## 5. FAKES

Never call a real outside service. Add a stand-in under `app/tests/fakes` [SOURCE: docs/dev/testing.md:96]. `startFakes` in `app/tests/fakes/index.mjs` starts the stand-in servers [SOURCE: app/tests/fakes/index.mjs:33]. The setup server imports it [SOURCE: app/tests/setups/server.mjs:7].

---

## 6. PHONE AUDIT

`app/tests/setups/phone-audit.config.ts` runs the audit on port 18797. That port sits outside the block the main suite's fakes take, so the audit can run beside the main suite [SOURCE: app/tests/setups/phone-audit.config.ts:3-7]. Its single project matches `**/whole-app/phone-audit.spec.ts` with an explicit `testMatch` [SOURCE: app/tests/setups/phone-audit.config.ts:23]. Run it with `npm --prefix app/frontend run test:e2e:phone-audit` [SOURCE: docs/dev/testing.md:83]. The command builds the web app first [SOURCE: app/frontend/package.json:16].

The audit opens every page at 360 and 390 wide. It fails on sideways scroll, a bottom menu that is missing or too small to tap, or a Manage sheet that does not fit [SOURCE: docs/dev/testing.md:80]. The page list is `pages` in `app/tests/whole-app/phone-audit.spec.ts` [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14]. Pages left out on purpose sit in `notAudited` with the reason [SOURCE: app/tests/whole-app/phone-audit.spec.ts:31]. A coverage test fails when a page is in neither list [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-74].

---

## 7. HELPERS

- `owner` reads the owner account that the desktop tests made, and fails when it is missing [SOURCE: app/tests/helpers/helpers.ts:20-23].
- `signIn` signs a page in at `/login` with a name and password [SOURCE: app/tests/helpers/helpers.ts:139-141].
- `axe` scans a settled page against WCAG 2.2 AA and fails on serious and critical problems [SOURCE: app/tests/helpers/axe.ts:15-21].
- `noSidewaysScroll` fails when the page is wider than the screen [SOURCE: app/tests/helpers/helpers.ts:334-335].

---

## 8. DESIGN SYSTEM PICTURES

`design-system/scripts/capture-screenshots.mjs` captures four pictures of every route and records source and image hashes in `design-system/pictures.json` [SOURCE: design-system/scripts/capture-screenshots.mjs:1-13]. `--apply` starts the throwaway install of `app/tests/setups/design-system.mjs` itself, or uses the app that `HA_URL`, `HA_USER` and `HA_PASS` name, and refuses a `HA_URL` that is not loopback with exit 2 [SOURCE: design-system/scripts/capture-screenshots.mjs:489-490]. `--check` reads files and hashes only and starts no server [SOURCE: design-system/scripts/capture-screenshots.mjs:784]. Each route gets `desktop-light.png`, `desktop-dark.png`, `phone-light.png` and `phone-dark.png` under `design-system/pages/<route>/screenshots/` [SOURCE: design-system/scripts/capture-screenshots.mjs:40-45]. `/login` and `/invite/[token]` are captured in a fresh signed-out context [SOURCE: design-system/scripts/capture-screenshots.mjs:59], and five routes are captured at the address they answer with [SOURCE: design-system/scripts/capture-screenshots.mjs:50-56]. Before each picture the script replaces the paths, the host name and the addresses of the machine with made-up text [SOURCE: design-system/scripts/capture-screenshots.mjs:282]. A page that does not settle within 20 seconds fails with its route name [SOURCE: design-system/scripts/capture-screenshots.mjs:29], and the ready rule also asks for `#main`, because the app mounts after the load event and the empty document before it must not pass as ready [SOURCE: design-system/scripts/capture-screenshots.mjs:579-594]. After a page settles the script waits for the main text to stop changing and for a visible video to show its first frame, both best effort and never failing the shot [SOURCE: design-system/scripts/capture-screenshots.mjs:596-631]. Right before the picture the ready rule is checked again, and a loading mark that came back during the waits fails the shot after two re-settles [SOURCE: design-system/scripts/capture-screenshots.mjs:650-668]. The whole notices container, `.toasts` with its "+n more" button, is removed before the picture and again after every wait, so no toast is captured [SOURCE: design-system/scripts/capture-screenshots.mjs:319-328] [SOURCE: design-system/scripts/capture-screenshots.mjs:644-670]. Run the tests with `node --test design-system/scripts/test_capture_screenshots.mjs` [SOURCE: design-system/scripts/test_capture_screenshots.mjs:1-6].

The same script captures one gallery per lib/ui part. `design-system/scripts/part-preview.mjs` serves one part at a time with sample content from `design-system/preview/fixtures` and stubs for the `$app` modules, so no HolyArrs server runs [SOURCE: design-system/scripts/part-preview.mjs:1-14]. `--apply --parts` captures all parts, and `--only <Part>` captures one, such as `--only Button` [SOURCE: design-system/scripts/capture-screenshots.mjs:1-14]. Each gallery joins four shots into one sheet at `design-system/components/<layer>/<gallery>/<gallery>.png` [SOURCE: design-system/scripts/capture-screenshots.mjs:1-14]. A fetch call the fixture does not answer fails the capture with the part name [SOURCE: design-system/preview/main.ts:1-14]. Run the preview tests with `node --test design-system/scripts/test_part_preview.mjs` [SOURCE: design-system/scripts/test_part_preview.mjs:1-6].

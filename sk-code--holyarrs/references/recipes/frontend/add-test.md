---
title: "Recipe: Add a Test"
description: "Copy-ready steps and code to add a Vitest or Playwright test in the HolyArrs web app, with projects, fakes, helpers and the phone audit."
trigger_phrases:
  - "holyarrs add a frontend test"
  - "holyarrs new playwright spec and project"
  - "holyarrs vitest test recipe"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Add a Test

The test rules stand in [testing-and-checks.md](../../frontend/testing-and-checks.md). This recipe gives the steps and the code.

---

## 1. OVERVIEW

### Purpose

A reader adds a Vitest or Playwright test that runs in its project, against fakes, with the helpers and the phone audit in place.

### When to Use

- A change needs a new check.
- A browser spec must run in a Playwright project.
- A new page needs its phone audit entry.

---

## 2. STEPS

1. Pick the kind of test. A unit test sits beside its file as `name.test.ts` under `app/frontend/src`. Vitest runs the `*.test.ts` files under `src` in a node environment. [SOURCE: app/frontend/vite.config.ts:42-43] A browser test is a Playwright spec under `app/tests/<module>/`. The config sets `testDir: '../tests'`. [SOURCE: app/frontend/playwright.config.ts:10]

```ts
// app/frontend/src/lib/<module>/<name>.test.ts
import { describe, expect, it } from 'vitest';
import { thing } from './thing.ts';

describe('thing', () => {
	it('does the thing', () => {
		expect(thing()).toBe(true);
	});
});
```

2. Register a browser spec in a project. A new spec does not run until a project names it. Every project has an explicit `testMatch` in `app/frontend/playwright.config.ts`. [SOURCE: app/frontend/playwright.config.ts:38-42] Add a row like this one.

```ts
{ name: '<area>', testMatch: '**/<module>/<name>.spec.ts', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
```

The `setup` project runs the first-run test alone. Every other project depends on it. [SOURCE: app/frontend/playwright.config.ts:40-42]

3. Point the test at fake services. The fakes live under `app/tests/fakes`, one file per service. [SOURCE: app/tests/fakes/index.mjs:3-4] Add a fake there when the test needs a service the app talks to.
4. Use the helpers. `owner()` reads the owner the desktop tests made. [SOURCE: app/tests/helpers/helpers.ts:20-22] `signIn` takes the page and the owner and signs that owner in. [SOURCE: app/tests/helpers/helpers.ts:139] `axe` scans a settled page against the WCAG A and AA rule tags up to WCAG 2.2 and fails on serious and critical problems. [SOURCE: app/tests/helpers/axe.ts:15-31] `noSidewaysScroll` fails when a page is wider than the screen. [SOURCE: app/tests/helpers/helpers.ts:334-335]

```ts
// app/tests/<module>/<name>.spec.ts
import { expect, test } from '@playwright/test';
import { axe } from '../helpers/axe.ts';
import { noSidewaysScroll, owner, signIn } from '../helpers/helpers.ts';

test('the page works', async ({ page }) => {
	await signIn(page, owner());
	await page.goto('/<page>');
	await expect(page.getByRole('heading').first()).toBeVisible();
	await axe(page, 'the page');
	await noSidewaysScroll(page);
});
```

5. Add a phone audit entry for a new page. The route goes in the `pages` list or in `notAudited` with a reason in `app/tests/whole-app/phone-audit.spec.ts`. The coverage test fails until it stands in one of them. [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30-31] [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70-80] The phone audit has its own config with one `phone-audit` project. [SOURCE: app/tests/setups/phone-audit.config.ts:23]
6. Build the web app first. The browser tests serve the built app from `app/frontend/dist`. [SOURCE: app/frontend/playwright.config.ts:7-8] The Go tests fail on missing pages until the web app is built. [SOURCE: docs/dev/testing.md:108-110]
7. Run the checks from the repository root.

```sh
npm --prefix app/frontend run build
npm --prefix app/frontend run test
npm --prefix app/frontend run e2e -- --project=<area>
npm --prefix app/frontend run test:e2e:phone-audit
```

`test` runs the Vitest node tests. [SOURCE: app/frontend/package.json:13] `e2e` runs the Playwright projects. [SOURCE: app/frontend/package.json:14] `test:e2e:phone-audit` builds the app and runs the phone audit. [SOURCE: app/frontend/package.json:16]

8. Build and test from a clone path with no spaces. `precompress.mjs` and the server-words check read a URL-encoded path. [SOURCE: app/frontend/scripts/precompress.mjs:10] [SOURCE: app/frontend/scripts/server-words.mjs:13-14] CI does not run these tests, so run them yourself. [SOURCE: docs/dev/testing.md:48]

---

## 3. SOURCES

All paths are from the root of the repository at release 1.4.26.

- `app/frontend/vite.config.ts` lines 42-43
- `app/frontend/playwright.config.ts` lines 7-8, 10, 38-42
- `app/frontend/package.json` lines 13, 14, 16
- `app/tests/fakes/index.mjs` lines 3-4
- `app/tests/helpers/helpers.ts` lines 20-22, 139, 334-335
- `app/tests/helpers/axe.ts` lines 15-31
- `app/tests/whole-app/phone-audit.spec.ts` lines 30-31, 70-80
- `app/tests/setups/phone-audit.config.ts` line 23
- `app/frontend/scripts/precompress.mjs` line 10
- `app/frontend/scripts/server-words.mjs` lines 13-14
- `docs/dev/testing.md` lines 48, 108-110

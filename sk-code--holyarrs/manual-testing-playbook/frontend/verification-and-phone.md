---
id: HR-002
category: frontend
title: "HR-002 -- Frontend verification and phone checks"
description: "Proves the frontend verification path for a page change: the package scripts, the phone audit coverage lists, the axe and noSidewaysScroll helpers, light and dark, desktop and phone, right-to-left checks and the design system sync rule."
expected_surface: HOLYARRS
expected_intent:
  - CHECKLIST
expected_resources:
  - references/frontend/testing-and-checks.md
  - references/frontend/ui-tokens-rtl-a11y.md
  - references/recipes/add-a-page-and-test.md
  - assets/checklists/frontend-verify-checklist.md
version: 1.2.0.0
---

# HR-002 -- Frontend verification and phone checks

This scenario proves the checks a builder runs after a frontend page change. It covers the package scripts, the phone audit coverage lists, the accessibility helpers, both themes, both screen sizes, right-to-left layout and the design system sync rule.

---

## 1. OVERVIEW

The frontend checks live in `app/frontend/package.json` [SOURCE: app/frontend/package.json:11-16]. The phone audit keeps its coverage lists in `app/tests/whole-app/phone-audit.spec.ts` [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14-31]. The accessibility helpers live in `app/tests/helpers/`. The design system sync rule says that a screen or rule change updates `design-system/` and this code skill in the same piece of work [SOURCE: specs/context/decisions/shared-decisions.md:70]. This scenario runs that path end to end.

---

## 2. SCENARIO CONTRACT

- Objective: prove the frontend verification commands, the phone audit coverage, the accessibility helpers, both themes, both screen sizes, right-to-left checks and the design system sync rule
- Real user request: `Check my frontend page change on desktop and phone before I commit.`
- Prompt: `check my frontend page change with the frontend verify checklist`
- Expected execution process: The surface probe reports HOLYARRS. The router selects the CHECKLIST intent with the keywords this prompt carries, and the FRONTEND and CHECKLIST rows stand in the intent model. The package scripts run clean. The phone audit coverage lists name every page. The axe and noSidewaysScroll helpers are present. The changed screen holds in light and dark, on desktop and phone, and in right-to-left. The design system check runs.
- Expected signals: the probe prints `HOLYARRS`. Both intent rows are present. Every command exits 0. The coverage test passes. The design system step exits 0.
- Desired user-visible outcome: a builder can prove a frontend change on every screen size, theme and direction before committing.
- Pass/fail: PASS only when every step ran and passed. A step that cannot run makes the scenario SKIP with the blocker named. FAIL for a wrong surface, a missing intent row, a failing command, a page missing from the coverage lists, or a missing helper.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `check my frontend page change with the frontend verify checklist`

### Commands

Run from the repository root unless a step says otherwise.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'FRONTEND|CHECKLIST' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the `FRONTEND` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:45] and the `CHECKLIST` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:54].
3. Run `rg -n '"check"|"lint"|"test"|"e2e"|"test:e2e:phone-audit"' app/frontend/package.json` and require the five scripts [SOURCE: app/frontend/package.json:11-16]. Then run `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint`, `npm --prefix app/frontend run test` and `npm --prefix app/frontend run e2e -- --project=<area>` for the changed area. Require exit 0 from each.
4. Run `rg -n 'const pages|const notAudited|phone audit: every page' app/tests/whole-app/phone-audit.spec.ts` and require the `pages` list [SOURCE: app/tests/whole-app/phone-audit.spec.ts:14], the `notAudited` map with its reason rule [SOURCE: app/tests/whole-app/phone-audit.spec.ts:30-31] and the coverage test [SOURCE: app/tests/whole-app/phone-audit.spec.ts:70]. Then run `npm --prefix app/frontend run test:e2e:phone-audit` [SOURCE: app/frontend/package.json:16]. It builds the web app first and runs the `phone-audit` project [SOURCE: app/tests/setups/phone-audit.config.ts:23]. Require the coverage test to pass: every page stands in `pages` or in `notAudited` with a reason.
5. Run `rg -n 'export async function axe' app/tests/helpers/axe.ts` and require the helper [SOURCE: app/tests/helpers/axe.ts:21]. Run `rg -n 'export async function noSidewaysScroll' app/tests/helpers/helpers.ts` and require the helper [SOURCE: app/tests/helpers/helpers.ts:335]. Require the specs for the changed page to call both.
6. Check the changed screen in light and dark. The light palette stands under `:root, [data-theme='light']` [SOURCE: app/frontend/src/lib/core/tokens.css:154-161] and the dark palette under `:root[data-theme='dark']` [SOURCE: app/frontend/src/lib/core/tokens.css:235].
7. Check the changed screen on desktop and phone. The phone audit visits every page at 360 and 390 wide [SOURCE: app/tests/whole-app/phone-audit.spec.ts:106]. The settings layout spec stresses every width from a small phone to 200% zoom [SOURCE: app/tests/whole-app/settings-layout.spec.ts:145-157].
8. Check the changed screen right to left. `--dir` multiplies sideways slides and offsets [SOURCE: app/frontend/src/app.css:6-8]. The settings layout spec runs a right-to-left pass [SOURCE: app/tests/whole-app/settings-layout.spec.ts:145-157]. The pick rules spec runs its card in English, German and Arabic [SOURCE: app/tests/downloads/pick-rules-tags.spec.ts:48-58].
9. Run the design system sync rule. When a screen or shared rule changed, update `design-system/` and this code skill in the same piece of work, then run `node design-system/scripts/check.mjs` from the repository root [SOURCE: specs/context/decisions/shared-decisions.md:70]. When `design-system/scripts/check.mjs` is missing, the scenario verdict is SKIP with the missing script named as the blocker.
10. Run `test -f sk-code--holyarrs/sk-code-app/assets/checklists/frontend-verify-checklist.md` and require the frontend verify checklist. Require every expected resource to exist under `sk-code--holyarrs/`.

### Expected

The probe prints `HOLYARRS`. Both intent rows are present. The package scripts exit 0. The phone audit coverage test passes. Both helpers are present and called. The screen holds in both themes, on both screen sizes and right to left. The design system check exits 0. Every expected resource exists.

### Evidence

The probe output, the intent rows, the exit code of each command, the coverage test output, the helper rows, the theme and direction checks, the design system output or SKIP reason, and the resource check output.

### Pass / Fail

- **Pass**: every step ran and passed, and every expected resource exists.
- **Skip**: a step cannot run here, such as the design system script missing. The reason names the blocker, and the scenario is not PASS.
- **Fail**: the surface differs, an intent row is missing, a command fails, a page is missing from the coverage lists, a helper is missing, or an expected resource is missing.

### Failure Triage

1. For a failing package script, read the error and fix the change before rerunning.
2. For a coverage failure, add the page to `pages` or to `notAudited` with a reason in `app/tests/whole-app/phone-audit.spec.ts`.
3. For a missing intent row, compare the intent model in `ROUTER.md` with the prompt words.
4. For a design system SKIP, name the missing script as the blocker and restore `design-system/scripts/check.mjs` from the repository history before rerunning the step.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Frontend reference set](../../references/feature-catalog/features--routing-references-and-checks.md#frontend-reference-set) | Catalog feature for the reference set this scenario runs |
| [Change checklists](../../references/feature-catalog/features--routing-references-and-checks.md#change-checklists) | Catalog feature for the verify checklist this scenario ticks |
| [Page and browser test recipe](../../references/feature-catalog/features--recipes-and-templates.md#page-and-browser-test-recipe) | Catalog feature for the page and test recipe this scenario runs |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `app/frontend/package.json` | The check, lint, test, e2e and phone audit scripts |
| `app/tests/whole-app/phone-audit.spec.ts` | The `pages` list, the `notAudited` map and the coverage test |
| `app/tests/setups/phone-audit.config.ts` | The `phone-audit` Playwright project |
| `app/tests/helpers/axe.ts` | The axe accessibility helper |
| `app/tests/helpers/helpers.ts` | The noSidewaysScroll helper |
| `app/tests/whole-app/settings-layout.spec.ts` | The width and right-to-left stress spec |
| `app/tests/downloads/pick-rules-tags.spec.ts` | The three language card spec |
| `app/frontend/src/lib/core/tokens.css` | The light and dark palettes |
| `app/frontend/src/app.css` | The `--dir` direction variable |
| `references/frontend/testing-and-checks.md` | Expected resource: the frontend check rules |
| `references/frontend/ui-tokens-rtl-a11y.md` | Expected resource: tokens, right-to-left and accessibility rules |
| `references/recipes/add-a-page-and-test.md` | Expected resource: the page and browser test recipe |
| `assets/checklists/frontend-verify-checklist.md` | Expected resource: the frontend verify checklist |

---

## 5. SOURCE METADATA

- Group: Frontend
- Playbook ID: HR-002
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `frontend/verification-and-phone.md`

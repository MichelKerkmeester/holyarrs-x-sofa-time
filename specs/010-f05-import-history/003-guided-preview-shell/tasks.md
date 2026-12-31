---
title: "Tasks: Guided import page and preview counts"
description: "Ordered tasks for the guided import page phase. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "import history page tasks"
  - "guided import preview tasks"
  - "phase 3 guided preview shell tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: guided-preview-shell

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `p` | Parallelizable |
| `b` | Blocked |

`F` is `app/frontend/src`. `D` is `design-system`. `S` is `sk-code--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T019 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen is built before this passes. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0.
- [ ] T001 Confirm the page, module and message file are absent and the branch is `sofa-time` (`F/routes/settings/import-history`). Verify: `ls app/frontend/src/routes/settings/import-history app/frontend/src/lib/historyimport app/frontend/src/lib/core/i18n/messages/en/historyimport.json 2>&1 || true` prints three `No such file or directory` lines and `git branch --show-current` prints `sofa-time`.
- [ ] T002 Confirm the settings and structure files to edit exist and the frontend path has no space (`F/lib/core/settings.ts`). Verify: `test -f app/frontend/src/lib/core/settings.ts && test -f app/frontend/src/structure-graph.ts` exits 0 and `! printf '%s' "$(pwd)" | grep -q ' '` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Create `historyimport.ts` with the preview, status and device types and the URL, switch-on, count row and state helpers (`F/lib/historyimport/historyimport.ts`). Verify: `rg -n 'ImportPreview|previewPath|onPath|turnOnHistory|countRows|stateWord' app/frontend/src/lib/historyimport/historyimport.ts` prints lines for each helper.
- [ ] T017 Export the Simkl and Trakt address helpers and sign-in types from the accounts module (`F/lib/accounts/index.ts`). Verify: `(cd app/frontend && npx vitest run src/lib/core/structure.test.ts)` prints `Test Files  1 passed`.
- [ ] T004 Create `historyimport.test.ts` with Vitest tests for preview paths, the switch-on PUT body `{"on": true}`, count rows, step query parsing and state words (`F/lib/historyimport/historyimport.test.ts`). Verify: `(cd app/frontend && npx vitest run src/lib/historyimport/historyimport.test.ts)` prints `Test Files  1 passed`.
- [ ] T005 Create `historyimport.json` with the `historyimport.` message keys and add the `/settings/import-history` section with `need: 'self'`, `tint: 'teal'`, `icon: 'clock'` and the `historyimport.nav.` label and about in the `profile` group, with every text of the plan table (`F/lib/core/i18n/messages/en/historyimport.json`, `F/lib/core/settings.ts`). Verify: `rg -n 'historyimport.nav.label' app/frontend/src/lib/core/settings.ts app/frontend/src/lib/core/i18n/messages/en/historyimport.json` prints two lines.
- [ ] T006 Create `SourcePick.svelte` (poster header, step 1, radio cards, Continue), `SignInStep.svelte` (window or sheet with Copy code and Open), `PreviewSummary.svelte` (step 2 heading and counts) and `index.ts` exporting the components, types and helpers (`F/lib/historyimport/SourcePick.svelte`, `F/lib/historyimport/SignInStep.svelte`, `F/lib/historyimport/PreviewSummary.svelte`, `F/lib/historyimport/index.ts`). Verify: `(npm --prefix app/frontend run check)` exits 0.
- [ ] T007 Create `+page.svelte` with the source, sign-in and preview steps, the switch-on `PUT` after `signed_in`, the switch-on message, URL query state, the breadcrumb, blocked and missing-key states and watch-history-off state (`F/routes/settings/import-history/+page.svelte`). Verify: `rg -n 'step=preview|watch_history_on|notAllowed|turnOnHistory|historyOn' app/frontend/src/routes/settings/import-history/+page.svelte` prints lines for each term.
- [ ] T008 Edit `structure-graph.ts` to add `historyimport: 10` in `LAYER` and the `/settings/import-history` regex in `ROUTES` (`F/structure-graph.ts`). Verify: `(cd app/frontend && npx vitest run src/lib/core/structure.test.ts)` prints a passing test file line.
- [ ] T009 Edit `parts/table_fork.go` to add `screenOwners["/settings/import-history"] = Core` in `init()` (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n 'screenOwners\["/settings/import-history"\]' app/backend/internal/core/parts/table_fork.go` prints one line.
- [ ] T010 Edit `playwright.config.ts` to add the `import-history` project for `**/import-history/import-history.spec.ts`, add `/settings/import-history` to the phone-audit page list and create the Playwright spec with a sign-in test that asserts `PUT /api/v1/my/simkl` with `{"on": true}` and the switch-on message before the preview request (`app/frontend/playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`, `app/tests/import-history/import-history.spec.ts`). Verify: `rg -n "name: 'import-history'" app/frontend/playwright.config.ts` prints one line and `rg -n "'/settings/import-history'" app/tests/whole-app/phone-audit.spec.ts` prints one line.
- [ ] T018 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T011 Update the design-system page entry, README, screenshots and `pictures.json`, plus the general page recipe and frontend references of the code skill for the new page and rules (`D/pages/pages.json`, `D/pages/settings/import-history/README.md`, `D/pages/settings/import-history/screenshots/`, `D/pictures.json`, `S/references/recipes/frontend/add-a-page.md`, `S/references/frontend/routes-and-guards.md`, `S/references/frontend/i18n-and-messages.md`, `S/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T016 Add Playwright cases for the expired code, a failed status read, a failed switch-on, a `?step=preview` link without sign-in, the keyboard choice of Trakt and the axe check of the three screens (`app/tests/import-history/import-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=import-history)` exits 0.
- [ ] T012 Run frontend type check, lint, unit tests and build from the no-space clone path (`F/routes/settings/import-history/+page.svelte`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0 and the build prints `check-words` pass.
- [ ] T013 Run the import-history Playwright project and the phone audit (`app/tests/import-history/import-history.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=import-history)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0.
- [ ] T014 Run the parts tests and structure check and confirm the message file avoids banned words (`app/backend/internal/core/parts/table_fork.go`, `F/lib/core/i18n/messages/en/historyimport.json`). Verify: `(go test ./app/backend/internal/core/parts/... && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok` and `rg -in 'monitored|activity|wanted|cutoff|quality profile|root folder|download client|interactive search|manual import|grabbed|connections|discover|collections|series' app/frontend/src/lib/core/i18n/messages/en/historyimport.json` prints nothing.
- [ ] T015 Verify the screen owner and page docs exist and the branch is `sofa-time` (`D/pages/settings/import-history/README.md`). Verify: `test -f design-system/pages/settings/import-history/README.md` exits 0 and `git branch --show-current` prints `sofa-time`.
- [ ] T020 Compare the built screens with the approved mockup, phone and desktop, light and dark, side by side, for every state listed in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: each state has the built screen beside its mockup on the page of the stop, and each difference is fixed or named in the log of `goal.md`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] The page, module, messages, tests, design-system page docs and code skill updates all pass their checks from a clone path without spaces.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-import-history/research/research.md`
- **Predecessor**: See `../002-preview-api/`
- **Successor**: See `../004-import-run-ledger/`
<!-- /ANCHOR:cross-refs -->

---

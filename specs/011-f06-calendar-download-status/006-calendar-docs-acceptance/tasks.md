---
title: "Tasks: Calendar docs and end-to-end acceptance"
description: "Ordered tasks for the Calendar user docs and end-to-end acceptance phase, each with a file and a Verify command."
trigger_phrases:
  - "calendar docs acceptance tasks"
  - "calendar end to end checks tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Calendar docs and end-to-end acceptance

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`.

**Variables**: `S` is `specs/011-f06-calendar-download-status/006-calendar-docs-acceptance`. Verify commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Read the shipped gate message keys and Calendar labels (`app/frontend/src/lib/core/i18n/messages/en/discover.json`). Verify: `rg -n '"discover.calendar.gate' app/frontend/src/lib/core/i18n/messages/en/discover.json` prints six lines.
- [ ] T002 Confirm the three Calendar Playwright projects exist (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: '(calendarstatus|calendarmonth|calendartoday)'" app/frontend/playwright.config.ts` prints three lines.
- [ ] T003 Read the current Calendar doc headings (`docs/discover/calendar.md`). Verify: `rg -n '^## |^### ' docs/discover/calendar.md` prints the existing section headings including `### Layout`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Update the Calendar user doc for Cards, List and Month, the count and legend, visible words with the download percentage, Download and Keep up to date rules, waiting show Add and Ask, the search schedule caveat in user words, the movie release gate words and feed filtering (`docs/discover/calendar.md`). Verify: `rg -n 'Month|Downloads by itself when it airs|search schedule|movie release gate|Keep up to date|Ask' docs/discover/calendar.md` prints at least six lines covering each term.
- [ ] T005 Add acceptance cases for List and Cards at desktop and phone, light and dark, `dir="rtl"`, manager, member without Manage library and Kid, gate words, no `gate_reason` in the API answer or page, no `/titles/0/search` request and ICS feed parity with `titles` and `follows=mine` for followed dates (`app/tests/discover/calendar-status.spec.ts`). Verify: `rg -n 'rtl|colorScheme|manage_library|calendar\.ics|titles/0/search|follows=mine|gate_reason' app/tests/discover/calendar-status.spec.ts` prints at least six lines.
- [ ] T006 Add acceptance cases for Month at desktop and phone, light and dark, right to left, count, legend, gate words, roles and no second Calendar request for a loaded month (`app/tests/discover/calendar-month.spec.ts`). Verify: `rg -n 'colorScheme|rtl|count|legend|gate_driver' app/tests/discover/calendar-month.spec.ts` prints at least four lines.
- [ ] T007 Add Month cases for Today and the empty agenda (`app/tests/discover/calendar-today.spec.ts`). Verify: `rg -n 'Nothing in the next 3 weeks' app/tests/discover/calendar-today.spec.ts` prints at least one line.
- [ ] T008 Finalize the explicit `calendarstatus`, `calendarmonth` and `calendartoday` entries with their spec match and `setup` dependency (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: '(calendarstatus|calendarmonth|calendartoday)'" app/frontend/playwright.config.ts` prints three lines.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Install frontend dependencies and build the embedded web app. Verify: `(npm --prefix app/frontend ci && npm --prefix app/frontend run build)` exits 0.
- [ ] T010 Run Go vet. Verify: `(go vet ./...)` exits 0 with no output.
- [ ] T011 Run the full Go test set with its 25 minute limit. Verify: `(make test)` prints `ok` for the Go packages and exits 0 within 25 minutes.
- [ ] T012 Run the structure checks with the build tag and the command checks. Verify: `(go test -tags structure ./app/backend/tools/structurecheck && go test ./app/backend/cmd/holyarrs)` prints `ok` for both.
- [ ] T013 Run the frontend type check, lint and all unit tests. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T014 Run the three Calendar browser projects. Verify: `(npm --prefix app/frontend run e2e -- --project=calendarstatus && npm --prefix app/frontend run e2e -- --project=calendarmonth && npm --prefix app/frontend run e2e -- --project=calendartoday)` prints all tests passed.
- [ ] T015 Run the phone audit. Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` prints all tests passed.
- [ ] T016 Run the design-system check and citation checker. Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T017 Confirm the updated user doc stays free of banned words. Verify: `(go test ./app/backend/cmd/holyarrs -run TestNoBannedWords)` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] The three Calendar Playwright projects pass at desktop and phone, light and dark, right to left, manager, member and Kid, and the full check set passes.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

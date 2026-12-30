---
title: "Feature Specification: Guided import page and preview counts"
description: "HolyArrs has no import history page, so a person cannot sign in to Simkl or Trakt and see what was found from one place. This phase adds /settings/import-history with source choices, short-code sign-in, live preview counts and clear states for watch history off, blocked accounts and missing owner app keys."
trigger_phrases:
  - "import history page"
  - "guided import preview"
  - "phase 3 guided preview shell"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: guided-preview-shell

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 3 of 11 |
| **Predecessor** | 002-preview-api |
| **Successor** | 004-import-run-ledger |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and the frontend check, lint, test, build, import-history e2e, phone audit, design system check and code skill citation check exit 0. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Import watch history from Sofa Time, Simkl or Trakt specification.

**Scope Boundary**: Adds the `/settings/import-history` page, its `lib/historyimport` module, message file, tests, screen owner, design-system page docs and updates to the general recipe of the code skill. It starts no import, writes no plays, list items or ratings and adds no Sofa Time upload.

**Dependencies**:
- `../002-preview-api/` supplies `GET /api/v1/my/simkl/preview` and `GET /api/v1/my/trakt/preview`.
- `specs/001-holyarrs-code-skill/007-frontend-recipes/` supplies the code skill recipe and frontend reference layout.
- `specs/002-holyarrs-design-system/012-page-docs-settings/` supplies the design-system page docs format and settings page docs.
- Existing `POST /api/v1/my/simkl`, `POST /api/v1/my/simkl/check`, `PUT /api/v1/my/simkl` and Trakt twins provide short-code sign-in and the person's history switch.

**Deliverables**:
- Create the `/settings/import-history` page and `lib/historyimport/` components, helpers and message file.
- Add the settings section entry with `need: 'self'`, the `historyimport` frontend layer and route mapping, the Playwright project and the phone-audit page entry.
- Add screen owner `/settings/import-history` as `Core` in `parts/table_fork.go`.
- Add vitest and Playwright tests for source pick, sign-in, preview counts, watch history off and blocked states.
- Update design-system page docs, screenshots and the general frontend recipe and references of the code skill.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
A person who comes from Simkl or Trakt cannot open one page to sign in and see what history was found before saving it. HolyArrs 1.4.26 has no `/settings/import-history` route, no `lib/historyimport/` module and no `historyimport.json` message file, and the personal sign-in sits only under My account. Kids, restricted accounts and plugins also have no clear state here, and the owner watch-history switch can be off without the person seeing that.

### Purpose
Give a signed-in adult the Bring in your history page at `/settings/import-history` as the concept page draws it: step 1 picks Simkl or Trakt and signs in with a short code, step 2 shows what was found.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/routes/settings/import-history app/frontend/src/lib/historyimport app/frontend/src/lib/core/i18n/messages/en/historyimport.json 2>&1 || true
ls: app/frontend/src/lib/core/i18n/messages/en/historyimport.json: No such file or directory
ls: app/frontend/src/lib/historyimport: No such file or directory
ls: app/frontend/src/routes/settings/import-history: No such file or directory
rg -n "import-history|historyimport" app/frontend/src/structure-graph.ts app/frontend/src/lib/core/settings.ts app/frontend/playwright.config.ts app/tests/whole-app/phone-audit.spec.ts || true
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add a page at `/settings/import-history` with source choice for Simkl and Trakt, short-code sign-in, live preview counts and clear watch-history-off, blocked and missing-key states.
- Step 1 as in `import-d1.jpg` and `import-p1.jpg`: a header picture of Library posters, the title `Bring in your history`, the line `Moving from Sofa Time? Bring in what you watched, so Up next starts where you left off.`, `STEP 1 OF 2`, `Where to read it from`, one radio card per source and a button `Continue with {source}`, fixed to the bottom on a phone with a back button on top. The Simkl card has the badge `Recommended`, the line `Your own Simkl account.` and `Signed in as {name}` with a tick. The Trakt card says `The server owner sets up Trakt first. Then you sign in yourself.`, on a phone `The server owner sets it up first.`
- The sign-in as in `i-code-d.jpg` and `i-code-p.jpg`: a window on desktop, a bottom sheet on a phone, with `Sign in to {source}`, a close button, `Open {address} on any device and enter this code.`, the large code, `Waiting for {source}.`, `Copy code` and `Open {source}`.
- Step 2 heading as in `import-d2.jpg`: `STEP 2 OF 2`, `Found on {source}` and `Titles that are not on your server count too.`
- Set the breadcrumb `Profile` then `Bring in your history` with `registerPageTopbar`. `Profile` links to `/settings/account` until feature 8 has its own page.
- After sign-in, turn on the person's Bring in what I watch elsewhere switch and tell the person it is on, as shared decisions section 6.35 requires. When the switch was already on, send nothing and say nothing.
- Keep step and source in the URL query (`step=source|preview` and `source=simkl|trakt`) so Back and reload land on the same step. The sign-in is a sheet, not a step: `Sheet.svelte` already makes Back close it.
- Add a new frontend module `lib/historyimport/` with `index.ts`, `historyimport.ts`, `SourcePick.svelte`, `SignInStep.svelte`, `PreviewSummary.svelte`, `historyimport.test.ts` and the `historyimport.json` message file.
- Register the page in `settings.ts` with `need: 'self'` in the `profile` group, add `historyimport: 10` and the route regex in `structure-graph.ts`, add the `import-history` Playwright project, add `/settings/import-history` to the phone-audit page list and add screen owner `Core` in `parts/table_fork.go`.
- Add `app/tests/import-history/import-history.spec.ts` and update the design-system page docs, screenshots and `pictures.json`, plus the general page recipe and the frontend references of the code skill.

### Out of Scope
- Starting an import, part switches, run progress, results and Undo - later phase `../006-full-guided-page/` builds the full page over `../005-confirmed-import-job/`.
- The part switches, the summary card and the button `Bring in history` of step 2 - later phase `../006-full-guided-page/`.
- The `Profile` menu entry and the highlight on it - feature 8 adds the entry (shared decision 4).
- The Sofa Time file choice and upload - later phase `../008-sofa-time-file-picker/` adds the file choice to `SourcePick.svelte` after `../007-sofa-time-reader/`.
- Match chooser and optional download - later phases `../009-match-chooser/` and `../010-optional-download/`.
- Turning the owner watch-history switch on from this page - only the owner at Settings › Media Servers can change it.
- New backend routes or tables - phase `../002-preview-api/` and later backend phases own them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/frontend/src/routes/settings/import-history/+page.svelte` | Create | Guided page for source choice, sign-in, preview counts and clear states. |
| `app/frontend/src/lib/historyimport/index.ts` | Create | Public module exports used by the page. |
| `app/frontend/src/lib/historyimport/historyimport.ts` | Create | Types, preview URL and API helpers, count row builders and state helpers. |
| `app/frontend/src/lib/historyimport/SourcePick.svelte` | Create | Header, step label, Simkl and Trakt radio cards and the Continue button. The Sofa Time card waits for phase 008. |
| `app/frontend/src/lib/historyimport/SignInStep.svelte` | Create | Sign-in window or sheet with code, Copy code and Open buttons for Simkl and Trakt. |
| `app/frontend/src/lib/historyimport/PreviewSummary.svelte` | Create | Live counts, Library matches, partial note and watch-history-off warning. |
| `app/frontend/src/lib/historyimport/historyimport.test.ts` | Create | Vitest tests for helpers, state words and count rows. |
| `app/frontend/src/lib/core/i18n/messages/en/historyimport.json` | Create | English message keys under prefix `historyimport.`. |
| `app/frontend/src/lib/accounts/index.ts` | Modify | Export the Simkl and Trakt address helpers and sign-in types |
| `app/frontend/src/lib/core/settings.ts` | Modify | Add the `/settings/import-history` section with `need: 'self'`, `tint: 'teal'`, `icon: 'clock'` and `about` in the `profile` group. |
| `app/frontend/src/structure-graph.ts` | Modify | Add `historyimport: 10` to `LAYER` and a `ROUTES` regex for `/settings/import-history`. |
| `app/frontend/playwright.config.ts` | Modify | Add the `import-history` project for `**/import-history/import-history.spec.ts`. |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add `/settings/import-history` to the audited page list. |
| `app/tests/import-history/import-history.spec.ts` | Create | Playwright flow for the three screens and the error and blocked states. |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Add `screenOwners["/settings/import-history"] = Core`. |
| `design-system/pages/pages.json` | Modify | Add the import history page entry in the settings group. |
| `design-system/pages/settings/import-history/README.md` | Create | Page doc with the three screens, states and rules. |
| `design-system/pages/settings/import-history/screenshots/` | Create | The four PNG files per page that the design system names. |
| `design-system/pictures.json` | Modify | Register the new page screenshots. |
| `fork/sk-code--holyarrs/recipes/frontend/add-a-page.md` | Modify | Add what the import page and its preview calls teach to the general page recipe |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Add the settings section, layer and route mapping rule used here. |
| `fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md` | Modify | Add the per-module message file example and banned word check. |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the Playwright project, phone audit and design-system check steps. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | Add `/settings/import-history/+page.svelte` and a `settings.ts` section entry in the `profile` group with `need: 'self'` and label keys under `historyimport.nav.`. | `rg -n 'href: ./settings/import-history' app/frontend/src/lib/core/settings.ts` prints one line containing `need: 'self'`. |
| REQ-002 | Add `historyimport: 10` to `LAYER` and a `ROUTES` regex for `/settings/import-history` in `structure-graph.ts`. | `(npm --prefix app/frontend run test)` passes the structure tests. |
| REQ-003 | `SourcePick.svelte` shows the header, `STEP 1 OF 2`, the radio cards for Simkl (selected first, with `Recommended`) and Trakt, `Signed in as {name}` for a signed-in source and the button `Continue with {source}`. It shows no Sofa Time card in this phase. | The Playwright test sees both cards, the badge, the name line from `?account_only=true` and the button text that follows the selected card. `rg -n 'Sofa Time' app/frontend/src/lib/historyimport/SourcePick.svelte` prints nothing. |
| REQ-004 | `SignInStep.svelte` starts `POST /api/v1/my/simkl` or `/api/v1/my/trakt`, shows `user_code` and the verification link, polls `/check` every `interval` seconds, and at `signed_in` calls `PUT /api/v1/my/simkl` or `PUT /api/v1/my/trakt` with `{"on": true}` when the person's Bring in what I watch elsewhere switch is off, shows the switch-on message, and moves on without asking for a password. Closing the sheet stops the polling. | `(npm --prefix app/frontend run e2e -- --project=import-history)` passes the sign-in steps, asserts the PUT with `{"on": true}` before the preview request and the switch-on message, and sees no `/check` call after Close. |
| REQ-005 | After sign-in and the history switch call the page calls `GET /api/v1/my/simkl/preview` or `/my/trakt/preview`. Step 2 shows `Found on {source}`, the sentence about titles that are not on the server, and the counts for episodes, movies, Watchlist, ratings and lists with Library matches. | The Playwright test with mocked preview JSON shows all five part counts and no row for `favourites` or `dropped` with `available:false`. |
| REQ-006 | When the owner watch-history switch is off, the Simkl and Trakt cards and the Continue button are disabled and a warning names Settings › Media Servers. The warning is a link only for a person who may change settings. No counts are shown. | The Playwright test with `watch_history_on:false` sees the warning and disabled controls, and no link for a member. |
| REQ-007 | When `allowed` is false or a preview answers `403`, the page shows a not-allowed state and no sign-in controls. When `client_id` is false for one source, its card is disabled with the owner setup line and the other card stays usable. | The Playwright test covers one Kid, one restricted account, one plugin and one missing-key case. |
| REQ-008 | All page words live in `historyimport.json` under prefix `historyimport.` and avoid the banned words in `app/backend/cmd/holyarrs/words_test.go`. | `(npm --prefix app/frontend run build)` passes `check-words`. |
| REQ-009 | `parts/table_fork.go` sets `screenOwners["/settings/import-history"] = Core`. | `(go test ./app/backend/internal/core/parts/...)` and `(go test -tags structure ./app/backend/tools/structurecheck)` print `ok`. |
| REQ-010 | Add Playwright project `import-history`, add `/settings/import-history` to the phone-audit page list and add `app/tests/import-history/import-history.spec.ts` for the three screens and states. | `(npm --prefix app/frontend run e2e -- --project=import-history)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0. |
| REQ-011 | `historyimport.test.ts` covers preview URL, count rows, step query parsing and state words. | `(npm --prefix app/frontend run test)` prints a passing `historyimport.test.ts` line. |
| REQ-017 | Mockups approved: no screen of this phase is built before the owner approved the newest version of its mockup, and the approved mockup is the picture that counts (shared decision 132). The mockups are listed in `plan.md`. | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-05` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-014 | A failure never leaves a dead end: a failed status read shows `LoadError` with Try again, an expired code offers `Get a new code`, a failed switch-on keeps the person on step 1 with `Try again`, and a `?step=preview` link for a source that is not signed in goes to step 1. | The Playwright test covers the four cases. |
| REQ-015 | The code link opens only a `simkl.com` or `trakt.tv` address, through `activateURL` of `lib/accounts/simkl.ts` and `trakt.ts`, exported by `lib/accounts/index.ts`. | `(npm --prefix app/frontend run test)` passes a case where another host falls back to `https://simkl.com/pin`. |
| REQ-016 | The source cards are one native radio group, arrow keys move the choice, a step change moves focus to the step heading, and the waiting line is announced. | The Playwright test picks Trakt with the keyboard and `@axe-core/playwright` reports no violation on the three screens. |
| REQ-012 | The page renders in light and dark, desktop and phone, and right-to-left with no sideways scroll. | `(npm --prefix app/frontend run test:e2e:phone-audit)` passes and the design-system README lists the four PNG files per page that the design system names. |
| REQ-013 | Update the design-system page entry, README, screenshots and `pictures.json`, plus the general page recipe and the frontend references of the code skill. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `(npm --prefix app/frontend run check)` and `(npm --prefix app/frontend run lint)` exit 0.
- **SC-002**: `(npm --prefix app/frontend run test)` and `(npm --prefix app/frontend run build)` exit 0 from a clone path without spaces.
- **SC-003**: `(npm --prefix app/frontend run e2e -- --project=import-history)` and `(npm --prefix app/frontend run test:e2e:phone-audit)` exit 0.
- **SC-004**: `(go test ./app/backend/internal/core/parts/...)`, `(go test -tags structure ./app/backend/tools/structurecheck)` and `(node design-system/scripts/check.mjs)` exit 0.
- **SC-005**: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `../002-preview-api/` route answer shape and `403` refusal. | The page cannot show counts or blocked state without it. | Build after phase 002 and reuse its exact JSON field names in `historyimport.ts` and tests. |
| Dependency | Frontend recipe and settings page docs from `specs/001-holyarrs-code-skill/007-frontend-recipes/` and `specs/002-holyarrs-design-system/012-page-docs-settings/`. | The skill and design-system updates have no target files. | Build after those phases and follow their layout. |
| Risk | The web build fails when the folder path has a space (`app/frontend/scripts/precompress.mjs` and `server-words`). | `npm run build` and e2e fail for a path reason. | Run frontend checks from a clone path without spaces. |
| Risk | A new label uses a banned word such as Activity, Discover, Collections or Series. | `check-words` fails the build. | Keep all labels in `historyimport.json` and use the build check plus a banned word grep in tasks. |
| Risk | A new page file is missing from `structure-graph.ts`, `settings.ts`, `playwright.config.ts` or the phone audit list. | Structure tests, settings navigation or page coverage tests fail. | Update all four in the same change and run the structure and phone audit checks. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Recorded choice: the header picture is made from up to 24 posters of `GET /api/v1/titles?newest=24`, which the Settings home already uses the same way (`routes/settings/(home)/art.svelte.ts`). It is decoration only, hidden from screen readers, and plain when the Library is empty.
- Recorded choice: the page shows Simkl and Trakt first. The Sofa Time card takes the first position when `../008-sofa-time-file-picker/` adds it.
- Recorded choice: step state lives in the URL query as `step=source|preview` and `source=simkl|trakt`, like the Move page uses its query. Phase 006 renames `preview` to `check` and adds `run` and `done`, and later phases add `file` and `matches` in the same shared helpers.
- Recorded choice: a restricted account or plugin sees a clear not-allowed state on the page instead of sign-in controls, while the API returns `403`.
- No question blocks this phase.
<!-- /ANCHOR:questions -->

---

---
title: "Tasks: Download actions and panel"
description: "Ordered tasks to add Download and Ask actions on the Watch page, the bulk download banner, the Downloading panel, tests, design system updates and code skill notes."
trigger_phrases:
  - "download actions and panel tasks"
  - "watch download ask tasks"
  - "phase 7 download ask and panel tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: download-ask-and-panel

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

`R` is `.`, the root of the repository. `K` is `fork/sk-code--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command with its expected output.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T021 Mockups approved, for the screens listed under Mockups in `plan.md` (`specs/016-build-loop/001-graph/design/`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-02` exits 0.
- [ ] T001 Confirm the phase 6 page and components exist and the panel and actions are absent (`app/frontend/src/routes/watch/+page.svelte`, `app/frontend/src/lib/mediafiles/UpNextHero.svelte`). Verify: `test -f app/frontend/src/routes/watch/+page.svelte && test -f app/frontend/src/lib/mediafiles/UpNextRow.svelte && test -f app/frontend/src/lib/mediafiles/PosterCell.svelte && test -f app/frontend/src/lib/mediafiles/UpNextHero.svelte` exits 0 and `ls app/frontend/src/lib/mediafiles/DownloadingPanel.svelte 2>&1` reports it missing.
- [ ] T002 Confirm the existing route permissions, `nowPhases` and `searchBody` export are in place (`app/backend/internal/accounts/scopes.go`, `app/frontend/src/lib/downloads/downloaders.ts`, `app/frontend/src/lib/discover/index.ts`). Verify: `rg -n '"POST /api/v1/asks":|"POST /api/v1/titles/\{id\}/search":|"GET /api/v1/downloads/view":|nowPhases:|export \{ searchBody' app/backend/internal/accounts/scopes.go app/frontend/src/lib/downloads/downloaders.ts app/frontend/src/lib/discover/index.ts` prints five lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add `missingEpisodes`, `askBody` and `inProgressDownloads` beside the phase 6 helpers, and the two new words to `stateKey`, using the `DownloadRow` type from core (`app/frontend/src/lib/mediafiles/watch-view.ts`). Verify: `rg -n "export function missingEpisodes|export function askBody|export function inProgressDownloads" app/frontend/src/lib/mediafiles/watch-view.ts` prints three lines.
- [ ] T004 Add unit tests for every state kind, empty state, missing list filtering, an ask for a show whose raw numbers differ from the display numbers, the feature 1 `playTarget` id rule and `tvmaze`, `tvdb`, `imdb` fallback order, ask body and download row filtering (`app/frontend/src/lib/mediafiles/watch-view.test.ts`). Verify: `(npm --prefix app/frontend run test -- watch-view.test.ts)` prints a pass and exits 0.
- [ ] T005 Add the action, state, bulk banner and panel keys to the English message file (`app/frontend/src/lib/core/i18n/messages/en/watch.json`). Verify: `rg -n '"watch\.(action\.ask|ask\.|bulk\.|panel\.|state\.(asked|kept|failed|needsDecision))' app/frontend/src/lib/core/i18n/messages/en/watch.json` prints twenty-five lines.
- [ ] T006 Create the panel with heading, running count, posters, names, season and episode count, percent, progress bars, aria values and the Downloads link (`app/frontend/src/lib/mediafiles/DownloadingPanel.svelte`). Verify: `rg -n "watch.panel.title|aria-valuenow|watch.panel.open|DownloadRow" app/frontend/src/lib/mediafiles/DownloadingPanel.svelte` prints at least four lines.
- [ ] T007 Add the Download and Ask props, state words and buttons to the list row and the grid card (`app/frontend/src/lib/mediafiles/UpNextRow.svelte`, `app/frontend/src/lib/mediafiles/PosterCell.svelte`). Verify: `rg -n "canDownload|canAsk|watch.action.download|watch.action.ask" app/frontend/src/lib/mediafiles/UpNextRow.svelte app/frontend/src/lib/mediafiles/PosterCell.svelte` prints at least eight lines.
- [ ] T008 Add the same action props and buttons to the hero (`app/frontend/src/lib/mediafiles/UpNextHero.svelte`). Verify: `rg -n "canDownload|canAsk|watch.action.download|watch.action.ask" app/frontend/src/lib/mediafiles/UpNextHero.svelte` prints at least four lines.
- [ ] T009 Wire permissions, the `searchBody` import, Download, Ask, the downloads read, the header line, live listeners, reloads and the two column layout into the Watch page, and Download, Ask and the bulk banner into the Up next page (`app/frontend/src/routes/watch/+page.svelte`, `routes/watch/up-next/+page.svelte`). Verify: `rg -n "searchBody|/downloads/view|watch.panel.heroLine|DownloadingPanel|live.on\('download'" app/frontend/src/routes/watch/+page.svelte` prints at least five lines and `rg -n "watch.bulk.download" app/frontend/src/routes/watch/up-next/+page.svelte` prints at least one line.
- [ ] T010 Export the panel and the three helpers through the module index (`app/frontend/src/lib/mediafiles/index.ts`). Verify: `rg -n "DownloadingPanel|missingEpisodes|askBody|inProgressDownloads" app/frontend/src/lib/mediafiles/index.ts` prints four lines.
- [ ] T011 Add the Playwright spec for owner Download, bulk banner (all done and partly done), member Ask (sent and already asked), member without ask, the panel with the show name, and no Up next read on progress events, at desktop and phone widths (`app/tests/upnext/watch-download.spec.ts`). Verify: `rg -n "Download 2|/asks|/downloads/view|watch-downloads-panel|item_id" app/tests/upnext/watch-download.spec.ts` prints at least five lines.
- [ ] T012 Update the design system page doc and capture its four fresh screenshots, then update the code skill UI part recipe and route guard reference in the same commit (`design-system/pages/watch/README.md`, `design-system/pages/watch/screenshots/`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -n "Download|Ask|Downloads in progress" design-system/pages/watch/README.md` prints at least three lines, `ls design-system/pages/watch/screenshots/desktop-light.png design-system/pages/watch/screenshots/desktop-dark.png design-system/pages/watch/screenshots/phone-light.png design-system/pages/watch/screenshots/phone-dark.png` prints four paths, and `rg -n "canDownload|canAsk|DownloadingPanel|manage_library" fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` prints lines in both files.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the web type check and lint (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run check)` exits 0 and `(npm --prefix app/frontend run lint)` exits 0.
- [ ] T014 Run the web unit tests and build (`app/frontend/package.json`). Verify: `(npm --prefix app/frontend run test)` exits 0 and `(npm --prefix app/frontend run build)` exits 0.
- [ ] T015 Run the watch e2e project (`app/tests/upnext/watch-download.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=watch)` exits 0.
- [ ] T016 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T020 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T017 Run the design system check (`design-system/scripts/check.mjs`). Verify: `(node design-system/scripts/check.mjs)` prints `design check: ok` and exits 0.
- [ ] T018 Run the skill contract check and the citation checker (`fork/sk-code--holyarrs`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T019 Confirm this phase changes no backend file (`app/backend`). Verify: `git diff --name-only -- app/backend` prints nothing.
- [ ] T022 Compare each built screen with its approved mockup side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: every screen and state listed under Mockups in `plan.md` matches, or the difference is written down with its reason.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Missing episodes offer Download to managers and Ask to askers, the bulk banner on the Up next page downloads every missing episode, the panel sits beside the list on desktop and below it on phone, the `watch` e2e and phone audit pass, and `node design-system/scripts/check.mjs` prints `design check: ok`.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-up-next/research/research.md`
- **Predecessor**: See `../006-watch-page-groups/`
- **Successor**: See `../008-up-next-own-marks/`
<!-- /ANCHOR:cross-refs -->

---

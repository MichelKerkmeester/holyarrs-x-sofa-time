---
title: "Tasks: Phase 5: Capture screenshot pipeline"
description: "Ordered tasks to add the throwaway demo setup, the Playwright capture script with hash checks, the picture ledger and the page pictures."
trigger_phrases:
  - "capture screenshots tasks"
  - "holyarrs picture pipeline checklist"
  - "phase 5 capture screenshots"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 5: Capture screenshot pipeline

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

**Task Format**: `T###` optional `P`, description with file path, then `Verify:` command and expected output. Every command runs from the root of the repository. This packet has no Watch Set, so no verification digest is appended.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the fakes and the plugin test server exist (`app/tests/fakes/index.mjs`, `app/tests/setups/plugin-page-stream-server.mjs`). Verify: `rg -c 'export function startFakes' app/tests/fakes/index.mjs && test -f app/tests/setups/plugin-page-stream-server.mjs && echo ok` prints `1` and `ok`.
  Evidence: ran 2026-12-30, printed `1` and `ok`.
- [x] T002 Confirm the route count and the `/dev/ui` coverage (`app/frontend/src/routes/dev/ui/+page.svelte`). Verify: `find app/frontend/src/routes -name '+page.svelte' | wc -l | tr -d ' '` prints `89`, and `rg -c "from '#lib/ui/" app/frontend/src/routes/dev/ui/+page.svelte` prints `20`.
  Evidence: ran 2026-12-30, printed `89` and `20`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the throwaway demo install with fakes, the invite and the plugin test server (`app/tests/setups/design-system.mjs`). Verify: `node --check app/tests/setups/design-system.mjs && rg -n 'startFakes|plugin-page-stream-server' app/tests/setups/design-system.mjs` exits 0 and prints both names.
  Evidence: ran 2026-12-30, exit 0, both names printed. The file also gained two sample fixes after the picture look (album `?artist=`, search `?q=`). The fourth round mapped every fake title to a real counterpart in `design-system-titles.json`, added the one-time art download, the sparse seed files, the Plex front for the playback posters and two more calendar shows.
- [x] T004 Write the capture script with `--apply`, `--check`, `--only`, signed-out contexts, the address check, the import walk and the local-only URL guard (`design-system/scripts/capture-screenshots.mjs`). Verify: `node --check design-system/scripts/capture-screenshots.mjs && node design-system/scripts/capture-screenshots.mjs --help` exits 0 and prints a usage line containing `--check`.
  Evidence: ran 2026-12-30, exit 0, usage printed. After the picture look the script gained two best-effort waits (text stability, video first frame), recorded in `implementation-summary.md`. The third round added the mounted check to the ready rule, a second ready check right before the picture that fails the shot when a loading mark came back, and the removal of the whole notices container before the picture and after every wait. The fourth round added the coloured-field gate that fails a shot on a plain field in place of a poster, wide or square picture, with four re-checks before the fault.
- [x] T005 Write the Node tests for hashing, the import walk, schema, stale pictures, the address check, the filter and the URL guard (`design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
  Evidence: ran 2026-12-30, 24 tests pass, exit 0. The repair round added tests for the ready rule marks and the source sets. The third round added the shot gate, the mounted check, the notices removal and the order of the removals, each written against the old script first so it failed. The fourth round added the coloured-field gate test and proved it red first: a copy of the script without the gate made the test fail with `pass 0 fail 1`, and the copy without the export failed to load. The count is now 25.
- [x] T006 Document the capture commands, signed-out routes, redirects, throwaway folder, hash rule and size limit (`design-system/scripts/README.md`). Verify: `rg -n 'capture-screenshots\.mjs' design-system/scripts/README.md` prints at least one line.
  Evidence: ran 2026-12-30, several lines printed.
- [x] T007 Capture the 356 route pictures from the throwaway setup (`design-system/pages/<route>/screenshots/*.png`, `design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply && node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.length)"` ends with `356`.
  Evidence: ran 2026-12-30, `--apply` ended with `pictures 356 ok`, exit 0, ledger holds 356 entries. Ran twice: the first run fed the picture look, the second captured the fixes. The third round recaptured the eight folders its review points touch (home, explore, popular, calendar, requests, requests/reports, people/[id], activity/playback) against the running app, four pictures each.
- [x] T008 Update the design system folder and the code skill when a screen or capture rule changes (`design-system/scripts/README.md`, `sk-code--holyarrs/references/browser-tests.md`). Verify: `rg -n 'capture-screenshots' design-system/scripts/README.md sk-code--holyarrs/references/browser-tests.md` prints at least one line for each file.
  Evidence: ran 2026-12-30, lines printed for both files. Both updated again after the wait rule changed, and again in the third round for the shot-time ready check and the notices removal.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T009 Run the capture script tests (`design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
  Evidence: ran 2026-12-30 after the final script change, 24 pass, exit 0. Ran again at the end of the third round, 24 pass, exit 0. Ran again in the fourth round after the coloured-field gate, 25 pass, exit 0.
- [x] T010 Run the full picture hash check (`design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 356 ok` and exits 0.
  Evidence: ran 2026-12-30 on the final tree, printed `pictures 356 ok`, exit 0.
- [x] T011 Run the single page check (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --only home --check` prints `pictures 4 ok` and exits 0.
  Evidence: ran 2026-12-30, printed `pictures 4 ok`, exit 0.
- [x] T012 Prove no existing upstream file changed (`app/backend`, `app/frontend`, `docs/dev`). Verify: `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`.
  Evidence: ran 2026-12-30, printed `clean`. Also `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0.
- [x] T014 Look at all page pictures once for loading stand-ins, error boxes and empty pages, and fix the demo seed or the ready rule (`design-system/pages`). Verify: `rg -n 'looked at' specs/002-holyarrs-design-system/005-capture-screenshots/implementation-summary.md` prints the recorded look.
  Evidence: looked at all 356 pictures as nine contact sheets plus full-size reads of 25 named routes in the first round. The repair round looked again at every page the review named, at full size, in light and dark, desktop and phone. The third round looked at all 32 pictures of the eight routes its eight review points touch, at full size, and scanned all 356 pictures for the loading mark with a colour and shape detector validated against the old failing picture. None contains the mark. Fixed in the third round: the loading mark on `/popular` light desktop, the "+1 more" notices box, the requests states (a second member asks, the owner approves one and turns one down), the person page picture and filmography, the empty home cards, the green playback poster and the missing past plays. The calendar picture keeps the app's own scroll to today, with the source lines named in `implementation-summary.md`. The remaining states (music browse 404, music genre and artist art, backend-clock differences on home, calendar, downloads and playback) are recorded with reasons in `implementation-summary.md`.
- [x] T013 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: capture the pictures`, add no trailer and push nothing (`design-system/`, `app/tests/setups/design-system.mjs`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: committed 2026-12-30 on `sofa-time` in one commit, nothing pushed. The dispatch for this run asked for a `type(scope): summary` first line and no attribution, which wins over the title above. The repair round and the third round each committed their own files the same way.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed (the picture look ran, with the named remaining states recorded in `implementation-summary.md`)
- [x] `pictures.json` holds 356 route pictures, and the tests and both check commands exit 0.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Predecessor phase**: See `../004-manifest-and-part-pages/spec.md`
- **Successor phase**: See `../006-links-and-pages/spec.md`
- **Research**: See `../001-research-holyarrs-design-system/research/research.md`
- **Code skill**: See `../../../001-holyarrs-code-skill/spec.md`
<!-- /ANCHOR:cross-refs -->

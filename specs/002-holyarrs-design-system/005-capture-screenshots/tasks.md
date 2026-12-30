---
title: "Tasks: Phase 5: Capture screenshot pipeline"
description: "Ordered tasks to add the throwaway demo setup, the Playwright capture script with hash checks, the picture ledger and the page pictures."
trigger_phrases:
  - "capture screenshots tasks"
  - "holyarrs picture pipeline checklist"
  - "phase 5 capture screenshots tasks"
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

- [ ] T001 Confirm the fakes and the plugin test server exist (`app/tests/fakes/index.mjs`, `app/tests/setups/plugin-page-stream-server.mjs`). Verify: `rg -c 'export function startFakes' app/tests/fakes/index.mjs && test -f app/tests/setups/plugin-page-stream-server.mjs && echo ok` prints `1` and `ok`.
- [ ] T002 Confirm the route count and the `/dev/ui` coverage (`app/frontend/src/routes/dev/ui/+page.svelte`). Verify: `find app/frontend/src/routes -name '+page.svelte' | wc -l | tr -d ' '` prints `89`, and `rg -c "from '#lib/ui/" app/frontend/src/routes/dev/ui/+page.svelte` prints `20`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the throwaway demo install with fakes, the invite and the plugin test server (`app/tests/setups/design-system.mjs`). Verify: `node --check app/tests/setups/design-system.mjs && rg -n 'startFakes|plugin-page-stream-server' app/tests/setups/design-system.mjs` exits 0 and prints both names.
- [ ] T004 Write the capture script with `--apply`, `--check`, `--only`, signed-out contexts, the address check, the import walk and the local-only URL guard (`design-system/scripts/capture-screenshots.mjs`). Verify: `node --check design-system/scripts/capture-screenshots.mjs && node design-system/scripts/capture-screenshots.mjs --help` exits 0 and prints a usage line containing `--check`.
- [ ] T005 Write the Node tests for hashing, the import walk, schema, stale pictures, the address check, the filter and the URL guard (`design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [ ] T006 Document the capture commands, signed-out routes, redirects, throwaway folder, hash rule and size limit (`design-system/scripts/README.md`). Verify: `rg -n 'capture-screenshots\\.mjs' design-system/scripts/README.md` prints at least one line.
- [ ] T007 Capture the 356 route pictures from the throwaway setup (`design-system/pages/<route>/screenshots/*.png`, `design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --apply && node -e "const p=require('./design-system/pictures.json'); console.log(p.pictures.length)"` ends with `356`.
- [ ] T008 Update the design system folder and the code skill when a screen or capture rule changes (`design-system/scripts/README.md`, `fork/sk-code--holyarrs/references/browser-tests.md`). Verify: `rg -n 'capture-screenshots' design-system/scripts/README.md fork/sk-code--holyarrs/references/browser-tests.md` prints at least one line for each file.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Run the capture script tests (`design-system/scripts/test_capture_screenshots.mjs`). Verify: `node --test design-system/scripts/test_capture_screenshots.mjs` exits 0.
- [ ] T010 Run the full picture hash check (`design-system/pictures.json`). Verify: `node design-system/scripts/capture-screenshots.mjs --check` prints `pictures 356 ok` and exits 0.
- [ ] T011 Run the single page check (`design-system/scripts/capture-screenshots.mjs`). Verify: `node design-system/scripts/capture-screenshots.mjs --only home --check` prints `pictures 4 ok` and exits 0.
- [ ] T012 Prove no existing upstream file changed (`app/backend`, `app/frontend`, `docs/dev`). Verify: `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`.
- [ ] T014 Look at all page pictures once for loading stand-ins, error boxes and empty pages, and fix the demo seed or the ready rule (`design-system/pages`). Verify: `rg -n 'looked at' specs/002-holyarrs-design-system/005-capture-screenshots/implementation-summary.md` prints the recorded look.
- [ ] T013 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: capture the pictures`, add no trailer and push nothing (`design-system/`, `app/tests/setups/design-system.mjs`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `pictures.json` holds 356 route pictures, and the tests and both check commands exit 0.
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

---

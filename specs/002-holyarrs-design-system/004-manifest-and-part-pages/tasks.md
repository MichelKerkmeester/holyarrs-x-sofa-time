---
title: "Tasks: Phase 4: manifest-and-part-pages"
description: "Ordered tasks to build the manifest generator, component-page renderer, generated components.json and part READMEs inside design-system."
trigger_phrases:
  - "manifest and part pages tasks"
  - "component manifest tasks"
  - "phase 4 manifest and part pages tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: manifest-and-part-pages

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

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. A task marked `P` may run in parallel. When `spec.md` declares a Watch Set, a completed task records its commit and digest.

Shell variables: `D` is `design-system`. Run Verify commands from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the part counts, phase 003 token export and installed frontend modules (`app/frontend/src/lib/ui`, `design-system/tokens/tokens.json`). Verify: `test -f design-system/tokens/tokens.json && test -d app/frontend/node_modules/typescript && test "$(find app/frontend/src/lib/ui -maxdepth 1 -name '*.svelte' | wc -l | tr -d ' ')" = "81" && test "$(find app/frontend/src/lib/ui/sk -name '*.svelte' | wc -l | tr -d ' ')" = "10" && test "$(find app/frontend/src/lib/ui -maxdepth 1 -name '*.ts' ! -name '*.test.ts' | wc -l | tr -d ' ')" = "43" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write the manifest generator with layer table, tier rule, Svelte and TS parsing, hashing, planned-id gate and `--apply` and `--check` flags (`design-system/scripts/build-manifest.mjs`). Verify: `node --check design-system/scripts/build-manifest.mjs && echo ok` prints `ok`.
- [ ] T003 Write the manifest test with fixture parts, helpers and real-source counts (`design-system/scripts/test_build_manifest.mjs`). Verify: `node --check design-system/scripts/test_build_manifest.mjs && echo ok` prints `ok`.
- [ ] T004 Generate `components.json` from the 91 parts and 43 helpers (`design-system/components.json`). Verify: `node design-system/scripts/build-manifest.mjs --apply` prints `manifest: wrote design-system/components.json (91 components, 43 internals)`.
- [ ] T005 Write the component-page renderer with five block kinds, marker splice, planned-id gate, local variable line, dropped-token error and `--apply`, `--check` and `--dry-run DIR` flags (`design-system/scripts/component-pages.mjs`). Verify: `node --check design-system/scripts/component-pages.mjs && echo ok` prints `ok`.
- [ ] T006 Write the component-page test with splice, renderer, dry-run, apply and real-check cases (`design-system/scripts/test_component_pages.mjs`). Verify: `node --check design-system/scripts/test_component_pages.mjs && echo ok` prints `ok`.
- [ ] T007 Create part and layer skeletons with all seven required section headings and fill generated blocks in the root README (`design-system/components/<layer>/<part>/README.md`, `components/<layer>/README.md`, `README.md`). Verify: `node design-system/scripts/component-pages.mjs --apply` prints `component pages: wrote 91 part pages, 4 layer pages, 1 root page`.
- [ ] T008 Write the scripts README with commands, marker kinds, layer rule and module dependency (`design-system/scripts/README.md`). Verify: `rg -q 'build-manifest\\.mjs' design-system/scripts/README.md && rg -q 'folder-list' design-system/scripts/README.md && rg -q 'skeletons' design-system/scripts/README.md && echo ok` prints `ok`.
- [ ] T009 Add the hand guide links and generated manifest link in the root README (`design-system/README.md`). Verify: `rg -q 'component-pages:manifest-list:start' design-system/README.md && rg -q 'components/atoms/README.md' design-system/README.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T010 Run both test files and both check commands (`design-system/scripts/`). Verify: `node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs` exits 0, `node design-system/scripts/build-manifest.mjs --check` prints `manifest check: ok (91 components, 43 internals)` and `node design-system/scripts/component-pages.mjs --check` prints `component pages check: ok (96 pages)`.
- [ ] T011 Check marker counts, planned-id isolation and doc wording (`design-system/components`, `scripts/README.md`). Verify: `test "$(rg -l 'component-pages:properties:start' design-system/components | wc -l | tr -d ' ')" = "91" && test "$(rg -l 'component-pages:tokens:start' design-system/components | wc -l | tr -d ' ')" = "91" && test "$(rg -l 'component-pages:where-used:start' design-system/components | wc -l | tr -d ' ')" = "91" && test "$(rg -l 'component-pages:folder-list:start' design-system/components | wc -l | tr -d ' ')" = "4" && test "$(rg -l 'component-pages:manifest-list:start' design-system/README.md | wc -l | tr -d ' ')" = "1" && ! find design-system/scripts/README.md design-system/components -name README.md -exec awk '/component-pages:.*:start/{g=1} !g{print FILENAME": "$0} /component-pages:.*:end/{g=0}' {} + | rg '—|;|\b(Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections)\b' && echo ok` prints `ok`.
- [ ] T012 Update the design system scripts README and the code skill recipe when a part rule changes (`design-system/scripts/README.md`, `fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'component-pages\\.mjs' fork/sk-code--holyarrs/recipes/frontend/add-ui-part.md && rg -q 'build-manifest\\.mjs' design-system/scripts/README.md && echo ok` prints `ok`.
- [ ] T014 Prove that a new part needs only its layer line (`design-system/scripts/test_build_manifest.mjs`). Verify: `node --test design-system/scripts/test_build_manifest.mjs && rg -q 'unknown part' design-system/scripts/test_build_manifest.mjs && echo ok` prints `ok`.
- [ ] T013 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add the manifest and part pages`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Both test files pass and both `--check` commands print their expected count lines from the repository root
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: See `../003-token-export-and-guide/spec.md`
- **Next phase**: See `../005-capture-screenshots/spec.md`
<!-- /ANCHOR:cross-refs -->

---

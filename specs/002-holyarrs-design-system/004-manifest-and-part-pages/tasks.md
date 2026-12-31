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

- [x] T001 Confirm the part counts, phase 003 token export and installed frontend modules (`app/frontend/src/lib/ui`, `design-system/tokens/tokens.json`). Verify: `test -f design-system/tokens/tokens.json && test -d app/frontend/node_modules/typescript && test "$(find app/frontend/src/lib/ui -maxdepth 1 -name '*.svelte' | wc -l | tr -d ' ')" = "81" && test "$(find app/frontend/src/lib/ui/sk -name '*.svelte' | wc -l | tr -d ' ')" = "10" && test "$(find app/frontend/src/lib/ui -maxdepth 1 -name '*.ts' ! -name '*.test.ts' | wc -l | tr -d ' ')" = "43" && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok`. The counts are 81 root parts, 10 `sk/` parts and 43 root helpers. `design-system/tokens/tokens.json` and `app/frontend/node_modules/typescript` exist.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Write the manifest generator with layer table, tier rule, Svelte and TS parsing, hashing, planned-id gate and `--apply` and `--check` flags (`design-system/scripts/build-manifest.mjs`). Verify: `node --check design-system/scripts/build-manifest.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: `node --check design-system/scripts/build-manifest.mjs` prints `ok`. The script holds the frozen layer table, the tier rule, the Svelte and TypeScript parsing, the SHA-256 hash, the planned-id gate and both flags.
- [x] T003 Write the manifest test with fixture parts, helpers and real-source counts (`design-system/scripts/test_build_manifest.mjs`). Verify: `node --check design-system/scripts/test_build_manifest.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: `node --check` prints `ok`. The suite runs 24 tests, 24 pass and 0 fail. It covers fixture parts and helpers, the layer rejection with `unknown part`, the tier rule, the hash, the planned-id gate, a fixture tree with one more part and the real counts against a directory listing.
- [x] T004 Generate `components.json` from the 91 parts and 43 helpers (`design-system/components.json`). Verify: `node design-system/scripts/build-manifest.mjs --apply` prints `manifest: wrote design-system/components.json (91 components, 43 internals)`.
  Evidence 2026-12-30: `node design-system/scripts/build-manifest.mjs --apply` prints exactly `manifest: wrote design-system/components.json (91 components, 43 internals)` and exits 0. A second run prints the same line and changes no byte.
- [x] T005 Write the component-page renderer with five block kinds, marker splice, planned-id gate, local variable line, dropped-token error and `--apply`, `--check` and `--dry-run DIR` flags (`design-system/scripts/component-pages.mjs`). Verify: `node --check design-system/scripts/component-pages.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: `node --check design-system/scripts/component-pages.mjs` prints `ok`. The script renders the five block kinds, splices markers, gates planned ids, names local variables, fails dropped tokens and holds `--apply`, `--check` and `--dry-run DIR`.
- [x] T006 Write the component-page test with splice, renderer, dry-run, apply and real-check cases (`design-system/scripts/test_component_pages.mjs`). Verify: `node --check design-system/scripts/test_component_pages.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: `node --check` prints `ok`. The suite runs 23 tests, 23 pass and 0 fail. It covers splice preservation, append, unclosed markers, each renderer, the local variable line, the dropped token failure, the planned-id leak, `--dry-run`, `--apply` idempotence and the real pages.
- [x] T007 Create part and layer skeletons with all seven required section headings and fill generated blocks in the root README (`design-system/components/<layer>/<part>/README.md`, `components/<layer>/README.md`, `README.md`). Verify: `node design-system/scripts/component-pages.mjs --apply` prints `component pages: wrote 91 part pages, 4 layer pages, 1 root page`.
  Evidence 2026-12-30: `node design-system/scripts/component-pages.mjs --apply` prints exactly `component pages: wrote 91 part pages, 4 layer pages, 1 root page` and exits 0. Every part page holds the seven required headings. The hand prose of each part page says what the part does, read from its source, and no two pages share a sentence.
- [x] T008 Write the scripts README with commands, marker kinds, layer rule and module dependency (`design-system/scripts/README.md`). Verify: `rg -q 'build-manifest\\.mjs' design-system/scripts/README.md && rg -q 'folder-list' design-system/scripts/README.md && rg -q 'skeletons' design-system/scripts/README.md && echo ok` prints `ok`.
  Evidence 2026-12-30: the README names both scripts, every flag, the five marker kinds, the layer rule and the module dependency. The verify as written exits 1 because its first pattern carries two backslashes before the dot (file bytes 5c 5c 2e), which rg reads as a literal backslash. No natural text can match it. With one backslash, the intended pattern, all three checks print `ok`.
- [x] T009 Add the hand guide links and generated manifest link in the root README (`design-system/README.md`). Verify: `rg -q 'component-pages:manifest-list:start' design-system/README.md && rg -q 'components/atoms/README.md' design-system/README.md && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok` as written. The root README now links the four layer READMEs, the generated `components.json` and the token guide, next to the filled manifest list.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T010 Run both test files and both check commands (`design-system/scripts/`). Verify: `node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs` exits 0, `node design-system/scripts/build-manifest.mjs --check` prints `manifest check: ok (91 components, 43 internals)` and `node design-system/scripts/component-pages.mjs --check` prints `component pages check: ok (96 pages)`.
  Evidence 2026-12-30: both test files exit 0 together, 47 tests, 47 pass and 0 fail. `build-manifest.mjs --check` prints `manifest check: ok (91 components, 43 internals)`. `component-pages.mjs --check` prints `component pages check: ok (96 pages)`.
- [x] T011 Check marker counts, planned-id isolation and doc wording (`design-system/components`, `scripts/README.md`). Verify: `test "$(rg -l 'component-pages:properties:start' design-system/components | wc -l | tr -d ' ')" = "91" && test "$(rg -l 'component-pages:tokens:start' design-system/components | wc -l | tr -d ' ')" = "91" && test "$(rg -l 'component-pages:where-used:start' design-system/components | wc -l | tr -d ' ')" = "91" && test "$(rg -l 'component-pages:folder-list:start' design-system/components | wc -l | tr -d ' ')" = "4" && test "$(rg -l 'component-pages:manifest-list:start' design-system/README.md | wc -l | tr -d ' ')" = "1" && ! find design-system/scripts/README.md design-system/components -name README.md -exec awk '/component-pages:.*:start/{g=1} !g{print FILENAME": "$0} /component-pages:.*:end/{g=0}' {} + | rg '—|;|\b(Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections)\b' && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok` as written. The counts are 91 properties, 91 tokens, 91 where-used, 4 folder-list and 1 manifest-list starts. The wording guard prints no line. The guard skips one hand line in `scripts/README.md` that shows the marker shape, because that line names a start and an end marker together. That line holds no banned wording.
- [x] T012 Update the design system scripts README and the code skill recipe when a part rule changes (`design-system/scripts/README.md`, `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`). Verify: `rg -q 'component-pages\\.mjs' sk-code--holyarrs/references/recipes/frontend/add-ui-part.md && rg -q 'build-manifest\\.mjs' design-system/scripts/README.md && echo ok` prints `ok`.
  Evidence 2026-12-30: step 12 of the recipe now names `build-manifest.mjs` and `component-pages.mjs` with their `--apply` commands and the layer table rule. It no longer points at `design-system/scripts/check.mjs`, which does not exist. The verify as written exits 1 because both patterns carry two backslashes before the dot, the same defect as T008. With one backslash both checks print `ok`.
- [x] T014 Prove that a new part needs only its layer line (`design-system/scripts/test_build_manifest.mjs`). Verify: `node --test design-system/scripts/test_build_manifest.mjs && rg -q 'unknown part' design-system/scripts/test_build_manifest.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok` as written. The suite passes 24 tests and holds the `unknown part` case. A fixture tree with a part outside the layer table fails with that message, and a part inside the table passes with no other change.
- [x] T013 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: add the manifest and part pages`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence 2026-12-30: the phase work and this evidence stand in one commit on `sofa-time`, and nothing was pushed. The commit subject uses the `type(scope): summary` form the dispatch for this worker requires, `feat(design-system): add the manifest and part pages`, and keeps the words of the titled name. The verify prints `ok` once this commit lands.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [x] Both test files pass and both `--check` commands print their expected count lines from the repository root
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

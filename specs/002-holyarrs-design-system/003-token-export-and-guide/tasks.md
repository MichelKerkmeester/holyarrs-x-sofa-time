---
title: "Tasks: Phase 3: token-export-and-guide"
description: "Ordered tasks to build the token exporter, tests, generated tokens.json and token guide inside design-system."
trigger_phrases:
  - "token export tasks"
  - "holyarrs token guide tasks"
  - "phase 3 token export and guide tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: token-export-and-guide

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

- [ ] T001 Confirm the token source counts, where the plain text search counts one name in a comment, and the phase 002 scaffold (`app/frontend/src/lib/core/tokens.css`, `design-system/tokens/README.md`). Verify: `test "$(wc -l < app/frontend/src/lib/core/tokens.css)" = "696" && test "$(grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | wc -l | tr -d ' ')" = "363" && test "$(grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | sort -u | wc -l | tr -d ' ')" = "186" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Write the token exporter with context map, type rules and `--apply`, `--check` and `--diff` flags (`design-system/scripts/tokens-export.mjs`). Verify: `node --check design-system/scripts/tokens-export.mjs && echo ok` prints `ok`.
- [ ] T003 Write the Node test file with inline fixtures and temp-dir checks for modes, aliases, looks, types, unknown selectors and diffs (`design-system/scripts/test_tokens_export.mjs`). Verify: `node --check design-system/scripts/test_tokens_export.mjs && echo ok` prints `ok`.
- [ ] T004 Generate `tokens.json` from `tokens.css` (`design-system/tokens/tokens.json`). Verify: `node design-system/scripts/tokens-export.mjs --apply` prints `tokens export: wrote design-system/tokens/tokens.json (186 tokens, 362 declarations)`.
- [ ] T005 Write the token folder README with schema summary and generation commands (`design-system/tokens/README.md`). Verify: `rg -q 'tokens-export\\.mjs --apply' design-system/tokens/README.md && rg -q 'do not edit' design-system/tokens/README.md && echo ok` prints `ok`.
- [ ] T006 Write the token guide covering use, aliases, look overrides, theme overrides and state hooks, and the `--on-accent` difference between system dark and explicit dark (`design-system/guides/tokens.md`). Verify: `rg -q 'on-accent' design-system/guides/tokens.md && rg -q 'data-press' design-system/guides/tokens.md && rg -q 'theme-file\\.ts' design-system/guides/tokens.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Run the token test, check and diff commands (`design-system/scripts/tokens-export.mjs`). Verify: `node --test design-system/scripts/test_tokens_export.mjs` exits 0, `node design-system/scripts/tokens-export.mjs --check` prints `tokens check: ok (186 tokens, 362 declarations)` and `node design-system/scripts/tokens-export.mjs --diff` prints `tokens diff: no changes`.
- [ ] T008 Check guide terms, banned words and semicolons (`design-system/tokens/README.md`, `guides/tokens.md`). Verify: `! rg -n '—|;|Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections' design-system/tokens/README.md design-system/guides/tokens.md && test "$(rg -n 'data-theme|data-look|data-press|data-reveal|theme-file|schema.json' design-system/guides/tokens.md | wc -l | tr -d ' ')" -gt 5 && echo ok` prints `ok`.
- [ ] T009 Update the token guide and the code skill pointer when a token rule changes (`design-system/guides/tokens.md`, `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -q 'design-system/guides/tokens.md' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && rg -q 'tokens-export\\.mjs' design-system/guides/tokens.md && echo ok` prints `ok`.
- [ ] T010 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: export the tokens`, add no trailer and push nothing (`design-system/`, `fork/sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `node --test design-system/scripts/test_tokens_export.mjs`, `--check` and `--diff` all pass from the repository root
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: See `../002-scaffold-planned-list/spec.md`
- **Next phase**: See `../004-manifest-and-part-pages/spec.md`
<!-- /ANCHOR:cross-refs -->

---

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

- [x] T001 Confirm the token source counts, where the plain text search counts one name in a comment, and the phase 002 scaffold (`app/frontend/src/lib/core/tokens.css`, `design-system/tokens/README.md`). Verify: `test "$(wc -l < app/frontend/src/lib/core/tokens.css)" = "696" && test "$(grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | wc -l | tr -d ' ')" = "363" && test "$(grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | sort -u | wc -l | tr -d ' ')" = "186" && echo ok` prints `ok`.
  Evidence 2026-12-30: counts verified, 696 lines, 363 plain hits, 186 unique names, 362 declarations after comment stripping, and the comment with `--theme-card:` stands at line 303. The verify command as written exits 1 on this Mac because `wc -l` pads its output with leading spaces. With the padding stripped (`wc -l ... | tr -d ' '`) it prints `ok`. The scaffold folders exist.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Write the token exporter with context map, type rules and `--apply`, `--check` and `--diff` flags (`design-system/scripts/tokens-export.mjs`). Verify: `node --check design-system/scripts/tokens-export.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok`. The exporter parses the real source with no unknown selector and counts 186 tokens and 362 declarations.
- [x] T003 Write the Node test file with inline fixtures and temp-dir checks for modes, aliases, looks, types, unknown selectors and diffs (`design-system/scripts/test_tokens_export.mjs`). Verify: `node --check design-system/scripts/test_tokens_export.mjs && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok`. The full suite runs 22 tests, 22 pass and 0 fail. It covers modes, aliases, looks, types, unknown selectors, unclosed braces and comments, diffs, and the changed, added, removed, renamed and moved cases on temp copies.
- [x] T004 Generate `tokens.json` from `tokens.css` (`design-system/tokens/tokens.json`). Verify: `node design-system/scripts/tokens-export.mjs --apply` prints `tokens export: wrote design-system/tokens/tokens.json (186 tokens, 362 declarations)`.
  Evidence 2026-12-30: verify prints exactly that line and exits 0.
- [x] T005 Write the token folder README with schema summary and generation commands (`design-system/tokens/README.md`). Verify: `rg -q 'tokens-export\\.mjs --apply' design-system/tokens/README.md && rg -q 'do not edit' design-system/tokens/README.md && echo ok` prints `ok`.
  Evidence 2026-12-30: the README is written and holds the schema summary, the rules and the generation commands, including `tokens-export.mjs --apply` and the phrase `do not edit`. The verify command as written exits 1 because its pattern carries two backslashes before the dot (file bytes 5c 5c 2e), which rg reads as a literal backslash plus any character. No natural documentation text can match it. With one backslash, the intended pattern, the verify prints `ok`.
- [x] T006 Write the token guide covering use, aliases, look overrides, theme overrides and state hooks, and the `--on-accent` difference between system dark and explicit dark (`design-system/guides/tokens.md`). Verify: `rg -q 'on-accent' design-system/guides/tokens.md && rg -q 'data-press' design-system/guides/tokens.md && rg -q 'theme-file\\.ts' design-system/guides/tokens.md && echo ok` prints `ok`.
  Evidence 2026-12-30: the guide is written and covers tiers, aliases, look overrides, theme overrides and state hooks. It states that system dark `--on-accent` is `#fff` and explicit dark is `#000000`. The first two checks of the verify pass as written. The third exits 1 because its pattern carries two backslashes before the dot, the same defect as T005. With one backslash the verify prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T007 Run the token test, check and diff commands (`design-system/scripts/tokens-export.mjs`). Verify: `node --test design-system/scripts/test_tokens_export.mjs` exits 0, `node design-system/scripts/tokens-export.mjs --check` prints `tokens check: ok (186 tokens, 362 declarations)` and `node design-system/scripts/tokens-export.mjs --diff` prints `tokens diff: no changes`.
  Evidence 2026-12-30: all three pass from the repository root. The test run exits 0 with 22 pass and 0 fail. `--check` prints `tokens check: ok (186 tokens, 362 declarations)` and exits 0. `--diff` prints `tokens diff: no changes` and exits 0.
- [x] T008 Check guide terms, banned words and semicolons (`design-system/tokens/README.md`, `guides/tokens.md`). Verify: `! rg -n '—|;|Monitored|Wanted|Cutoff|Quality Profile|Root Folder|Download Client|Interactive Search|Manual Import|Grabbed|Connections|Discover|Series|Activity|Collections' design-system/tokens/README.md design-system/guides/tokens.md && test "$(rg -n 'data-theme|data-look|data-press|data-reveal|theme-file|schema.json' design-system/guides/tokens.md | wc -l | tr -d ' ')" -gt 5 && echo ok` prints `ok`.
  Evidence 2026-12-30: verify prints `ok` as written and exits 0. Neither document holds an em dash, a semicolon or a banned word. The guide matches the term pattern on 6 lines.
- [x] T009 Update the token guide and the code skill pointer when a token rule changes (`design-system/guides/tokens.md`, `sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -q 'design-system/guides/tokens.md' sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && rg -q 'tokens-export\\.mjs' design-system/guides/tokens.md && echo ok` prints `ok`.
  Evidence 2026-12-30: the code skill now points at `design-system/guides/tokens.md` and at the export commands, and the guide names `tokens-export.mjs`. The first check of the verify passes as written. The second exits 1 because its pattern carries two backslashes before the dot, the same defect as T005. With one backslash the verify prints `ok`.
- [x] T010 Commit the work of this phase on branch `sofa-time`, with any changed code skill file, in one commit. Title it `Design system: export the tokens`, add no trailer and push nothing (`design-system/`, `sk-code--holyarrs/`). Verify: `test "$(git branch --show-current)" = "sofa-time" && test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- app docs deploy design-system sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence 2026-12-30: the phase work is committed on `sofa-time` as b81f10a9f in one commit with the code skill file, and nothing was pushed. The verify prints `ok` and exits 0. The commit title uses the `type(scope): summary` form the dispatch rules for this worker require, `feat(design-system): export the tokens`, and keeps the words of the titled name. The spec evidence stands in a second commit.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [x] `node --test design-system/scripts/test_tokens_export.mjs`, `--check` and `--diff` all pass from the repository root

Evidence 2026-12-30: all ten tasks are marked and none is blocked. All six completion criteria in `goal.md` were run from the repository root with bash and every one exits 0. The test run passes 22 of 22. `--check` prints `tokens check: ok (186 tokens, 362 declarations)`. `--diff` prints `tokens diff: no changes`. The verify commands of T005, T006 and T009 carry a double backslash in their patterns and exit 1 as written against correct documentation. Their intended single-backslash forms print `ok`, and the evidence under each task states this.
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

---
title: "Feature Specification: Phase 3: token-export-and-guide"
description: "Export tokens.css into a generated tokens.json for base, light, system-dark, dark, alias and look selectors, and write the token guide that explains token use, aliases and theme overrides."
trigger_phrases:
  - "export holyarrs tokens"
  - "holyarrs token guide"
  - "phase 3 token export and guide"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: token-export-and-guide

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 3 of 14 |
| **Predecessor** | 002-scaffold-planned-list |
| **Successor** | 004-manifest-and-part-pages |
| **Handoff Criteria** | `tokens.json` matches `tokens.css` for all contexts, the token tests pass, and `tokens/README.md` and `guides/tokens.md` explain token use, aliases and theme overrides |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Add the token export script, its test, generated `tokens.json`, `tokens/README.md`, `guides/tokens.md` and one code skill pointer update. No app source, theme schema or upstream file changes.

**Dependencies**:
- Phase `../002-scaffold-planned-list/` for the `design-system/` folder and `tokens/README.md`
- Source `app/frontend/src/lib/core/tokens.css`
- Theme code `app/frontend/src/lib/accounts/theme-file.ts`, `theme-apply.ts`, `themes/schema.json`, `theme.svelte.ts`
- Topic 001 code skill for the pointer update. Its file comes from `001/frontend-references`, which phase 002 already waits for

**Deliverables**:
- `design-system/scripts/tokens-export.mjs` with `--apply`, `--check` and `--diff`
- `design-system/scripts/test_tokens_export.mjs`
- `design-system/tokens/tokens.json` generated from `tokens.css`
- `design-system/tokens/README.md` and `design-system/guides/tokens.md`
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs keeps every theme value in one 696-line `tokens.css` with light, system-dark, dark, alias and look selector blocks. No machine-readable export exists, so docs and part pages cannot show token values and nothing fails when a token drifts.

### Purpose
Generate `tokens.json` from `tokens.css` and explain how tokens, aliases and theme overrides relate.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
wc -l < app/frontend/src/lib/core/tokens.css
696
grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | wc -l
363
node -e "const s=require('node:fs').readFileSync('app/frontend/src/lib/core/tokens.css','utf8').replace(/\/\*[\s\S]*?\*\//g,'');console.log(s.match(/--[a-zA-Z0-9-]+\s*:/g).length)"
362
grep -oE -- '--[a-zA-Z0-9-]+:' app/frontend/src/lib/core/tokens.css | sort -u | wc -l
186
ls design-system/tokens/tokens.json 2>&1
ls: design-system/tokens/tokens.json: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Parse every custom-property block in `tokens.css` into base, light, systemDark, dark, alias and named override contexts.
- Export one entry per token with `$type`, effective mode values, alias value, look overrides, declared contexts and references.
- Support `--apply`, `--check` and `--diff` with clear exit codes and no writes outside `design-system/`.
- Reject an unknown selector block and an unclosed comment or brace with exit 1.
- Strip comments before counting. A plain text search finds 363 because one `--theme-card:` stands in a comment at `tokens.css` line 303.
- Test the parser, type inference, context split, diff output and real repo match with `node --test`.
- Write `tokens/README.md` and `guides/tokens.md` for token use, aliases and theme overrides.

### Out of Scope
- Building the manifest or part pages - owned by `../004-manifest-and-part-pages/`
- Editing `tokens.css`, `theme-file.ts`, `theme-apply.ts` or `schema.json` - upstream files stay read only
- Screenshots, shape checks and the one driver check - owned by later children
- A hand-written description for every token - no source carries token meanings
- A per-theme recipe copy - feature specs and phase 012 hold that

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/tokens-export.mjs` | Create | Parser, type rules, JSON writer, check and diff commands |
| `design-system/scripts/test_tokens_export.mjs` | Create | Node tests with fixtures and real source checks |
| `design-system/tokens/tokens.json` | Create | Generated token export for all selector contexts |
| `design-system/tokens/README.md` | Modify | Token folder rules and generation command |
| `design-system/guides/tokens.md` | Create | Token guide with tiers, aliases and theme overrides |
| `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md` | Modify | Pointer to the token guide |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `tokens.json` exports all 186 tokens and 362 declarations from `tokens.css` across base, light, systemDark, dark, alias and look contexts. | `node design-system/scripts/tokens-export.mjs --check` exits 0 and prints `tokens check: ok (186 tokens, 362 declarations)`. |
| REQ-002 | Each token entry holds `$type`, `base`, `light`, `systemDark`, `dark`, `alias`, `overrides`, `declaredIn` and `references` with string, string array or null values. | The token test checks the schema and key values for `--bg`, `--on-accent`, `--glow`, `--focus-ring` and `--ease-spring`. |
| REQ-003 | `--check` writes nothing and exits 1 on an added, removed, moved, renamed or changed token. | `node --test design-system/scripts/test_tokens_export.mjs` proves each case on a temp copy. |
| REQ-004 | `--apply` rewrites only `design-system/tokens/tokens.json` and prints the count line. | `node design-system/scripts/tokens-export.mjs --apply` prints `tokens export: wrote design-system/tokens/tokens.json (186 tokens, 362 declarations)`. |
| REQ-005 | `--diff` prints token changes and exits 1 when values differ, and exits 0 with `tokens diff: no changes` when clean. | The token test changes one value in a temp copy and checks the diff line and exit 1. |
| REQ-006 | An unknown selector block or malformed CSS fails with exit 1 and names the selector or line. | The token test feeds a `[data-unknown]` block and an unclosed brace and checks exit 1. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The token test runs with `node --test` and covers real source match, modes, aliases, looks, types and diff. | `node --test design-system/scripts/test_tokens_export.mjs` exits 0. |
| REQ-008 | The token guide explains token use, aliases, theme overrides and the difference between theme axes and state hooks. It states that system dark `--on-accent` is `#fff` and explicit dark is `#000000`. | `rg -n -e 'data-theme' -e 'data-look' -e 'data-press' -e 'data-reveal' -e 'theme-file' -e 'schema.json' design-system/guides/tokens.md` prints matches for each term. |
| REQ-009 | `guides/tokens.md` has no em dash, no semicolon and no banned word. | `! rg -n -e '—' -e ';' -e 'Monitored' -e 'Wanted' -e 'Cutoff' -e 'Quality Profile' -e 'Root Folder' -e 'Download Client' -e 'Interactive Search' -e 'Manual Import' -e 'Grabbed' -e 'Connections' -e 'Discover' -e 'Series' -e 'Activity' -e 'Collections' design-system/guides/tokens.md && echo clean` prints `clean`. |
| REQ-010 | The token rule stays in sync between the design system and the code skill. | The sync task updates `design-system/guides/tokens.md` and `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`. |
| REQ-011 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T010 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node design-system/scripts/tokens-export.mjs --check` prints `tokens check: ok (186 tokens, 362 declarations)` and exits 0 from the repository root.
- **SC-002**: `node design-system/scripts/tokens-export.mjs --diff` prints `tokens diff: no changes` and exits 0 from the repository root.
- **SC-003**: `node --test design-system/scripts/test_tokens_export.mjs` exits 0 from the repository root with no failing test.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Phase 002 `design-system/` folder | The script has no output folder without it | Run phase 002 first and exit 2 when `design-system/tokens/` is absent |
| Dependency | Node.js 20 or newer | `node --test` and modern ESM APIs are missing on older Node | Check `node --version` before work, per plan |
| Risk | A newer release adds a selector block with custom properties | Tokens would be silently left out of `tokens.json` | Fail on any selector not in the context table and name it |
| Risk | A token moves between mode blocks on a release move | Docs show old values | `--check` compares the full JSON including `declaredIn` and exits 1 |
| Risk | A hand edit lands in `tokens.json` | Export and source disagree | `--check` runs in tests and the guide says never edit by hand |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Context ids for look selectors are our choice. Decision: use stable camelCase ids mapped to exact CSS selectors in the top-level `contexts` object of `tokens.json`.
- `--diff` exit code when values differ: choose exit 1, matching `--check`.
- Token meanings: no source carries them, so the export has no `$description` per token. Decision: record `$type`, values and references only.
- Theme guide: `guides/themes.md` is owned by phase 012. Decision: `guides/tokens.md` explains the token side of theme overrides and links to phase 012 later.
<!-- /ANCHOR:questions -->

---

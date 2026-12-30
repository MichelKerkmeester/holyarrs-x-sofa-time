---
title: "Implementation Plan: Phase 3: token-export-and-guide"
description: "Add a Node ESM exporter that reads tokens.css into a per-token JSON export for all mode and look contexts, plus tests and the token guide. Prove it with node --test, --check and --diff."
trigger_phrases:
  - "token export plan"
  - "holyarrs tokens json schema"
  - "phase 3 token export and guide plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: token-export-and-guide

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM `.mjs` and JSON or Markdown. No app code. |
| **Framework** | None. Node built-in modules only. |
| **Storage** | `design-system/tokens/tokens.json` generated from `app/frontend/src/lib/core/tokens.css` |
| **Testing** | `node --test` for script tests plus `--check` and `--diff` commands |

### Overview
Write `design-system/scripts/tokens-export.mjs` to parse every custom-property block in `tokens.css` into a stable JSON file keyed by CSS custom property name. Contexts cover base, light, system dark, dark, alias and every look or feature selector that sets a token. Two docs explain token use, aliases and theme overrides, and tests prove all modes, unknown selectors and diffs.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `node design-system/scripts/tokens-export.mjs --check` prints `tokens check: ok (186 tokens, 362 declarations)`
- [ ] `node --test design-system/scripts/test_tokens_export.mjs` exits 0 with no failing test
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Source-derived JSON export

### Key Components
- **`design-system/scripts/tokens-export.mjs`**: Reads `tokens.css`, strips comments safely, walks brace blocks with their selector path, assigns each block to a context, and builds the export object. Exports `parseTokens`, `classifySelector`, `inferType`, `exportTokens`, `diffExports` and `main` for tests.
- **`design-system/scripts/test_tokens_export.mjs`**: `node:test` suite with inline CSS fixtures and temp folders. Covers mode split, aliases, look overrides, types, unknown selector errors, `--apply`, `--check`, `--diff` and the real source.
- **`design-system/tokens/tokens.json`**: Generated file, never hand-edited.
- **`design-system/tokens/README.md`**: Token folder rules, schema summary and generation commands.
- **`design-system/guides/tokens.md`**: Token use, alias rules, look overrides, theme overrides and state hook separation. It says that system dark and explicit dark differ for `--on-accent`: `#fff` against `#000000`.

### Source contexts and exact selectors

The parser normalizes selector whitespace, joins the `@media` or `@supports` prefix with ` >> `, and maps each block that declares a custom property to one context id. A block with custom properties and no match exits 1 with `unknown selector: <text>`.

| Context id | Selector pattern | Kind |
|------------|------------------|------|
| `base` | `:root` | mode base |
| `light` | `:root, [data-theme='light']` and `[data-theme='light']` | mode |
| `systemDark` | `@media (prefers-color-scheme: dark) >> :root:not([data-theme='light'])` | mode |
| `dark` | `:root[data-theme='dark'], [data-theme='dark']` | mode |
| `alias` | `:root, [data-theme]` | alias |
| `language` | `:root:is(:lang(as), ... :lang(te))` | override |
| `supportsLinear` | `@supports (transition-timing-function: linear(0, 1)) >> :root` | override |
| `narrow` | `@media (max-width: 767px) >> :root` | override |
| `glow` | `:root[data-glow]` | look override |
| `glowLight` | `:root[data-glow][data-theme='light']` | look override |
| `border` | `:root[data-border]` | look override |
| `borderShadow` | `:root[data-border], :root[data-shadow]` | look override |
| `shadowNone` | `:root[data-shadow='none']` | look override |
| `shadowHard` | `:root[data-shadow='hard']` | look override |
| `darkShadowHard` | `:root[data-theme='dark'][data-shadow='hard']` | look override |
| `glass` | `:root[data-glass]:not([data-look='minimal'])` with and without reduced transparency media | look override |
| `frosted` | `@media (prefers-reduced-transparency: reduce) >> :root[data-frosted]:not([data-look='minimal'])` | look override |
| `particles` | `:root[data-particles]:not(...)` and `@media (prefers-reduced-transparency: reduce) >> :root[data-particles]` | look override |
| `iconTilesAccent` | `:root:root[data-icon-tiles='accent'] .tile` | look override |
| `themeMotionCalm` | `:root[data-theme-motion='calm']` | look override |
| `themeMotionLively` | `:root[data-theme-motion='lively']` | look override |
| `reducedMotion` | `@media (prefers-reduced-motion: reduce) >> :root` and `html[data-motion='reduce']` | look override |
| `controls` | `:root[data-controls]` | look override |
| `controlsClassic` | `:root[data-controls='classic']` | look override |
| `controlsClassicDark` | `:root[data-controls='classic'][data-theme='dark']` | look override |
| `controlsClassicSystemDark` | `@media (prefers-color-scheme: dark) >> :root[data-controls='classic']:not([data-theme='light'])` | look override |

Repeated blocks for one context merge in source order, so the last declaration in that context wins. Blocks with no custom-property declaration are ignored.

### `tokens.json` schema and types

Top-level object:

| Field | Type | Meaning |
|-------|------|---------|
| `$description` | string | Says generated from `tokens.css` and never edited by hand |
| `source` | string | `app/frontend/src/lib/core/tokens.css` |
| `holyarrsVersion` | string | Read from `VERSION`, `1.4.26` today |
| `counts` | object | `{ lines: number, declarations: number, tokens: number }` computed at run time |
| `contexts` | object | Context id to `{ selectors: string[], kind: "mode"\|"alias"\|"override"\|"look" }` |
| `tokens` | object | Custom property name to token entry, sorted by key |

Each `tokens["--name"]` entry:

| Field | Type | Meaning |
|-------|------|---------|
| `$type` | string | One of `color`, `dimension`, `duration`, `cubicBezier`, `fontFamily`, `font`, `shadow`, `number`, `string` |
| `base` | string or null | Last value in `base` |
| `light` | string or null | Light declaration, else alias declaration, else base |
| `systemDark` | string or null | System dark declaration, else alias declaration, else base |
| `dark` | string or null | Dark declaration, else alias declaration, else base |
| `alias` | string or null | Last value in `alias`, else null |
| `overrides` | object | Override context id to last string value, only keys present for this token |
| `declaredIn` | string array | Unique context ids in first source order where the token is declared |
| `references` | string array | Sorted unique `--name` values named inside any of its declarations |

Type inference order, first match wins:

1. Name starts `--dur-` or is `--stagger`, and value matches a number plus `ms` or `s`: `duration`.
2. Value starts `cubic-bezier(` or `linear(`: `cubicBezier`.
3. Value starts `#`, `rgb(`, `rgba(`, `hsl(`, `color-mix(` or equals `transparent`: `color`.
4. Value is `var(--x)` or starts `var(--x,`: `$type` of token `x` when already inferred, else `string`.
5. Name starts `--shadow-`, `--theme-`, `--focus-ring` or `--ring-dark`: `shadow`.
6. Name starts `--font-` and is not `--font-features`: `fontFamily`.
7. Name starts `--t-`: `font`.
8. Value starts with a number and a unit `px`, `em`, `rem`, `%`, `vw`, `vh`, `vmin`, `vmax`, `ch` or `pt`, or starts `calc(`, `clamp(`, `min(` or `max(`: `dimension`.
9. Value is a plain decimal number without a unit: `number`.
10. Otherwise: `string`.

### CLI contract

| Command | Writes | Exit 0 | Exit 1 | Exit 2 |
|---------|--------|--------|--------|--------|
| `--apply` | `design-system/tokens/tokens.json` only | prints `tokens export: wrote design-system/tokens/tokens.json (186 tokens, 362 declarations)` | bad CSS, unknown selector or missing folder | bad flag or missing VERSION |
| `--check` | nothing | prints `tokens check: ok (186 tokens, 362 declarations)` | missing or stale `tokens.json`, prints `tokens check: stale design-system/tokens/tokens.json` and diffs | bad flag |
| `--diff` | nothing | prints `tokens diff: no changes` | prints one line per changed token and exits 1 | bad flag |

A diff line is `changed --name <field>: <old> -> <new>` with one line per changed field, `added --name` or `removed --name`, sorted by token name. A renamed token shows as one removed and one added line.

No argument behaves like `--check`. Two mode flags exit 2 with a usage line on stderr. The script runs from the root of the repository and resolves all paths from `process.cwd()` or an exported `root` option for tests.

### Tables, routes, permissions, components and messages
- Tables: none. No database table, column, migration or SQL is added. This phase defines no table from `specs/context/decisions/shared-decisions.md`.
- Routes: none. No method, path, request field or answer field exists. Permission, scope, part owner and Kid rule are not applicable because no route is added.
- Components: none. No Svelte component changes and no message file under `app/frontend/src/lib/core/i18n/messages/` changes.
- Docs: `tokens/README.md` and `guides/tokens.md` use the token doc headings `When to use it`, `What it holds`, `Rules` and `Change it safely`. They state that `tokens.css` is the only token source and theme packs sit above it.

### Upstream files edited and release-move conflicts
No upstream file is edited. The exporter reads `app/frontend/src/lib/core/tokens.css` and writes only inside `design-system/`. On a move to a newer release, a changed `tokens.css` makes `--check` exit 1 with the changed tokens. Run `--apply`, update the guide when a rule changes, and commit all in one change. A new selector block makes the script fail and name it, so the context table is updated before release. Review note 002 keeps `package.json` and `docs/dev` untouched.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup checks the source counts and phase 002 scaffold. Implementation writes the exporter, tests, generated `tokens.json` and two token documents. Verification runs `node --test`, `--check`, `--diff`, the guide term check and the code skill pointer update.

The last task, T010, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a path without spaces.

1. `node --test design-system/scripts/test_tokens_export.mjs` exits 0. Do not match on the report text: Node 26 prints `ℹ fail 0`, not `# fail 0`.
2. `node design-system/scripts/tokens-export.mjs --check` prints `tokens check: ok (186 tokens, 362 declarations)`.
3. `node design-system/scripts/tokens-export.mjs --diff` prints `tokens diff: no changes`.

The test file uses `mkdtemp` under `os.tmpdir()` for changed CSS copies and never writes into the source tree. It asserts `--bg` light `#ffffff` and dark `#0b0b0c`, `--on-accent` light `#ffffff`, dark `#000000` and system dark `#fff` from the base fallback. The base value is the last one in `:root`, at `tokens.css` line 691, `--glow` override `1`, `--focus-ring` classic override `0 0 #0000`, and `--ease-spring` override context `supportsLinear`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Node.js 20 or newer for `node --test`, `fs/promises`, `os` and `path`. Phase 002 provides `design-system/`. No npm package is added. The sync task edits `fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`, owned by topic 001 phase 004.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: `--check` disagrees with `tokens.css`, the tests fail, or the token guide is rejected. Revert the single phase commit. This deletes the exporter, test, generated `tokens.json` and `guides/tokens.md` and restores `tokens/README.md` to the phase 002 starter. The code skill file is part of the same commit. No app file, database, route, screen or message changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

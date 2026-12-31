---
title: "Implementation Plan: Phase 7: frontend-recipes"
description: "Add seven core frontend recipes with exact modules, index exports, message files, shared components, state hooks, tests and design system update rules."
trigger_phrases:
  - "holyarrs frontend recipes plan"
  - "holyarrs add a page module messages plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: frontend-recipes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown recipes in the private HolyArrs code skill, Svelte 5 and TypeScript 6 source read only |
| **Framework** | sk-doc skill package with the sk-code hub |
| **Storage** | Files under `sk-code--holyarrs/references/recipes/frontend` reached through `.skilled/skills/local-sk-code--holyarrs` |
| **Testing** | Skill contract check, private surface probes and `rg` checks |

### Overview
Add 7 core frontend recipes under `sk-code--holyarrs/references/recipes/frontend` and route their prompts from `ROUTER.md`. Each recipe names the exact module folder, `index.ts` export, message file, shared part, state pattern and test command. This phase adds no app file, table, route or screen.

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
- [ ] `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other: copy-ready frontend recipe pack

### Key Components
- **Source tags**: Every citation in these files uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, with the full path from the root of the repository. A short path such as `allow.go:13-41` is not enough, because the checker of phase 010 reads only the tags and fails a file that has none.
- **`references/recipes/frontend/add-a-page.md`**: thin page at `app/frontend/src/routes/<page>/+page.svelte` with optional `+page.ts` redirects, imports only through `#lib/<module>/index.ts`, an entry in `ROUTES` in `app/frontend/src/structure-graph.ts` so shared parts count the right module, a menu entry in `app/frontend/src/routes/(frame)/nav.ts` with its update of `nav.test.ts` when the page gets one, a screen owner row set in `app/backend/internal/core/parts/table_fork.go` and checked with `go test ./app/backend/internal/core/parts`, four states for what it loads (loading, empty, error with a way to try again, and content), a title for the page and focus that returns to the control that opened a sheet, a phone audit entry in `app/tests/whole-app/phone-audit.spec.ts`, and text in `app/frontend/src/lib/core/i18n/messages/en/<module>.json`.
- **`references/recipes/frontend/add-a-module.md`**: folder `app/frontend/src/lib/<module>/` with `index.ts`, a row in `LAYER` in `structure-graph.ts` from 1 to 9, a `routeModule` mapping when pages exist, no edit to `eslint.config.js` (it reads the module folders itself, line 13), `app/tests/<module>/` when browser tests exist, and `messages/en/<module>.json`. The module imports only lower-numbered modules through their `index.ts`. `lib/core` imports no module and stays within the 41 code file cap with only `i18n` and `trailer` subfolders. `lib/ui` imports only `lib/core`.
- **`references/recipes/frontend/add-messages.md`**: dotted namespaced key in `messages/en/<module>.json`, `t` with `{name}` fills, `Words` for marked-up lines, `tn` and `pluralKey` and `pluralOr` for counts, `ltr` for left-to-right text in right-to-left lines, `node scripts/page-words.mjs`, `node scripts/check-words.mjs`, `node scripts/check-lang.mjs <lang>`, `node scripts/pack-lang.mjs` and `node scripts/server-words.mjs` with its `--check` run in `server-words.test.ts`.
- **`references/recipes/frontend/add-state.md`**: exported `$state` record plus mutator functions like `app/frontend/src/lib/downloads/active.svelte.ts` or a `createX()` factory closing over local `$state` like `createToasts` in `app/frontend/src/lib/core/toasts.svelte.ts`. Person-bound state registers an `onSignedOut` cleanup from `session.svelte.ts`. Permission checks use `session.can(p)` and `session.s.role`. Server data is read again after a write or a live event, so a second tab does not keep an old answer. A failed write puts the old value back and shows a toast. Reactive sets use `SvelteSet` from `svelte/reactivity`. No `$app/stores`, `svelte/store` or `export let`. Vitest builds factories in node with `vi.fn()` fakes as in `app/frontend/src/lib/core/stores.test.ts`.
- **`references/recipes/frontend/change-token-or-rtl.md`**: tokens in `app/frontend/src/lib/core/tokens.css`, shared styles in `app/frontend/src/app.css`, logical properties first such as `margin-inline-start`, `inset-inline-start`, `inset-inline-end` and `text-align: start`, `--dir` at 1 and -1 for `[dir='rtl']`, `:global([dir='rtl'])` only where needed, `--tap: 44px`, light and dark checks, a manual `dir='rtl'` Playwright check with `noSidewaysScroll`, and the joint update of `design-system/` plus `node design-system/scripts/check.mjs` from the repository root.
- **`references/recipes/frontend/add-ui-part.md`**: PascalCase `app/frontend/src/lib/ui/<Part>.svelte` only when two or more modules use it by `app/frontend/src/lib/ui/ui-usage.test.ts`, otherwise inside the owning module. Typed `Props`, `$props()`, snippets with `{@render children()}`, `$bindable` and `$props.id()`. Reuse `Button` (defaults `type = 'button'` and sets `aria-busy`), `Sheet` (binds `open` and derives its title id), `PageHeader`, `EmptyState`, `Field`, `SettingsCard` and `Badge` where they fit. Update the design system manifest, part README and `node design-system/scripts/check.mjs`.
- **`references/recipes/frontend/add-test.md`**: Vitest file beside its file as `name.test.ts` in node, Playwright spec under `app/tests/<module>/`, an explicit project with `testMatch` in `app/frontend/playwright.config.ts`, fake services under `app/tests/fakes`, helpers `owner`, `signIn`, `axe` and `noSidewaysScroll`, phone audit entry, build web first, run `npm --prefix app/frontend run e2e -- --project=<area>` and `npm --prefix app/frontend run test:e2e:phone-audit`, and use a clone path without spaces because of the review correction on `precompress.mjs` and `server-words.mjs`.
- **`ROUTER.md`**: version `1.0.5.0`. Intent `FRONTEND_RECIPE` maps to the seven files.
- **`changelog/v0.1.5.0.md`**: short record of the phase additions.

### Data Flow
A builder prompt enters `ROUTER.md`, loads one recipe, replaces the example path or key with the feature names, edits the listed upstream files, then runs the recipe's check commands. A screen or shared rule change also updates `design-system/` and the code skill in the same piece of work. Phase 010 later checks the source citations in each recipe.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 002 scaffold and the frontend rules. Implementation writes the seven recipes, edits `ROUTER.md` and adds the changelog entry. Verification runs the skill contract check, the private surface probes and the required `rg` checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/frontend/*.md`. It prints no lines.

Run these commands from the repository root. The symlink `.skilled/skills/local-sk-code--holyarrs` must point at `sk-code--holyarrs`.

1. `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok` and exits 0.
2. `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`.
3. `rg -n "index.ts|messages/en|playwright|structure-graph" .skilled/skills/local-sk-code--holyarrs/references/recipes/frontend/*.md` finds all four terms in the recipe files.

### Recipe Contracts

Tables added by this phase: none. Routes added by this phase: none. Screens added by this phase: none. Component names: `Button`, `Sheet`, `Menu`, `PageHeader`, `EmptyState`, `Field`, `SettingsCard`, `Badge`, `PosterCard`, `SegmentedControl`, `ProgressBar` and `Words`. Message files: `app/frontend/src/lib/core/i18n/messages/en/<module>.json` for each module and `messages/en/server-lines.json` for server-sent lines.

#### Upstream files and release moves

This phase itself edits no file of HolyArrs. The recipes name the upstream files a builder edits when applying them: `app/frontend/src/routes/<page>/+page.svelte` and `+page.ts`, `app/frontend/src/lib/<module>/index.ts` and module parts, `app/frontend/src/lib/core/i18n/messages/en/<module>.json`, `app/frontend/src/lib/core/i18n/messages/en/server-lines.json`, `app/frontend/src/lib/core/tokens.css`, `app/frontend/src/app.css`, `app/frontend/src/structure-graph.ts`, `app/frontend/src/lib/ui/<Part>.svelte`, `app/frontend/playwright.config.ts`, `app/tests/<module>/*.spec.ts`, `app/tests/whole-app/phone-audit.spec.ts`, `app/tests/fakes/`, the fork file `app/backend/internal/core/parts/table_fork.go` and `design-system/`. The design system folder sits inside `design-system/` and uses `node design-system/scripts/check.mjs` from the repository root. It edits no upstream `package.json` or `docs/dev` file.

On a move to a newer release, `fork/repin.sh` aborts and restores the old state on conflict and prints the conflicted files. The hand path is `git rebase --onto <new> <old> sofa-time` at `fork/repin.sh:45`. Keep new upstream code and re-apply small edits to shared files such as `structure-graph.ts`, `playwright.config.ts` and `phone-audit.spec.ts`, or put new code in a new module file. Never hand-merge `openapi.json`, route and migration snapshots, `docs/dev/api-routes.md` or `server-lines.json`. Regenerate them, run `node design-system/scripts/check.mjs` from the repository root, then run `npm --prefix app/frontend run check`, `lint`, `test`, `npm --prefix app/frontend run e2e -- --project=<area>` and `make test`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/004-frontend-references` for the cited frontend rules.
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, `ROUTER.md`, `changelog/` and the `.skilled/skills/local-sk-code--holyarrs` link.
- `specs/002-holyarrs-design-system` for `design-system/` and `node design-system/scripts/check.mjs`.
- `specs/context/decisions/review-notes.md` for the design system folder path and the joint update rule.
- `bash`, `node`, `python3` and `rg` as the tools that run the Verify lines.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a recipe names a wrong path, component, message file or command that fails a Verify line or the skill contract check. Revert the phase commit with `git revert <commit>`. That removes the seven recipe files and `changelog/v0.1.5.0.md` and restores `ROUTER.md`. No app file and no database changes exist in this phase, so no data rollback is needed.
<!-- /ANCHOR:rollback -->

---

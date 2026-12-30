---
title: "Implementation Plan: Phase 4: frontend-references"
description: "Write seven cited frontend reference files for HolyArrs 1.4.26, route them from the private skill router, record the design system sync rule and add the changelog entry."
trigger_phrases:
  - "frontend references plan"
  - "holyarrs frontend references plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: frontend-references

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown reference docs and a Python router block |
| **Framework** | Standalone class-S sk-code surface built in phase 002 |
| **Storage** | None. Reference files only |
| **Testing** | Skill contract check, private surface probes and citation searches with `rg` |

### Overview
Write seven frontend reference files under `fork/sk-code--holyarrs/references/frontend/`. Each gives short rules with exact HolyArrs paths and line ranges for release 1.4.26. Add the frontend intent to `ROUTER.md`, record the design system and code skill sync rule, and prove the result with the skill contract check and the private surface probes.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 002 scaffold exists and its skill contract check passes
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0
- [ ] `rg -q "structure-graph|page-words|pack-lang|tokens.css" .skilled/skills/local-sk-code--holyarrs/references/frontend/*.md` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Read-only cited evidence base

### Key Components
- **Source tags**: Every citation in these files uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, with the full path from the root of the repository. A short path such as `allow.go:13-41` is not enough, because the checker of phase 010 reads only the tags and fails a file that has none.
- **`references/frontend/architecture-and-modules.md`**: States the SvelteKit SPA setup with `ssr=false` and `prerender=false` in `src/routes/+layout.ts:1-3`, Svelte 5 runes and SvelteKit 3 with package versions in `app/frontend/package.json:24-33`. Cites the folder map in `docs/dev/architecture.md:31-34`, the frontend `LAYER` map in `src/structure-graph.ts:10-33`, the `index.ts` border and page import rule in `src/lib/core/structure.test.ts:65-93` and `eslint.config.js:14-24`, and the `lib/ui` two-module user rule in `src/lib/ui/ui-usage.test.ts:4-16`. States the `lib/core` cap of 41 code files with only `i18n` and `trailer` subfolders from `src/lib/core/structure.test.ts:4-20`, the naming and flat checks from the same test, the route-local test folders `routes/(home)/`, `routes/(frame)/` and `routes/settings/(home)/`, and the `routeModule` mapping in `src/structure-graph.ts:79-108`.
- **`references/frontend/state-and-runes.md`**: States Svelte 5 runes, no `$app/stores`, `svelte/store` or `export let` in `src`, and `SvelteSet` from `svelte/reactivity` as in `src/lib/discover/CalListRows.svelte:14`. Cites exported `$state` records with mutator functions in `src/lib/downloads/active.svelte.ts:7-26`, the `createX` factory shape in `src/lib/core/toasts.svelte.ts:41-42`, Vitest factories with `vi.fn()` in `src/lib/core/stores.test.ts:2-9`, session state in `src/lib/core/session.svelte.ts:11-14`, `can` at `:432-438`, `onSignedOut` at `:499`, and typed props, `$derived`, `Snippet` children, `$bindable` and `$props.id()` from `src/lib/ui/Button.svelte:8-33` and `src/lib/ui/Sheet.svelte:34-71`.
- **`references/frontend/routes-and-guards.md`**: Cites the thin page layout and module imports through `#lib/<module>/index.ts` in `src/routes/+layout.svelte:26-36`, permission mapping in `+layout.svelte:88-97`, redirects in `+page.ts` using `src/routes/account/+page.ts:4-8` as the example, `$derived` checks from `session.can` and role in `src/routes/requests/+page.svelte:37`, navigation entries in `src/routes/(frame)/nav.ts:98-114`, settings sections in `src/lib/core/settings.ts:73-93`, and the rule that no guard hook exists. Says that each new `+page.svelte` also needs a screen owner (`screenOwners` in `app/backend/internal/core/parts`, checked by `TestEveryScreenHasAPart`) and points to `app/tests/whole-app/phone-audit.spec.ts:13-81` for page coverage. `ROUTES` in `structure-graph.ts:79-108` only counts which modules use a shared part.
- **`references/frontend/i18n-and-messages.md`**: Cites one English JSON file per module under `src/lib/core/i18n/messages/en/`, merged with `import.meta.glob` in `src/lib/core/i18n/i18n.svelte.ts:119-173`. Records 62 message files and 15,591 keys, counted with `find app/frontend/src/lib/core/i18n/messages/en -name '*.json' | wc -l` and `jq -s 'add | length' app/frontend/src/lib/core/i18n/messages/en/*.json`. Cites dotted namespaced keys, `t`, `tn`, `pluralKey`, `pluralOr` and `ltr` in `i18n.svelte.ts:119-173`, `Words.svelte:1-24`, the missing-key test in `i18n.test.ts:35-43`, `page-words.mjs:2-135`, `page-words.test.ts:6-13`, `pack-lang.mjs:29-61`, `check-words.mjs:1-55`, `check-lang.mjs:1-18`, `server-words.mjs:1-6`, `server-words.test.ts:305-311`, and the external packs in `HolyArrs/HolyArrs-Languages` that must publish before a release per `AGENTS.md:15-17`.
- **`references/frontend/ui-tokens-rtl-a11y.md`**: Cites `src/lib/core/tokens.css:1-125` for type, 4px space grid, radius, `--tap: 44px`, motion durations and light and dark colours, and `src/lib/core/tokens.css:154-280` for the light and dark colours under `data-theme`, `src/app.css:1-12` for the import rule and `--dir`, `src/app.css:136-162` for the shared `.sr-only` and focus ring. States logical properties first with `--dir` and `:global([dir='rtl'])` only where needed, citing `src/lib/ui/ProgressBar.svelte:35` and `src/routes/(frame)/settings-content.css:47-48`. Cites `app/tests/helpers/axe.ts:15-31` for WCAG 2.2 A and AA serious and critical failures and `helpers.ts:334-335` for `noSidewaysScroll`. Cites the RTL checks in `settings-layout.spec.ts:147-157` and `pick-rules-tags.spec.ts:48-58` and says new pages need their own RTL and phone checks. Names `design-system/` as the companion design folder owned by `specs/002-holyarrs-design-system` and states the sync rule.
- **`references/frontend/testing-and-checks.md`**: Cites package scripts in `app/frontend/package.json:8-16`, `dev`, `build`, `check`, `lint`, `test`, `e2e` and `test:e2e:phone-audit`. Records 514 Vitest files and 111 Playwright specs, counted with `find app/frontend/src -name '*.test.ts' | wc -l` and `find app/tests -name '*.spec.ts' | wc -l`. Cites `vite.config.ts:42-43`, `playwright.config.ts:10-42` for `testDir`, workers 1, retries 0, the `setup` dependency and explicit project `testMatch`, and `phone-audit.spec.ts:13-59` with its coverage test at lines 70-81. Says that CI runs none of these checks (`docs/dev/testing.md`), so the builder runs them. States that `npm run e2e` does not pick up an unregistered spec, that the phone audit fails until a new page is in `pages` or `notAudited`, that the web build runs before Go tests and browser tests because they read `dist`, and that review note General warns the web build fails on a path with a space in `app/frontend/scripts/precompress.mjs:10` and the server-words check, so build from a clone path with no spaces.
- **`references/frontend/traps-and-release-moves.md`**: Lists the traps: `lib/core` full at 41 code files with only `i18n` and `trailer` subfolders, route tests outside the three allowed folders, visible English in non-test source fails `page-words`, missing English keys fail `i18n.test.ts`, packs are key-list specific, `check-words` checks `backdrop-filter` order, new Playwright specs need explicit `testMatch`, no guard hook exists, old store syntax is absent, CSS uses logical properties and `--dir`, and `lib/ui` needs two module users. Records the sync rule: "When a screen or shared rule changes, update `design-system/` and `fork/sk-code--holyarrs/` in the same piece of work." Records the release move steps from `fork/repin.sh:1-50` and `fork/README.md:5-24`: `fork/repin.sh` works on branch `sofa-time`, refuses a dirty tree or a non-descendant release, aborts and restores old state on conflict, and never pushes. After a move, reopen changed files and refresh citations, counts and page lists, bump the changelog, and rerun the skill contract check and the phase 010 citation checker.
- **`ROUTER.md`**: Adds a `FRONTEND` intent with keywords such as svelte, sveltekit, runes, frontend, i18n, messages, tokens, rtl, accessibility, playwright, phone audit and page. Its `RESOURCE_MAP` maps the intent to all seven files. Keeps the backend intent, guarded functions, `UNKNOWN_FALLBACK` and the `MACHINE ROUTER` section last. Bumps the router version to `1.0.2.0`.
- **`changelog/v0.1.2.0.md`**: Lists the seven new frontend references, the design system sync rule, the router update and the test commands.

**Data contract**: Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid account rule: none. New component names: none. New message files: none. The docs cite existing parts such as `Button`, `Sheet`, `Menu`, `Words`, `PosterCard`, `ProgressBar` and `SegmentedControl`, and existing message files under `src/lib/core/i18n/messages/en/` with `server-lines.json`, but this phase creates or edits no component or message file. It defines no table and no route from `specs/context/decisions/shared-decisions.md`.

**Upstream files edited**: none. Every file sits under `fork/sk-code--holyarrs/`, outside the folders of HolyArrs. A move to a newer release with `fork/repin.sh` has no conflict on these files. If a repin moves cited lines, changes message counts, adds a page or changes a test project, reopen the cited file, correct the path, line range or count, and rerun the skill contract check and citation checks. Do not hand-merge generated files such as `openapi.json` or route snapshots.

### Data Flow
A builder sends a frontend prompt. The router scores the `FRONTEND` intent and loads the matching reference files from `references/frontend/`. Each file points to a source path from the root of the repository and a line range for release 1.4.26. A visible or shared rule change updates the design system folder and this skill in the same commit. A release move refreshes citations, counts and page lists.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup checks the phase 002 scaffold and measures the frontend counts. Implementation writes the seven reference files, adds the sync rule to the traps file, updates `ROUTER.md` and adds the changelog entry. Verification runs the skill contract check, the private surface probes, the citation search and the wording checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/frontend/*.md`. It prints no lines.

Run these commands from the root of the repository. All must pass.

```bash
rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
rg -n "structure-graph|page-words|pack-lang|tokens.css" .skilled/skills/local-sk-code--holyarrs/references/frontend/*.md
```

Expected results: the skill contract check prints `ok`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line with labels holding HOLYARRS and an empty `missing` list. The citation search prints matching lines across the frontend files, and every path in a Sources section exists from the root of the repository. Also check for no em dash with `rg -n '\x{2014}' fork/sk-code--holyarrs/references/frontend/*.md` and expect no lines. Reopen each cited file before claiming line ranges and counts are current.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phase 002 scaffold in `specs/001-holyarrs-code-skill/002-scaffold-surface-detection`. The design system topic `specs/002-holyarrs-design-system` owns `design-system/`, which the sync rule names. It is not a prerequisite of this phase. The read-only HolyArrs source at release 1.4.26, Python 3, Node.js, bash and `rg`. No new package is installed. No app table, route or screen is created.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the skill contract check fails, a private surface probe fails, or a citation path, line range or count cannot be confirmed from the root of the repository.

Revert the phase commit with `git revert <commit>`. That deletes the seven `references/frontend/*.md` files and `changelog/v0.1.2.0.md` and restores `ROUTER.md` to version `1.0.1.0`. No database, table, route, screen, component or message file changes, and no design system file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

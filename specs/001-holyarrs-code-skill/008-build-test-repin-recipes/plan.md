---
title: "Implementation Plan: Phase 8: build-test-repin-recipes"
description: "Write four cited recipes for strings, pages with browser tests, held-back features and release moves, then route them from ROUTER.md and prove them with the skill contract check and private surface probes."
trigger_phrases:
  - "build test repin recipes plan"
  - "holyarrs build test repin recipes plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 8: build-test-repin-recipes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown recipes with CommonJS Node commands and Go test commands |
| **Framework** | Standalone class-S sk-code surface built in phase 002 |
| **Storage** | None. Skill files under `sk-code--holyarrs/` only |
| **Testing** | Skill contract check, private surface probes and `rg` checks on the recipes |

### Overview
Write four recipe files under `sk-code--holyarrs/references/recipes/` for the recurring build, test and release tasks. Each recipe cites the read-only HolyArrs files and lines it depends on at release 1.4.26. Add the matching intents to `ROUTER.md` and prove the package with the skill contract check and the private surface probes.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 005 references exist and their skill contract check passes
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0
- [ ] `rg -n "server-words|page-words|held_features|repin.sh" .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md` prints matching lines from all four recipes
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Task recipe guidance in a standalone skill

### Key Components
- **Source tags**: Every citation in these files uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, with the full path from the root of the repository. A short path such as `allow.go:13-41` is not enough, because the checker of phase 010 reads only the tags and fails a file that has none.
- **`references/recipes/add-strings.md`**: Gives the steps for a new visible string. Cites the English message folder `app/frontend/src/lib/core/i18n/messages/en/`, the single-file-per-module merge in `app/frontend/src/lib/core/i18n/i18n.svelte.ts:121-173`, and `t`, `tn`, `pluralKey`, `pluralOr`, `Words.svelte:1-24` and `ltr()`. Names `i18n.test.ts:35-43` for missing literal keys, `scripts/page-words.mjs:1-50` for visible English in non-test source, `scripts/check-words.mjs:1-56` for banned words and `backdrop-filter` order, `scripts/pack-lang.mjs:1-62` for the `fit` hash and `lang-out/` plus `src/lib/core/i18n/packs/fit.json`, `scripts/check-lang.mjs:1-18` for one language, and `scripts/server-words.mjs:1-20` for `messages/en/server-lines.json` and the `--check` run. Says other language packs live in `HolyArrs/HolyArrs-Languages` and must be published before a release, per `AGENTS.md:15` and `:17`. Gives the commands from `app/frontend/package.json:8-16` and `AGENTS.md:40-49`, including `npm --prefix app/frontend run test` and `npm --prefix app/frontend run build`.
- **`references/recipes/add-a-page-and-test.md`**: Gives the steps for a new page and its tests. Cites the thin pages in `app/frontend/src/routes/<page>/` and the module import through `#lib/<module>/index.ts` from `docs/dev/architecture.md:31-34`, `structure-graph.ts:9-33` and `lib/core/structure.test.ts:4-20`. Names the message file under `messages/en/`, the `ROUTES` row in `app/frontend/src/structure-graph.ts:79-108`, a menu entry in `app/frontend/src/routes/(frame)/nav.ts` with its update of `nav.test.ts` when the page gets one, the screen owner row in the one fork parts file `core/parts/table_fork.go` checked with `go test ./app/backend/internal/core/parts`, the explicit `testMatch` project entry in `app/frontend/playwright.config.ts:38-43`, the `pages` and `notAudited` coverage lists in `app/tests/whole-app/phone-audit.spec.ts:14-59` and the coverage test at `:70-81`, and `axe` and `noSidewaysScroll` from `app/tests/helpers/axe.ts:15-31` and `helpers.ts:334-335`. States that every screen works in light and dark, on desktop and phone and right to left, as section 3 of `specs/context/decisions/shared-decisions.md` says. Gives `npm --prefix app/frontend run check`, `lint`, `test`, `e2e -- --project=<area>` and `test:e2e:phone-audit` from `app/frontend/package.json:11-16` and `docs/dev/testing.md:16-86`. States the review correction from `specs/context/decisions/review-notes.md:9`: build and test from a clone whose path has no spaces because `scripts/precompress.mjs:10` and the `server-words` check fail on an encoded path.
- **`references/recipes/add-a-held-back-feature.md`**: Gives the steps for a switch-only feature. Cites the seven switch constants and `RegisterHeldFeatures` in `app/backend/internal/core/startup/held_features.go:7-26`, `RegisterFeature` and `FeatureOn` with the comma-separated `HOLYARRS_FLAGS` check in `core/startup/feature.go:15-41`, and `FeaturesOff` at `:43-53`. Shows the route guard pattern `if startup.FeatureOn(startup.AIApps)` in `internal/accounts/routes.go:48-50` and states that routes do not exist and pages hide while the switch is off, from `docs/dev/setup.md:79-87`. Says that a new switch needs both its constant and its name in the list inside `RegisterHeldFeatures`, or the web app is never told that it is off, and that the web side hides it with `feature` on a settings row or with `session.held(name)`, which is true while the feature is off. Names `TestHeldFeaturesAreOffByDefault` in `core/startup/held_features_test.go:8-19` and the enable command `HOLYARRS_FLAGS=ai_apps,go_back ./bin/holyarrs -config ./config` at `docs/dev/setup.md:83-85`. Notes that a new screen or job also needs its part owner, set from the topic's `init()` in the one fork parts file `core/parts/table_fork.go` because `core/parts/table.go` is at the 800 line cap, and a new job kind, loop or stage needs a part row there. A new job kind also needs a pool in `core/jobs/pools.go`. A new route goes into `accounts/plugin_scopes.json`.
- **`references/recipes/move-to-a-newer-release.md`**: Gives the steps for a release move. Cites `fork/repin.sh:1-50`: the repo comes from `HOLYARRS_FORK` or the default path in the script, branch `sofa-time` at `:10`, the fetch from a remote named `upstream` at `:20` that every command except `undo` needs (the public repository, only for fetching, with pushing switched off; a work copy without it says so and stops), `status` at `:22-26`, `undo` with the new-commit refusal at `:27-32`, the dirty and branch checks at `:15-18`, the descendant check at `:38`, the `git rebase --onto` call with `git rebase --abort` and conflicted file list at `:41-45`, and `refs/repin/before` and `refs/repin/after` at `:47`. States that the script never pushes and that a real move is a git write done by the owner, per `fork/README.md:5-24`. Lists the post-move checks: upstream migration numbers cannot collide with ours, because our files stand in `migrations/fork/` with their own bookkeeping table, but the fork series must still run after the new main series, generated files are regenerated and not hand-merged, and the skill citations and changelog are refreshed. Names the generated-file commands from `docs/dev/testing.md:16-111`, `Makefile:7-15` and `AGENTS.md:37-50`, including `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs`, `go run ./app/backend/tools/apidoc` and `node scripts/server-words.mjs`.
- **`ROUTER.md`**: Adds the intents `STRINGS`, `PAGE_TEST` and `HELD_FEATURE` and adds the release move recipe to `REPIN`. Their `RESOURCE_MAP` rows point to the four recipes. Keeps `discover_markdown_resources`, `_guard_in_skill`, `UNKNOWN_FALLBACK` and the `MACHINE ROUTER` section last. Bumps the router version to `1.0.6.0`.
- **`changelog/v0.1.6.0.md`**: Records the four recipes, the router update and the check commands, in the changelog shape used by the skill.

**Design system sync rule**: `references/recipes/add-a-page-and-test.md` states that a change to a screen or a rule updates `design-system/` and this code skill in the same piece of work, then runs `node design-system/scripts/check.mjs` from the repository root. That folder and command belong to `specs/002-holyarrs-design-system`.

**Data contract**: Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid account rule: none. Component names: none. Message files: none. This phase defines no app table and no table given to another feature by `specs/context/decisions/shared-decisions.md`. The recipes name existing app files and route, message and component patterns only as read-only facts with citations.

**Upstream files edited**: none. Every created or edited file lives under `sk-code--holyarrs/`, outside the folders of HolyArrs. A move to a newer release with `fork/repin.sh` therefore never conflicts on these files. A conflict on an upstream file named by a recipe stops the move and puts the fork back as `fork/repin.sh:41-45` says. Solve it by hand on a scratch clone or let the owner resolve it. Then reopen the cited upstream files, correct paths, line ranges and command text, bump the skill changelog and rerun the skill contract check and citation checker. Never hand-merge generated files.

### Data Flow
A builder asks a strings, page, held-back feature or release-move question. `ROUTER.md` scores the matching intent and loads one recipe. The recipe lists the HolyArrs files to open, the edits to make and the commands to run. A release move changes upstream line numbers, so the owner refreshes the recipe citations and the skill changelog after the move.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 005 references and reads the upstream command files. Implementation writes the four recipes, adds the sync rule to the page recipe, updates `ROUTER.md` and writes the changelog entry. Verification runs the skill contract check, the private surface probes, the recipe search and the wording checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/*.md`. It prints no lines.

Run these commands from the root of the repository. All must pass.

```bash
rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
rg -n "server-words|page-words|held_features|repin.sh" .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md
rg -n "add-strings.md|add-a-page-and-test.md|add-a-held-back-feature.md|move-to-a-newer-release.md" .skilled/skills/local-sk-code--holyarrs/ROUTER.md
```

Expected results: the skill contract check prints `ok`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line with labels holding HOLYARRS and an empty `missing` list. The recipe search prints matching lines from all four recipe files. The router search prints rows for all four recipe paths. Also check for no em dash with `rg -n '\x{2014}' sk-code--holyarrs/references/recipes/*.md sk-code--holyarrs/ROUTER.md sk-code--holyarrs/changelog/v0.1.6.0.md` and expect no lines. Reopen each cited upstream file before claiming line ranges are current.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phase 005 build, test and repin references in `specs/001-holyarrs-code-skill/005-build-test-repin-references`, and the earlier scaffold and recipe phases in `specs/001-holyarrs-code-skill`. The design system folder and its check command from `specs/002-holyarrs-design-system`. The read-only HolyArrs source at release 1.4.26, Node.js, Python 3, bash and `rg`. No new package is installed. No dependency on another feature topic is added. The joint feature tables from `specs/context/decisions/shared-decisions.md` stay outside this phase.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the skill contract check fails, a private surface probe fails, a recipe names a missing upstream path, or a command in a recipe does not match the cited file.

Revert the phase commit with `git revert <commit>`. That deletes the four recipe files and `changelog/v0.1.6.0.md` and restores `ROUTER.md` to version `1.0.5.0`. No database, table, route, screen or upstream file changes, so no data restore is needed. If a release move changed upstream line numbers during the work, refresh the skill files again against the new release.
<!-- /ANCHOR:rollback -->

---

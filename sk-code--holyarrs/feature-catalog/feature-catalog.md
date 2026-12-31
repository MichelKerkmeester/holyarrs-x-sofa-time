---
title: "sk-code-holyarrs: Feature Catalog"
description: "Current-state inventory of the HolyArrs code skill: intent routing, surface detection, the reference sets, the recipes, the checks, the checklists and the templates."
trigger_phrases:
  - "sk-code-holyarrs feature catalog"
  - "holyarrs code skill capabilities"
  - "feature catalog"
last_updated: "2026-12-30"
version: 1.0.0.0
---

# sk-code-holyarrs: Feature Catalog

This document is the current feature inventory for the `sk-code-holyarrs` skill. It covers the intent routing that picks the files a request loads, the two probes that detect HolyArrs work, the reference sets that hold the rules, the recipes that give copy-ready steps, the citation and wording checks, the change checklists and the copy-ready templates. The root catalog summarizes each capability area and points to the per-feature files that carry the implementation and validation anchors. The manual scenarios that try each feature stand in the [manual testing playbook](../manual-testing-playbook/manual-testing-playbook.md).

---

## 1. OVERVIEW

Use this catalog as the canonical inventory for the live `sk-code-holyarrs` feature surface. The numbered sections below group the skill by capability area, so a reader can move from a top-level summary into a per-feature file without losing implementation or validation context. Every entry names the scenario that tries the feature, or says why none does. The catalog describes what the skill does today and holds no plan.

---

## 2. ROUTING

### Intent routing and resource selection

#### Description

ROUTER.md maps each request intent to the skill-local files it loads, scores the intent keywords, and answers UNKNOWN_FALLBACK with a checklist when no intent matches.

#### Current Reality

The router holds eighteen intents. Recipe intents weigh more than reference intents, the specific intents win ties, and no resource loads before an intent selects it. The guarded pseudocode keeps every load inside the skill folder and refuses non-markdown paths.

#### Source Files

See [`routing/intent-routing.md`](routing/intent-routing.md) for full implementation and test file listings.

---

### HOLYARRS surface detection

#### Description

The workspace probe reads the surface_detection markers in graph-metadata.json and prints HOLYARRS when the project holds a marked path or file, and null when it holds none.

#### Current Reality

The probe reads only its own metadata and no file text. It refuses to run without SKILLED_ROOT and prints null for a project that holds no marker, so another workspace never routes here by accident.

#### Source Files

See [`routing/surface-detection.md`](routing/surface-detection.md) for full implementation and test file listings.

---

### File label regression probe

#### Description

The file label probe checks the files named in the fileLabels block of graph-metadata.json and prints one JSON line per file with its labels and its missing list.

#### Current Reality

The block names app/frontend/package.json with the required label HOLYARRS. The probe prints one JSON line per named file and puts a missing required label in the missing list instead of passing silently.

#### Source Files

See [`routing/file-label-probe.md`](routing/file-label-probe.md) for full implementation and test file listings.

---

## 3. REFERENCE LIBRARY

### Backend reference set

#### Description

Eight reference files hold the backend rules for modules and borders, store and SQL, migrations and snapshots, routes and scopes, jobs and events, accounts and Kids, outbound calls, and tests with structure checks.

#### Current Reality

The BACKEND intent loads all eight files. Every file carries source tags, and the citation checker fails when a tag names a missing file or a line beyond the end.

#### Source Files

See [`references/backend-references.md`](references/backend-references.md) for full implementation and test file listings.

---

### Frontend reference set

#### Description

Seven reference files under references/frontend/ hold the frontend rules for architecture and modules, state and runes, routes and guards, messages, tokens with right-to-left and accessibility, testing, and traps after a release move.

#### Current Reality

The FRONTEND intent loads all seven files. The frontend recipes link back to them for the rules behind their steps.

#### Source Files

See [`references/frontend-references.md`](references/frontend-references.md) for full implementation and test file listings.

---

### Build and test reference set

#### Description

Five reference files hold the rules for building and running, testing, structure checks, browser tests, and the generated files with the command that remakes each one.

#### Current Reality

The BUILD_TEST intent loads all five files. The generated files reference lists each generated file with its command, so a generated file is never edited by hand.

#### Source Files

See [`references/build-test-references.md`](references/build-test-references.md) for full implementation and test file listings.

---

### Repin and setup reference set

#### Description

Three reference files hold the rules for release moves, the backend after a release move, and the private surface setup with its local link.

#### Current Reality

The REPIN intent loads the two release move files with the release move recipe, and the PRIVATE_SURFACE intent loads the setup file on its own. A real move is a git write that the owner runs.

#### Source Files

See [`references/repin-and-setup-references.md`](references/repin-and-setup-references.md) for full implementation and test file listings.

---

## 4. RECIPES

### Backend change recipes

#### Description

Six copy-ready recipes cover one backend job each: a table with its migration, a route with its permission, a job kind, an event, an outbound call, and a Kid check.

#### Current Reality

The BACKEND_RECIPE intent loads the eight backend references with all six recipes. Each recipe carries source tags and a worked example with made-up names, and the citation checker fails when a recipe file holds no tag.

#### Source Files

See [`recipes/backend-recipes.md`](recipes/backend-recipes.md) for full implementation and test file listings.

---

### Frontend change recipes

#### Description

Seven copy-ready recipes under references/recipes/frontend/ cover a page, a module, messages, state, a test, a shared UI part, and a token or right-to-left change.

#### Current Reality

The FRONTEND_RECIPE intent loads the seven frontend references with all seven recipes. Each recipe links to the frontend references for the rules behind its steps.

#### Source Files

See [`recipes/frontend-recipes.md`](recipes/frontend-recipes.md) for full implementation and test file listings.

---

### Strings recipe

#### Description

The strings recipe gives copy-ready steps for a new visible string: the English message file, the helpers, the word checks, the server lines, and the language packs.

#### Current Reality

The STRINGS intent loads this one recipe. New app text goes into the English message files and not into the page itself.

#### Source Files

See [`recipes/strings-recipe.md`](recipes/strings-recipe.md) for full implementation and test file listings.

---

### Page and browser test recipe

#### Description

The page and test recipe gives copy-ready steps for a new route page with its browser test: the thin page, the message file, the route map, the screen owner row, the Playwright project, the phone audit, and the accessibility checks.

#### Current Reality

The PAGE_TEST intent loads this one recipe. A spec without a project entry is not picked up, so the project row stands in the steps.

#### Source Files

See [`recipes/page-and-test-recipe.md`](recipes/page-and-test-recipe.md) for full implementation and test file listings.

---

### Held-back feature recipe

#### Description

The held-back feature recipe gives copy-ready steps for a feature that ships switched off: the switch constant, the registry, the HOLYARRS_FLAGS check, the off-by-default behavior, and the default-off test.

#### Current Reality

The HELD_FEATURE intent loads this one recipe. A new switch needs both its constant and its name in the registry list, because without the name the web app is never told that the feature is off.

#### Source Files

See [`recipes/held-back-feature-recipe.md`](recipes/held-back-feature-recipe.md) for full implementation and test file listings.

---

### Release move recipe

#### Description

The release move recipe gives the owner copy-ready steps to move the fork to a newer release with fork/repin.sh: the upstream remote, status and undo, the abort on conflict, the migration number check, and the generated-file refresh.

#### Current Reality

The REPIN intent loads this recipe with the two release move references. The script refuses to move with uncommitted work, and undo works only before new commits exist.

#### Source Files

See [`recipes/release-move-recipe.md`](recipes/release-move-recipe.md) for full implementation and test file listings.

---

## 5. CHECKS

### Citation and wording checks

#### Description

The citation checker reads the source tags, the required topics, the banned words, and the em dashes in the skill docs, and its self-test runs ten fixed pass and fail cases in a temporary folder.

#### Current Reality

The FINAL_CHECK intent names the checker next to SKILL.md and README.md. The checker needs no dependency, writes no file, and a scan that read no tag at all cannot pass.

#### Source Files

See [`checks/citation-checks.md`](checks/citation-checks.md) for full implementation and test file listings.

---

### Change checklists

#### Description

Six short tick lists cover a backend change, a frontend change, frontend verify, build and test, a new feature, and a repin.

#### Current Reality

The CHECKLIST intent loads all six lists. The lists name the SQL and TypeScript templates that the router cannot load, because the guard loads markdown only.

#### Source Files

See [`checks/checklists.md`](checks/checklists.md) for full implementation and test file listings.

---

## 6. TEMPLATES

### Copy-ready templates

#### Description

Seven copy-ready shapes cover a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan, and a Playwright project row.

#### Current Reality

The TEMPLATE intent loads the five markdown shapes. The SQL and TypeScript shapes are named by the checklists that use them, and the example names in every shape are made up.

#### Source Files

See [`templates/copy-ready-templates.md`](templates/copy-ready-templates.md) for full implementation and test file listings.

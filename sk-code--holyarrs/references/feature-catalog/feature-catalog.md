---
title: "sk-code-holyarrs: Feature Catalog"
description: "Current-state inventory of the HolyArrs code skill: intent routing, surface detection, the reference sets, the recipes, the checks, the checklists and the templates."
last_updated: "2026-12-30"
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "sk-code-holyarrs feature catalog"
  - "holyarrs code skill capabilities"
  - "feature catalog"
---

# sk-code-holyarrs: Feature Catalog

## Overview

The sk-code-holyarrs skill holds the rules, recipes, checks and templates for changing HolyArrs, the self-hosted app for shows, movies and music. A coding agent loads it when a request names backend, frontend, build, test or release work on that app.

| Category | Features | Details |
|---|---|---|
| [Routing](#routing) | 3 | [features--routing-references-and-checks.md](features--routing-references-and-checks.md) |
| [Reference library](#reference-library) | 4 | [features--routing-references-and-checks.md](features--routing-references-and-checks.md) |
| [Recipes](#recipes) | 6 | [features--recipes-and-templates.md](features--recipes-and-templates.md) |
| [Checks](#checks) | 2 | [features--routing-references-and-checks.md](features--routing-references-and-checks.md) |
| [Templates](#templates) | 1 | [features--recipes-and-templates.md](features--recipes-and-templates.md) |

---

## Routing

| Feature | What it does |
|---|---|
| [Intent routing and resource selection](features--routing-references-and-checks.md#intent-routing-and-resource-selection) | Maps each request intent to the skill files it loads and answers UNKNOWN_FALLBACK when no intent matches. |
| [HOLYARRS surface detection](features--routing-references-and-checks.md#holyarrs-surface-detection) | Prints HOLYARRS when a project holds a marked path or file from graph-metadata.json and null when it holds none. |
| [File label regression probe](features--routing-references-and-checks.md#file-label-regression-probe) | Checks labeled files in graph-metadata.json and prints one JSON line per file with its labels and missing list. |

---

## Reference library

| Feature | What it does |
|---|---|
| [Backend reference set](features--routing-references-and-checks.md#backend-reference-set) | Eight reference files hold the backend rules for modules, store, migrations, routes, jobs, accounts, outbound and tests. |
| [Frontend reference set](features--routing-references-and-checks.md#frontend-reference-set) | Seven reference files hold the frontend rules for architecture, state, routes, messages, tokens, testing and traps. |
| [Build and test reference set](features--routing-references-and-checks.md#build-and-test-reference-set) | Five reference files hold the rules for building, testing, structure checks, browser tests and generated files. |
| [Repin and setup reference set](features--routing-references-and-checks.md#repin-and-setup-reference-set) | Three reference files hold the rules for release moves, backend after a move and private surface setup. |

---

## Recipes

| Feature | What it does |
|---|---|
| [Backend change recipes](features--recipes-and-templates.md#backend-change-recipes) | Six copy-ready recipes give steps and code for one backend job each, from a table with its migration to a Kid check. |
| [Frontend change recipes](features--recipes-and-templates.md#frontend-change-recipes) | Seven copy-ready recipes give steps for one frontend job each, from a page to a token or right-to-left change. |
| [Strings recipe](features--recipes-and-templates.md#strings-recipe) | Gives copy-ready steps for a new visible string, from the English message file to the language packs. |
| [Page and browser test recipe](features--recipes-and-templates.md#page-and-browser-test-recipe) | Gives copy-ready steps for a new route page, from the thin page to its browser test. |
| [Held-back feature recipe](features--recipes-and-templates.md#held-back-feature-recipe) | Gives copy-ready steps for a feature that ships switched off, with the switch constant, the registry and the default-off test. |
| [Release move recipe](features--recipes-and-templates.md#release-move-recipe) | Copy-ready steps for the owner to move the fork to a newer release with fork/repin.sh, including status, undo and the conflict abort. |

---

## Checks

| Feature | What it does |
|---|---|
| [Citation and wording checks](features--routing-references-and-checks.md#citation-and-wording-checks) | Reads source tags, required topics, banned words and em dashes in skill docs, with a ten-case self-test. |
| [Change checklists](features--routing-references-and-checks.md#change-checklists) | Provides six tick lists for backend, frontend, verify, build, new feature and repin work. |

---

## Templates

| Feature | What it does |
|---|---|
| [Copy-ready templates](features--recipes-and-templates.md#copy-ready-templates) | Seven copy-ready shapes for a route handler, a store function, a fork migration, a module test, a frontend page, a test plan and a Playwright project row. |

---

## Notes

- The manual scenarios that try each feature stand in the [manual testing playbook](../../manual-testing-playbook/manual-testing-playbook.md).

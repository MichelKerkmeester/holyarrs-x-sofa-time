---
title: "HolyArrs Surface Router"
description: "Sibling router for sk-code-holyarrs: the default resources, intent signals, resource map and no-match checklist a reader parses first."
trigger_phrases:
  - "sk-code-holyarrs router"
  - "holyarrs surface routing"
importance_tier: normal
contextType: general
version: 1.1.0.0
router_state: active
skill_pointer: SKILL.md
---

# HolyArrs Surface Router

The machine router for [`SKILL.md`](./SKILL.md). `SKILL.md` keeps the short routing prose and the link that points here. This file holds the declaration a reader parses to decide what loads.

---

## 1. OVERVIEW

### Purpose

Route requests for the HolyArrs fork to the surface resources. References hold the rules and recipes hold the steps. Checklists hold the short tick lists, templates hold the copy-ready shapes and the playbook holds the manual scenarios.

The router answers one question: given a request, which skill-local resources load, in what order, and what happens when nothing matches. Every path below stays inside this skill folder, and no resource other than `DEFAULT_RESOURCE` loads before an intent selects it.

### Usage

- Selecting the surface resources for a fork request that matched the `HOLYARRS` marker.
- Checking which files an intent loads before reading them.
- Returning `UNKNOWN_FALLBACK` when no intent matches.

---

## 2. INTENT MODEL

- **`HOLYARRS_IMPLEMENTATION`** fires on implement, add feature, change the app, backend module, frontend page, migration and route permission. It loads the contract through `ROOT_RESOURCES`.
- **`HOLYARRS_VERIFICATION`** fires on verify, test, structure check, completion claim and proof. It loads the contract through `ROOT_RESOURCES`.
- **`HOLYARRS_DOCS`** fires on docs, changelog, playbook, message file, docs alignment and routing map prompts. It loads the contract through `ROOT_RESOURCES`.
- **`SURFACE_DETECTION`** fires on surface detection, HOLYARRS label and probe prompts such as workspace probe, file label probe and surface probe. It loads the contract through `ROOT_RESOURCES`.
- **`BACKEND`** fires on backend, store, migration, route, permission, scope, part, job, event, account, kid, outbound and structurecheck. It loads the eight backend reference files.
- **`FRONTEND`** fires on svelte, sveltekit, runes, frontend, i18n, messages, tokens, rtl, accessibility, playwright, phone audit and page. It loads the seven references under `references/frontend/`.
- **`BUILD_TEST`** fires on build, run, test, structure check, browser test and generated file prompts. It loads `references/build-and-run.md`, `references/testing.md`, `references/structure-checks.md`, `references/browser-tests.md` and `references/generated-files.md`.
- **`REPIN`** fires on repin, release move and undo prompts. It loads `references/repin-and-release-moves.md`, `references/backend-repin-and-release-move.md` and `references/recipes/move-to-a-newer-release.md`.
- **`PRIVATE_SURFACE`** fires on private skill setup, local link and skill probe setup prompts. It loads `references/private-surface-setup.md`.
- **`BACKEND_RECIPE`** fires on add a table, a migration, a route, a job kind, an event, an outbound call or a Kid check. It loads the eight backend reference files with the six backend recipes in `references/recipes/`, so one request gets the rules and the recipe.
- **`FRONTEND_RECIPE`** fires on add a page, a module, messages, state, a UI part or a frontend test, and on a token or right-to-left change. It loads the seven references under `references/frontend/` with the seven recipes in `references/recipes/frontend/`, so one request gets the rules and the recipes.
- **`STRINGS`** fires on strings, translation, language pack and server line prompts. It loads `references/recipes/add-strings.md`.
- **`PAGE_TEST`** fires on browser test for a page and phone audit prompts. It loads `references/recipes/add-a-page-and-test.md`.
- **`HELD_FEATURE`** fires on held-back feature, feature switch and feature flag prompts. It loads `references/recipes/add-a-held-back-feature.md`.
- **`FEATURE_CATALOG`** fires on feature catalog, feature inventory and catalog entry prompts. It loads [`references/feature-catalog/feature-catalog.md`](references/feature-catalog/feature-catalog.md), the root catalog that lists one entry per feature with its source files, its tests and the playbook scenario that tries it.
- **`CHECKLIST`** fires on checklist, tick list and change check prompts. It loads the six checklists in `assets/checklists/`.
- **`TEMPLATE`** fires on template, copy ready shape and snippet prompts. It loads the five markdown templates in `assets/templates/`. The SQL and TypeScript templates are not routable, because the guard loads markdown only. The checklist that uses them names them.
- **`PLAYBOOK`** fires on playbook, manual test and scenario prompts. It loads `manual-testing-playbook/manual-testing-playbook.md` and the fourteen scenario files under `manual-testing-playbook/`.
- **`FINAL_CHECK`** fires on final check, citation check, citation checker and skill release prompts. It loads `SKILL.md` and `README.md` and names the checker `scripts/check-citations.cjs`.

A recipe intent weighs more than a reference intent, because its words name one job. A backend or frontend recipe intent loads its references with the rules, so one request gets both.

The first four intents are general and load the contract only. When a request fits a general and a specific intent equally well, the specific one wins.

A request that fires no intent returns `UNKNOWN_FALLBACK` with the checklist below.

---

## 3. MACHINE ROUTER

The one machine-readable projection of the intent model above, written as `## 3. MACHINE ROUTER` so every reader finds it. This section is the last in the file, and it holds the only pseudocode.

```python
import re
from pathlib import Path

# sk-code-holyarrs owns its intent to resource routing. Paths are relative to
# this skill root. It is the only routing map for this skill.
SKILL_ROOT = Path(__file__).resolve().parent
RESOURCE_BASES = (SKILL_ROOT,)

# Root control documents at the skill root. The root contract exempts these
# from the leaf manifest, so RESOURCE_MAP names them as literal paths.
ROOT_RESOURCES = ["SKILL.md", "README.md"]

DEFAULT_RESOURCE = ["SKILL.md"]

INTENT_SIGNALS = {
    "HOLYARRS_IMPLEMENTATION": {"weight": 1, "keywords": ["implement", "add feature", "change the app", "backend module", "frontend page", "migration", "route permission"]},
    "HOLYARRS_VERIFICATION":   {"weight": 1, "keywords": ["verify", "test", "structure check", "completion claim", "proof"]},
    "HOLYARRS_DOCS":           {"weight": 1, "keywords": ["docs", "changelog", "playbook", "message file", "docs alignment", "routing map"]},
    "SURFACE_DETECTION":       {"weight": 1, "keywords": ["surface detection", "HOLYARRS label", "workspace probe", "file label probe", "surface probe", "probe"]},
    "BACKEND":                 {"weight": 1, "keywords": ["backend", "store", "migration", "route", "permission", "scope", "part", "job", "event", "account", "kid", "outbound", "structurecheck"]},
    "FRONTEND":                {"weight": 1, "keywords": ["svelte", "sveltekit", "runes", "frontend", "i18n", "messages", "tokens", "rtl", "accessibility", "playwright", "phone audit", "page"]},
    "BUILD_TEST":              {"weight": 1, "keywords": ["build", "run", "test", "structure check", "browser test", "generated file"]},
    "REPIN":                   {"weight": 1, "keywords": ["repin", "release move", "undo"]},
    "PRIVATE_SURFACE":         {"weight": 1, "keywords": ["private skill", "skill setup", "local link"]},
    "BACKEND_RECIPE":          {"weight": 3, "keywords": ["add a table", "new table", "add a migration", "new migration", "add a route", "new route", "add a job", "new job kind", "add an event", "new event", "add an outbound call", "new outbound call", "add a kid check", "backend recipe"]},
    "FRONTEND_RECIPE":         {"weight": 3, "keywords": ["add a page", "new page", "new svelte page", "add a module", "new module", "add messages", "add state", "change a token", "right to left", "add a ui part", "new ui part", "shared component", "frontend test", "frontend recipe"]},
    "STRINGS":                 {"weight": 3, "keywords": ["add strings", "strings", "translation", "language pack", "server line"]},
    "PAGE_TEST":               {"weight": 3, "keywords": ["page and test", "browser test for a page", "phone audit"]},
    "HELD_FEATURE":            {"weight": 3, "keywords": ["held back feature", "feature switch", "feature flag"]},
    "FEATURE_CATALOG":         {"weight": 3, "keywords": ["feature catalog", "feature inventory", "catalog entry"]},
    "CHECKLIST":               {"weight": 3, "keywords": ["checklist", "tick list", "change check"]},
    "TEMPLATE":                {"weight": 3, "keywords": ["template", "copy ready", "snippet", "file shape"]},
    "PLAYBOOK":                {"weight": 3, "keywords": ["playbook", "manual test", "scenario"]},
    "FINAL_CHECK":             {"weight": 3, "keywords": ["final check", "citation check", "citation checker", "check-citations.cjs", "skill release"]},
}

# Intents that deliberately load nothing. The list is empty today, because every
# intent names files that exist on disk. An intent lands here only while its
# target is missing, so a prompt never gets a wrong file.
NO_LOAD_INTENTS = []

RESOURCE_MAP = {
    "HOLYARRS_IMPLEMENTATION": ["SKILL.md"],
    "HOLYARRS_VERIFICATION":   ["SKILL.md"],
    "HOLYARRS_DOCS":           ["SKILL.md"],
    "SURFACE_DETECTION":       ["SKILL.md"],
    "BACKEND": [
        "references/backend-modules-and-borders.md",
        "references/backend-store-sql-and-transactions.md",
        "references/backend-migrations-and-snapshots.md",
        "references/backend-routes-permissions-scopes.md",
        "references/backend-jobs-and-events.md",
        "references/backend-accounts-and-kids.md",
        "references/backend-outbound.md",
        "references/backend-tests-and-structure-checks.md",
    ],
    "FRONTEND": [
        "references/frontend/architecture-and-modules.md",
        "references/frontend/state-and-runes.md",
        "references/frontend/routes-and-guards.md",
        "references/frontend/i18n-and-messages.md",
        "references/frontend/ui-tokens-rtl-a11y.md",
        "references/frontend/testing-and-checks.md",
        "references/frontend/traps-and-release-moves.md",
    ],
    "BUILD_TEST":              ["references/build-and-run.md", "references/testing.md", "references/structure-checks.md", "references/browser-tests.md", "references/generated-files.md"],
    "REPIN":                   ["references/repin-and-release-moves.md", "references/backend-repin-and-release-move.md", "references/recipes/move-to-a-newer-release.md"],
    "PRIVATE_SURFACE":         ["references/private-surface-setup.md"],
    "BACKEND_RECIPE": [
        "references/backend-modules-and-borders.md",
        "references/backend-store-sql-and-transactions.md",
        "references/backend-migrations-and-snapshots.md",
        "references/backend-routes-permissions-scopes.md",
        "references/backend-jobs-and-events.md",
        "references/backend-accounts-and-kids.md",
        "references/backend-outbound.md",
        "references/backend-tests-and-structure-checks.md",
        "references/recipes/add-a-table-and-migration.md",
        "references/recipes/add-a-route-and-permission.md",
        "references/recipes/add-a-job-kind.md",
        "references/recipes/add-an-event.md",
        "references/recipes/add-an-outbound-call.md",
        "references/recipes/add-a-kid-check.md",
    ],
    "FRONTEND_RECIPE": [
        "references/frontend/architecture-and-modules.md",
        "references/frontend/state-and-runes.md",
        "references/frontend/routes-and-guards.md",
        "references/frontend/i18n-and-messages.md",
        "references/frontend/ui-tokens-rtl-a11y.md",
        "references/frontend/testing-and-checks.md",
        "references/frontend/traps-and-release-moves.md",
        "references/recipes/frontend/add-a-page.md",
        "references/recipes/frontend/add-a-module.md",
        "references/recipes/frontend/add-messages.md",
        "references/recipes/frontend/add-state.md",
        "references/recipes/frontend/change-token-or-rtl.md",
        "references/recipes/frontend/add-ui-part.md",
        "references/recipes/frontend/add-test.md",
    ],
    "STRINGS":                 ["references/recipes/add-strings.md"],
    "PAGE_TEST":               ["references/recipes/add-a-page-and-test.md"],
    "HELD_FEATURE":            ["references/recipes/add-a-held-back-feature.md"],
    "FEATURE_CATALOG":         ["references/feature-catalog/feature-catalog.md"],
    "CHECKLIST": [
        "assets/checklists/backend-change-checklist.md",
        "assets/checklists/frontend-change-checklist.md",
        "assets/checklists/frontend-verify-checklist.md",
        "assets/checklists/build-test-checklist.md",
        "assets/checklists/new-feature-checklist.md",
        "assets/checklists/repin-checklist.md",
    ],
    "TEMPLATE": [
        "assets/templates/route-handler.md",
        "assets/templates/store-function.md",
        "assets/templates/module-test.md",
        "assets/templates/frontend-route-page.md",
        "assets/templates/frontend-test-plan.md",
    ],
    "PLAYBOOK": [
        "manual-testing-playbook/manual-testing-playbook.md",
        "manual-testing-playbook/surface/routing-map.md",
        "manual-testing-playbook/surface/workspace-detection.md",
        "manual-testing-playbook/surface/empty-folder-detection.md",
        "manual-testing-playbook/surface/file-label-regression.md",
        "manual-testing-playbook/surface/citation-checker.md",
        "manual-testing-playbook/frontend/routing-and-recipes.md",
        "manual-testing-playbook/frontend/verification-and-phone.md",
        "manual-testing-playbook/backend/backend-change-recipes.md",
        "manual-testing-playbook/build-test-repin/routing.md",
        "manual-testing-playbook/build-test-repin/build-and-test.md",
        "manual-testing-playbook/build-test-repin/repin-conflict-abort.md",
        "manual-testing-playbook/recipes/held-back-feature.md",
        "manual-testing-playbook/assets/checklist-coverage.md",
        "manual-testing-playbook/assets/template-coverage.md",
    ],
    "FINAL_CHECK":             ["SKILL.md", "README.md"],
}

# Selection order. The first intent in this list wins a tie, so the specific ones come first.
INTENT_ORDER = ["BACKEND_RECIPE", "FRONTEND_RECIPE", "STRINGS", "PAGE_TEST", "HELD_FEATURE", "FEATURE_CATALOG", "CHECKLIST", "TEMPLATE", "PLAYBOOK", "FINAL_CHECK", "BACKEND", "FRONTEND", "REPIN", "PRIVATE_SURFACE", "BUILD_TEST", "HOLYARRS_IMPLEMENTATION", "HOLYARRS_VERIFICATION", "HOLYARRS_DOCS", "SURFACE_DETECTION"]

UNKNOWN_FALLBACK_CHECKLIST = [
    "Confirm the HolyArrs surface or the task intent",
    "Provide one concrete input or expected output",
    "Confirm the verification command set before completion",
]

def discover_markdown_resources() -> set[str]:
    docs = []
    for base in RESOURCE_BASES:
        if base.exists():
            docs.extend(path for path in base.rglob("*.md") if path.is_file())
    return {doc.relative_to(SKILL_ROOT).as_posix() for doc in docs}

def _guard_in_skill(relative_path: str) -> str:
    resolved = (SKILL_ROOT / relative_path).resolve()
    resolved.relative_to(SKILL_ROOT)
    if resolved.suffix.lower() != ".md":
        raise ValueError(f"Only skill-local markdown resources are routable: {relative_path}")
    return resolved.relative_to(SKILL_ROOT).as_posix()

def _word_tokens(text):
    return re.findall(r"[a-z0-9]+", str(text).lower())

def _contains_whole_words(tokens, keyword):
    wanted = _word_tokens(keyword)
    if not wanted or len(wanted) > len(tokens):
        return False
    return any(tokens[start:start + len(wanted)] == wanted for start in range(len(tokens) - len(wanted) + 1))

def select_intent(request):
    tokens = _word_tokens(request)
    scores = {
        intent: sum(cfg["weight"] for keyword in cfg["keywords"]
                    if _contains_whole_words(tokens, keyword))
        for intent, cfg in INTENT_SIGNALS.items()
    }
    if not scores or max(scores.values()) == 0:
        return None
    intent = None
    for candidate in INTENT_ORDER:
        if intent is None or scores.get(candidate, 0) > scores.get(intent, 0):
            intent = candidate
    return intent

def route_resources(request):
    inventory = discover_markdown_resources()
    intent = select_intent(request)
    if intent is None:
        return {"load_level": "UNKNOWN_FALLBACK", "needs_disambiguation": True, "resources": [], "checklist": UNKNOWN_FALLBACK_CHECKLIST}
    if intent in NO_LOAD_INTENTS:
        # A parked intent names its target in the INTENT MODEL prose and loads
        # nothing until that file exists, so a prompt never gets a wrong file.
        return {"load_level": "PARKED", "intent": intent, "resources": []}

    loaded = []
    for relative_path in RESOURCE_MAP.get(intent, []):
        guarded = _guard_in_skill(relative_path)
        if guarded in inventory and guarded not in loaded:
            load(guarded)
            loaded.append(guarded)
    if not loaded:
        return {"load_level": "UNKNOWN_FALLBACK", "needs_disambiguation": True, "resources": [], "checklist": UNKNOWN_FALLBACK_CHECKLIST}
    return {"resources": loaded}
```

A request that matches no intent returns `UNKNOWN_FALLBACK` with that checklist, never a silent default and never an empty result. The guarded load keeps every path inside this skill folder.

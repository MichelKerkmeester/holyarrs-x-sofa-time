---
title: "HolyArrs CLI Router"
description: "Sibling router for sk-cli-holyarrs: the intent signals, the resource map and the no-match checklist a reader parses first."
trigger_phrases:
  - "sk-cli-holyarrs router"
  - "holyarrs cli routing"
importance_tier: normal
contextType: general
version: 0.1.0.0
router_state: active
skill_pointer: SKILL.md
---

# HolyArrs CLI Router

The machine router for [`SKILL.md`](./SKILL.md). `SKILL.md` keeps the short routing prose and the
link that points here. This file holds the declaration a reader parses to decide what loads.

---

## 1. OVERVIEW

- A request that names `holyarrs-cli`, a HolyArrs server job or a slash command `/holyarrs:` reaches this skill.
- This router picks from the seven reference files, the feature catalog and the playbook, rather than from the whole folder.
- Server, container and VPN work routes to the NAS skill, so it never pulls these files.
- A request whose keywords barely score returns `UNKNOWN_FALLBACK` with a disambiguation checklist instead of guessing.

The router answers one question: given a request, which skill-local resources load, in what order, and
what happens when nothing matches. Every path below stays inside this skill folder. The reference index
loads on every invocation. Past that baseline, no conditional resource loads before an intent selects it.

---

## 2. INTENT MODEL

- **COMMANDS**: "which command", "list commands", "find", "add", "ask", "downloads", "calendar", "status" requests load `references/commands.md`. Every short command and its route stand there.
- **GENERAL**: "api", "routes", "route", "call a route", "general command" requests load `references/general-command.md`. Worked calls for rename, settings, people and backups stand there.
- **CARE**: "plan", "yes", "dry-run", "care", "group", "write", "preview", "rename", "move" requests load `references/care-and-yes.md`. The groups, the plan, the yes and the care a rename carries stand there.
- **ERRORS**: "error", "exit code", "failed", "refused", "not allowed" requests load `references/errors-and-exit-codes.md`. Every exit code and its meaning stand there.
- **SERVERS**: "server", "key", "keychain", "add a server", "scope" requests load `references/servers-and-keys.md`. Making a key, scopes and more than one server stand there.
- **RELEASE**: "release", "repin", "new version", "fork feature" requests load `references/release-and-features.md`. What to do after `fork/repin.sh` stands there. A feature that brings its commands also loads `references/add-feature-commands.md`, the recipe for the steps.
- **CATALOG**: "feature catalog", "what can the cli do", "capability inventory" requests load `feature-catalog/feature-catalog.md`. The features and the test of each one stand there.
- **PLAYBOOK**: "playbook", "manual test", "scenario" requests load `manual-testing-playbook/manual-testing-playbook.md`. The hand tests and how to run them stand there.
- **INDEX**: every request loads `references/README.md` first. It indexes the references.

---

## 3. MACHINE ROUTER

The one machine-readable projection of the intent model above, written as `## MACHINE ROUTER` so every
reader finds it. This section is the last in the file, and it holds the only pseudocode.

```python
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parent
RESOURCE_BASES = (SKILL_ROOT / "references", SKILL_ROOT / "feature-catalog", SKILL_ROOT / "manual-testing-playbook")

DEFAULT_RESOURCE = "references/README.md"

INTENT_SIGNALS = {
    "COMMANDS": {"weight": 4, "keywords": ["command", "find", "add", "ask", "downloads", "calendar", "status", "library", "title", "jobs", "health", "messages", "history", "watched", "downloading", "request", "approve", "report"]},
    "GENERAL": {"weight": 4, "keywords": ["api", "routes", "route", "call", "general command", "method", "path"]},
    "CARE": {"weight": 4, "keywords": ["plan", "yes", "dry-run", "care", "group", "write", "preview", "risky", "rename", "move", "delete", "approve", "turn on", "turn off", "setting"]},
    "ERRORS": {"weight": 4, "keywords": ["error", "exit", "failed", "refused", "not allowed", "code"]},
    "SERVERS": {"weight": 4, "keywords": ["server", "key", "keychain", "scope", "add a server", "login"]},
    "RELEASE": {"weight": 4, "keywords": ["release", "repin", "new version", "fork feature", "update", "add feature commands"]},
    "CATALOG": {"weight": 4, "keywords": ["feature catalog", "capability inventory", "what can the cli do", "what does the skill do"]},
    "PLAYBOOK": {"weight": 4, "keywords": ["playbook", "manual test", "scenario", "hand test"]},
}

RESOURCE_MAP = {
    "COMMANDS": ["references/commands.md"],
    "GENERAL": ["references/general-command.md"],
    "CARE": ["references/care-and-yes.md"],
    "ERRORS": ["references/errors-and-exit-codes.md"],
    "SERVERS": ["references/servers-and-keys.md"],
    "RELEASE": ["references/release-and-features.md", "references/add-feature-commands.md"],
    "CATALOG": ["feature-catalog/feature-catalog.md"],
    "PLAYBOOK": ["manual-testing-playbook/manual-testing-playbook.md"],
}

UNKNOWN_FALLBACK_CHECKLIST = [
    "Confirm the job the person wants from the HolyArrs server",
    "Name the program command or the slash command that fits it",
    "Provide one concrete input, like a title name or a download id",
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

def select_resources_for_request(request, inventory):
    text = request.lower()
    scores = {}
    for intent, spec in INTENT_SIGNALS.items():
        hits = sum(1 for keyword in spec["keywords"] if keyword in text)
        if hits:
            scores[intent] = hits * spec["weight"]
    if not scores:
        return []
    ranked = sorted(scores, key=scores.get, reverse=True)
    selected = [DEFAULT_RESOURCE]
    for intent in ranked[:2]:
        selected.extend(RESOURCE_MAP[intent])
    return selected

def route_resources(request):
    inventory = discover_markdown_resources()
    selected = select_resources_for_request(request, inventory)
    if not selected:
        return {"load_level": "UNKNOWN_FALLBACK", "needs_disambiguation": True, "resources": [], "checklist": UNKNOWN_FALLBACK_CHECKLIST}
    loaded = []
    for relative_path in selected:
        guarded = _guard_in_skill(relative_path)
        if guarded in inventory and guarded not in loaded:
            load(guarded)
            loaded.append(guarded)
    return {"resources": loaded}
```

A request that matches no intent returns `UNKNOWN_FALLBACK` with that checklist, never a silent default
and never an empty result. The guard is what keeps a path inside this skill folder.

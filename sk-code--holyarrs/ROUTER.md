---
title: "HolyArrs Code Hub Router"
description: "Sibling router for sk-code-holyarrs: the mode vocabulary, routing policy and packet pointers a reader parses first."
trigger_phrases:
  - "sk-code-holyarrs router"
  - "holyarrs hub routing"
importance_tier: normal
contextType: general
version: 0.2.0.0
router_state: stage1-only
skill_pointer: SKILL.md
---

# HolyArrs Code Hub Router

The router for [`SKILL.md`](./SKILL.md). `SKILL.md` keeps the short routing prose and the link that points here. This file holds the routing detail a reader parses to decide which mode packet loads.

---

## 1. OVERVIEW

### Purpose

This is the hub's second-layer router, first-class at the hub root as `ROUTER.md`. `hub-router.json` selects the mode while this document maps a request's intent to the exact packet-local leaf resources that mode loads. This hub stays `stage1-only`: stage one handles all routing and this document owns no leaf selection.

### Modes

| Mode | Packet | Carries |
|------|--------|---------|
| `sk-code-app` | `sk-code-app/` | All app work: Go backend, Svelte frontend, structure checks, docs, migrations, routes, build and test. The default mode. |
| `sk-code-frontend` | `sk-code-frontend/` | To improve, redesign or judge the look of an existing screen or page. A pinned copy. |

### Shared root resources

- Feature catalog: [`references/feature-catalog/feature-catalog.md`](references/feature-catalog/feature-catalog.md)
- Manual testing playbook: [`manual-testing-playbook/manual-testing-playbook.md`](manual-testing-playbook/manual-testing-playbook.md)
- Citation checker: `scripts/check-citations.cjs`

### When both modes apply

When both modes apply, the rules of the project in `sk-code-app` win over the general guidance in `sk-code-frontend`. An agent that loads `sk-code-frontend` for a screen of this app also reads the design rules of `sk-code-app`.

---

## 2. INTENT MODEL

This hub is `stage1-only`. It declares no intent map of its own. Stage one owns the full routing decision through `hub-router.json` and `mode-registry.json`.

- **`sk-code-app`** fires on app work vocabulary: holyarrs app, backend, migration, structure check, build and test, repin, docs alignment, and the recipe phrases for tables, routes, jobs, events, outbound calls, Kid checks, pages, modules, messages, state, UI parts and tests. It loads `sk-code-app/SKILL.md`.
- **`sk-code-frontend`** fires on screen look vocabulary: improve the design of, improve the look of, redesign the screen, look wrong, visual review, design critique, look less generic and generic design signs. It loads `sk-code-frontend/SKILL.md`.

One dominant mode routes to that mode's packet. Two near-tied modes route to both, deduped by canonical pair. When no mode scores, `sk-code-app` applies as the default mode.

---

## 3. MACHINE-READABLE ROUTER (replay / benchmark source)

The single machine-readable projection of the intent model above. This hub is `stage1-only`: all four collections remain empty and routing delegates to stage one.

```python
DEFAULT_RESOURCE = []

SHARED_CONTROL_RESOURCES = []

INTENT_SIGNALS = {}

RESOURCE_MAP = {}
```

Promote to `active` only when the maps carry concrete, resolvable leaf paths, never placeholder intents.

---

## 4. HOW TO READ THIS

- One dominant intent routes to one mode's packet.
- Two near-tied intents (within the router's ambiguity delta) route to both packets. The union is deduped by canonical pair.
- No keyword match falls back to `sk-code-app`, the default mode.
- `sk-code-app` sorts before `sk-code-frontend` in `tieBreak`, so the app packet leads a keyword tie.

---

## 5. RELATED RESOURCES

- [`SKILL.md`](./SKILL.md) - the hub contract and routing summary.
- `hub-router.json` - the stage-one mode vocabulary and routing policy.
- `mode-registry.json` - the packet registry and discriminator source.
- [`sk-code-app/ROUTER.md`](sk-code-app/ROUTER.md) - the app packet's own machine router.
- [`sk-code-frontend/ROUTER.md`](sk-code-frontend/ROUTER.md) - the screen look packet's own machine router (pinned copy).

---

## 6. MACHINE ROUTER

The hub's routing prose, moved here from `SKILL.md` so the skill body keeps only the pointer. It sits last, after the stage-two map above, and it declares no map of its own: the `INTENT_SIGNALS` and `RESOURCE_MAP` block in section 3 stays the only replay source.

> **Compiled routing (default-on, flag-gated, additive).** Resolve the mode via the compiled router contract first:
> ```bash
> node .skilled/bin/compiled-route.cjs --hub sk-code-holyarrs --prompt-file <task-file>
> ```
> Write the task to `<task-file>` with your file-write tool first. Never pass it through a heredoc, because a task line that matches the delimiter ends it and runs the lines after it as shell.
> Follow the returned decision: `route` (use its `targets`), `clarify`/`defer` (disambiguate), `reject` (refuse). On a `{"servingAuthority":"legacy"}` sentinel or any error, use the registry routing in SMART ROUTING. The front door self-gates on serving-authority. Compiled routing is now the default for `sk-code-holyarrs`. Set `SPECKIT_COMPILED_ROUTING=0` to force legacy routing fleet-wide. That variable is the explicit kill-switch.

A fresh `sk-code-holyarrs` ships without a compiled activation manifest, so the directive above returns the legacy sentinel until the hub is activated.

The compiled router reads the fallback checklist below. Stage-two leaf routing is the map in section 3, so no second map belongs in this section.

```python
UNKNOWN_FALLBACK_CHECKLIST = [
    "Confirm whether the request is HolyArrs app work or HolyArrs screen look work",
    "Name the target component, page or document",
    "Confirm whether the request may mutate workspace files",
]
UNKNOWN_FALLBACK = {
    "load_level": "UNKNOWN_FALLBACK",
    "needs_disambiguation": True,
    "resources": [],
    "checklist": UNKNOWN_FALLBACK_CHECKLIST,
}
```

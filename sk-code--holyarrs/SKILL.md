---
name: sk-code-holyarrs
description: "HolyArrs fork code hub: app work routes to sk-code-app, screen look work routes to sk-code-frontend."
allowed-tools: [Read, Bash, Grep, Glob]
version: 0.2.0.0
metadata:
  family: sk-code
---

<!-- Keywords: HolyArrs, sk-code-holyarrs, sk-code, HOLYARRS, fork, sk-code-app, sk-code-frontend, hub, mode-registry -->

# HolyArrs Code Hub (sk-code-holyarrs)

One public skill identity with two read-only surface packets. This hub holds no packet-local logic. It routes by `workflowMode` through `mode-registry.json` and uses `hub-router.json` for router policy, signals, and bundle outcomes.

**Version authority.** This file's `version` frontmatter is the hub's release version and matches the newest entry under `changelog/`. `description.json`, `mode-registry.json` and `hub-router.json` carry the same value.

---

## 1. WHEN TO USE

Use this skill when the request belongs to the HolyArrs fork family and should route to one of these packets:

| Packet | Kind | Use it for | Tool posture |
|--------|------|------------|--------------|
| `sk-code-app` | surface | All app work: Go backend, Svelte frontend, structure checks, docs, migrations, routes, build and test. The default mode. | read-only evidence-base |
| `sk-code-frontend` | surface | To improve, redesign or judge the look of an existing screen or page. A pinned copy. | read-only evidence-base |

**Shared root resources.** The feature catalog stands at [`references/feature-catalog/feature-catalog.md`](references/feature-catalog/feature-catalog.md). The manual testing playbook stands at [`manual-testing-playbook/manual-testing-playbook.md`](manual-testing-playbook/manual-testing-playbook.md). Both stay at the hub root and serve both modes.

### When both modes apply

When both modes apply, the rules of the project in `sk-code-app` win over the general guidance in `sk-code-frontend`. An agent that loads `sk-code-frontend` for a screen of this app also reads the design rules of `sk-code-app`.

### When NOT to Use

- Generic Go or Svelte style that the shared `sk-code` hub already covers: use the hub surface.
- Work on another app in this repository: use that app's own surface.
- Mutating work inside a surface packet, because surfaces are read-only evidence bases.

---

## 2. SMART ROUTING

`hub-router.json` scores the request and selects a `workflowMode`.
`mode-registry.json` maps that mode to its packet.
The root [`ROUTER.md`](./ROUTER.md) selects the first resources the packet loads.
`packetKind` identifies each packet as `workflow`, `surface` or `transport`.
`routerPolicy` defines the available outcomes.
It returns `single` when one mode wins.
It returns `orderedBundle` when several modes match.
It returns `surfaceBundle` for one mode with read-only surfaces.
It returns `defer` when modes tie or conflict.
Ask which mode the reader means when the router returns `defer`.
When no mode matches, `sk-code-app` applies as the default mode.
You run the compiled-routing directive in [`ROUTER.md`](./ROUTER.md) first.

---

## 3. HOW IT WORKS

### Layout

| Path | Purpose |
|---|---|
| `sk-code--holyarrs/SKILL.md` | Hub instructions |
| `sk-code--holyarrs/README.md` | Hub overview |
| `sk-code--holyarrs/mode-registry.json` | Packet registry |
| `sk-code--holyarrs/hub-router.json` | Routing policy |
| `sk-code--holyarrs/ROUTER.md` | Stage-two control document and the hub's routing prose |
| `sk-code--holyarrs/description.json` | Hub-doctor metadata |
| `sk-code--holyarrs/graph-metadata.json` | Hub identity |
| `sk-code--holyarrs/leaf-manifest.json` | Generated leaf inventory |
| `sk-code--holyarrs/file-labels.json` | Regression rows for the file label probe |
| `sk-code--holyarrs/changelog/` | Hub changelogs |
| `sk-code--holyarrs/manual-testing-playbook/` | Manual test cases |
| `sk-code--holyarrs/manual-testing-playbook/z_benchmark/` | Benchmark baseline |
| `sk-code--holyarrs/references/feature-catalog/` | Feature catalog, shared by both modes |
| `sk-code--holyarrs/scripts/` | Citation checker, file label probe, surface probe |
| `sk-code--holyarrs/sk-code-app/SKILL.md` | Surface packet instructions |
| `sk-code--holyarrs/sk-code-app/ROUTER.md` | Surface packet router |
| `sk-code--holyarrs/sk-code-app/README.md` | Surface packet overview |
| `sk-code--holyarrs/sk-code-app/references/` | Surface evidence |
| `sk-code--holyarrs/sk-code-app/assets/` | Surface assets |
| `sk-code--holyarrs/sk-code-app/changelog/` | Surface packet changelogs |
| `sk-code--holyarrs/sk-code-frontend/SKILL.md` | Surface packet instructions (pinned copy) |
| `sk-code--holyarrs/sk-code-frontend/ROUTER.md` | Surface packet router (pinned copy) |
| `sk-code--holyarrs/sk-code-frontend/README.md` | Surface packet overview (pinned copy) |
| `sk-code--holyarrs/sk-code-frontend/references/` | Surface evidence (pinned copy) |
| `sk-code--holyarrs/sk-code-frontend/changelog/` | Surface packet changelogs (pinned copy) |

### Companion Metadata

- `mode-registry.json` owns `workflowMode`, `packetKind`, `backendKind`, `toolSurface`, packet folder identity, alias phrases, and `advisorRouting`.
- `hub-router.json` owns `routerPolicy`, `routerSignals`, `vocabularyClasses`, and bundle rules.
- `ROUTER.md` is the stage-two control document.
  - `router_state: stage1-only` keeps all stage-two collections empty and delegates to stage one.
  - Its final `## MACHINE ROUTER` section holds the compiled-routing directive and the fallback checklist, so the hub `SKILL.md` never repeats them.
- `description.json` owns hub-doctor metadata fields and optional hub-specific arrays.
- `graph-metadata.json` owns the one skill-graph identity node.

### Optional Extensions

This hub declares the `surface-axis` extension in `mode-registry.json`. It declares that the hub includes `packetKind: "surface"` packets. No other extension applies.

### Terms

This is the hub's only glossary. Packets link here instead of defining routing terms of their own.

| Term | Meaning |
|------|---------|
| `workflowMode` | The public mode key a request resolves to. |
| `packetKind` | The axis a packet sits on. Both packets here are `surface`. |
| `backendKind` | Which backend runs the packet. Both packets use `evidence-base`. |
| `surfaceBundle` | The outcome where one mode leads and the other follows as read-only evidence. |
| `router_state` | The stage-two state of the root `ROUTER.md`. This hub is `stage1-only`. |
| `UNKNOWN_FALLBACK` | The load level the router returns, with a disambiguation checklist, when no mode resolves. |
| pinned copy | A packet that another script writes. A hand edit is refused. `sk-code-frontend` is a pinned copy. |

---

## 4. RULES

### ALWAYS

- Resolve packets through `mode-registry.json`. Never hardcode packet roots in prose-only logic.
- Keep `SKILL.md` thin: routing, invariants, and navigation only.
- Keep every packet in `modes[]` and give every packet a `packetKind`.
- Keep surfaces read-only with `backendKind: "evidence-base"` and `routingClass: "metadata"`.
- Keep exactly one `graph-metadata.json`, at the hub root.
- Keep `hub-router.json` signal keys and registry `workflowMode` values bidirectionally aligned.

### NEVER

- Never add `surfacePackets[]` or any second packet array.
- Never put mutating tools on a surface packet.
- Never add packet-local `graph-metadata.json` files.
- Never hand-edit `sk-code-frontend/`. It is a pinned copy. Renew it with `bash sk-code--holyarrs/scripts/repin-frontend.sh`.
- Never put per-mode logic in the hub.

### ESCALATE IF

- A packet cannot be classified as `workflow` or `surface`.
- A surface needs mutation, so it is no longer a surface evidence base.
- A new mode is needed. Extend `mode-registry.json` and open a packet. Do not bolt logic onto the hub.
- A rule needs a machine-global write such as a symlink outside the repository.

---

## 5. REFERENCES

- Registry: `mode-registry.json`.
- Router: `hub-router.json`.
- Root router: [`ROUTER.md`](./ROUTER.md).
- Hub-doctor metadata: `description.json`.
- Skill graph identity: `graph-metadata.json`.
- Surface packets: `sk-code-app/SKILL.md`, `sk-code-frontend/SKILL.md`.
- Feature catalog: `references/feature-catalog/feature-catalog.md`.
- Playbook: `manual-testing-playbook/manual-testing-playbook.md`.

---
title: "sk-code-app: HolyArrs app packet"
description: "The read-only sk-code-app packet for the HolyArrs fork: what it covers, how routing works, how to verify it and related documents."
trigger_phrases:
  - "sk-code-app"
  - "holyarrs app packet"
version: 0.1.0.0
---

# sk-code-app: HolyArrs app packet

> Read-only rules, recipes and scenarios for HolyArrs fork code work, so a builder changes the Go backend, the Svelte frontend and the docs the way this fork requires.

The `sk-code-app` mode packet of the `sk-code-holyarrs` hub. It carries the fork-specific rules that the shared `sk-code` hub does not own and points at shared doctrine for everything generic.

---

## 1. OVERVIEW

### At a Glance

| Aspect | What you get |
|---|---|
| **Use it for** | HolyArrs fork code work on the Go backend, the Svelte frontend, the structure checks and the docs. |
| **Invoke with** | The `sk-code-holyarrs` hub routes a request here when the request matches the `sk-code-app` mode vocabulary. |
| **Works on** | The HolyArrs fork at release 1.4.26 and its read-only source. |
| **Produces** | The rules, recipes, checklists and scenarios a builder follows, as read-only evidence. |

### What It Does

`sk-code-app` is the app work packet of the `sk-code-holyarrs` hub. It holds the Go backend, Svelte frontend, structure check and docs rules of the fork. The packet is read-only evidence. `allowed-tools` lists `Read`, `Bash`, `Grep` and `Glob` only. The acting agent makes the change. Start in `SKILL.md`, which points at the router and the references.

### What it covers

- The fork layout, with tools in `fork/` and the skills in `sk-*/` at the root, plus the read-only HolyArrs source at release 1.4.26.
- The Go modules under `app/backend/` and the structure checks under `app/backend/tools/structurecheck/`.
- The Svelte pages under `app/frontend/` and the English message files under `app/frontend/src/lib/core/i18n/messages/en/`.
- Detection of HolyArrs work through the two probe scripts at the hub root.

### How routing works

The hub `mode-registry.json` declares this packet as the `sk-code-app` mode. The hub `hub-router.json` carries the mode vocabulary. The hub `graph-metadata.json` declares `family: sk-code` and a `surface_detection` block with label `HOLYARRS`. `ROUTER.md` in this packet holds the machine-readable `INTENT_SIGNALS` and `RESOURCE_MAP`. Each intent maps to a literal list of resource paths inside this packet. The root control documents `SKILL.md` and `README.md` stand in `ROOT_RESOURCES`.

The feature catalog stands at the hub root: [`../references/feature-catalog/feature-catalog.md`](../references/feature-catalog/feature-catalog.md). The manual testing playbook stands at the hub root: [`../manual-testing-playbook/manual-testing-playbook.md`](../manual-testing-playbook/manual-testing-playbook.md).

---

## 2. VERIFICATION

### Local checks

Run these from the repository root. All must pass.

```bash
node sk-code--holyarrs/scripts/check-citations.cjs .
node sk-code--holyarrs/scripts/check-citations.cjs --self-test
SKILLED_ROOT="$PWD" node sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node sk-code--holyarrs/scripts/check-file-labels.cjs .
```

Expected results: the checker prints a line that starts with `citations: ok` and exits 0. The self-test prints `self-test: ok (10 cases)`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line whose labels hold `HOLYARRS` and whose `missing` list is empty.

### Design system sync

A change to a screen or a shared rule updates `design-system/` and this code skill in the same piece of work. Run `node design-system/scripts/check.mjs` from the repository root after the update.

---

## 3. RELATED DOCUMENTS

- [`SKILL.md`](./SKILL.md): packet contract and routing map.
- [`ROUTER.md`](./ROUTER.md): machine-readable intent signals, resource map and router pseudocode.
- [`changelog/`](./changelog/): this packet's release notes.
- [`../graph-metadata.json`](../graph-metadata.json): advisor identity and surface detection at the hub root.
- [`../file-labels.json`](../file-labels.json): the regression rows the file label probe reads.
- [`../scripts/detect-workspace-surface.cjs`](../scripts/detect-workspace-surface.cjs): the workspace surface probe.
- [`../scripts/check-file-labels.cjs`](../scripts/check-file-labels.cjs): the file label regression probe.
- [`../scripts/check-citations.cjs`](../scripts/check-citations.cjs): the citation and wording checker.
- [`../changelog/README.md`](../changelog/README.md): the hub release index.
- [`../references/feature-catalog/feature-catalog.md`](../references/feature-catalog/feature-catalog.md): the feature catalog at the hub root.
- [`../manual-testing-playbook/manual-testing-playbook.md`](../manual-testing-playbook/manual-testing-playbook.md): routing and detection scenarios at the hub root.

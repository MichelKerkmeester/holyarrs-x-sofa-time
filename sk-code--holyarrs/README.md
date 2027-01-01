---
title: "sk-code-holyarrs: HolyArrs sk-code surface"
description: "The read-only sk-code HOLYARRS surface for the HolyArrs fork: what it covers, how routing works, how to verify it and related documents."
trigger_phrases:
  - "sk-code-holyarrs"
  - "holyarrs sk-code surface"
  - "holyarrs surface mode"
version: 0.1.9.0
---

# sk-code-holyarrs: HolyArrs sk-code surface

> Read-only rules, recipes and scenarios for HolyArrs fork code work, so a builder changes the Go backend, the Svelte frontend and the docs the way this fork requires.

A read-only `sk-code` surface for the HolyArrs fork. It carries the fork-specific rules that the shared `sk-code` hub does not own and points at shared doctrine for everything generic.

---

## 1. OVERVIEW

### At a Glance

| Aspect | What you get |
|---|---|
| **Use it for** | HolyArrs fork code work on the Go backend, the Svelte frontend, the structure checks and the docs. |
| **Invoke with** | The `sk-code` hub routes a request here when the HOLYARRS surface detection matches. |
| **Works on** | The HolyArrs fork at release 1.4.26 and its read-only source. |
| **Produces** | The rules, recipes, checklists and scenarios a builder follows, as read-only evidence. |

### What It Does

`sk-code-holyarrs` is the `sk-code HOLYARRS` surface for this repository. It holds the Go backend, Svelte frontend, structure check and docs rules of the fork. The surface is read-only evidence. `allowed-tools` lists `Read`, `Bash`, `Grep` and `Glob` only. The acting agent makes the change. Start in `SKILL.md`, which points at the router and the references.

### What it covers

- The fork layout, with tools in `fork/` and the skills in `sk-*/` at the root, plus the read-only HolyArrs source at release 1.4.26.
- The Go modules under `app/backend/` and the structure checks under `app/backend/tools/structurecheck/`.
- The Svelte pages under `app/frontend/` and the English message files under `app/frontend/src/lib/core/i18n/messages/en/`.
- Detection of HolyArrs work through the two probe scripts.

### How routing works

`graph-metadata.json` declares `family: sk-code` and a `surface_detection` block with label `HOLYARRS`, role `specific`, repository path markers, file markers and content markers. The advisor reads `domains` and `intent_signals`. The shared `sk-code` hub reads the `surface_detection` block ahead of its `SKILLED` fallback. `ROUTER.md` holds the machine-readable `INTENT_SIGNALS` and `RESOURCE_MAP`. Each intent maps to a literal list of resource paths. The root control documents `SKILL.md` and `README.md` stand in `ROOT_RESOURCES`, which the root contract exempts from the leaf manifest. `leaf-manifest.config.json` declares the leaf roots. `fork/check-skills.sh --write` generates `leaf-manifest.json` and `leaf-aliases.json` from it. The `FEATURE_CATALOG` intent loads `references/feature-catalog/feature-catalog.md`, the root catalog that lists one entry per feature.

---

## 2. VERIFICATION

### Local checks

Run these from the repository root. All must pass.

```bash
node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .
node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test
rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.9.0$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
```

Expected results: the checker prints a line that starts with `citations: ok` and exits 0. The self-test prints `self-test: ok (10 cases)`. The contract check prints `ok`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line whose labels hold `HOLYARRS` and whose `missing` list is empty.

### Design system sync

A change to a screen or a shared rule updates `design-system/` and this code skill in the same piece of work. Run `node design-system/scripts/check.mjs` from the repository root after the update.

---

## 3. RELATED DOCUMENTS

- [`SKILL.md`](./SKILL.md): contract, detection markers and routing map.
- [`ROUTER.md`](./ROUTER.md): machine-readable intent signals, resource map and router pseudocode.
- [`graph-metadata.json`](./graph-metadata.json): advisor identity and surface detection.
- [`leaf-manifest.config.json`](./leaf-manifest.config.json): the declared workflow mode and leaf roots. `leaf-manifest.json` and `leaf-aliases.json` are generated from it.
- [`file-labels.json`](./file-labels.json): the regression rows the file label probe reads.
- [`scripts/detect-workspace-surface.cjs`](./scripts/detect-workspace-surface.cjs): the workspace surface probe.
- [`scripts/check-file-labels.cjs`](./scripts/check-file-labels.cjs): the file label regression probe.
- [`scripts/check-citations.cjs`](./scripts/check-citations.cjs): the citation and wording checker.
- [`changelog/README.md`](./changelog/README.md): the release index, oldest entry first.
- [`references/feature-catalog/feature-catalog.md`](references/feature-catalog/feature-catalog.md): the feature catalog, one entry per feature with its source files, its tests and the playbook scenario that tries it.
- [`manual-testing-playbook/manual-testing-playbook.md`](./manual-testing-playbook/manual-testing-playbook.md): routing and detection scenarios.
- [`manual-testing-playbook/z_benchmark/README.md`](./manual-testing-playbook/z_benchmark/README.md): run layout.

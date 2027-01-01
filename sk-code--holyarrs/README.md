---
title: "sk-code-holyarrs"
description: "The read-only HolyArrs code hub: two surface packets for app work and screen look work, with shared root resources."
trigger_phrases:
  - "sk-code-holyarrs"
  - "holyarrs code hub"
version: 0.2.0.0
---

# sk-code-holyarrs

> Read-only rules, recipes and scenarios for HolyArrs fork code work, routed to one of two surface packets.

---

## 1. OVERVIEW

### At a Glance

| Aspect | What you get |
|---|---|
| **Use it for** | HolyArrs fork code work on the Go backend, the Svelte frontend, the structure checks and the docs. |
| **Invoke with** | The `sk-code` hub routes a request here when the HOLYARRS surface detection matches. |
| **Routes to** | Two surface packets through `mode-registry.json` and `hub-router.json`. |
| **Produces** | The rules, recipes, checklists and scenarios a builder follows, as read-only evidence. |

### What It Does

`sk-code-holyarrs` is a read-only `sk-code` hub for the HolyArrs fork. It routes a request to one of two surface packets and holds the shared root resources both packets use. The registry `mode-registry.json` resolves modes. The manifest `leaf-manifest.json` inventories leaves. The hub only routes. The packet it selects does the work.

### When Both Packets Apply

When both packets apply, the rules of the project in `sk-code-app` win over the general guidance in `sk-code-frontend`. An agent that loads `sk-code-frontend` for a screen of this app also reads the design rules of `sk-code-app`.

### sk-code-frontend Is a Pinned Copy

`sk-code-frontend/` is a pinned copy that another script writes. A hand edit is refused. To renew it, run `bash sk-code--holyarrs/scripts/repin-frontend.sh`. A plain run pins the newest known origin/main of the linked Skilled checkout. A commit can be given. `--force` overwrites a hand edit. To check the copy without writing, run `bash sk-code--holyarrs/scripts/repin-frontend.sh --check`. It compares the copy with the hash recorded in `scripts/frontend-pin.json`, prints the pinned commit and exits 0, or exits 1 when the copy differs.

---

## 2. MODES AND PACKETS

The registry `mode-registry.json` lists two surface packets. Both are read-only evidence bases.

| Packet | Kind | Use it for | Pointer |
|---|---|---|---|
| `sk-code-app/` | surface | All app work: Go backend, Svelte frontend, structure checks, docs, migrations, routes, build and test. The default mode. | [`README.md`](./sk-code-app/README.md) |
| `sk-code-frontend/` | surface | To improve, redesign or judge the look of an existing screen or page. A pinned copy. | [`README.md`](./sk-code-frontend/README.md) |

---

## 3. NAVIGATION

| File | What it holds | Why it matters |
|---|---|---|
| [`mode-registry.json`](./mode-registry.json) | The single source of truth for every mode | Resolve which packet owns a request |
| [`leaf-manifest.json`](./leaf-manifest.json) | The generated inventory of routed leaves | Find the reference and asset files a mode loads |
| [`hub-router.json`](./hub-router.json) | The mode vocabulary and routing policy | See how a request scores against each mode |
| [`SKILL.md`](./SKILL.md) | Hub contract and routing summary | Read the routing rules |
| [`ROUTER.md`](./ROUTER.md) | Stage-two control document and routing prose | Read the compiled-routing directive |
| [`description.json`](./description.json) | Hub-doctor metadata | See the hub identity fields |
| [`graph-metadata.json`](./graph-metadata.json) | Advisor identity and surface detection | See the one graph identity node |
| [`changelog/`](./changelog/) | Hub release notes | Read the release history |
| [`references/feature-catalog/feature-catalog.md`](references/feature-catalog/feature-catalog.md) | The feature catalog | See one entry per feature |
| [`manual-testing-playbook/manual-testing-playbook.md`](manual-testing-playbook/manual-testing-playbook.md) | Routing and detection scenarios | Run the manual scenarios |

The manifest regenerates when packets change, so read it as a snapshot.

---

## 4. CHANGELOG

Releases live in `changelog/` with one file per release, named `v[version].md`. Every entry opens with the release title and the reason in plain words, then a what-changed list grouped by surface, then a files-changed table.

| Release | Entry |
|---|---|
| 0.2.0.0 | [`changelog/v0.2.0.0.md`](./changelog/v0.2.0.0.md) |
| 0.1.12.0 | [`changelog/v0.1.12.0.md`](./changelog/v0.1.12.0.md) |
| 0.1.11.0 | [`changelog/v0.1.11.0.md`](./changelog/v0.1.11.0.md) |
| 0.1.10.0 | [`changelog/v0.1.10.0.md`](./changelog/v0.1.10.0.md) |

The full index stands at [`changelog/README.md`](./changelog/README.md).

---

## 5. SCRIPTS AND COMMANDS

| Script or command | One-line usage | Expected output |
|---|---|---|
| `scripts/check-citations.cjs` | `node sk-code--holyarrs/scripts/check-citations.cjs .` | Prints `citations: ok files=74 tags=1594` and exits 0 |
| `scripts/check-citations.cjs --self-test` | `node sk-code--holyarrs/scripts/check-citations.cjs --self-test` | Prints `self-test: ok (10 cases)` and exits 0 |
| `scripts/detect-workspace-surface.cjs` | `SKILLED_ROOT="$PWD" node sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` | Prints `HOLYARRS` |
| `scripts/check-file-labels.cjs` | `SKILLED_ROOT="$PWD" node sk-code--holyarrs/scripts/check-file-labels.cjs .` | Prints one JSON line whose labels hold `HOLYARRS` and whose `missing` list is empty |
| `scripts/repin-frontend.sh` | `bash sk-code--holyarrs/scripts/repin-frontend.sh` | Renews the pinned `sk-code-frontend/` copy from its source |
| `scripts/repin-frontend.sh --check` | `bash sk-code--holyarrs/scripts/repin-frontend.sh --check` | Compares the copy with the hash in `scripts/frontend-pin.json`, prints the pinned commit and exits 0, or exits 1 when the copy differs |

---

## 6. VERIFICATION

Run the sk-doc readme validator on this file:

```bash
python3 .skilled/skills/sk-doc/scripts/validate_document.py sk-code--holyarrs/README.md --type readme
```

Expected: zero issues. The validator enforces the numbered ALL-CAPS OVERVIEW section.

Run this check. It passes when it finds no em dashes or semicolons:

```bash
! rg -n '\x{2014}|\x{3B}' sk-code--holyarrs/README.md
```

Run the parent-skill check to prove the whole hub shape:

```bash
node .skilled/commands/doctor/scripts/parent-skill-check.cjs sk-code--holyarrs
```

Expected: zero invariant failures and zero warnings.

Run the hub scripts from the repository root:

```bash
node sk-code--holyarrs/scripts/check-citations.cjs .
node sk-code--holyarrs/scripts/check-citations.cjs --self-test
SKILLED_ROOT="$PWD" node sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node sk-code--holyarrs/scripts/check-file-labels.cjs .
```

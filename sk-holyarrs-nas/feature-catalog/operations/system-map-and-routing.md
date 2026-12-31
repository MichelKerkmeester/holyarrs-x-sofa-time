---
title: "System map and request routing"
description: "The system map loads in every session as the base model, and the router picks at most two topic references by keyword, with a fallback checklist when nothing matches."
trigger_phrases:
  - "System map and request routing"
  - "how does the nas work"
  - "which reference loads"
  - "nas skill router"
version: 1.0.0.0
---

# System map and request routing

## 1. OVERVIEW

The system map loads in every session as the base model, and the router picks at most two topic references by keyword, with a fallback checklist when nothing matches.

No scenario: the map and the router load in every session, and no scenario judges them on their own.

---

## 2. HOW IT WORKS

### Core Behavior

The system map holds what runs where: storage, the three-container VPN project, Plex, optional extra machines, paths, ports and how a download flows. It loads first in every session, and the NAS stays the source of truth when the two disagree.

### Configuration

The router scores nine intent families by keyword, loads the system map plus at most the files of the two best-scoring intents, and guards every path to stay inside the skill. The catalog intent loads `feature-catalog/feature-catalog.md`, and the history intent loads `local/history-and-open-items.md`, or the tracked template in `references/` when the local file is missing. A request that matches nothing gets a fallback checklist and a plain say-so instead of a near-miss reference. Home Assistant devices, the router and a TV match nothing on purpose.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/system-map.md`](../../references/system-map.md) | Shared | The base model that loads in every session |
| [`ROUTER.md`](../../ROUTER.md) | Shared | The intent signals, resource map and fallback checklist |
| [`SKILL.md`](../../SKILL.md) | Shared | The smart routing section that points at the router |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook judges the map or the router on their own |

---

## 4. SOURCE METADATA

- Group: Operations
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `operations/system-map-and-routing.md`

Related references:
- [health-check.md](health-check.md) - the script every session can run
- [history-and-open-items.md](history-and-open-items.md) - the file every changing session reads

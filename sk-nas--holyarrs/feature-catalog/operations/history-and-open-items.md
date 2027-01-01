---
title: "History and open items"
description: "A dated timeline, the operator's open items and the settled decisions live in `local/history-and-open-items.md`, which a session reads before a change and appends to after it."
trigger_phrases:
  - "History and open items"
  - "send the to-do list"
  - "what is still open on the nas"
  - "what changed on the nas"
version: 1.0.0.0
---

# History and open items

## 1. OVERVIEW

A dated timeline, the operator's open items and the settled decisions live in `local/history-and-open-items.md`, which a session reads before a change and appends to after it.

The playbook scenario [OPS-003](../../manual-testing-playbook/operations/send-the-to-do-list.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The tracked file is the blank template with example rows. The operator's real timeline, open items and pending decisions live in the git-ignored local copy, which a session reads at the start of any session that will change something.

### Quality Gates

After a change the session appends a dated line and settles any open item the change resolves. An item is ticked only on evidence or the operator's word, and a settled decision is not reopened without a new fact. When the operator asks for the to-do list, the reply comes from the file, not from memory.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/history-and-open-items.md`](../../references/history-and-open-items.md) | Shared | The template and its four sections |
| [`SKILL.md`](../../SKILL.md) | Shared | Workflow steps 1 and 6, read before and record after |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [OPS-003](../../manual-testing-playbook/operations/send-the-to-do-list.md) | Manual playbook | Tries the to-do list answer against the file |

---

## 4. SOURCE METADATA

- Group: Operations
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `operations/history-and-open-items.md`

Related references:
- [troubleshooting.md](troubleshooting.md) - the incidents that end up in the timeline
- [system-map-and-routing.md](system-map-and-routing.md) - the base model every session reads first

---
title: "HolyArrs settings through a signed-in browser"
description: "HolyArrs settings live in its web UI, and a session reads and changes them through a browser that is signed in to HolyArrs, then reads each value back."
trigger_phrases:
  - "HolyArrs settings through a signed-in browser"
  - "holyarrs settings browser"
  - "change holyarrs setting"
  - "holyarrs settings page"
version: 1.0.0.0
---

# HolyArrs settings through a signed-in browser (aside)

## 1. OVERVIEW

HolyArrs settings live in its web UI, and a session reads and changes them through a browser that is signed in to HolyArrs, then reads each value back.

No scenario: the playbook's coverage note names settings changes through the browser as not covered yet, and a settings change runs against the real NAS.

---

## 2. HOW IT WORKS

### Core Behavior

A browser that is signed in to HolyArrs holds the pages, and one possible tool to drive it is the `aside` CLI. A session opens a fresh tab per call, reads a page's text and touches only tabs on the home LAN. Some switches save on their own, and others need the section's Save button.

### Quality Gates

After every change the session reloads the page and reads the value back. DSM in the browser stops at a certificate error, so DSM work goes through synowebapi over SSH instead. The settings reference lists example values and the reasons behind them, so a session neither undoes a decision nor re-asks a settled question.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/access.md`](../../references/access.md) | Shared | Section 5, the browser rules and gotchas |
| [`references/holyarrs-settings.md`](../../references/holyarrs-settings.md) | Shared | Settings pages, example values and their reasons |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | The coverage note names settings changes through the browser as not covered yet |

---

## 4. SOURCE METADATA

- Group: Access
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `access/holyarrs-settings-through-aside.md`

Related references:
- [ssh-control-socket.md](ssh-control-socket.md) - the SSH route beside the browser route
- [dsm-web-api.md](dsm-web-api.md) - the DSM API route for DSM pages

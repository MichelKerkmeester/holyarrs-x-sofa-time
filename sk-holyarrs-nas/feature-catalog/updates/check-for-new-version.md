---
title: "Check for a new HolyArrs version"
description: "A session compares the running HolyArrs version with the newest release and summarises what matters for this setup, without installing anything."
trigger_phrases:
  - "Check for a new HolyArrs version"
  - "check for new holyarr update"
  - "what is new in holyarrs"
  - "new holyarrs release"
version: 1.0.0.0
---

# Check for a new HolyArrs version

## 1. OVERVIEW

A session compares the running HolyArrs version with the newest release and summarises what matters for this setup, without installing anything.

The playbook scenario [UPD-001](../../manual-testing-playbook/updates/check-for-new-version.md) tries this feature.

---

## 2. HOW IT WORKS

### Core Behavior

The running version comes from the container's image label over SSH. The newest release comes from the Docker Hub tags API or `gh release list`, and the release notes from `gh release view`. Release tags carry no `v` prefix.

### Quality Gates

The reply tells the operator what matters for this setup: qBittorrent, the VPN, Plex, privacy and outbound calls. HolyArrs never installs updates by itself, and its own check sends only a User-Agent line through the VPN.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../../references/updates.md) | Shared | Section 2, the check procedure and its sources |
| [`references/vpn-and-privacy.md`](../../references/vpn-and-privacy.md) | Shared | Section 6, what HolyArrs sends out and why it is safe |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [UPD-001](../../manual-testing-playbook/updates/check-for-new-version.md) | Manual playbook | Tries the version comparison and the no-install rule |

---

## 4. SOURCE METADATA

- Group: Updates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `updates/check-for-new-version.md`

Related references:
- [install-update-on-request.md](install-update-on-request.md) - what happens when the operator says yes
- [weekly-update-job.md](weekly-update-job.md) - the job that installs on its own

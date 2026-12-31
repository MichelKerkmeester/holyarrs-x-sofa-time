---
title: "Run and update the fork on the NAS"
description: "The skill knows how to switch the NAS to the fork's own image, move it to a new HolyArrs release and go back, with the weekly job leaving the fork alone."
trigger_phrases:
  - "Run and update the fork on the NAS"
  - "run the fork on the nas"
  - "fork image on the nas"
  - "move the fork to a new release"
version: 1.0.0.0
---

# Run and update the fork on the NAS

## 1. OVERVIEW

The skill knows how to switch the NAS to the fork's own image, move it to a new HolyArrs release and go back, with the weekly job leaving the fork alone.

No scenario: a move of the fork changes the running NAS, so each one waits for the operator's yes and none is played as a test.

---

## 2. HOW IT WORKS

### Core Behavior

The compose service names the fork's own image with `pull_policy: never` and `HOLYARRS_UPDATES=off`, so the weekly job and the app leave the fork alone. A move to a new release repins the repository with `fork/repin.sh`, runs its tests, builds the image with `fork/build-image.sh`, loads it on the NAS, tries it on a copy of the config folder and only then switches the image line after the operator's yes.

### Edge Cases

The first switch updates the normal HolyArrs to the release the fork stands on first, so the database does not change. Going back on the same release is the old image line. After a move to a newer release it needs the old image together with the backup, because HolyArrs refuses data from a newer version.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/updates.md`](../../references/updates.md) | Shared | Section 7, the fork settings and the move steps |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [Playbook root](../../manual-testing-playbook/manual-testing-playbook.md) | Manual playbook | No scenario in the playbook switches the NAS to the fork image |

---

## 4. SOURCE METADATA

- Group: Updates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `updates/fork-on-the-nas.md`

Related references:
- [weekly-update-job.md](weekly-update-job.md) - the job that leaves the fork alone
- [roll-back-an-update.md](roll-back-an-update.md) - the way back from a fork move

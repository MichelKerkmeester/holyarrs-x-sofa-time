---
title: "Mode protect stop"
description: "Reads the owner's stop file local/MODE-PROTECT.md before both modes, and its stop wins over every other rule of the skill."
trigger_phrases:
  - "mode protect stop"
  - "owner stop file"
  - "local MODE-PROTECT"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Mode protect stop (local/MODE-PROTECT.md)

## 1. OVERVIEW

When this checkout has `local/MODE-PROTECT.md`, the skill reads it before both modes and follows it before each commit, push or post. Git ignores that folder. The file holds the private checks of the owner, and its stop wins over every other rule of the skill.

The file is private and git-ignored, so this entry describes what it does and never what it holds. The owner writes it. No script of the skill reads it. The agent reads it when the skill loads.

---

## 2. HOW IT WORKS

The skill names the file in `SKILL.md` under Smart Routing. When the file exists, the agent reads it after the mode answer and before any Git work. A stop line in the file ends the work for that session. The agent says the line and waits for the owner, like every other stop of the skill.

The folder `local/` is git-ignored in `sk-git--holyarrs/.gitignore`, so the file never reaches a commit or a push. The private details check also refuses the path `local/` as a `forbidden-path` finding, so a file that slips into a commit stops the push gate.

The playbook scenario [stop-on-a-mode-protect-file.md](../../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md) tries the stop with a made-up file in a scratch copy.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../SKILL.md](../../SKILL.md) | Contract | Names the file and the rule that its stop wins |
| [../../.gitignore](../../.gitignore) | Shared | Ignores the `local/` folder |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md](../../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md) | Manual playbook | Scenario S6 tries the stop with a made-up file |
| [../../tests/test-check-private.sh](../../tests/test-check-private.sh) | Automated test | The private check refuses the path `local/` |

---

## 4. SOURCE METADATA

- Group: Mode and preflight
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `mode-and-preflight/mode-protect-stop.md`

Related references:
- [mode-detection.md](mode-detection.md) - The mode answer that comes before the stop file is read
- [preflight-before-work.md](preflight-before-work.md) - The settings check that runs after the mode is known

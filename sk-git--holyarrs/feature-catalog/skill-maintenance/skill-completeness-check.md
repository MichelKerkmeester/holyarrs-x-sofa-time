---
title: "Skill completeness check"
description: "Checks that no recipe, route, test or link of the skill is missing, and prints OK: check-skill when the skill is complete."
trigger_phrases:
  - "Skill completeness check"
  - "is the git skill complete"
  - "check-skill.sh missing piece"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Skill completeness check (check-skill.sh)

## 1. OVERVIEW

Checks that no recipe, route, test or link of the skill is missing, and prints OK: check-skill when the skill is complete.

The check reads the skill folder that holds it, so a copy of the skill checks itself. It runs after every change to a script, a recipe or a route.

---

## 2. HOW IT WORKS

`scripts/check-skill.sh` checks three things. The nine recipes exist in `references/recipes/` and each one is routed in `ROUTER.md`. Every script in `scripts/` has a test in `tests/`, when a non-comment line of a test names it or when a script that has a test sources it. Every relative link in the Markdown files of the skill resolves. It prints one `STOP:` line per problem with exit 1, or `OK: check-skill` with exit 0. It changes nothing.

No scenario: the playbook holds no scenario that runs this check on its own. The automated test runs it on the real skill and on copies with one piece removed, so a missing recipe, an unrouted recipe, a script without a test and a broken link each stop the check.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-skill.sh](../../scripts/check-skill.sh) | Script | The recipe, test and link checks |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-skill.sh](../../tests/test-check-skill.sh) | Automated test | The check on the real skill and on copies with one piece removed |

---

## 4. SOURCE METADATA

- Group: Skill maintenance
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `skill-maintenance/skill-completeness-check.md`

Related references:
- [../mode-and-preflight/mode-detection.md](../mode-and-preflight/mode-detection.md) - The first feature the skill routes to

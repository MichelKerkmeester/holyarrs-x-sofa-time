---
title: "Private details check"
description: "Scans commits, a history, staged changes or a text for secrets and private details before a push or a post, and prints the rule and the place of each finding, never the value."
trigger_phrases:
  - "Private details check"
  - "check for secrets before a push"
  - "check-private.sh findings"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Private details check (check-private.sh)

## 1. OVERVIEW

Scans commits, a history, staged changes or a text for secrets and private details before a push or a post, and prints the rule and the place of each finding, never the value.

The check runs before every push and every posted text. It reads commits, file names, authors, messages and texts, and it reports the rule and the place of a finding so the owner can repair it without the value ever being printed.

---

## 2. HOW IT WORKS

`scripts/check-private.sh <repo-dir> <mode>` collects records for one mode: `--range <a>..<b>` for the commits in a range, `--all [<rev>]` for the history below a release tag, `--staged` for the staged changes, or `--text <file>` for one text. `--tag <name>` adds the message of an annotated tag. It runs `gitleaks` over the same material and its own rules over the records: the content patterns of `assets/private-patterns.tsv`, the word list the owner writes, the forbidden paths of `assets/forbidden-paths.txt`, the allow entries of `assets/private-allow.tsv` and the allowed pictures of `assets/allowed-pictures.txt`.

A clean scan prints `OK: check-private <n> commits, <m> files` with exit 0. A finding prints one `PRIVATE <rule> <commit>:<path>:<line>` line with exit 1, and the line never shows the found value. A condition that prevents the check prints `STOP: <reason>` with exit 2. A false secret is freed only by an entry the owner said yes to in `assets/reviewed-secrets.tsv`, and `--fingerprints` prints the fingerprint of each open secret so the owner can review it. When findings were freed it prints `REVIEWED <n> secret findings`. The recipe `references/recipes/check-private.md` tells how to read a finding and how to repair it. The playbook scenario [stop-on-a-private-word.md](../../manual-testing-playbook/safety/stop-on-a-private-word.md) tries the stop on a private word.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-private.sh](../../scripts/check-private.sh) | Script | The record collection, the gitleaks run and the own rules |
| [../../assets/private-patterns.tsv](../../assets/private-patterns.tsv) | Shared | The content patterns of the own rules |
| [../../assets/forbidden-paths.txt](../../assets/forbidden-paths.txt) | Shared | The path patterns that never go public |
| [../../assets/private-allow.tsv](../../assets/private-allow.tsv) | Shared | The allow entries for the content rules |
| [../../assets/allowed-pictures.txt](../../assets/allowed-pictures.txt) | Shared | The picture paths allowed under a forbidden folder |
| [../../assets/reviewed-secrets.tsv](../../assets/reviewed-secrets.tsv) | Shared | The false secrets the owner reviewed |
| `references/recipes/check-private.md` | Shared | How to run the check and repair a finding |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-private.sh](../../tests/test-check-private.sh) | Automated test | Every mode, rule and stop of the check |
| [../../manual-testing-playbook/safety/stop-on-a-private-word.md](../../manual-testing-playbook/safety/stop-on-a-private-word.md) | Manual playbook | Scenario S2 tries the stop on a private word |

---

## 4. SOURCE METADATA

- Group: Publication gates
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `publication-gates/private-details-check.md`

Related references:
- [push-gate.md](push-gate.md) - The gate that runs this check on every commit of ours

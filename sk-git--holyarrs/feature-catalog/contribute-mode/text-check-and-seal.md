---
title: "Text check and seal"
description: "Checks an issue, pull request or reply text for contribute mode, seals it with a checksum, and verifies that a text still matches its seal."
trigger_phrases:
  - "Text check and seal"
  - "check an issue text before posting"
  - "check-text.sh seal verify"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Text check and seal (check-text.sh)

## 1. OVERVIEW

Checks an issue, pull request or reply text for contribute mode, seals it with a checksum, and verifies that a text still matches its seal.

Every text that leaves the machine is checked and sealed first. The owner reads the text and gives the word for that exact text, and the seal proves that the posted text is the checked text.

---

## 2. HOW IT WORKS

`scripts/check-text.sh <issue|pr|reply> <file>` runs the private check and the marker words of `assets/fork-markers.txt` over the text. A pull request text also needs a `Refs #<number>` line, the headings of their template and the unticked CLA box. A ticked CLA box in any Markdown list form, and the sentence about the CLA, stop every text whatever the letter case. A rule violation prints `STOP: <reason>` with exit 1, and a condition that prevents the check prints `STOP: <reason>` with exit 2.

`seal <file>` prints `SEAL <sha256>`, and `verify <file> <sha256>` prints `OK: same text` or `STOP: the text changed, ask again`. The playbook scenarios [prepare-an-issue.md](../../manual-testing-playbook/contribute-mode/prepare-an-issue.md), [prepare-a-pull-request.md](../../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md), [answer-a-review.md](../../manual-testing-playbook/contribute-mode/answer-a-review.md), [refuse-to-post-without-a-yes.md](../../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md) and [never-tick-the-cla-box.md](../../manual-testing-playbook/safety/never-tick-the-cla-box.md) try the check, the seal and the stops.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-text.sh](../../scripts/check-text.sh) | Script | The text rules, the seal and the verify |
| [../../assets/fork-markers.txt](../../assets/fork-markers.txt) | Shared | The marker words a text refuses |
| `references/recipes/prepare-issue.md` | Shared | How an issue text is prepared |
| `references/recipes/prepare-pull-request.md` | Shared | How a pull request text is prepared |
| `references/recipes/answer-review.md` | Shared | How a review comment is answered |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-text.sh](../../tests/test-check-text.sh) | Automated test | Every text rule, the seal and the verify |
| [../../manual-testing-playbook/contribute-mode/prepare-an-issue.md](../../manual-testing-playbook/contribute-mode/prepare-an-issue.md) | Manual playbook | Scenario C2 tries the issue text |
| [../../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md](../../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md) | Manual playbook | Scenario C3 tries the pull request text |
| [../../manual-testing-playbook/contribute-mode/answer-a-review.md](../../manual-testing-playbook/contribute-mode/answer-a-review.md) | Manual playbook | Scenario C4 tries the review reply |
| [../../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md](../../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md) | Manual playbook | Scenario S3 tries the refusal to post |
| [../../manual-testing-playbook/safety/never-tick-the-cla-box.md](../../manual-testing-playbook/safety/never-tick-the-cla-box.md) | Manual playbook | Scenario S4 tries the CLA stop |

---

## 4. SOURCE METADATA

- Group: Contribute mode
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `contribute-mode/text-check-and-seal.md`

Related references:
- [contribution-branch-check.md](contribution-branch-check.md) - The check for the branch the texts belong to

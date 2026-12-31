---
title: "Citation and wording checks"
description: "The citation checker reads the source tags, the required topics, the banned words, and the em dashes in the skill docs, and its self-test runs ten fixed pass and fail cases in a temporary folder."
trigger_phrases:
  - "Citation and wording checks"
  - "holyarrs citation checker"
  - "check-citations.cjs self-test"
version: 1.0.0.0
---

# Citation and wording checks (check-citations.cjs)

## 1. OVERVIEW

The citation checker reads the source tags, the required topics, the banned words, and the em dashes in the skill docs, and its self-test runs ten fixed pass and fail cases in a temporary folder.

The FINAL_CHECK intent names this checker next to SKILL.md and README.md, and the skill success criteria require it to pass from the repository root before a release.

---

## 2. HOW IT WORKS

### Core Behavior

The checker scans the references with the recipes under them, the feature catalog, the assets and the manual playbook docs plus SKILL.md, ROUTER.md and README.md. Every source tag must name a file that exists under the repository root with the cited lines inside it, and a reference or recipe file without a tag fails. The checker requires its listed topics and fails when one is missing from the corpus. It carries the case-sensitive banned word list of the app word test itself and fails on a whole-word match or an em dash. Tags inside inline code and inside fenced code are not read as citations, so a doc can show the tag form as an example.

### Quality Gates

The self-test builds ten fixed cases in a temporary folder, each with its own expected problem, and prints the ok line only when every case behaves as expected. A scan that read no tag at all cannot pass, because it proves nothing. The checker needs no dependency and writes no file.

Try it: [MU-005](../../manual-testing-playbook/surface/citation-checker.md) runs the checker and its self-test from the repository root and requires the ok lines and exit 0 from both.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Script | Citation and wording checker with its self-test |
| [`SKILL.md`](../../SKILL.md) | Shared | Success criteria that require the checker to pass |
| [`ROUTER.md`](../../ROUTER.md) | Shared | FINAL_CHECK intent row that names the checker |
| `app/backend/cmd/holyarrs/words_test.go` | Test | The app word test whose banned list the checker carries |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/surface/citation-checker.md`](../../manual-testing-playbook/surface/citation-checker.md) | Manual playbook | Scenario MU-005 runs the checker and its self-test from the repository root |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Node test | The --self-test run executes ten fixed pass and fail cases in a temporary folder |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

---

## 4. SOURCE METADATA

- Group: Checks
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `checks/citation-checks.md`

Related references:
- [checklists.md](checklists.md) - The tick lists that name the checks a change runs
- [../routing/intent-routing.md](../routing/intent-routing.md) - The FINAL_CHECK intent row that routes here

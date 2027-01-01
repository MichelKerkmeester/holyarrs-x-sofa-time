---
id: MU-005
category: surface
title: "MU-005 -- The citation checker passes"
description: "Proves that the citation checker prints its ok line and exits 0 from the repository root, and that its self-test prints the ok line for ten fixed cases and exits 0."
expected_surface: HOLYARRS
version: 1.0.0.0
---

# MU-005 -- The citation checker passes

This scenario proves that the citation and wording checker passes on the skill docs and that its self-test passes. The checker scans the references with the recipes under them, the feature catalog, the assets and the manual playbook docs plus the root docs [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:31], and its self-test runs ten fixed cases in a temporary folder [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:331-332].

---

## 1. OVERVIEW

The checker reads the source tags, the required topics, the banned words and the em dashes in the skill docs. Every source tag must name a file that exists under the repository root with the cited lines inside it, and a reference or recipe file without a tag fails [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:138-161]. The self-test builds ten fixed pass and fail cases [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:244] and prints its ok line only when every case behaves as expected [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:351]. This scenario runs both from the repository root.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the citation checker prints its ok line with exit 0 and the self-test prints its ok line with exit 0
- Real user request: `Do the skill docs still pass the citation and wording checks before I release?`
- Prompt: `run the HolyArrs citation checker and its self-test`
- Expected execution process: The operator runs the checker on the repository root and then its self-test. The checker prints one ok line with the file and tag counts. The self-test prints one ok line with the case count.
- Expected signals: the checker prints a line that starts with `citations: ok` and exits 0. The self-test prints a line that starts with `self-test: ok` and exits 0.
- Desired user-visible outcome: a builder can trust the source tags, the required topics, the banned words and the em dashes in the skill docs before a release.
- Pass/fail: PASS only when both commands print their ok lines and exit 0. FAIL for a problem line, a missing ok line or a non-zero exit from either command.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `run the HolyArrs citation checker and its self-test`

### Commands

Run from the repository root.

1. Run `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` and require a line that starts with `citations: ok` and exit 0.
2. Run `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` and require a line that starts with `self-test: ok` and exit 0.
3. Run `rg -n 'const SCAN_DIRS|const REQUIRED_TOPICS|const TAG_REQUIRED_DIRS' sk-code--holyarrs/scripts/check-citations.cjs` and require the three lists the checker reads [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:31] [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:18] [SOURCE: sk-code--holyarrs/scripts/check-citations.cjs:37].

### Expected

The checker prints `citations: ok` with its file and tag counts and exits 0. The self-test prints `self-test: ok (10 cases)` and exits 0. The script names its scan dirs, required topics and tag-required dirs.

### Evidence

Both command outputs with their exit codes and the three list rows.

### Pass / Fail

- **Pass**: the checker prints `citations: ok` and exits 0, the self-test prints `self-test: ok` and exits 0, and the three lists are present.
- **Fail**: a FAIL line appears, an ok line is missing, either command exits non-zero, or a list is missing from the script.

### Failure Triage

1. For a FAIL line from the checker, read the file and line it names and repair the tag, the topic, the banned word or the em dash it names.
2. For a failing self-test case, read the case name in the output and compare the fixture with the case expectation in the script.
3. For a non-zero exit without a FAIL line, confirm the command ran from the repository root and that the script path resolves.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Root catalog with the feature inventory |
| [Citation and wording checks](../../references/feature-catalog/features--routing-references-and-checks.md#citation-and-wording-checks) | Catalog feature this scenario tries |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `scripts/check-citations.cjs` | Citation and wording checker with its self-test |
| `SKILL.md` | Success criteria that require the checker to pass |
| `README.md` | Local checks block that lists the checker command |
| `app/backend/cmd/holyarrs/words_test.go` | The app word test whose banned list the checker carries |

---

## 5. SOURCE METADATA

- Group: Surface
- Playbook ID: MU-005
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `surface/citation-checker.md`

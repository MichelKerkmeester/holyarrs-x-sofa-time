---
title: "Tasks: One standard for all skills"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "one standard for all skills tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: skill-standard

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|---|---|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

`S` is `sk-holyarrs-nas`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Read the three standards with their templates and list what the checker reports (`sk-holyarrs-nas`). Verify: `bash fork/check-skills.sh sk-holyarrs-nas` prints `FAILED: check-skills`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Repair the skill form, headers and root files (`sk-holyarrs-nas/SKILL.md`). Verify: `bash fork/check-skills.sh sk-holyarrs-nas` prints `PASS sk-holyarrs-nas skill` and `PASS sk-holyarrs-nas root`.
- [x] T003 Write the feature catalog (`sk-holyarrs-nas/feature-catalog/feature-catalog.md`). Verify: `bash fork/check-skills.sh sk-holyarrs-nas` prints `PASS sk-holyarrs-nas catalog`.
- [x] T004 Bring the playbook into the form of the standard (`sk-holyarrs-nas/manual-testing-playbook/manual-testing-playbook.md`). Verify: `bash fork/check-skills.sh sk-holyarrs-nas` prints `PASS sk-holyarrs-nas playbook` and `PASS sk-holyarrs-nas links`.
- [x] T005 Raise the version and write its entry (`sk-holyarrs-nas/changelog/`). Verify: the entry named after the version in `SKILL.md` exists.
- [x] T006 Test the checker with a complete stand-in skill and one broken copy per rule (`fork/test-check-skills.sh`). Verify: `bash fork/test-check-skills.sh` prints `PASS`.
- [x] T007 Add the rule for every skill (`fork/AGENTS.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` prints `OK: write-tool-rules`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T008 Run each scenario that can run here and record the result (`tasks.md`). Verify: every scenario has PASS, FAIL or SKIP with a reason.
- [ ] T009 Run every criterion of `goal.md` (`goal.md`). Verify: each exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] `bash fork/check-skills.sh sk-nas--holyarrs` prints `OK: check-skills`
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:evidence -->
## Evidence of the checker half

Several workers built this phase. This section records the half that owns the checker and the rule. The red results below are from before the halves were joined.

### T001

Read completely: `SKILL.md`, `ROUTER.md`, the references and the templates of `sk-create-skill`, `sk-create-feature-catalog` and `sk-create-manual-testing-playbook` under `.skilled/skills/sk-doc/`, and the finished examples `.skilled/skills/sk-prompt` and `.skilled/skills/sk-git`.

`CHECK_SKILLS_LINES=200 bash fork/check-skills.sh sk-holyarrs-nas` exits 1 and prints:

```text
PASS sk-holyarrs-nas skill
FAIL sk-holyarrs-nas root
FAIL sk-holyarrs-nas catalog
PASS sk-holyarrs-nas playbook
PASS sk-holyarrs-nas links
FAILED: check-skills 2 of 5 checks
```

The root check reports that `graph-metadata.json`, `leaf-manifest.config.json`, `leaf-manifest.json` and `leaf-aliases.json` are missing, and that the resource paths of `ROUTER.md` resolve to no declared mode. The catalog check reports `feature-catalog/feature-catalog.md is missing`.

### T006

`bash fork/test-check-skills.sh` exits 0 in about 4 to 7 seconds and prints one PASS line per case:

```text
PASS sk-checktest-ok
PASS sk-checktest-badname
PASS sk-checktest-noheader
PASS sk-checktest-noleaf
PASS sk-checktest-nocatalog
PASS sk-checktest-noscenario
PASS sk-checktest-orphan
PASS sk-checktest-deadlink
PASS sk-checktest-nopass
PASS sk-checktest-crash
PASS badflag
PASS noskillmd
PASS noskilled
PASS othercwd
PASS spacepath
PASS emptydisc
PASS emptydisc (nothing like: unbound)
PASS linksusage
PASS: every case exits as it should and prints its own reason
```

Each case checks the exit code and the printed reason. The broken copies and their reasons:

| Case | Exactly one thing broken | Printed reason that must appear |
|------|--------------------------|--------------------------------|
| `sk-checktest-ok` | Nothing. The complete stand-in | `OK: check-skills 1 skills`, exit 0 |
| `sk-checktest-badname` | The `name:` of `SKILL.md` differs from the folder | `SKILL.md says 'sk-checktest-other'` |
| `sk-checktest-noheader` | The RULES section of `SKILL.md` is removed | `Missing required sections: RULES` |
| `sk-checktest-noleaf` | `leaf-manifest.json` is deleted | `leaf-manifest.json` in the root failure |
| `sk-checktest-nocatalog` | `feature-catalog/feature-catalog.md` is deleted | `feature-catalog/feature-catalog.md is missing` |
| `sk-checktest-noscenario` | The feature file loses its scenario link and holds no reason | `names no scenario and no reason` |
| `sk-checktest-orphan` | The feature file gives a reason, so no feature names the scenario | `no feature of the catalog names this scenario` |
| `sk-checktest-deadlink` | `SKILL.md` gains a link to a file that is not there | `dead link` |
| `sk-checktest-nopass` | The scenario loses its pass and fail text | `pass/fail criteria are missing` |
| `sk-checktest-crash` | A reference file holds invalid UTF-8 | `Traceback`, and the crash counts as a failure |
| `badflag` | The checker gets an unknown flag | `unknown flag '--bogus'`, exit 2 |
| `noskillmd` | The folder argument holds no `SKILL.md` | `holds no SKILL.md`, exit 2 |
| `noskilled` | The root holds no `.skilled` link | `needs the link .skilled`, exit 2 |
| `othercwd` | The checker runs from another folder | `OK: check-skills`, exit 0 |
| `spacepath` | The checkout path holds a space | `OK: check-skills`, exit 0 |
| `emptydisc` | An empty repository on bash 3.2, no arguments | `no skill found`, exit 2, and no unbound variable error |
| `sk-checktest-nofeature` | The catalog keeps its index and loses every feature | `the catalog holds no feature` |
| `sk-checktest-notest` | The playbook keeps its index and loses every scenario | `the playbook holds no scenario` |
| `linksusage` | `check-skill-links.py` runs without arguments | `usage: check-skill-links.py`, exit 2 |

The single-break cases also assert `FAILED: check-skills 1 of 5 checks`, so exactly one part fails per break. The crash case asserts `2 of 5`, because the skill check and the links check both read the broken file.

### T007

The rule stands in `fork/AGENTS.md` under the heading `Skills`. It names `sk-create-skill`, `sk-create-feature-catalog`, `sk-create-manual-testing-playbook` and `fork/check-skills.sh`. `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` prints `OK: write-tool-rules` and exits 0. `fork/README.md` names the checker and its tests.

### T008

The scenarios of this half are the cases of `fork/test-check-skills.sh`. All of them ran here and passed, with the real output above. The scenarios of the NAS playbook were not run by this half.

### T009

Every criterion of `goal.md` was run from the repository root with bash. The exit codes are real:

| Criterion | Command | Exit |
|-----------|---------|------|
| 1 | `set -o pipefail; bash fork/check-skills.sh sk-holyarrs-nas \| rg -q '^OK: check-skills'` | 1 |
| 2 | the `find` count of catalog and playbook files of `sk-holyarrs-nas` | 1 |
| 3 | `bash fork/test-check-skills.sh` | 0 |
| 4 | `rg -qF 'fork/check-skills.sh' fork/AGENTS.md && rg -qF 'sk-create-feature-catalog' fork/AGENTS.md && node fork/write-tool-rules.cjs --check` | 0 |
| 5 | the changelog and em dash check of `sk-holyarrs-nas` | 1 |

Criteria 1, 2 and 5 judge `sk-holyarrs-nas`. That skill is the other half, so they stay red here. Criteria 3 and 4 judge this half and exit 0.
## Evidence (Half A, the form)

Checker run after the form repair, from the repository root:

```text
$ CHECK_SKILLS_LINES=200 bash fork/check-skills.sh sk-holyarrs-nas
PASS sk-holyarrs-nas skill
PASS sk-holyarrs-nas root
PASS sk-holyarrs-nas catalog
PASS sk-holyarrs-nas playbook
FAIL sk-holyarrs-nas links
    sk-holyarrs-nas/manual-testing-playbook/operations/send-the-to-do-list.md: no feature of the catalog names this scenario
    (6 more scenarios, same reason)
FAILED: check-skills 1 of 5 checks
```

The `links` failure is expected. Half B writes the per-feature catalog files that name each scenario. Until then no feature names a scenario.

Completion criteria run from the repository root:

| # | Command | Exit | Note |
|---|---------|------|------|
| 1 | `set -o pipefail; bash fork/check-skills.sh sk-holyarrs-nas \| rg -q '^OK: check-skills'` | 1 | `links` fails. Half B writes the catalog content. |
| 2 | `test "$(find sk-holyarrs-nas/feature-catalog -mindepth 2 -name '*.md' \| wc -l)" -ge 6 && ...` | 1 | 0 per-feature files. Half B writes them. Playbook has 7. |
| 3 | `bash fork/test-check-skills.sh` | 127 | File does not exist. Half B2 owns `fork/`. |
| 4 | `rg -qF 'fork/check-skills.sh' fork/AGENTS.md && ...` | 1 | `fork/AGENTS.md` names neither. Half B2 owns `fork/`. |
| 5 | changelog entry exists, names `feature-catalog`, no em dash | 0 | Passes. |

Files changed by half A:

- `sk-holyarrs-nas/SKILL.md`: version 1.0.4.0 to 1.1.0.0. Added a Catalog and Playbook subsection to the references.
- `sk-holyarrs-nas/ROUTER.md`: version 1.0.3.0 to 1.1.0.0. Added the CATALOG intent to the prose model, INTENT_SIGNALS and RESOURCE_MAP.
- `sk-holyarrs-nas/README.md`: folder structure names the new root files and `feature-catalog/`. Checks table and related documents link the catalog. Latest release notes point to v1.1.0.0.
- `sk-holyarrs-nas/graph-metadata.json`: created. Advisor identity with domains and intent signals.
- `sk-holyarrs-nas/leaf-manifest.config.json`: created. Declares references, assets, feature-catalog and manual-testing-playbook as leaf roots.
- `sk-holyarrs-nas/leaf-manifest.json`: generated by `bash fork/check-skills.sh --write sk-holyarrs-nas`.
- `sk-holyarrs-nas/leaf-aliases.json`: generated by the same command.
- `sk-holyarrs-nas/feature-catalog/feature-catalog.md`: created as the root skeleton. Half B fills in the per-feature content.
- `sk-holyarrs-nas/changelog/v1.1.0.0.md`: created. Names the feature catalog and the playbook form.
- `sk-holyarrs-nas/changelog/README.md`: added importance_tier, contextType, version 1.1.0.0. Added the v1.1.0.0 row.
- `sk-holyarrs-nas/references/README.md`: added importance_tier, contextType, version 1.1.0.0.
- `sk-holyarrs-nas/assets/README.md`: added importance_tier, contextType, version 1.1.0.0.
- `sk-holyarrs-nas/assets/nas-snapshot/README.md`: added importance_tier, contextType, version 1.1.0.0.
- `sk-holyarrs-nas/benchmark/README.md`: added version 1.1.0.0.
- `sk-holyarrs-nas/benchmark/reports/README.md`: added version 1.1.0.0.
- `sk-holyarrs-nas/scripts/README.md`: added importance_tier, contextType, version 1.1.0.0.

No `recipes/` folder exists in this skill. The spec names one under Files to Change. Nothing to change there.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

---
title: "Tasks: Phase 3: Repair of the review findings"
description: "Seven repair lanes, one join and one proof."
trigger_phrases:
  - "repair review findings tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: Repair of the review findings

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup
- [x] T001 Split the findings into lanes without shared files (`plan.md`). Verify: each finding of the report has one lane per file.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation
- [x] T002 [P] NAS skill (`sk-holyarrs-nas/`). Verify: `bash fork/check-skills.sh sk-holyarrs-nas` exits 0.
- [x] T003 [P] CLI skill (`sk-cli--holyarrs/`). Verify: `bash fork/check-skills.sh sk-cli--holyarrs` exits 0.
- [x] T004 [P] Code skill, references of backend and build (`sk-code--holyarrs/references/`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` exits 0.
- [x] T005 [P] Code skill, frontend, recipes and assets (`sk-code--holyarrs/assets/`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` exits 0.
- [x] T006 [P] Code skill, router, playbook and README (`sk-code--holyarrs/ROUTER.md`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` exits 0.
- [x] T007 [P] Git skill, design system lists and skill check (`sk-git--holyarrs/`). Verify: `bash fork/check-skills.sh sk-git--holyarrs` exits 0.
- [x] T008 [P] Changelogs of the code and Git skills (`sk-code--holyarrs/changelog/`). Verify: `bash fork/check-skills.sh sk-git--holyarrs` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification
- [x] T009 Write the generated leaf files again (`leaf-manifest.json`). Verify: `bash fork/check-skills.sh` exits 0.
- [x] T010 Check the design system (`design-system/`). Verify: `node design-system/scripts/check.mjs` exits 0.
- [x] T011 Read each serious finding again (`implementation-summary.md`). Verify: its Verification table names all seven.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria
- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] Each serious finding read again after the repair
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References
- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Findings**: See `../002-review-holyarrs-fork-skills/review/review-report.md`
<!-- /ANCHOR:cross-refs -->

---

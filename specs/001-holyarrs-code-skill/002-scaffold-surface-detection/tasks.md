---
title: "Tasks: Phase 2: scaffold-surface-detection"
description: "Ordered tasks to create the private HOLYARRS skill scaffold, surface metadata and detection probes."
trigger_phrases:
  - "scaffold surface detection tasks"
  - "holyarrs code skill scaffold tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 2: scaffold-surface-detection

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Mark | Meaning |
|------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable |
| `B` | Blocked |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. No Watch Set is declared in `spec.md`, so tasks carry no verification stamp.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the read-only source release (`VERSION`). Verify: `cat VERSION` prints `1.4.26`.
- [x] T002 Create the skill root and its local link (`sk-code--holyarrs/`, `.skilled/skills/local-sk-code--holyarrs`). Verify: `test -L .skilled/skills/local-sk-code--holyarrs && echo linked` prints `linked`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the workspace surface probe (`sk-code--holyarrs/scripts/detect-workspace-surface.cjs`). Verify: `node --check sk-code--holyarrs/scripts/detect-workspace-surface.cjs && echo ok` prints `ok`.
- [x] T004 Write the file-label probe (`sk-code--holyarrs/scripts/check-file-labels.cjs`). Verify: `node --check sk-code--holyarrs/scripts/check-file-labels.cjs && echo ok` prints `ok`.
- [x] T005 Write the skill contract with required sections, name `sk-code-holyarrs`, version `0.1.0.0` and a link to `./ROUTER.md` (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T006 Write the sibling machine router with the initial intents and guarded pseudocode (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'discover_markdown_resources' sk-code--holyarrs/ROUTER.md && rg -q 'UNKNOWN_FALLBACK' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [x] T007 Write the skill overview and local check list (`sk-code--holyarrs/README.md`). Verify: `rg -q 'HOLYARRS' sk-code--holyarrs/README.md && echo ok` prints `ok`.
- [x] T008 Write the surface metadata with family `sk-code`, label `HOLYARRS`, role `specific`, markers and one file label regression (`sk-code--holyarrs/graph-metadata.json`). Verify: `rg -q '"label": "HOLYARRS"' sk-code--holyarrs/graph-metadata.json && rg -q '"family": "sk-code"' sk-code--holyarrs/graph-metadata.json && echo ok` prints `ok`.
- [x] T009 Make git ignore the tool folder on this machine, with `/.skilled/` in `.git/info/exclude` when it is not ignored yet (`.git/info/exclude`). Verify: `git check-ignore -q .skilled/skills/local-sk-code--holyarrs && ! git check-ignore -q --no-index sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T010 Write the changelog index (`sk-code--holyarrs/changelog/README.md`). Verify: `test -f sk-code--holyarrs/changelog/README.md && echo ok` prints `ok`.
- [x] T011 Write the first release note (`sk-code--holyarrs/changelog/v0.1.0.0.md`). Verify: `rg -q '0.1.0.0' sk-code--holyarrs/changelog/v0.1.0.0.md && echo ok` prints `ok`.
- [x] T012 Write the playbook index with routing and detection scenarios (`sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `rg -q 'HOLYARRS' sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md && echo ok` prints `ok`.
- [x] T013 Write the benchmark layout (`sk-code--holyarrs/benchmark/README.md`). Verify: `test -f sk-code--holyarrs/benchmark/README.md && echo ok` prints `ok`.
- [x] T014 Write the empty benchmark run index (`sk-code--holyarrs/benchmark/reports/README.md`). Verify: `test -f sk-code--holyarrs/benchmark/reports/README.md && echo ok` prints `ok`.
- [x] T015 Commit the skill, and `fork/README.md` and `fork/repin.sh` where they are not committed yet, and push nothing (`fork/`). Verify: `test -n "$(git ls-files sk-code--holyarrs/SKILL.md)" && test -z "$(git status --porcelain -- fork)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T016 Check the skill contract frontmatter name, version and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.0.0$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T017 Check that the skill has no leaf manifest, as only its own scripts check it (`sk-code--holyarrs/`). Verify: `test ! -e sk-code--holyarrs/leaf-manifest.json && test ! -e sk-code--holyarrs/leaf-aliases.json && echo ok` prints `ok`.
- [x] T018 Run the workspace surface probe (`sk-code--holyarrs/scripts/detect-workspace-surface.cjs`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS`.
- [x] T019 Run the file-label probe (`sk-code--holyarrs/scripts/check-file-labels.cjs`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [x] T020 Run the private skill surface probes as the detection gate (`sk-code--holyarrs/scripts/`). Hub route visibility for private surfaces stays blocked on compiled-route support. Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [x] T021 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`, `AGENTS.md`, `.gitignore`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy AGENTS.md .gitignore && test -z "$(git status --porcelain -- app docs deploy sk-code--holyarrs)" && test -n "$(git ls-files sk-code--holyarrs/SKILL.md)" && echo clean` prints `clean`.
- [x] T022 Check the surface probe on a plain copy of HolyArrs and on an empty folder (`sk-code--holyarrs/scripts/detect-workspace-surface.cjs`). Verify: `p=.skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs; c=$(mktemp -d) && git archive 1.4.26 app | tar -x -C "$c" && SKILLED_ROOT="$PWD" node $p "$c" && SKILLED_ROOT="$PWD" node $p "$(mktemp -d)"` prints `HOLYARRS` and then `null`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [x] Skill contract check passes and all four phase test commands from `phases.json` pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Phase list**: See `../phases.json`
- **Source release**: See `VERSION`
<!-- /ANCHOR:cross-refs -->

---

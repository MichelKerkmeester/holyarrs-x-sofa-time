---
title: "Tasks: Phase 10: citation-checker-and-final-pass"
description: "Ordered tasks to add the citation checker and self-test, refresh the skill metadata and run the skill checks to a clean final pass."
trigger_phrases:
  - "citation checker and final pass tasks"
  - "holyarrs citation checker final pass tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 10: citation-checker-and-final-pass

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

- [x] T001 Confirm the phase 009 checklists, templates and playbook exist (`sk-code--holyarrs/assets/checklists/backend-change-checklist.md`). Verify: `test -f sk-code--holyarrs/assets/checklists/backend-change-checklist.md && test -f sk-code--holyarrs/assets/templates/route-handler.md && test -f sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && echo ok` prints `ok`.
- [x] T002 Confirm the skill probes exist and `fork/` is tracked (`sk-code--holyarrs/scripts/`). Verify: `test -f sk-code--holyarrs/scripts/detect-workspace-surface.cjs && test -f sk-code--holyarrs/scripts/check-file-labels.cjs && ! test -e fork/.git && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Write the CommonJS checker shell that reads the repo root argument, exits 2 on a bad argument and walks the skill docs (`sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node --check sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [x] T004 Add the source citation tag check for file existence, positive start line, reversed range and end bound (`sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `rg -qF 'SOURCE:' sk-code--holyarrs/scripts/check-citations.cjs && rg -q 'FAIL ' sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [x] T005 Add the sixteen required topics (`-tags structure`, `make test`, `precompress`, `phone-audit`, `repin.sh`, `server-words`, `held_features`, `RoutePerms`, `RouteScopes`, `ReadRoutes`, `tableOwner`, `store_delete_person`, `baseline-migrations`, `routeOwners`, `routePackages`, `openapi.json`), banned-word scan and em dash scan (`sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `rg -q '2014' sk-code--holyarrs/scripts/check-citations.cjs && rg -q 'RoutePerms' sk-code--holyarrs/scripts/check-citations.cjs && rg -q 'openapi.json' sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [x] T006 Add the nine-case `--self-test` mode and the success summary line (`sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` exits 0 and prints `self-test: ok (9 cases)`.
- [x] T007 Update the README with the checker command, the final check list and the design system sync rule (`sk-code--holyarrs/README.md`). Verify: `rg -q 'check-citations.cjs' sk-code--holyarrs/README.md && rg -q 'design-system' sk-code--holyarrs/README.md && echo ok` prints `ok`.
- [x] T008 Update the skill contract with the checker pointer and set version `0.1.8.0` (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q 'check-citations.cjs' sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T009 Update the router with the final check intent and set version `1.0.8.0` (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'check-citations.cjs' sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.8.0$' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [x] T010 Update the metadata signals and key files for the checker and final checks (`sk-code--holyarrs/graph-metadata.json`). Verify: `rg -q 'check-citations.cjs' sk-code--holyarrs/graph-metadata.json && echo ok` prints `ok`.
- [x] T011 Add the rule that a reference or recipe file without a source tag fails (`sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `rg -q 'no source tag' sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [x] T012 Write the changelog entry for version `0.1.8.0` (`sk-code--holyarrs/changelog/v0.1.8.0.md`). Verify: `rg -q '0.1.8.0' sk-code--holyarrs/changelog/v0.1.8.0.md && rg -q 'check-citations.cjs' sk-code--holyarrs/changelog/v0.1.8.0.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T013 Run the citation checker on the skill corpus (`sk-code--holyarrs/`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . | rg -q '^citations: ok' && echo ok` prints `ok`.
- [x] T014 Run the citation checker self-test (`sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` prints `self-test: ok (9 cases)`.
- [x] T015 Check the skill contract frontmatter name, version and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [x] T016 Check every reference and recipe file has a source tag (`sk-code--holyarrs/references`, `sk-code--holyarrs/references/recipes`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' -g '*.md' sk-code--holyarrs/references sk-code--holyarrs/references/recipes` prints no lines.
- [x] T017 Check the skill has no leaf manifest (`sk-code--holyarrs/`). Verify: `test ! -e sk-code--holyarrs/leaf-manifest.json && test ! -e sk-code--holyarrs/leaf-aliases.json && echo ok` prints `ok`.
- [x] T018 Check the skill docs have no em dash (`sk-code--holyarrs/`). Verify: `! rg -q '\x{2014}' sk-code--holyarrs && echo clean` prints `clean`.
- [x] T019 Commit the change and push nothing (`fork/`). Verify: `test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- sk-code--holyarrs)" && echo ok` prints `ok`.
- [x] T020 Check `fork/` did not become a repository of its own (`fork/`). Verify: `! test -e fork/.git && echo ok` prints `ok`.
- [x] T021 Run the private surface probes for the final skill (`sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [x] T022 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `B` blocked tasks remaining
- [x] Manual verification passed
- [x] Checker, self-test, skill contract check, private surface probes and tag check pass
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:evidence -->
## Evidence

Run from the repository root on 2026-12-30. Every command below exits 0.

| Check | Result |
|-------|--------|
| T013 checker on the corpus | `citations: ok files=61 tags=1485` |
| T014 self-test | `self-test: ok (9 cases)` |
| Goal criterion 3, bad argument | exit 2 for a missing path, a missing argument and an unknown flag |
| Goal criterion 4, independent shell citation check | exit 0, agrees with the checker on every tag |
| T015 skill contract | `ok` for name, version 0.1.8.0 and the ROUTER link |
| T016 tag coverage of references and recipes | no file without a tag |
| T017 and T018 leaf files and em dashes | none found |
| T021 private probes | `HOLYARRS` from both |
| T022 HolyArrs tree | clean against 1.4.26 |
| Break-tests on copies outside the repository | 15 of 15 mistakes failed for the named reason, the intact control passed |

The ROUTER.md edit moved lines. Every citation of `ROUTER.md`, `SKILL.md`, `README.md` and `graph-metadata.json` in the skill was opened after the last edit. The stale ones were corrected in the five playbook scenarios and in `references/private-surface-setup.md`. Each corrected citation was read against its target line.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Phase list**: See `../phases.json`
- **Previous phase**: See `../009-checklists-templates-playbook/spec.md`
- **Design system topic**: See `../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---

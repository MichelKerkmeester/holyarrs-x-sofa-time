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

- [ ] T001 Confirm the phase 009 checklists, templates and playbook exist (`fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md`). Verify: `test -f fork/sk-code--holyarrs/assets/checklists/backend-change-checklist.md && test -f fork/sk-code--holyarrs/assets/templates/route-handler.md && test -f fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && echo ok` prints `ok`.
- [ ] T002 Confirm the skill probes exist and `fork/` is tracked (`fork/sk-code--holyarrs/scripts/`). Verify: `test -f fork/sk-code--holyarrs/scripts/detect-workspace-surface.cjs && test -f fork/sk-code--holyarrs/scripts/check-file-labels.cjs && ! test -e fork/.git && echo ok` prints `ok`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the CommonJS checker shell that reads the repo root argument, exits 2 on a bad argument and walks the skill docs (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node --check fork/sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [ ] T004 Add the source citation tag check for file existence, positive start line, reversed range and end bound (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `rg -qF 'SOURCE:' fork/sk-code--holyarrs/scripts/check-citations.cjs && rg -q 'FAIL ' fork/sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [ ] T005 Add the sixteen required topics (`-tags structure`, `make test`, `precompress`, `phone-audit`, `repin.sh`, `server-words`, `held_features`, `RoutePerms`, `RouteScopes`, `ReadRoutes`, `tableOwner`, `store_delete_person`, `baseline-migrations`, `routeOwners`, `routePackages`, `openapi.json`), banned-word scan and em dash scan (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `rg -q '2014' fork/sk-code--holyarrs/scripts/check-citations.cjs && rg -q 'RoutePerms' fork/sk-code--holyarrs/scripts/check-citations.cjs && rg -q 'openapi.json' fork/sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [ ] T006 Add the nine-case `--self-test` mode and the success summary line (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` exits 0 and prints `self-test: ok (9 cases)`.
- [ ] T007 Update the README with the checker command, the final check list and the design system sync rule (`fork/sk-code--holyarrs/README.md`). Verify: `rg -q 'check-citations.cjs' fork/sk-code--holyarrs/README.md && rg -q 'design-system' fork/sk-code--holyarrs/README.md && echo ok` prints `ok`.
- [ ] T008 Update the skill contract with the checker pointer and set version `0.1.8.0` (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q 'check-citations.cjs' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T009 Update the router with the final check intent and set version `1.0.8.0` (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'check-citations.cjs' fork/sk-code--holyarrs/ROUTER.md && rg -q '^version: 1.0.8.0$' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T010 Update the metadata signals and key files for the checker and final checks (`fork/sk-code--holyarrs/graph-metadata.json`). Verify: `rg -q 'check-citations.cjs' fork/sk-code--holyarrs/graph-metadata.json && echo ok` prints `ok`.
- [ ] T011 Add the rule that a reference or recipe file without a source tag fails (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `rg -q 'no source tag' fork/sk-code--holyarrs/scripts/check-citations.cjs && echo ok` prints `ok`.
- [ ] T012 Write the changelog entry for version `0.1.8.0` (`fork/sk-code--holyarrs/changelog/v0.1.8.0.md`). Verify: `rg -q '0.1.8.0' fork/sk-code--holyarrs/changelog/v0.1.8.0.md && rg -q 'check-citations.cjs' fork/sk-code--holyarrs/changelog/v0.1.8.0.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T013 Run the citation checker on the skill corpus (`fork/sk-code--holyarrs/`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . | rg -q '^citations: ok' && echo ok` prints `ok`.
- [ ] T014 Run the citation checker self-test (`fork/sk-code--holyarrs/scripts/check-citations.cjs`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test` prints `self-test: ok (9 cases)`.
- [ ] T015 Check the skill contract frontmatter name, version and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T016 Check every reference and recipe file has a source tag (`fork/sk-code--holyarrs/references`, `fork/sk-code--holyarrs/recipes`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' -g '*.md' fork/sk-code--holyarrs/references fork/sk-code--holyarrs/recipes` prints no lines.
- [ ] T017 Check the skill has no leaf manifest (`fork/sk-code--holyarrs/`). Verify: `test ! -e fork/sk-code--holyarrs/leaf-manifest.json && test ! -e fork/sk-code--holyarrs/leaf-aliases.json && echo ok` prints `ok`.
- [ ] T018 Check the skill docs have no em dash (`fork/sk-code--holyarrs/`). Verify: `! rg -q '\x{2014}' fork/sk-code--holyarrs && echo clean` prints `clean`.
- [ ] T019 Commit the change and push nothing (`fork/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
- [ ] T020 Check `fork/` did not become a repository of its own (`fork/`). Verify: `! test -e fork/.git && echo ok` prints `ok`.
- [ ] T021 Run the private surface probes for the final skill (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T022 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Checker, self-test, skill contract check, private surface probes and tag check pass
<!-- /ANCHOR:completion -->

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

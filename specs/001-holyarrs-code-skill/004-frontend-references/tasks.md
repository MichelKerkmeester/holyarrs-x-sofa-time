---
title: "Tasks: Phase 4: frontend-references"
description: "Ordered tasks to write the seven cited frontend reference files, add the design system sync rule, update the skill router and verify the phase."
trigger_phrases:
  - "frontend references tasks"
  - "holyarrs frontend references tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: frontend-references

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

- [ ] T001 Confirm the phase 002 scaffold and router exist (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `test -f fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T002 Count the English message files and keys before writing facts (`app/frontend/src/lib/core/i18n/messages/en`). Verify: `find app/frontend/src/lib/core/i18n/messages/en -name '*.json' | wc -l` prints `62` and `jq -s 'add | length' app/frontend/src/lib/core/i18n/messages/en/*.json` prints `15564`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the architecture and modules reference (`fork/sk-code--holyarrs/references/frontend/architecture-and-modules.md`). Verify: `rg -q 'MAX_CORE_FILES' fork/sk-code--holyarrs/references/frontend/architecture-and-modules.md && echo ok` prints `ok`.
- [ ] T004 Write the state and runes reference (`fork/sk-code--holyarrs/references/frontend/state-and-runes.md`). Verify: `rg -q 'onSignedOut' fork/sk-code--holyarrs/references/frontend/state-and-runes.md && echo ok` prints `ok`.
- [ ] T005 Write the routes and guards reference (`fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -q 'session.can' fork/sk-code--holyarrs/references/frontend/routes-and-guards.md && echo ok` prints `ok`.
- [ ] T006 Write the i18n and messages reference (`fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md`). Verify: `rg -q '15,591' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && echo ok` prints `ok`.
- [ ] T007 Write the tokens, RTL and accessibility reference (`fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -q 'WCAG 2.2' fork/sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && echo ok` prints `ok`.
- [ ] T008 Write the testing and checks reference (`fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -q 'testMatch' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md && echo ok` prints `ok`.
- [ ] T009 Write the traps and release moves reference and record the sync rule that a screen or shared rule change updates `design-system/` and this code skill in the same piece of work (`fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`). Verify: `rg -q 'design-system/' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md && rg -q 'same piece of work' fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md && echo ok` prints `ok`.
- [ ] T010 Add the frontend intent and its seven resources to the router (`fork/sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'frontend/i18n-and-messages.md' fork/sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
- [ ] T011 Write the frontend references changelog entry (`fork/sk-code--holyarrs/changelog/v0.1.2.0.md`). Verify: `rg -q '0.1.2.0' fork/sk-code--holyarrs/changelog/v0.1.2.0.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T012 Check the skill contract frontmatter name and ROUTER link (`fork/sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
- [ ] T013 Run the private surface probes after the frontend references are added (`fork/sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
- [ ] T014 Run the frontend citation search (`fork/sk-code--holyarrs/references/frontend/*.md`). Verify: `rg -q "structure-graph|page-words|pack-lang|tokens.css" .skilled/skills/local-sk-code--holyarrs/references/frontend/*.md && echo ok` prints `ok`.
- [ ] T015 Check that the new reference docs have no em dash (`fork/sk-code--holyarrs/references/frontend/*.md`). Verify: `! rg -q '\x{2014}' fork/sk-code--holyarrs/references/frontend/*.md && rg -q 'page-words' fork/sk-code--holyarrs/references/frontend/i18n-and-messages.md && echo clean` prints `clean`.
- [ ] T016 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
- [ ] T017 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`fork/sk-code--holyarrs/references/frontend/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/frontend/*.md` prints no lines.
- [ ] T018 Commit the change and push nothing (`fork/sk-code--holyarrs/`). Verify: `test -n "$(git ls-files fork/sk-code--holyarrs)" && test -z "$(git status --porcelain -- fork/sk-code--holyarrs)" && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Skill contract check and private surface probes pass with all seven frontend references and the sync rule present
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Phase list**: See `../phases.json`
- **Previous phase**: See `../003-backend-references/spec.md`
- **Design system topic**: See `../../002-holyarrs-design-system/spec.md`
<!-- /ANCHOR:cross-refs -->

---

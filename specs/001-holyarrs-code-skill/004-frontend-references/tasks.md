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

- [x] T001 Confirm the phase 002 scaffold and router exist (`sk-code--holyarrs/ROUTER.md`). Verify: `test -f sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0.
- [x] T002 Count the English message files and keys before writing facts (`app/frontend/src/lib/core/i18n/messages/en`). Verify: `find app/frontend/src/lib/core/i18n/messages/en -name '*.json' | wc -l` prints `62` and `jq -s 'add | length' app/frontend/src/lib/core/i18n/messages/en/*.json` prints `15564`.
  Evidence: both commands run from the repository root. The file count prints `62`. The key count prints `15591`, not `15564`. The `15564` in this task text does not match the repository at release 1.4.26. `goal.md` decision D4 names 15,591 keys, which matches the count. The task text was not edited because the completion commands are the contract.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Write the architecture and modules reference (`sk-code--holyarrs/references/frontend/architecture-and-modules.md`). Verify: `rg -q 'MAX_CORE_FILES' sk-code--holyarrs/references/frontend/architecture-and-modules.md && echo ok` prints `ok`.
  Evidence: not this worker's part. The other worker of this phase writes this file in their own copy. It is absent here, so this verify stays red in this copy.
- [ ] T004 Write the state and runes reference (`sk-code--holyarrs/references/frontend/state-and-runes.md`). Verify: `rg -q 'onSignedOut' sk-code--holyarrs/references/frontend/state-and-runes.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
- [ ] T005 Write the routes and guards reference (`sk-code--holyarrs/references/frontend/routes-and-guards.md`). Verify: `rg -q 'session.can' sk-code--holyarrs/references/frontend/routes-and-guards.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
- [ ] T006 Write the i18n and messages reference (`sk-code--holyarrs/references/frontend/i18n-and-messages.md`). Verify: `rg -q '15,591' sk-code--holyarrs/references/frontend/i18n-and-messages.md && echo ok` prints `ok`.
  Evidence: not this worker's part. Written by the other worker. Absent here.
- [x] T007 Write the tokens, RTL and accessibility reference (`sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md`). Verify: `rg -q 'WCAG 2.2' sk-code--holyarrs/references/frontend/ui-tokens-rtl-a11y.md && echo ok` prints `ok`.
  Evidence: file written with 22 checked `[SOURCE: ...]` tags. Verify prints `ok`, exit 0. Every cited path and line range was opened and read at release 1.4.26.
- [x] T008 Write the testing and checks reference (`sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `rg -q 'testMatch' sk-code--holyarrs/references/frontend/testing-and-checks.md && echo ok` prints `ok`.
  Evidence: file written with 18 checked `[SOURCE: ...]` tags. Verify prints `ok`, exit 0. The counts 514 and 111 were produced by the counting commands named in the file.
- [x] T009 Write the traps and release moves reference and record the sync rule that a screen or shared rule change updates `design-system/` and this code skill in the same piece of work (`sk-code--holyarrs/references/frontend/traps-and-release-moves.md`). Verify: `rg -q 'design-system/' sk-code--holyarrs/references/frontend/traps-and-release-moves.md && rg -q 'same piece of work' sk-code--holyarrs/references/frontend/traps-and-release-moves.md && echo ok` prints `ok`.
  Evidence: file written with 17 checked `[SOURCE: ...]` tags. Verify prints `ok`, exit 0.
- [x] T010 Add the frontend intent and its seven resources to the router (`sk-code--holyarrs/ROUTER.md`). Verify: `rg -q 'frontend/i18n-and-messages.md' sk-code--holyarrs/ROUTER.md && echo ok` prints `ok`.
  Evidence: one `FRONTEND` intent added in one block: a prose bullet, one `INTENT_SIGNALS` row, one `RESOURCE_MAP` entry naming all seven files and `FRONTEND` appended to `INTENT_ORDER`. Router version bumped to `1.0.2.0` as the plan states. Verify prints `ok`, exit 0. The python block compiles and a frontend prompt selects the three references present in this copy.
- [x] T011 Write the frontend references changelog entry (`sk-code--holyarrs/changelog/v0.1.2.0.md`). Verify: `rg -q '0.1.2.0' sk-code--holyarrs/changelog/v0.1.2.0.md && echo ok` prints `ok`.
  Evidence: file written. Verify prints `ok`, exit 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T012 Check the skill contract frontmatter name and ROUTER link (`sk-code--holyarrs/SKILL.md`). Verify: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
  Evidence: run from the repository root after the references were added. Prints `ok`, exit 0.
- [x] T013 Run the private surface probes after the frontend references are added (`sk-code--holyarrs/scripts/`). Verify: `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs . | rg -q '^HOLYARRS$' && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q 'HOLYARRS' && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0.
- [x] T014 Run the frontend citation search (`sk-code--holyarrs/references/frontend/*.md`). Verify: `rg -q "structure-graph|page-words|pack-lang|tokens.css" .skilled/skills/local-sk-code--holyarrs/references/frontend/*.md && echo ok` prints `ok`.
  Evidence: run from the repository root. Prints `ok`, exit 0. The match comes from `tokens.css` in `ui-tokens-rtl-a11y.md`. The other terms live in the other worker's files, which are absent in this copy.
- [ ] T015 Check that the new reference docs have no em dash (`sk-code--holyarrs/references/frontend/*.md`). Verify: `! rg -q '\x{2014}' sk-code--holyarrs/references/frontend/*.md && rg -q 'page-words' sk-code--holyarrs/references/frontend/i18n-and-messages.md && echo clean` prints `clean`.
  Evidence: the em dash search passes on the three files of this worker. The full verify stays red in this copy because `i18n-and-messages.md` is the other worker's file and is absent here.
- [x] T016 Prove no file of HolyArrs changed (`app`, `docs`, `deploy`). Verify: `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`.
  Evidence: run from the repository root. Prints `clean`, exit 0.
- [x] T017 Check every new file carries a source tag in the form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]` (`sk-code--holyarrs/references/frontend/*.md`). Verify: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/frontend/*.md` prints no lines.
  Evidence: run from the repository root over the three files present in this copy. Prints no lines. All 57 tags also passed the line-range parser of goal criterion 2. The other worker's four files are absent here.
- [x] T018 Commit the change and push nothing (`sk-code--holyarrs/`). Verify: `test -n "$(git ls-files sk-code--holyarrs)" && test -z "$(git status --porcelain -- sk-code--holyarrs)" && echo ok` prints `ok`.
  Evidence: committed on this machine with `git add` of this worker's files only and `git commit -F`. Nothing pushed. Verify prints `ok`, exit 0 after the commit.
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

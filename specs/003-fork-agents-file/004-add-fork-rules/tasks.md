---
title: "Tasks: Fork-only rules and addenda"
description: "Ordered tasks for adding the fork-only rules and addenda to fork/AGENTS.md and fork/README.md. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "add fork rules tasks"
  - "fork-only rules and addenda tasks"
  - "phase 4 add fork rules tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 4: add-fork-rules

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `p` | Parallelizable |
| `b` | Blocked |

`A` is `fork/AGENTS.md`. `R` is `fork/README.md`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command. Where a Verify line searches for `a|b|c`, it passes only when `rg -q` finds each term by itself.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 003 technical rules exist and no file of HolyArrs has an open change (`fork/AGENTS.md`). Verify: `rg -n 'app/backend/cmd/holyarrs/openapi.json|migrations/fork|routes_collections.go' fork/AGENTS.md` exits 0 and `git status --porcelain -- app docs deploy` prints nothing.
- [ ] T002 Confirm the repin and route files exist with the quoted parentheses path (`fork/repin.sh`). Verify: `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add privacy, spec-folder and path quoting rules to `fork/AGENTS.md` (`fork/AGENTS.md`). Verify: `rg -n 'holyarrs-x-sofa-time|Never push|word of the owner|private details|specs/z_personal|AGPL-3.0|synthetic|specs/NNN-<slug>|shared-decisions.md|next free number|right to left|root of the clone|precompress.mjs|server-words.mjs' fork/AGENTS.md` prints every term.
- [ ] T004 Add repin steps and the own migration series to `fork/AGENTS.md` (`fork/AGENTS.md`). Verify: `rg -n 'sofa-time|repin.sh status|repin.sh undo|write-tool-rules.cjs|never renumber|migrations/fork|006-f01-watched-history' fork/AGENTS.md` prints every term.
- [ ] T005 Add commit form, the one repository `holyarrs-x-sofa-time` and its branch `sofa-time`, conditional code skill and design-system pointers and the final checks block to `fork/AGENTS.md` (`fork/AGENTS.md`). Verify: `rg -n 'Area: what changes|Co-Authored-By|holyarrs-x-sofa-time|one repository|local-sk-code--holyarrs|design-system/START.md|check.mjs|npm --prefix app/frontend ci|run build|e2e -- --project|before and after|make test|-tags structure' fork/AGENTS.md` prints every term.
- [ ] T014 Add the CLI rule, the git skill pointer and the release check of the CLI (`fork/AGENTS.md`). Verify: `rg -n 'route-places.txt|sk-git--holyarrs|check-release.sh' fork/AGENTS.md` prints every term.
- [ ] T006 Update `fork/README.md` to drop "later pull request", "private" and "on this Mac only", and match the fork rules (`fork/README.md`). Verify: `! rg -n 'later pull request|next free migration number|Private HolyArrs|this Mac only|Nothing here goes public' fork/README.md` exits 0 and `rg -n 'AGENTS.md|migrations/fork' fork/README.md` prints matches.
- [ ] T012 Write the tool files again (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T007 Verify the README and rule file point at `AGENTS.md` (`fork/AGENTS.md`, `fork/README.md`). Verify: `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` prints matches in both files and `! rg -n 'later pull request' fork/README.md` exits 0.
- [ ] T008 Verify the quoted path command resolves (`app/frontend/src/routes/(frame)/settings-content.css`). Verify: `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exits 0.
- [ ] T009 Verify repin status and that no file of HolyArrs has an open change (`fork/repin.sh`). Verify: `bash fork/repin.sh status` prints base `1.4.26` (without `upstream` say so and stop), and `git status --porcelain -- app docs deploy` prints nothing.
- [ ] T013 Commit both files and the two copies (`fork/README.md`). Verify: `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
- [ ] T011 Run the Go checks named in the new checks block (`AGENTS.md`). Verify: `npm --prefix app/frontend ci && npm --prefix app/frontend run build` exits 0, `go vet ./...` exits 0, `go test -tags structure ./app/backend/tools/structurecheck` exits 0, `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` exits 0 and `git status --porcelain -- app docs deploy` prints nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `rg -n 'local-sk-code--holyarrs|design-system/START.md|migrations/fork' fork/AGENTS.md` prints each pointer, `! rg -n 'later pull request' fork/README.md` exits 0 and `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-fork-agents-file/research/research.md`
- **Predecessor**: See `../003-carry-over-upstream-rules/`
- **Successor**: See `../005-activate-skill-pointers/`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---

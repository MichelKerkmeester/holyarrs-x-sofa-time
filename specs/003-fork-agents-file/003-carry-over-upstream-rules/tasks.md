---
title: "Tasks: Carry over upstream technical rules"
description: "Ordered tasks for carrying the upstream technical rules into fork/AGENTS.md. Each task names one file and one Verify command with its expected output."
trigger_phrases:
  - "carry over upstream rules tasks"
  - "fork technical rules tasks"
  - "phase 3 carry over upstream rules tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: carry-over-upstream-rules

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

`A` is `fork/AGENTS.md`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Each task names one file and one Verify command. Where a Verify line searches for `a|b|c`, it passes only when `rg -q` finds each term by itself.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the phase 002 skeleton and tool files exist (`fork/AGENTS.md`). Verify: `test -f fork/AGENTS.md && node fork/write-tool-rules.cjs --check` exits 0.
- [ ] T002 Confirm no file of HolyArrs has changed and the base is release 1.4.26 (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing, `git describe --tags --abbrev=0` prints `1.4.26` and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T003 Add module, wording, English i18n, Settings CSS, stored names, comment, file size, server line and held-back switch rules with citations (`fork/AGENTS.md`). Verify: `rg -n 'core/outbound|messages/en|settings-content.css|margin-inline-start|Comments say why|TestCommentHygiene|800|server-words.mjs|HOLYARRS_FLAGS' fork/AGENTS.md` prints every term.
- [ ] T004 Add the migration rule: no file of ours in `migrations/main` or `migrations/events`, no edit of a released file, and the `migrations/fork/` series of feature 1 (`fork/AGENTS.md`). Verify: `rg -n 'migrations/main|migrations/fork|<next>_<name>.sql|0001|006-f01-watched-history|released' fork/AGENTS.md` prints every term.
- [ ] T005 Add API and docs rules with the full openapi path, split route files, the three regenerate commands, banned words scope and the route contract with its files, with `table_fork.go`, the `route-groups.txt` line and the `openapi.json` summary and answers (`fork/AGENTS.md`). Verify: `rg -n 'app/backend/cmd/holyarrs/openapi.json|routes_collections.go|TestOpenAPIGenerated|go generate ./app/backend/cmd/holyarrs|structurecheck -update|route snapshot|tools/apidoc|does not scan .AGENTS|part owner|Kid|plugin_scopes.json|table_fork.go|route-groups.txt|table_screens.go|ownLimit' fork/AGENTS.md` prints every term.
- [ ] T006 Add the plugin boundary rule and remove the upstream issue step (`fork/AGENTS.md`). Verify: `rg -n 'plugin system itself must change' fork/AGENTS.md` exits 0 and `! rg -n 'open an issue first' fork/AGENTS.md` exits 0.
- [ ] T007 Add setup and testing discipline with the web build, the browser tests of a changed page, the before and after pictures, `make test`, the `-tags structure` command and stand-ins (`fork/AGENTS.md`). Verify: `rg -n 'run build|e2e -- --project|before and after|four PNG|make test|-tags structure|stand-ins|words_test.go' fork/AGENTS.md` prints every term.
- [ ] T012 Write the tool files again (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T008 Install and build the web app, then run Go vet and the structure check (`app/backend`). Verify: `npm --prefix app/frontend ci && npm --prefix app/frontend run build && go vet ./... && go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [ ] T009 Run the banned words test (`app/backend/cmd/holyarrs`). Verify: `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` exits 0.
- [ ] T010 Run frontend check, lint and unit tests (`app/frontend`). Verify: `npm --prefix app/frontend run check` exits 0, `npm --prefix app/frontend run lint` exits 0 and `npm --prefix app/frontend run test` exits 0.
- [ ] T011 Verify every cited path resolves and no file of HolyArrs changed (`fork/AGENTS.md`). Verify: `test -e app/backend/cmd/holyarrs/openapi.json && test -e 'app/frontend/src/routes/(frame)/settings-content.css' && test -e app/backend/internal/core/database/migrations/main && test -e app/backend/internal/core/database/migrations/events` exits 0, `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
- [ ] T013 Commit the rule file and its two copies (`fork/AGENTS.md`). Verify: `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `rg -n 'app/backend/cmd/holyarrs/openapi.json|migrations/fork|make test|-tags structure|e2e' fork/AGENTS.md` prints every corrected rule and `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Parent specification**: See `../spec.md`
- **Research**: See `../001-research-fork-agents-file/research/research.md`
- **Predecessor**: See `../002-skeleton-and-discovery/`
- **Successor**: See `../004-add-fork-rules/`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Review notes**: See `../../context/decisions/review-notes.md`
<!-- /ANCHOR:cross-refs -->

---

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

- [x] T001 Confirm the phase 002 skeleton and tool files exist (`fork/AGENTS.md`). Verify: `test -f fork/AGENTS.md && node fork/write-tool-rules.cjs --check` exits 0.
- [x] T002 Confirm no file of HolyArrs has changed and the base is release 1.4.26 (`AGENTS.md`). Verify: `git status --porcelain -- app docs deploy` prints nothing, `git describe --tags --abbrev=0` prints `1.4.26` and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Add module, wording, English i18n, Settings CSS, stored names, comment, file size, server line and held-back switch rules with citations (`fork/AGENTS.md`). Verify: `rg -n 'core/outbound|messages/en|settings-content.css|margin-inline-start|Comments say why|TestCommentHygiene|800|server-words.mjs|HOLYARRS_FLAGS' fork/AGENTS.md` prints every term.
- [x] T004 Add the migration rule: no file of ours in `migrations/main` or `migrations/events`, no edit of a released file, and the `migrations/fork/` series of feature 1 (`fork/AGENTS.md`). Verify: `rg -n 'migrations/main|migrations/fork|<next>_<name>.sql|0001|006-f01-watched-history|released' fork/AGENTS.md` prints every term.
- [x] T005 Add API and docs rules with the full openapi path, split route files, the three regenerate commands, banned words scope and the route contract with its files, with `table_fork.go`, the `route-groups.txt` line and the `openapi.json` summary and answers (`fork/AGENTS.md`). Verify: `rg -n 'app/backend/cmd/holyarrs/openapi.json|routes_collections.go|TestOpenAPIGenerated|go generate ./app/backend/cmd/holyarrs|structurecheck -update|route snapshot|tools/apidoc|does not scan .AGENTS|part owner|Kid|plugin_scopes.json|table_fork.go|route-groups.txt|table_screens.go|ownLimit' fork/AGENTS.md` prints every term.
- [x] T006 Add the plugin boundary rule and remove the upstream issue step (`fork/AGENTS.md`). Verify: `rg -n 'plugin system itself must change' fork/AGENTS.md` exits 0 and `! rg -n 'open an issue first' fork/AGENTS.md` exits 0.
- [x] T007 Add setup and testing discipline with the web build, the browser tests of a changed page, the before and after pictures, `make test`, the `-tags structure` command and stand-ins (`fork/AGENTS.md`). Verify: `rg -n 'run build|e2e -- --project|before and after|four PNG|make test|-tags structure|stand-ins|words_test.go' fork/AGENTS.md` prints every term.
- [x] T012 Write the tool files again (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T008 Install and build the web app, then run Go vet and the structure check (`app/backend`). Verify: `npm --prefix app/frontend ci && npm --prefix app/frontend run build && go vet ./... && go test -tags structure ./app/backend/tools/structurecheck` exits 0.
- [x] T009 Run the banned words test (`app/backend/cmd/holyarrs`). Verify: `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` exits 0.
- [x] T010 Run frontend check, lint and unit tests (`app/frontend`). Verify: `npm --prefix app/frontend run check` exits 0, `npm --prefix app/frontend run lint` exits 0 and `npm --prefix app/frontend run test` exits 0.
- [x] T011 Verify every cited path resolves and no file of HolyArrs changed (`fork/AGENTS.md`). Verify: `test -e app/backend/cmd/holyarrs/openapi.json && test -e 'app/frontend/src/routes/(frame)/settings-content.css' && test -e app/backend/internal/core/database/migrations/main && test -e app/backend/internal/core/database/migrations/events` exits 0, `git status --porcelain -- app docs deploy` prints nothing and `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0.
- [x] T013 Commit the rule file and its two copies (`fork/AGENTS.md`). Verify: `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:evidence -->
## Evidence

All commands ran from the repository root on the release 1.4.26 tree.

- T001: `test -f fork/AGENTS.md && node fork/write-tool-rules.cjs --check` exited 0 before the edit.
- T002: `git describe --tags --abbrev=0` printed `1.4.26`. `git status --porcelain -- app docs deploy` printed nothing. `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exited 0.
- T003 to T007: every term of every Verify line was searched by itself with `rg -qF`. No term was missing. The regex `does not scan .AGENTS` also matched. The phrases `highest existing number plus one` and `open an issue first` are absent from `fork/AGENTS.md`.
- T008: `npm --prefix app/frontend ci` exited 0. `npm --prefix app/frontend run build` exited 0 (word check clean). `go vet ./...` exited 0. `go test -tags structure ./app/backend/tools/structurecheck` exited 0.
- T009: `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords -count=1` exited 0.
- T010: `npm --prefix app/frontend run check` exited 0 (0 errors, 0 warnings). `npm --prefix app/frontend run lint` exited 0. `npm --prefix app/frontend run test` exited 0 (514 test files, 4265 tests passed).
- T011: the four cited paths exist. `git status --porcelain -- app docs deploy` printed nothing. `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exited 0.
- T012: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exited 0. `AGENTS.override.md` is 15901 bytes, under the 32768 limit.
- T013: the rule file and its two copies were committed as `e3ad46bd7`. `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` printed nothing after the commit.
- Goal criteria: all seven commands under COMPLETION CRITERIA in `goal.md` exited 0. The long chain ran as one bash command from the repository root and printed `C5-INNER-EXIT:0`.

Deviations:

- A guard on this machine requires heavy builds and test runs to go through its `heavy-run` wrapper. The web build, the frontend check, lint and test commands, and the long goal chain ran through that wrapper. The wrapper waits for the machine-wide lock and passes the exit code through.
- The long goal chain ran once as a background process because it needs more time than one shell call allows. An earlier attempt was stopped while it was still running, not because it failed.
- The pre-commit hooks of the clone were skipped by the machine because the clone is not trusted. The checks they would run were run by hand instead.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No blocked tasks remaining
- [x] Manual verification passed
- [x] `rg -n 'app/backend/cmd/holyarrs/openapi.json|migrations/fork|make test|-tags structure|e2e' fork/AGENTS.md` prints every corrected rule and `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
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

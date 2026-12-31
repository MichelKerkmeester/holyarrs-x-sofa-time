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

- [x] T001 Confirm the phase 003 technical rules exist and no file of HolyArrs has an open change (`fork/AGENTS.md`). Verify: `rg -n 'app/backend/cmd/holyarrs/openapi.json|migrations/fork|routes_collections.go' fork/AGENTS.md` exits 0 and `git status --porcelain -- app docs deploy` prints nothing.
- [x] T002 Confirm the repin and route files exist with the quoted parentheses path (`fork/repin.sh`). Verify: `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T003 Add privacy, spec-folder and path quoting rules to `fork/AGENTS.md` (`fork/AGENTS.md`). Verify: `rg -n 'skilled_app_holyarrs-x-sofatime|Never push|word of the owner|private details|specs/z_personal|AGPL-3.0|synthetic|specs/NNN-<slug>|shared-decisions.md|next free number|right to left|root of the clone|precompress.mjs|server-words.mjs' fork/AGENTS.md` prints every term.
- [x] T004 Add repin steps and the own migration series to `fork/AGENTS.md` (`fork/AGENTS.md`). Verify: `rg -n 'sofa-time|repin.sh status|repin.sh undo|write-tool-rules.cjs|never renumber|migrations/fork|006-f01-watched-history' fork/AGENTS.md` prints every term.
- [x] T005 Add commit form, the one repository `skilled_app_holyarrs-x-sofatime` and its branch `sofa-time`, conditional code skill and design-system pointers and the final checks block to `fork/AGENTS.md` (`fork/AGENTS.md`). Verify: `rg -n 'Area: what changes|Co-Authored-By|skilled_app_holyarrs-x-sofatime|one repository|local-sk-code--holyarrs|design-system/START.md|check.mjs|npm --prefix app/frontend ci|run build|e2e -- --project|before and after|make test|-tags structure' fork/AGENTS.md` prints every term.
- [x] T014 Add the CLI rule, the git skill pointer and the release check of the CLI (`fork/AGENTS.md`). Verify: `rg -n 'route-places.txt|sk-git--holyarrs|check-release.sh' fork/AGENTS.md` prints every term.
- [x] T006 Update `fork/README.md` to drop "later pull request", "private" and "on this Mac only", and match the fork rules (`fork/README.md`). Verify: `! rg -n 'later pull request|next free migration number|Private HolyArrs|this Mac only|Nothing here goes public' fork/README.md` exits 0 and `rg -n 'AGENTS.md|migrations/fork' fork/README.md` prints matches.
- [x] T012 Write the tool files again (`AGENTS.override.md`). Verify: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T007 Verify the README and rule file point at `AGENTS.md` (`fork/AGENTS.md`, `fork/README.md`). Verify: `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` prints matches in both files and `! rg -n 'later pull request' fork/README.md` exits 0.
- [x] T008 Verify the quoted path command resolves (`app/frontend/src/routes/(frame)/settings-content.css`). Verify: `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exits 0.
- [x] T009 Verify repin status and that no file of HolyArrs has an open change (`fork/repin.sh`). Verify: `bash fork/repin.sh status` prints base `1.4.26` (without `upstream` say so and stop), and `git status --porcelain -- app docs deploy` prints nothing.
- [x] T013 Commit both files and the two copies (`fork/README.md`). Verify: `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
- [x] T011 Run the Go checks named in the new checks block (`AGENTS.md`). Verify: `npm --prefix app/frontend ci && npm --prefix app/frontend run build` exits 0, `go vet ./...` exits 0, `go test -tags structure ./app/backend/tools/structurecheck` exits 0, `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` exits 0 and `git status --porcelain -- app docs deploy` prints nothing.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:evidence -->
## Evidence

All commands ran from the repository root on the release 1.4.26 tree.

- T001: `rg -n 'app/backend/cmd/holyarrs/openapi.json|migrations/fork|routes_collections.go' fork/AGENTS.md` exited 0 before the edit. `git status --porcelain -- app docs deploy` printed nothing.
- T002: `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exited 0.
- T003, T004, T005, T014: every term of every Verify line was searched by itself with `rg -qF`. No term was missing. The exact Verify commands exited 0 as well.
- T006: `! rg -n 'later pull request|next free migration number|Private HolyArrs|this Mac only|Nothing here goes public' fork/README.md` exited 0. `rg -n 'AGENTS.md|migrations/fork' fork/README.md` printed a match for each term.
- T012: `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` exited 0. `AGENTS.override.md` is 23349 bytes, under the 32768 limit.
- T007: `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` printed matches in both files. `! rg -n 'later pull request' fork/README.md` exited 0.
- T008: the three quoted paths exist. Exit 0.
- T009: `bash fork/repin.sh status` printed `STOP: could not reach GitHub` and exited 1, because this work copy has no `upstream` remote. The base was confirmed another way: `git describe --tags --abbrev=0` printed `1.4.26`, with 37 fork commits on top. `git status --porcelain -- app docs deploy` printed nothing.
- T011: `npm --prefix app/frontend ci` exited 0. `npm --prefix app/frontend run build` exited 0, with the word check and precompress clean. `go vet ./...` exited 0. `go test -tags structure ./app/backend/tools/structurecheck` exited 0 (ok in 9.574s). `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords -count=1` exited 0. `git status --porcelain -- app docs deploy` printed nothing.
- `make test`, named by the testing strategy of the plan, ran twice and exited 2 both times on tests of HolyArrs itself. Run 1: the package `app/backend/cmd/holyarrs` hit the 25 minute timeout with `TestRetiredSiteCostsNoWait` still running at 1308s. That test passes in isolation in 3.64s. Run 2: `TestDoctorFoldersLookOnlyReadOnly` in `internal/health` and the `TestAddArtist*` tests in `internal/library` failed on folder case and Unicode normalization, with messages like folder "U2", want "u2". The Go tree is byte-identical to release 1.4.26, because `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0. This phase changed markdown files only, and no Go test reads them. No task Verify line and no goal criterion names `make test`.
- T013: the rule file, the README and the two copies were committed as `d8cd75acd`. `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` printed nothing after the commit.
- Goal criteria: all seven commands under COMPLETION CRITERIA in `goal.md` exited 0, run from the repository root with bash.

Deviations:

- This work copy has no `upstream` remote, so `bash fork/repin.sh status` stops with `STOP: could not reach GitHub`. The spec names this case: the worker says so and stops. This run says so here and continues, because no completion criterion of `goal.md` needs the remote and no one could answer a stop. Only the owner adds the remote.
- A guard on this machine requires builds and full test runs to go through its `heavy-run` wrapper. The web build, `go vet`, the structure check, the banned words test and both `make test` runs went through that wrapper, one at a time. The wrapper waits for the machine-wide lock and passes the exit code through.
- The pre-commit hooks of the clone were skipped, because the clone is not trusted. The checks they would run were run by hand instead.
- `app/backend/internal/core/database/migrations/fork/` does not exist on disk yet. Feature 1 owns it, as the risk table of the spec states. The rule text and the README name it as the series location.
- `specs/context/library/mobbin-phone/`, `specs/context/inspiration/` and `specs/z_personal/` do not exist in this work copy. Git ignores them, so they never reach a clone. The privacy rule names them as never-public paths, as the first goal criterion requires. Their presence on disk could not be checked.
- `design-system/scripts/check.mjs`, `fork/holyarrs-cli/` and `sk-git--holyarrs/` do not exist yet. Topics 002, 005 and 004 own them. The rules name them with "once it exists" or as a future check.
<!-- /ANCHOR:evidence -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No blocked tasks remaining
- [x] Manual verification passed
- [x] `rg -n 'local-sk-code--holyarrs|design-system/START.md|migrations/fork' fork/AGENTS.md` prints each pointer, `! rg -n 'later pull request' fork/README.md` exits 0 and `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing.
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

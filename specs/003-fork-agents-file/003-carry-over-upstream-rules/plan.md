---
title: "Implementation Plan: Carry over upstream technical rules"
description: "Add the upstream technical rules to fork/AGENTS.md with corrected paths, commands and scope notes checked against HolyArrs 1.4.26. Prove the rule text with rg checks and run the named Go and frontend checks without editing the HolyArrs source."
trigger_phrases:
  - "carry over upstream rules plan"
  - "fork technical rules plan"
  - "phase 3 carry over upstream rules plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: carry-over-upstream-rules

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown rule text with Go 1.27.5 and npm checks |
| **Framework** | None changed |
| **Storage** | None |
| **Testing** | Go vet, structure check with `-tags structure`, banned words test and frontend check, lint and unit tests |

### Overview
Extend `fork/AGENTS.md` with the technical sections carried from `AGENTS.md` lines 11 to 55: modules, API and docs, plugins and checks. The issue, pull request and CLA steps stay behind. Each rule stands under its heading from phase 002, and commands are written as run from the repository root. Replace wrong or incomplete upstream statements with facts checked against 1.4.26 source, docs and tests. Prove the text with `rg` term checks and run the same Go and frontend commands the rules name.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `go vet ./...` and `go test -tags structure ./app/backend/tools/structurecheck` exit 0
- [ ] `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Rule text with verified citations

### Key Components
- **`fork/AGENTS.md`**: Carries the technical sections and cites the source files, docs and tests that back each corrected rule.
- **`fork/write-tool-rules.cjs`**: Run after the edit, so both copies are current.
- **Read-only evidence in the code of HolyArrs**: `AGENTS.md`, `docs/dev/`, `app/backend/cmd/holyarrs/words_test.go`, `app/backend/cmd/holyarrs/openapi.go`, `app/backend/cmd/holyarrs/openapi_test.go`, `app/backend/tools/apidoc/main.go`, `app/backend/internal/core/database/migrate.go` and `app/backend/tools/structurecheck/snapshot_test.go` prove the path, command and scope statements.

### Data Flow
A worker loads `fork/AGENTS.md` through the tool files of phase 002. The file points to `AGENTS.md` for upstream context and to the specific docs and tests for each corrected rule. No runtime data moves.

| Contract item | Value |
|---|---|
| Tables, columns and types | None. The rule names the future `migrations/fork/` series but defines no table in this phase. |
| Route methods, request fields and answer fields | None. The rule states the existing route file conventions and the required permission, scope, part owner and Kid rule for future routes but adds no route. |
| Permission, scope, part owner and Kid rule | None added. The rule text says every new route must name all four items, puts part owners in `core/parts/table_fork.go`, and asks for the `route-groups.txt` line and the `openapi.json` summary and answers. |
| Components and message files | None. No screen component and no file under `app/frontend/src/lib/core/i18n/messages/en/` changes. The rule names that folder for future app text. |
| Upstream files edited | None. `fork/AGENTS.md` and the two copies are ours and HolyArrs has none of them. |
| Conflict on a move to a newer release | HolyArrs has no `fork/` folder, so `fork/repin.sh` replays our commits without a conflict on this file. If a newer release changes a cited path, command or rule, the move still succeeds and the rule goes stale. Run the named checks after repin and update the text. Then run `node fork/write-tool-rules.cjs`. |
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 002 skeleton and the 1.4.26 tree. Implementation adds module, app, migration, API, docs, plugin and testing rules to `fork/AGENTS.md` and writes the tool files again. Verification runs the term checks, the named Go and frontend commands and the path checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

First run `npm --prefix app/frontend ci` and `npm --prefix app/frontend run build` and expect exit 0. Then run `go vet ./...` and expect exit 0. Run `go test -tags structure ./app/backend/tools/structurecheck` and expect exit 0. Use `make test` when the full Go suite is needed because Go's default 10 minute limit is too short and `Makefile:14-15` sets 25 minutes. Run `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` and expect exit 0. Run `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` and expect exit 0 each. Build and run frontend build steps from a clone on a path without spaces until the path handling in `app/frontend/scripts/precompress.mjs:10` and `app/frontend/scripts/server-words.mjs:13` is repaired. Check the rule text with the terms in `spec.md`. An `rg` alternation passes when one term matches, so check each term by itself: `for t in 'term one' 'term two'; do rg -qF -- "$t" fork/AGENTS.md || echo "missing $t"; done` prints nothing. Run `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` and expect exit 0. Run `git status --porcelain -- app docs deploy` and expect no output. No browser test runs here, because no page changes.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`rg`, Go 1.27.5 for `go vet` and `go test`, Node and npm for the frontend scripts in `app/frontend/package.json:8-16`. `002-skeleton-and-discovery` must land first. `specs/context/decisions/review-notes.md` and `specs/context/decisions/shared-decisions.md` are read-only inputs. No new package is added.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a cited path or command does not resolve in 1.4.26, a named check fails, or a rule contradicts `specs/context/decisions/shared-decisions.md`. Run `git revert <sha>` for the phase commit, then `node fork/write-tool-rules.cjs`. No file of HolyArrs is edited.
<!-- /ANCHOR:rollback -->

---

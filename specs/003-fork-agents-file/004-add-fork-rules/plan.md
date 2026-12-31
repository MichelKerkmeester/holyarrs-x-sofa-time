---
title: "Implementation Plan: Fork-only rules and addenda"
description: "Add the fork-only privacy, repin, own migration series, spec-folder, quoting, commit, checks and conditional pointer rules to fork/AGENTS.md and align fork/README.md with them. Prove the rules with rg checks, quoted path checks, repin status and a clean HolyArrs tree."
trigger_phrases:
  - "add fork rules plan"
  - "fork-only rules and addenda plan"
  - "phase 4 add fork rules plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: add-fork-rules

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown rule text with shell, Git, Go and npm checks |
| **Framework** | None changed |
| **Storage** | None |
| **Testing** | `rg`, quoted `test -e`, `bash fork/repin.sh status`, Go vet, structure check with `-tags structure`, banned words test and `git status` |

### Overview
Complete `fork/AGENTS.md` with the fork-only rules and conditional pointers to the code skill and design system owned by topics 001 and 002. Update `fork/README.md` to remove the later pull request wording and match the fork rules. Prove the result with term checks, quoted path checks, repin status, the named Go tests and no changed file of HolyArrs.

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
- [ ] `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` prints matches in both files
- [ ] `! rg -n 'later pull request' fork/README.md` exits 0
- [ ] `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing after the phase commit
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One hand-written rule file with generated copies

### Key Components
- **`fork/AGENTS.md`**: Carries the fork-only rules, conditional skill and design-system pointers and final checks block. HolyArrs has no `fork/` folder, so a repin replays it without a conflict.
- **`fork/README.md`**: Entry point of the public fork. It points at both `AGENTS.md` and `fork/AGENTS.md`, drops the later pull request wording, names `migrations/fork/` in place of the "next free migration number" line, names our public repository `skilled_app_holyarrs-x-sofatime` and says that code, tools and specs stand in one repository.
- **`fork/write-tool-rules.cjs`**: Run after the edit, so both copies are current.
- **Read-only inputs**: `fork/repin.sh` for repin steps and conflict output, `AGENTS.md` for upstream technical rules, `app/backend/cmd/holyarrs/words_test.go:12-15` for banned words and `app/frontend/scripts/precompress.mjs:10` plus `app/frontend/scripts/server-words.mjs:13` for the path-with-spaces rule.

### Data Flow
A worker reaches `fork/AGENTS.md` through the tool files from phase 002. The worker reads the privacy, repin, migration, spec-folder, quoting, commit and checks rules and the conditional skill and design-system pointers. Every command in the rule file is written as run from the repository root, the start folder, as the path rules of phase 002 say, so fork scripts read `bash fork/repin.sh status`. No runtime data moves.

| Contract item | Value |
|---|---|
| Tables, columns and types | None. The rule names `migrations/fork/` owned by feature 1 in `specs/006-f01-watched-history` and defines no table. |
| Route methods, request fields and answer fields | None. No route is added. |
| Permission, scope, part owner and Kid rule | None added. The technical section from phase 003 keeps the rule that every new route names all four items. |
| Components and message files | None. No screen component and no file under `app/frontend/src/lib/core/i18n/messages/en/` changes. |
| Upstream files edited | None. `fork/AGENTS.md` and `fork/README.md` are ours. |
| Conflict on a move to a newer release | HolyArrs has no `fork/` folder, so these files cannot conflict. `fork/repin.sh` replays all our commits with `git rebase --onto`. On a conflict it aborts and prints `git rebase --onto <new> <old> sofa-time`. Resolve that by hand, then rerun the checks. Run `node fork/write-tool-rules.cjs` after every repin. If a newer release changes a path or command named in `fork/AGENTS.md`, the move succeeds and the rule goes stale, so rerun the checks and update the text. |
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the phase 003 file, quoted paths and clean tree. Implementation adds privacy, spec-folder, quoting, repin, migration, commit, checks and conditional pointer rules to `fork/AGENTS.md`, updates `fork/README.md` and writes the tool files again. Verification runs the term checks, quoted path check, repin status, Go checks and clean-tree check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` and expect matches in both files. Run `! rg -n 'later pull request' fork/README.md` and expect exit 0. Run `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` and expect exit 0. Run `bash fork/repin.sh status` and expect base `1.4.26` and our commits. In a work copy without `upstream` it stops: say so and stop the phase. Check each search term by itself, as in phase 003. Run `git status --porcelain -- app docs deploy` and expect no output. Run `node fork/write-tool-rules.cjs && node fork/write-tool-rules.cjs --check` and expect exit 0. Run `npm --prefix app/frontend ci && npm --prefix app/frontend run build` first. Then run the checks from the new checks block with `go vet ./...`, `go test -tags structure ./app/backend/tools/structurecheck` and `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` and expect exit 0 each. Use `make test` for the full Go suite because `Makefile:14-15` sets the 25 minute limit. Build from a path without spaces until the path handling in `app/frontend/scripts/precompress.mjs:10` and `app/frontend/scripts/server-words.mjs:13` is repaired.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `rg` and `test`. Existing `fork/repin.sh`. Go 1.27.5 and Node with npm for the final checks named in `fork/AGENTS.md`. Phase `003-carry-over-upstream-rules` must land first. Topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` own the folders that phase `005-activate-skill-pointers` activates. `specs/006-f01-watched-history` owns the fork migration series. No new package is added.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a rule contradicts `fork/repin.sh` or `specs/context/decisions/shared-decisions.md`, a quoted path check fails, or the phase commit fails its checks. Run `git revert <sha>` for the phase commit, then `node fork/write-tool-rules.cjs`. No file of HolyArrs is edited.
<!-- /ANCHOR:rollback -->

---

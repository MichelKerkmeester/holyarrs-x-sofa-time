---
title: "Feature Specification: Fork-only rules and addenda"
description: "fork/AGENTS.md has the upstream technical rules but lacks the fork rules for privacy, repin steps, the own migration series, spec folders, path quoting, commits, checks and conditional skill pointers. fork/README.md still mentions a later pull request that the fork rules replace. This phase adds the fork rules and makes the README match them."
trigger_phrases:
  - "add fork rules"
  - "fork-only rules and addenda"
  - "phase 4 add fork rules"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 4: add-fork-rules

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Complete |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 4 of 6 |
| **Predecessor** | 003-carry-over-upstream-rules |
| **Successor** | 005-activate-skill-pointers |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, `fork/AGENTS.md` carries all fork-only rules and conditional pointers, and `git status --porcelain -- fork CLAUDE.md AGENTS.override.md` prints nothing. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 4** of the Our own AGENTS.md for the fork specification.

**Scope Boundary**: Adds fork-only rules and conditional code skill and design-system pointers to `fork/AGENTS.md` and updates `fork/README.md`. It does not build the code skill or design system, activate live pointers or add the path check script.

**Dependencies**:
- `003-carry-over-upstream-rules` fills the technical sections of `fork/AGENTS.md`.
- `specs/context/decisions/shared-decisions.md` gives the fork migration series to feature 1 first phase in `specs/006-f01-watched-history` and sets the rule that every route names a permission, scope, part owner and Kid rule.
- `specs/context/decisions/review-notes.md` sets the path-with-spaces build rule, the structure check command and the `make test` 25 minute limit.
- Topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` own the code skill and design system that phase 5 points at live.

**Deliverables**:
- `fork/AGENTS.md` carries privacy, repin, own migration series, spec-folder, path quoting, commit form and final checks rules.
- `fork/AGENTS.md` carries conditional pointers to `.skilled/skills/local-sk-code--holyarrs/SKILL.md` linked to `sk-code--holyarrs/` and `design-system/START.md`, each naming its owner topic.
- `fork/README.md` drops "later pull request" and matches the fork rules.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
`fork/AGENTS.md` has the upstream technical rules but lacks the fork rules for privacy, repin steps, the own migration series, spec folders, path quoting, commit form, final checks and conditional skill pointers. `fork/README.md` still says a later pull request is possible even though the fork never pushes or opens one.

### Purpose
Complete `fork/AGENTS.md` with the fork-only rules and update `fork/README.md` so both files describe the public fork workflow in plain words.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
rg -n "later pull request|Nothing here goes public|migration number|Read .holyarrs/AGENTS.md" fork/README.md
21:- Read `holyarrs/AGENTS.md` before changing code.
22:- Keep each feature in its own small commits. That makes repinning and a later pull request easier.
23:- A database change takes the next free migration number. HolyArrs can use the same number in a new release, so check that after each repin.
24:- Nothing here goes public without the owner's yes. HolyArrs is AGPL-3.0: running a changed version for others means offering them its source code.
ls fork/repin.sh AGENTS.md 'app/frontend/src/routes/(frame)/settings-content.css'
AGENTS.md
app/frontend/src/routes/(frame)/settings-content.css
fork/repin.sh
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add privacy rules to `fork/AGENTS.md` (shared decisions 120 and 139). The repository is public: our own fork `skilled_app_holyarrs-x-sofatime`, branch `sofa-time`, with the history and the AGPL-3.0 license of HolyArrs. Code, tools, specs and mockups stand in it. `origin` is our fork and `upstream` is only for fetching. Never push to `upstream`, and open no pull request or issue there, post on no forum and publish no release, language pack or plugin without a yes of the owner. The builder commits on the machine. A push needs the word of the owner and first runs the check on private details. Never publish keys, addresses of a home network, personal history, real names of people, `local/`, `specs/z_personal/`, pictures of the Mobbin library (`context/library/`), `context/inspiration/`, pictures of other apps in `context/holyarrs` and `context/library/other-apps` (the notes may go) or logs of the research tooling. Git ignores them. State the AGPL-3.0 network-use note and use synthetic fixtures.
- Add repin steps to `fork/AGENTS.md`: branch `sofa-time`, commit first, run `bash fork/repin.sh status`, move with `bash fork/repin.sh [tag]`, use `bash fork/repin.sh undo` only before new commits, handle a conflict with the printed hand rebase command, run `node fork/write-tool-rules.cjs` and the checks after every repin or undo. Say that a move replays all our commits, the specs included, and that our files stand in folders that HolyArrs does not have. Say that the fork has the public repository as `upstream`, only for fetching, with pushing switched off. A work copy without it prints `STOP: could not reach GitHub`: the worker says so and stops, and only the owner adds a remote. A move is made only when the owner asks.
- Add the fork migration rule of shared decisions 1 and 2: our files stay in `migrations/fork/`, so no file is renumbered because of an upstream release.
- Say under `## Where things are` and `## Commits` that there is one repository and one branch (shared decision 139): the app and the other files of HolyArrs at the root, ours in `fork/`, `design-system/` and `specs/`. No file of HolyArrs is edited for our rules, tools or ignore lists: those stand in `fork/.gitignore` and `specs/.gitignore`, and somebody whose own git settings ignore `/specs` adds `!/specs/` to `.git/info/exclude`. A contribution to HolyArrs starts from `upstream` in a work folder of its own and holds nothing of `fork/`, `specs/` or `design-system/`.
- Say under `## Commits` that commits and pushes follow the git skill `sk-git--holyarrs` once it exists, that each phase has small signed commits (a cryptographic signature, not a `Signed-off-by` line, so the ban on trailers stands), and that the two modes of the skill are never mixed (shared decision 121).
- Say under `## API and docs` that every feature phase that adds or changes a route brings the CLI and its skill up to date in the same piece of work: the place of the route in `fork/holyarrs-cli/route-places.txt`, a short command when it is used often, the reference and a test (shared decisions 117 and 122). A phase that only adds fields to an answer has one small task: the CLI shows the field where it helps, and its test knows it (shared decision 136).
- Say in the repin steps that after a move, once `fork/holyarrs-cli` exists, `bash fork/holyarrs-cli/check-release.sh` runs too.
- Add spec-folder, path quoting and commit rules to `fork/AGENTS.md`, including quoted paths with brackets or parentheses, checks run from the root of the clone with paths relative to it, and paths with spaces in the checkout folder. The spec-folder rule names `specs/context/decisions/shared-decisions.md` and says that its section 8 wins over 7 and 7 over 6. The next free topic number is the highest folder number plus one, so no number is written down. Commits carry no footers or trailers, also not the `Co-Authored-By` or `Generated with` lines a tool adds by itself.
- Add under `## Modules and app rules` the rule of shared decision 3: every screen works in light and dark, on desktop and phone and right to left.
- Add the final checks block to `fork/AGENTS.md` under `## Checks`, below the testing rules of phase 003: one fenced `sh` block, one command per line, run from the repository root with no `cd` in front, so the check of phase 006 can read each line. The lines are `npm --prefix app/frontend ci`, `npm --prefix app/frontend run build`, `go vet ./...`, `make test`, `go test -tags structure ./app/backend/tools/structurecheck`, then `npm --prefix app/frontend run check`, `run lint`, `run test` (each written in full) and `run e2e -- --project=<area>` with the project names of `app/frontend/playwright.config.ts`. State below it the 25 minute limit, the banned words test, the path-with-spaces rule and the before and after pictures of a visual change. Also update `fork/README.md` to drop "later pull request", to name our public repository `skilled_app_holyarrs-x-sofatime`, to drop the folder `holyarrs/` and to match the fork rules. The title and first paragraph of the README no longer call the fork private or say that it lives on one machine only, and the line "Nothing here goes public" becomes the privacy rule of shared decision 120.
- Add conditional pointers to `.skilled/skills/local-sk-code--holyarrs/SKILL.md` and `design-system/START.md`, each naming its owner topic and fallback until phase 5 activates them.

### Out of Scope
- Live code skill and design-system pointers - phase `005-activate-skill-pointers` activates them after topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` finish.
- Building or editing the code skill or design system - those belong to topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system`. Here only the pointers are updated.
- Path consistency script - phase `006-check-agents-paths` adds it.
- Table definitions - feature 1 owns the fork migration series and the other features named in `specs/context/decisions/shared-decisions.md` own their tables.
- Any change to the source, tests or docs of HolyArrs - this phase edits only `fork/AGENTS.md` and `fork/README.md` and writes the copies again.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/AGENTS.md` | Modify | Add privacy, repin, own migration series, spec-folder, path quoting, commit, checks and conditional pointer rules. |
| `fork/README.md` | Modify | Remove the later pull request wording and match the fork rules. |
| `CLAUDE.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs`. |
| `AGENTS.override.md` | Modify (generated) | Written again by `fork/write-tool-rules.cjs`. |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `fork/AGENTS.md` carries the privacy rules, the AGPL-3.0 network-use note and the synthetic fixture rule. | `rg -n 'skilled_app_holyarrs-x-sofatime|Never push|upstream|word of the owner|private details|specs/z_personal|context/inspiration|AGPL-3.0|synthetic' fork/AGENTS.md` prints every term. |
| REQ-002 | `fork/AGENTS.md` carries the repin steps for branch `sofa-time` and conflict handling. | `rg -n 'sofa-time|repin.sh status|repin.sh undo|git rebase --onto|after every repin|write-tool-rules.cjs' fork/AGENTS.md` prints every term. |
| REQ-003 | `fork/AGENTS.md` keeps our migrations in `migrations/fork/`, owned by feature 1, and says that no file is renumbered for an upstream release. | `rg -n 'migrations/fork|006-f01-watched-history|never renumber' fork/AGENTS.md` prints every term. |
| REQ-004 | `fork/AGENTS.md` names the spec-folder layout, the prompt-named folder rule and the next free number check. | `rg -n 'specs/NNN-<slug>|001-research-<slug>|prompt-named|next free number|outside|shared-decisions.md' fork/AGENTS.md` prints every term. |
| REQ-005 | `fork/AGENTS.md` carries path and shell quoting rules: folder names with brackets or parentheses, checks run from the root of the clone with paths relative to it, whole `path:line` citations and the path-with-spaces build rule. | `rg -n 'quote every path|\(frame\)|\(home\)|root of the clone|path:line|precompress.mjs|server-words.mjs|without spaces' fork/AGENTS.md` prints every term. |
| REQ-006 | `fork/AGENTS.md` carries the commit form and the one repository, and `fork/README.md` drops "later pull request". | `rg -n 'Area: what changes|footers|trailers|Co-Authored-By|small commit|checks you actually ran|skilled_app_holyarrs-x-sofatime|one repository' fork/AGENTS.md` prints every term and `! rg -n 'later pull request' fork/README.md` exits 0. |
| REQ-007 | `fork/AGENTS.md` carries conditional pointers to the code skill and design system and names owner topics. | `rg -n 'local-sk-code--holyarrs|design-system/START.md|check.mjs|001-holyarrs-code-skill|002-holyarrs-design-system' fork/AGENTS.md` prints every term. |
| REQ-008 | `fork/AGENTS.md` carries the final checks block with corrected commands and notes: the web build before Go checks, the browser project of a changed page and the before and after pictures of a visual change (the four PNG files per page that the design system names). | `rg -n 'npm --prefix app/frontend ci|run build|e2e -- --project|before and after|four PNG|make test|25 min|-tags structure|TestNoBannedWords|without spaces' fork/AGENTS.md` prints every term. |

### P1 - Required (complete or user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | `fork/README.md` and `fork/AGENTS.md` cross-reference `AGENTS.md`, quoted paths resolve and the HolyArrs tree stays clean. | `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` prints matches in both files, `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exits 0 and `git status --porcelain -- app docs deploy` prints nothing. |
| REQ-010 | `fork/AGENTS.md` carries the CLI rule, the git skill pointer and the release check of the CLI. | `rg -n 'route-places.txt|sk-git--holyarrs|check-release.sh' fork/AGENTS.md` prints every term. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `test -e fork/repin.sh && test -e AGENTS.md && test -e 'app/frontend/src/routes/(frame)/settings-content.css'` exits 0 with the quoted route path.
- **SC-002**: `rg -n 'AGENTS.md' fork/README.md fork/AGENTS.md` prints matches in both files and `! rg -n 'later pull request' fork/README.md` exits 0.
- **SC-003**: `rg -n 'migrations/fork|006-f01-watched-history|sofa-time|local-sk-code--holyarrs|design-system/START.md|make test|-tags structure' fork/AGENTS.md` prints every term.
- **SC-004**: `git status --porcelain -- app docs deploy` prints nothing and `bash fork/repin.sh status` reports base `1.4.26` and our commits. In a work copy without `upstream` it says so and the phase stops.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `003-carry-over-upstream-rules` fills the technical sections | Without it the fork rules stand beside empty technical sections. | Run phase `003-carry-over-upstream-rules` first and confirm `rg -n 'app/backend/cmd/holyarrs/openapi.json' fork/AGENTS.md` exits 0. |
| Dependency | `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` build the skill and design system | The live folders do not exist yet at phase 4. | Keep both pointers conditional with fallback text and let phase `005-activate-skill-pointers` replace them after topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` finish. |
| Dependency | `specs/006-f01-watched-history` builds the `migrations/fork/` series | The folder and bookkeeping table do not exist yet. | Name feature 1 as owner and define no table in this phase. |
| Risk | The HolyArrs web build fails when the checkout path has a space | Workers on a path with a space cannot run the build. | State the rule from review notes line 9 with the two source files that read an encoded path and tell workers to build and test from a clone on a path without spaces until it is repaired. |
| Risk | Upstream changes commands or paths after repin | Rule text goes stale. | Require rerunning the checks after every repin and let phase `006-check-agents-paths` add a script that verifies every named path and command. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block. Recorded choices: code skill and design-system pointers stay conditional until phase `005-activate-skill-pointers`, the fork migration series belongs to feature 1 in `migrations/fork/`, and paths with spaces use a clone on a path without spaces until the upstream scripts are repaired.
<!-- /ANCHOR:questions -->

---

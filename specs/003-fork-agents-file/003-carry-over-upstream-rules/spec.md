---
title: "Feature Specification: Carry over upstream technical rules"
description: "The upstream HolyArrs AGENTS.md has useful technical rules, but several paths, commands and scope notes are wrong or incomplete at 1.4.26 and the fork file has no rule text yet. This phase carries those rules into fork/AGENTS.md with corrected paths, commands and scope notes checked against the source."
trigger_phrases:
  - "carry over upstream rules"
  - "fork technical rules"
  - "phase 3 carry over upstream rules"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: carry-over-upstream-rules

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
| **Phase** | 3 of 6 |
| **Predecessor** | 002-skeleton-and-discovery |
| **Successor** | 004-add-fork-rules |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes and every path named by the carried rules resolves in the repository root. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Our own AGENTS.md for the fork specification.

**Scope Boundary**: Adds the upstream technical rules with corrected paths, commands and scope notes to `fork/AGENTS.md`. It adds no fork-only privacy, repin, migration series, spec-folder, quoting, commit or final checks block text and it does not build the code skill or design system.

**Dependencies**:
- `002-skeleton-and-discovery` creates `fork/AGENTS.md` and the tool files.
- `001-research-fork-agents-file` holds the upstream rule classification in `../001-research-fork-agents-file/research/research.md`.
- `specs/context/decisions/review-notes.md` sets the structure check command with `-tags structure`, the `make test` 25 minute limit and the path-with-spaces build rule.
- `specs/context/decisions/shared-decisions.md` gives the fork migration series to feature 1 first phase in `specs/006-f01-watched-history`.

**Deliverables**:
- `fork/AGENTS.md` carries module, wording, English i18n, Settings CSS, stored names, comment, held-back switch, API, docs and plugin rules.
- Corrected paths and scope notes cover `openapi.json`, split route files, `TestNoBannedWords`, `TestCommentHygiene` and the migration rules.
- The migration rule says that no file of ours goes into `migrations/main` or `migrations/events`, that released files are never edited, and that our tables go into `migrations/fork/`, without defining tables owned by feature 1.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The technical rules in `AGENTS.md` are not yet in `fork/AGENTS.md`. Several upstream lines are wrong or incomplete at 1.4.26: routes are split across route files in some modules, `openapi.json` sits at `app/backend/cmd/holyarrs/openapi.json`, "next free number" in `migrations/main` can collide with upstream because the loader only runs numbers above the highest one in the database, and `TestNoBannedWords` does not scan `AGENTS.md`.

### Purpose
Carry the upstream technical rules into `fork/AGENTS.md` with paths, commands and scope notes checked against the 1.4.26 source.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
(rg -n "next free number|TestNoBannedWords|structurecheck" AGENTS.md)
19:- A database change is a new numbered SQL file in `app/backend/internal/core/database/migrations/main/` (or `events/` for history rows). Take the next free number and never edit a released one.
26:- User docs live in `docs/<section>/` and build into the docs site. Use the words the app shows on screen. `TestNoBannedWords` in `app/backend/cmd/holyarrs` checks the app, the docs and the README for words HolyArrs does not use.
45:  go test -tags structure ./app/backend/tools/structurecheck
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add module, wording, English i18n, Settings CSS, stored and sent names, comment and held-back switch rules to `fork/AGENTS.md` with file references. Line numbers move at a repin, so the rule file names files and test names, and lines only where nothing else finds the place.
- Add the rules a change fails on that the upstream file does not spell out. `TestCommentHygiene` reads tracked code files (`.go`, `.ts`, `.js`, `.mjs`, `.svelte`, `.py`, `.ps1`, `.sh`, `.yml`): a comment holds no `#` number, date, person's name or em dash, and no line outside the AI feature names an AI tool or holds `co-authored-by` or `generated with` (`app/backend/tools/structurecheck/comments_test.go`). A code file has at most 800 lines, and `accounts/scopes.go` and `core/parts/table.go` are full. So the scopes of a new route go into a new `scopes_*.go` file with its own `init()`, and the part owners of all fork routes go into the one file `core/parts/table_fork.go`, with one `init()` per topic. A new file is better than an edit in an upstream file. A new server line a person reads needs `node app/frontend/scripts/server-words.mjs`.
- Add the migration rule of shared decisions 1 and 2: no file of ours in `migrations/main` or `migrations/events`, no edit of a released file, our files in `migrations/fork/` as `<next>_<name>.sql`, built by feature 1. It replaces the upstream "take the next free number" line.
- Add API and docs rules with the full `app/backend/cmd/holyarrs/openapi.json` path, split route file exceptions, docs location, banned words scope and the three commands after a route change, in this order: `go generate ./app/backend/cmd/holyarrs`, `go test -tags structure ./app/backend/tools/structurecheck -update` for the route snapshot (read the diff), and `go run ./app/backend/tools/apidoc`.
- Say where each part of the route contract is written: the permission with the route in the module, the scope in a `scopes_*.go` file under `accounts/`, the part owner in `app/backend/internal/core/parts/table_fork.go`, which feature 1 creates (one `init()` per topic, and `table_fork_2.go` only when it nears 800 lines, never another new `table_*.go` file, because `core/parts` may hold only 25 files that are no tests, shared decision 85), the closed list for plugins in `accounts/plugin_scopes.json` (`TestEveryRouteMappedOrClosedForPlugins`), and the Kid rule as a refusal or a filter by `accounts.KidMax`. A route without a permission is for the owner only. Say that every new route also adds its line to `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` and says which group and why (reading is `see`, taking away is `delete`, and marking, rating and list work never falls into the group for settings), and writes its summary and answers in `openapi.json` (shared decision 86). Say also that a new page needs a row in `core/parts/table_screens.go`, a new job kind a pool and a new upload path a row in `ownLimit` in `app/backend/cmd/holyarrs/httpguard.go` (shared decisions 10, 11, 63, 85 and 86).
- Add the plugin boundary rule without the upstream "open an issue first" step.
- Add setup and testing discipline with the web build before Go checks, the browser tests of a changed page, before and after pictures of a visual change, `make test`, `-tags structure` and stand-in services. The browser tests need `npx --prefix app/frontend playwright install chromium` once.

### Out of Scope
- Fork-only privacy, repin, spec-folder, path quoting, commit form and final checks block - phase `004-add-fork-rules` adds them.
- Code skill and design system content - topics `specs/001-holyarrs-code-skill` and `specs/002-holyarrs-design-system` own that work. Phase `005-activate-skill-pointers` updates the live pointers.
- Path consistency script - phase `006-check-agents-paths` adds it.
- Any change to the source, tests or docs of HolyArrs - this phase edits only `fork/AGENTS.md` and writes its copies again.
- Tables or routes of planned features - table definitions belong to the features named in `specs/context/decisions/shared-decisions.md`.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/AGENTS.md` | Modify | Add the carried upstream technical rules with corrected paths, commands and scope notes. |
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
| REQ-001 | Carry the module and app rules: module boundaries, service and `index.ts` use, SQL in store files, `core/outbound`, wording, English message files, Settings card CSS with logical properties, stored and sent names, comment rules with what `TestCommentHygiene` refuses, the 800 line limit, new server lines and held-back switches. | `rg -n 'core/outbound|messages/en|settings-content.css|margin-inline-start|Comments say why|TestCommentHygiene|800|server-words.mjs|HOLYARRS_FLAGS' fork/AGENTS.md` prints every term. |
| REQ-002 | Add the migration rule of shared decisions 1 and 2: no file of ours in `migrations/main` or `migrations/events`, never edit a released file, our files only in `migrations/fork/` as `<next>_<name>.sql` with `<next>` the first free number there when the phase is built, and `0001` only for the first file. | `rg -n 'migrations/main|migrations/fork|<next>_<name>.sql|0001|006-f01-watched-history|released' fork/AGENTS.md` prints every term and `! rg -n 'highest existing number plus one' fork/AGENTS.md` exits 0. |
| REQ-003 | Carry the API and docs rules with corrected paths: route files and split modules, full `app/backend/cmd/holyarrs/openapi.json` path, `TestOpenAPIGenerated`, route snapshot in the same change, `go run ./app/backend/tools/apidoc`, `go generate ./app/backend/cmd/holyarrs`, the snapshot command with `-update`, docs under `docs/<section>/` and the real `TestNoBannedWords` scope. | `rg -n 'app/backend/cmd/holyarrs/openapi.json|routes_collections.go|TestOpenAPIGenerated|go generate ./app/backend/cmd/holyarrs|structurecheck -update|route snapshot|tools/apidoc|does not scan .AGENTS' fork/AGENTS.md` prints every term. |
| REQ-004 | Every new route names a permission, a scope, a part owner and a Kid account rule, matching `specs/context/decisions/shared-decisions.md`. | `rg -n 'permission|scope|part owner|Kid' fork/AGENTS.md` prints a line that names all four items, and `rg -n 'plugin_scopes.json|table_fork.go|route-groups.txt|table_screens.go|ownLimit' fork/AGENTS.md` prints every term. |
| REQ-005 | Carry the plugin boundary rule and drop the upstream "open an issue first" step. | `rg -n 'plugin system itself must change' fork/AGENTS.md` exits 0 and `! rg -n 'open an issue first' fork/AGENTS.md` exits 0. |
| REQ-006 | Carry setup and testing discipline: build the web app (`npm --prefix app/frontend run build`) before Go checks, run the browser project of a changed page (`npm --prefix app/frontend run e2e -- --project=<area>`), keep before and after pictures of a visual change (the four PNG files per page that the design system names), use stand-ins and a separate test config and library, use `make test` for the full Go suite and `go test -tags structure ./app/backend/tools/structurecheck` for the structure check. | `rg -n 'run build|e2e -- --project|before and after|four PNG|make test|-tags structure|stand-ins' fork/AGENTS.md` prints every term. |
| REQ-007 | Keep our own text clear of the banned word list because `TestNoBannedWords` does not scan `AGENTS.md`. | `rg -n 'words_test.go|does not scan' fork/AGENTS.md` prints lines that name the list and the scope gap. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-008 | The rules pass the checks they name against 1.4.26. | After `npm --prefix app/frontend ci && npm --prefix app/frontend run build`, `go vet ./...`, `go test -tags structure ./app/backend/tools/structurecheck`, `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords`, `npm --prefix app/frontend run check`, `npm --prefix app/frontend run lint` and `npm --prefix app/frontend run test` all exit 0. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `rg -n 'app/backend/cmd/holyarrs/openapi.json|routes_collections.go|migrations/fork|does not scan' fork/AGENTS.md` prints a match for every corrected point.
- **SC-002**: `go vet ./...`, the structure check with `-tags structure`, the banned words test and the frontend `check`, `lint` and `test` commands all exit 0.
- **SC-003**: `git status --porcelain -- app docs deploy` prints nothing, `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` exits 0 and `node fork/write-tool-rules.cjs --check` exits 0.
- **SC-004**: `rg -n 'app/backend/cmd/holyarrs/openapi.json|settings-content.css|messages/en|make test|-tags structure|e2e' fork/AGENTS.md` prints every named path or command.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `002-skeleton-and-discovery` creates `fork/AGENTS.md` | Without the file this phase has nowhere to add the rules. | Run phase `002-skeleton-and-discovery` first and confirm `test -f fork/AGENTS.md` exits 0. |
| Dependency | `specs/006-f01-watched-history` builds the `migrations/fork/` series | The folder and bookkeeping table do not exist yet. | State the rule as feature 1 work and define no table in this phase. |
| Risk | Upstream changes a cited path or command in a newer release | Rule text goes stale at repin. | Record the 1.4.26 facts with file and line, recheck after every repin and let phase `006-check-agents-paths` add a script that checks paths and commands. |
| Risk | Full Go tests pass 10 minutes and fail under Go's default timeout | Verification looks broken. | Use `make test`, which sets a 25 minute timeout (`Makefile:14-15`, `docs/dev/testing.md:51`, review notes line 8). |
| Risk | The checkout folder path contains a space and the web build fails | Frontend build checks fail before any rule is tested. | Build and test from a clone on a path without spaces until the path handling in `app/frontend/scripts/precompress.mjs:10` and `app/frontend/scripts/server-words.mjs:13` is repaired (review notes line 9). |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None that block. Recorded choices: use the docs command `go test -tags structure ./app/backend/tools/structurecheck` per review notes line 7, and keep our tables out of `migrations/main` and `migrations/events` per shared decision 1.
<!-- /ANCHOR:questions -->

---

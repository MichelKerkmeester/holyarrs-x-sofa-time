---
title: "Feature Specification: Phase 3: backend-references"
description: "Write cited backend reference docs for HolyArrs 1.4.26 and wire them into the private skill router so a builder can open the right backend rule."
trigger_phrases:
  - "backend references"
  - "phase 3 backend references"
  - "holyarrs backend rules"
  - "holyarrs backend store migration route"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: backend-references

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 3 of 10 |
| **Predecessor** | 002-scaffold-surface-detection |
| **Successor** | 004-frontend-references |
| **Handoff Criteria** | All eight backend reference files exist with checked citations, the skill contract keeps its single-hyphen name, the private surface probes still detect HOLYARRS, and `ROUTER.md` names the backend resources. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: Write the eight backend reference documents under `fork/sk-code--holyarrs/references/`, add the backend intent to `ROUTER.md`, and add the `0.1.1.0` changelog entry. No app code, table, route, job or test is changed.

**Dependencies**:
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, metadata, skill contract check and router.
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` for the checked findings and review corrections.
- Read-only HolyArrs source at release 1.4.26, especially `app/backend/internal/`, `app/backend/tools/structurecheck/` and `docs/dev/`.
- The private skill probes.

**Deliverables**:
- `references/backend-modules-and-borders.md`, `references/backend-store-sql-and-transactions.md`, `references/backend-migrations-and-snapshots.md`, `references/backend-routes-permissions-scopes.md`, `references/backend-jobs-and-events.md`, `references/backend-accounts-and-kids.md`, `references/backend-outbound.md`, `references/backend-tests-and-structure-checks.md`.
- Updated `ROUTER.md`.
- `changelog/v0.1.1.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The skill scaffold has no backend rules. A builder must reread release 1.4.26 by hand and can miss the 25 module layers, the 13 core package rows, the SQL-owner rule, the next free migration rule, or the route permission, scope, part and Kid rules.

### Purpose
Give a builder eight short backend reference files with file and line citations, reached from the skill router, so backend work follows the real HolyArrs rules on the first read.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls fork/sk-code--holyarrs/references 2>&1
ls: fork/sk-code--holyarrs/references: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write `backend-modules-and-borders.md` with the module list, layer map, core row map, package home notes and wiring examples from `app/backend/tools/structurecheck/allow.go:13-77` and `docs/dev/modules.md:17-47`.
- Write `backend-store-sql-and-transactions.md` with the two SQLite files, the store-file SQL rule, `tableOwner`, transaction helpers, writer cap, nested write error and `AfterCommit` from `core/database/` and `tools/structurecheck/modules_test.go`.
- Write `backend-migrations-and-snapshots.md` with loader rules, forbidden statements, version planning, `NewerDataError`, migration counts, the baseline snapshot and the next free upstream number from `core/database/migrate.go` and `tools/structurecheck/snapshot_test.go`, and the rule that our files stand in `migrations/fork/`, not in `migrations/main`.
- Write `backend-routes-permissions-scopes.md` with route registration, `RoutePerms`, `RouteScopes`, `ReadRoutes`, `Gate`, the 800 line cap on `scopes.go` and `core/parts/table.go`, new route files with `init()`, the plugin closed list, part owners, route packages, generated `openapi.json`, the route table snapshot and `apidoc`.
- Write `backend-jobs-and-events.md` with job kinds, queue helpers, part entries for jobs, loops and stages, events, hooks and `ForgetMatchTx`.
- Write `backend-accounts-and-kids.md` with roles, permissions, `DefaultPerms`, `mayGrant`, `kidLimit`, `KidMax`, `KidGate`, `/my/*` filtering, `user_views`, `removePersonRow`, held features and part switches.
- Write `backend-outbound.md` with `outbound.Begin`, `Finish`, `ErrSuppressed`, `AttemptContext`, breaker defaults and dial policies.
- Write `backend-tests-and-structure-checks.md` with test placement, structure checks, snapshot refresh commands, the `-tags structure` command, `make test`, the banned-word test and the skill wording rule.
- Update `ROUTER.md` with a backend intent and resource map for all eight files.
- Add `changelog/v0.1.1.0.md`.

### Out of Scope
- Any change to a file of HolyArrs - the source stays read-only at release 1.4.26.
- Table, column, route, job or screen definitions - no app behavior changes here, and no table from `specs/context/decisions/shared-decisions.md` is defined.
- Per-feature recipes and the ten planned feature guides - review note 001 keeps those out of the references, and feature phases add what they teach.
- Frontend references - phase 004 owns them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `fork/sk-code--holyarrs/references/backend-modules-and-borders.md` | Create | Module layers, borders and wiring |
| `fork/sk-code--holyarrs/references/backend-store-sql-and-transactions.md` | Create | Store files, SQL ownership and writer rules |
| `fork/sk-code--holyarrs/references/backend-migrations-and-snapshots.md` | Create | Migrations, loader rules, snapshots and next free number |
| `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Create | Routes, permissions, scopes, parts and generated API docs |
| `fork/sk-code--holyarrs/references/backend-jobs-and-events.md` | Create | Job kinds, queue, events and match clearing |
| `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md` | Create | Accounts, permissions, Kid rules and held features |
| `fork/sk-code--holyarrs/references/backend-outbound.md` | Create | Outbound breaker, attempt context and dial policy |
| `fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md` | Create | Test placement, structure checks and wording tests |
| `fork/sk-code--holyarrs/ROUTER.md` | Modify | Add backend intent, signals and resource map |
| `fork/sk-code--holyarrs/changelog/v0.1.1.0.md` | Create | Release notes for the backend references |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | All eight backend reference files exist with the five reference frontmatter fields and version `1.0.0.0`. | `ls fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` lists eight paths and `rg -l '^version: 1.0.0.0$' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` lists eight paths. |
| REQ-002 | Every backend reference cites real HolyArrs paths and line ranges for release 1.4.26. | `rg -l "app/backend/internal|tools/structurecheck|0338" .skilled/skills/local-sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` lists eight paths and each file has a Sources section with paths that exist. |
| REQ-003 | The eight references cover modules, stores, migrations, routes, jobs, accounts, outbound and tests with the verified facts: 25 modules, 13 core packages, 247 main and 4 event migrations, max migration `0338`, `RoutePerms`, `RouteScopes`, `ReadRoutes`, `RouteOwner`, `ErrSuppressed`, `KidMax`, `store_delete_person` and the `-tags structure` command. | `rg -q '0338' fork/sk-code--holyarrs/references/backend-migrations-and-snapshots.md && rg -q 'RoutePerms' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -q 'KidMax' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && rg -q 'ErrSuppressed' fork/sk-code--holyarrs/references/backend-outbound.md && rg -q 'tags structure' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md && echo ok` prints `ok`. |
| REQ-004 | `ROUTER.md` maps a backend intent to all eight reference files and keeps the guarded router and unknown fallback. | `rg -q 'backend-store-sql-and-transactions.md' fork/sk-code--holyarrs/ROUTER.md` exits 0, `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`. |
| REQ-005 | The skill contract keeps its single-hyphen name and ROUTER link after the references are added. | `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`. |
| REQ-006 | The new docs use plain wording, have no em dashes, and point to the word tests instead of quoting the banned list. | `! rg -q '\x{2014}' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md && rg -q 'words_test.go' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md && echo clean` prints `clean`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | Each reference has a Sources section with HolyArrs paths and line ranges. | `rg -l -e '\[SOURCE: app/' -e '\[SOURCE: docs/' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` lists eight paths. |
| REQ-008 | The changelog entry records the backend references. | `rg -q '0.1.1.0' fork/sk-code--holyarrs/changelog/v0.1.1.0.md && echo ok` prints `ok`. |
| REQ-009 | No upstream file changes during this phase. | `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy && test -z "$(git status --porcelain -- app docs deploy)" && echo clean` prints `clean`. |
| REQ-010 | Every file cites its sources in the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, which the checker of phase 010 reads. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` prints no lines. |
| REQ-011 | The route reference says that new routes go in new `accounts/scopes_<name>.go` files, and in the one fork parts file `core/parts/table_fork.go` with one `init()` per topic, and are listed in `accounts/plugin_scopes.json`. | `rg -q 'plugin_scopes.json' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -q 'scopes_themes.go' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && echo ok` prints `ok`. |
| REQ-012 | The route reference names the AI key groups and the hand-written `openapi.json` entry, the accounts reference says that a removed person keeps the `users` row, and the structure reference names the 25 file cap on `core/parts`. | `rg -q 'route-groups.txt' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -q 'ON DELETE CASCADE' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && rg -q '25' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md && echo ok` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link.
- **SC-002**: The private surface and file-label probes still detect HOLYARRS.
- **SC-003**: All eight backend reference files cite checked release 1.4.26 paths and line ranges.
- **SC-004**: `ROUTER.md` routes backend requests to the eight files.
- **SC-005**: No file of HolyArrs is modified.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` | The references cannot be added to a missing skill root or router | Finish phase 002 first and verify its skill contract check passes. |
| Dependency | `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill` and read-only HolyArrs 1.4.26 | Wrong counts or wrong line ranges mislead a builder | Open each cited file before writing, record the count command beside the count, and re-check on release moves. |
| Risk | A move to a newer HolyArrs release changes line numbers, module counts and the next free migration | Citations and counts go stale after `fork/repin.sh` | No upstream file is edited, so a move is conflict free. After each move reopen every cited file, refresh line ranges and counts, bump the changelog and rerun the skill contract check and citation checks. |
| Risk | A reference file quotes a banned app word or uses an em dash | The phase 010 citation checker fails the skill package | Point to `app/backend/cmd/holyarrs/words_test.go` and `app/frontend/scripts/check-words.mjs` without copying the word list, and run the em dash search. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Should the citation checker run in CI? Decision: no CI change in this phase. Phase 010 adds the checker and the owner runs it before skill releases.
- Which version should reference files carry? Decision: `1.0.0.0` per reference file, as the Transcriber references do. The changelog file uses `0.1.1.0`.
- Should a per-feature backend recipe live here? Decision: no. Review note 001 keeps per-feature recipes out of the references, and each feature phase adds what it teaches.
<!-- /ANCHOR:questions -->

---

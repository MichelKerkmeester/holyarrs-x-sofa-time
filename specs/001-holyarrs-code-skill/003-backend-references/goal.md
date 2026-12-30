---
title: "Goal: Backend references"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "001-holyarrs-code-skill/003-backend-references"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: Backend references

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can read cited backend rules for modules, stores, migrations, routes, jobs, accounts, outbound calls and structure checks.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Eight files `references/backend-*.md`, each at version `1.0.0.0`. |
| D2 | Our tables go in `migrations/fork/`, never in `migrations/main` (shared decision 1). |
| D3 | New routes go in `accounts/scopes_<name>.go` and `core/parts/table_fork.go`, each route into the plugin list and the AI key groups (shared decisions 85, 86 and 101). |
| D4 | The docs point to the word tests and never copy the banned list. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for f in fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md; do rg -qx 'version: 1.0.0.0' "$f" || exit 1; done` exits 0: all eight references exist.
- [ ] `set -o pipefail; for f in fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md; do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: every reference cites lines that exist.
- [ ] `rg -qF -- '0338' fork/sk-code--holyarrs/references/backend-migrations-and-snapshots.md && rg -qF -- 'migrations/fork' fork/sk-code--holyarrs/references/backend-migrations-and-snapshots.md && rg -qF -- 'RoutePerms' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -qF -- 'plugin_scopes.json' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -qF -- 'scopes_themes.go' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -qF -- 'table_fork.go' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md && rg -qF -- 'route-groups.txt' fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` exits 0: migration and route rules are named.
- [ ] `rg -qF -- 'KidMax' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && rg -qF -- 'store_delete_person' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && rg -qF -- 'ON DELETE CASCADE' fork/sk-code--holyarrs/references/backend-accounts-and-kids.md && rg -qF -- 'ErrSuppressed' fork/sk-code--holyarrs/references/backend-outbound.md && rg -qF -- '-tags structure' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md && rg -qF -- 'words_test.go' fork/sk-code--holyarrs/references/backend-tests-and-structure-checks.md` exits 0: Kid, person removal, outbound and test rules are named.
- [ ] `for n in backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md; do rg -qF "$n" fork/sk-code--holyarrs/ROUTER.md || exit 1; done` exits 0: the router leads to all eight.
- [ ] `for f in fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md; do test -s "$f" && ! rg -q '\x{2014}' "$f" || exit 1; done` exits 0: no reference holds an em dash.
- [ ] `set -o pipefail; rg -qx 'name: sk-code-holyarrs' fork/sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: contract, detection and clean HolyArrs still hold.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Backend references | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

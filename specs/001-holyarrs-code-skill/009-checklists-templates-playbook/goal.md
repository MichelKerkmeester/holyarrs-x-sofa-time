---
title: "Goal: Checklists templates and playbook"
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
    packet_pointer: "001-holyarrs-code-skill/009-checklists-templates-playbook"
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
# Goal: Checklists templates and playbook

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can follow short checklists, copy small templates and run manual playbook scenarios.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Six checklists, seven templates and six scenarios, under the names in `spec.md`. |
| D2 | The migration template shows the file shape for `migrations/fork/`, names no fork table and points to `006-f01-watched-history`. |
| D3 | The repin scenario runs only on a disposable clone with `HOLYARRS_FORK` set, never on the real fork. Without a clone it records SKIP. |
| D4 | No checklist, template or scenario copies the banned word list. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for f in fork/sk-code--holyarrs/assets/checklists/{backend-change,frontend-change,frontend-verify,build-test,new-feature,repin}-checklist.md fork/sk-code--holyarrs/assets/templates/{route-handler.md,store-function.md,migration.sql,module-test.md,frontend-route-page.md,frontend-test-plan.md,playwright-project-snippet.ts}; do test -s "$f" || exit 1; done; for f in fork/sk-code--holyarrs/manual-testing-playbook/{frontend/routing-and-recipes,frontend/verification-and-phone,backend/backend-change-recipes,build-test-repin/routing,build-test-repin/build-and-test,build-test-repin/repin-conflict-abort}.md; do rg -qx 'expected_surface: HOLYARRS' "$f" && rg -qx 'version: 1.1.0.0' "$f" || exit 1; done` exits 0: all nineteen files exist.
- [ ] `for t in RoutePerms RouteScopes ReadRoutes routeOwners routePackages tableOwner store_delete_person openapi.json baseline-migrations plugin_scopes.json ownLimit; do rg -qF "$t" fork/sk-code--holyarrs/assets/checklists || exit 1; done && rg -qF 'plugin_scopes.json' fork/sk-code--holyarrs/assets/templates/route-handler.md` exits 0: the checklists cover rights, ownership and person removal.
- [ ] `set -o pipefail; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/assets/checklists/*.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: every checklist citation points at real lines.
- [ ] `rg -qF -- 'migrations/fork' fork/sk-code--holyarrs/assets/templates/migration.sql && rg -qF -- '006-f01-watched-history' fork/sk-code--holyarrs/assets/templates/migration.sql && rg -qF -- 'remote add upstream' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -qF -- 'HOLYARRS_FORK' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -qF -- 'rebase --abort' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md && rg -qF -- 'owner' fork/sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md` exits 0: templates and scenarios keep the fork and its history safe.
- [ ] `for n in routing-and-recipes verification-and-phone backend-change-recipes build-test-repin/routing build-and-test repin-conflict-abort; do rg -qF "$n.md" fork/sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md || exit 1; done && rg -qF backend-change-checklist.md fork/sk-code--holyarrs/ROUTER.md && rg -qF manual-testing-playbook fork/sk-code--holyarrs/ROUTER.md && rg -qx 'version: 1.0.7.0' fork/sk-code--holyarrs/ROUTER.md && rg -qx 'version: 0.1.7.0' fork/sk-code--holyarrs/SKILL.md` exits 0: index, router and contract name the new files.
- [ ] `test -d fork/sk-code--holyarrs/assets && { rg -q '\x{2014}' fork/sk-code--holyarrs/assets fork/sk-code--holyarrs/manual-testing-playbook; test $? -eq 1; }` exits 0: no em dash in assets or playbook.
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
| Checklists, templates and playbook | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

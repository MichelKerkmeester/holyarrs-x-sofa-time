---
title: "Goal: Backend and shared recipes"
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
    packet_pointer: "001-holyarrs-code-skill/006-backend-and-shared-recipes"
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
# Goal: Backend and shared recipes

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has copy-ready recipes for tables, routes, jobs, events, outbound calls and Kid checks.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The only worked table is `example_labels`. No recipe defines a table that a feature owns (shared decision 2). |
| D2 | That table is keyed by person, kind and TMDB id, is cleared with its person, and its `title_id` empties without deleting the row (shared decision 3). |
| D3 | A fork migration is `<next>_<name>.sql` in `migrations/fork/`. The recipe fixes no number (shared decision 58). |
| D4 | The Kid recipe uses the age limit, not `view.Limited()` (shared decision 87). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; for f in sk-code--holyarrs/references/recipes/{add-a-table-and-migration,add-a-route-and-permission,add-a-job-kind,add-an-event,add-an-outbound-call,add-a-kid-check}.md; do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/{add-a-table-and-migration,add-a-route-and-permission,add-a-job-kind,add-an-event,add-an-outbound-call,add-a-kid-check}.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: all six recipes exist and cite lines that exist.
- [ ] `rg -qF -- 'migrations/fork' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -qF -- 'tableOwner' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -qF -- 'store_delete_person' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -qF -- 'baseline-migrations' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -qF -- 'ON DELETE SET NULL' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -qF -- 'tmdb_id' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -qF -- 'example_labels' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` exits 0: a new table is owned and cleared with its person.
- [ ] `rg -qF -- 'RoutePerms' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- 'ReadRoutes' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- 'routeOwners' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- 'plugin_scopes.json' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- 'route-groups.txt' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- 'ownLimit' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- 'TestEveryRouteMappedOrClosedForPlugins' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -qF -- '/my/' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` exits 0: a new route gets its rights and its Kid rule.
- [ ] `rg -qF -- 'KidMax' sk-code--holyarrs/references/recipes/add-a-kid-check.md && rg -qF -- 'KidGate' sk-code--holyarrs/references/recipes/add-a-kid-check.md && rg -qF -- 'kindPools' sk-code--holyarrs/references/recipes/add-a-job-kind.md && rg -qF -- 'jobOwners' sk-code--holyarrs/references/recipes/add-a-job-kind.md && rg -qF -- 'AddEvent' sk-code--holyarrs/references/recipes/add-an-event.md && rg -qF -- 'OnEvent' sk-code--holyarrs/references/recipes/add-an-event.md && rg -qF -- 'outbound.Begin' sk-code--holyarrs/references/recipes/add-an-outbound-call.md && rg -qF -- 'ErrSuppressed' sk-code--holyarrs/references/recipes/add-an-outbound-call.md && rg -qF -- 'AttemptContext' sk-code--holyarrs/references/recipes/add-an-outbound-call.md` exits 0: the other recipes name their central parts.
- [ ] `test -s sk-code--holyarrs/references/recipes/add-a-kid-check.md && { rg -q 'user_plays|user_lists|user_list_items|user_ratings|favourites' sk-code--holyarrs/references/recipes/*.md; test $? -eq 1; }` exits 0: no recipe takes the table of a feature.
- [ ] `for n in {add-a-table-and-migration,add-a-route-and-permission,add-a-job-kind,add-an-event,add-an-outbound-call,add-a-kid-check}.md; do rg -qF "$n" sk-code--holyarrs/ROUTER.md || exit 1; done` exits 0: the router leads to all six.
- [ ] `set -o pipefail; rg -qx 'name: sk-code-holyarrs' sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: contract, detection and clean HolyArrs still hold.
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
| Backend recipes | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->

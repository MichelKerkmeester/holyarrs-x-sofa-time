---
title: "Feature Specification: Phase 6: backend-and-shared-recipes"
description: "Give the fork copy-ready backend recipes for tables, migrations, routes, permissions, job kinds, events, outbound calls and Kid checks, each naming exact files, central table rows and tests."
trigger_phrases:
  - "holyarrs backend recipes"
  - "holyarrs add a table route migration"
  - "holyarrs backend job event outbound kid recipe"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 6: backend-and-shared-recipes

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
| **Phase** | 6 of 10 |
| **Predecessor** | 005-build-test-repin-references |
| **Successor** | 007-frontend-recipes |
| **Handoff Criteria** | Every Verify line in tasks.md passes and each recipe names every file, central table row and test it needs |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 6** of the Code skill for the HolyArrs fork specification.

**Scope Boundary**: This phase writes six copy-ready recipes under `sk-code--holyarrs/references/recipes` and edits the existing `sk-code--holyarrs/ROUTER.md`. It changes no file of HolyArrs and defines no planned feature table, route or screen.

**Dependencies**:
- `specs/001-holyarrs-code-skill/003-backend-references` supplies the cited backend rules the recipes link to.
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` supplies the skill root, `ROUTER.md`, `changelog/` and the `.skilled/skills/local-sk-code--holyarrs` link.
- `specs/context/decisions/shared-decisions.md` decides that our tables use the separate fork migration series and that each table has one owner feature.
- `specs/006-f01-watched-history` builds the fork migration series and its bookkeeping table first. This phase points to that work and does not define a second series or a planned feature table.
- `specs/002-holyarrs-design-system` is not touched by this phase.

**Deliverables**:
- 6 backend recipe files under `sk-code--holyarrs/references/recipes`.
- Updated `sk-code--holyarrs/ROUTER.md` entries for the new recipes.
- `sk-code--holyarrs/changelog/v0.1.4.0.md`.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The earlier backend references explain the rules but a builder still hand-assembles each change. It is easy to miss a central row such as `tableOwner`, `RoutePerms`, `ReadRoutes`, `routeOwners`, `jobOwners` or `kindPools`, or a snapshot update, and discover it only when tests fail.

### Purpose
Give a builder copy-ready backend recipes that carry the worked example, the exact file paths, the central rows and the check commands for each recurring change.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
$ test -d sk-code--holyarrs/references/recipes && echo present || echo missing
missing
$ rg -n 'var tableOwner|var RoutePerms|func removePersonRow|baseline-migrations' app/backend/tools/structurecheck/allow.go app/backend/internal/accounts/scopes.go app/backend/internal/accounts/store_delete_person.go app/backend/tools/structurecheck/snapshot_test.go
app/backend/tools/structurecheck/snapshot_test.go:104:	compare(t, "baseline-migrations.txt", got)
app/backend/internal/accounts/scopes.go:12:var RoutePerms = map[string]webserver.Perm{
app/backend/tools/structurecheck/allow.go:79:var tableOwner = map[string]string{
app/backend/internal/accounts/store_delete_person.go:25:func removePersonRow(ctx context.Context, q conn, id int64, now, by string) error {
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Write a table and migration recipe that uses the fork migration series from `specs/006-f01-watched-history`, names `allow.go` `tableOwner`, `store_delete_person.go`, the baseline snapshot and the fork file name rule.
- Write a route and permission recipe with a worked GET and PUT route, request and answer fields, `RoutePerms`, the GET scope rule, new route files with `init()`, the plugin closed list, `routeOwners` part owner and the Kid rule for `/my/*` routes.
- Write recipes for a job kind, an event, an outbound call and a Kid check.
- Keep every recipe free of a table owned by another feature from `specs/context/decisions/shared-decisions.md`.
- Route the recipes from `ROUTER.md` and record them in `changelog/v0.1.4.0.md`.

### Out of Scope
- Any planned feature table such as own plays, watchlist, lists, import runs, personal ratings, favourites or public profile tables - their feature specs own them.
- The fork migration series itself - `specs/006-f01-watched-history` owns its first phase.
- Any edit to a file of HolyArrs - this phase writes skill docs only.
- Frontend recipes - phase 007 owns them.
- The citation checker - phase 010 owns it.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` | Create | Table, fork migration, owner row, person cleanup and baseline snapshot recipe |
| `sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` | Create | Route, request, answer, permission, scope, part owner and Kid rule recipe |
| `sk-code--holyarrs/references/recipes/add-a-job-kind.md` | Create | Job kind, handler, pool, part owner and optional schedule recipe |
| `sk-code--holyarrs/references/recipes/add-an-event.md` | Create | Event value, best-effort write, hook rule and event prefix recipe |
| `sk-code--holyarrs/references/recipes/add-an-outbound-call.md` | Create | Outbound breaker, attempt timeout, outcome and address policy recipe |
| `sk-code--holyarrs/references/recipes/add-a-kid-check.md` | Create | Kid limit, hidden parts, 404 rule and `/my/*` filtering recipe |
| `sk-code--holyarrs/ROUTER.md` | Modify | Add routes for the six backend recipes |
| `sk-code--holyarrs/changelog/v0.1.4.0.md` | Create | Changelog entry for this phase |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `add-a-table-and-migration.md` names the fork migration series, the file name `<next>_<name>.sql` with the first free number in `migrations/fork/`, `tableOwner`, `store_delete_person.go`, `baseline-migrations.txt` and the rule to add a person table cleanup row. | `rg -n 'tableOwner|store_delete_person|baseline-migrations|migrations/fork' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` prints matching lines |
| REQ-002 | `add-a-route-and-permission.md` shows `GET /api/v1/my/example-labels` and `PUT /api/v1/my/example-labels/{id}` with request and answer fields, `NeedSignedIn`, `ReadRoutes`, `routeOwners` and the `/my/*` Kid filter rule. New routes go in new `scopes_<name>.go` files and the one fork parts file `table_fork.go`, each with `init()`, and into `plugin_scopes.json`. It also names `ownLimit` for a new upload path and the screen owner row for a new page. | `rg -q 'plugin_scopes.json' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -q 'TestEveryRouteMappedOrClosedForPlugins' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -q 'ownLimit' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && rg -n 'RoutePerms|ReadRoutes|routeOwners|NeedSignedIn|Kid' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md` prints matching lines |
| REQ-003 | `add-a-job-kind.md` names a new job kind string, `q.Handle`, `kindPools`, `jobOwners`, optional `ProbeSchedule` and `ScheduleInfos`. | `rg -n 'Handle|kindPools|jobOwners|ProbeSchedule|ScheduleInfos' sk-code--holyarrs/references/recipes/add-a-job-kind.md` prints matching lines |
| REQ-004 | `add-an-event.md` names the event fields, `AddEvent` after commit, the quick hook rule and event kind prefixes. | `rg -n 'AddEvent|OnEvent|GroupKey|TitleID|EventFilter' sk-code--holyarrs/references/recipes/add-an-event.md` prints matching lines |
| REQ-005 | `add-an-outbound-call.md` names `outbound.Begin`, `ErrSuppressed`, `Finish`, `AttemptContext`, `HTTPOutcome` and the address policy. | `rg -n 'outbound.Begin|ErrSuppressed|Finish|AttemptContext|HTTPOutcome|PublicOnly' sk-code--holyarrs/references/recipes/add-an-outbound-call.md` prints matching lines |
| REQ-006 | `add-a-kid-check.md` names `KidMax`, `metadata.View`, `KidGate` 404 behavior, `/my/*` self-filtering, the Kid permission rule and the 403 against 404 order. | `rg -n 'KidMax|KidGate|Allows|NoMusic|/my/' sk-code--holyarrs/references/recipes/add-a-kid-check.md` prints matching lines |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The recipes avoid tables assigned to other features by `specs/context/decisions/shared-decisions.md` and use only the neutral `example_labels` worked example. | `rg -n 'example_labels' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md` prints a line and `rg -n 'user_plays|user_lists|user_ratings|favourites' sk-code--holyarrs/references/recipes/*.md` prints no lines |
| REQ-008 | `ROUTER.md` maps table, route, job, event, outbound and Kid prompts to the new recipes. | `rg -n 'add-a-table-and-migration|add-a-route-and-permission|add-a-job-kind|add-an-event|add-an-outbound-call|add-a-kid-check' sk-code--holyarrs/ROUTER.md` prints a line for each file |
| REQ-009 | The phase changelog records the six recipes. | `test -f sk-code--holyarrs/changelog/v0.1.4.0.md && echo present` prints `present` |
| REQ-010 | The private skill contract keeps its single-hyphen name and ROUTER link. | `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok` |
| REQ-011 | Every file cites its sources in the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, which the checker of phase 010 reads. | `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/*.md` prints no lines. |
| REQ-012 | The worked table is keyed by person, kind and TMDB id with a `title_id` that empties and never deletes the row, and the route recipe names the AI key group file. | `rg -q 'ON DELETE SET NULL' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -q 'tmdb_id' sk-code--holyarrs/references/recipes/add-a-table-and-migration.md && rg -q 'route-groups.txt' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md && echo ok` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The skill contract keeps the frontmatter name `sk-code-holyarrs` with single hyphens and the `./ROUTER.md` link.
- **SC-002**: All 6 recipe files exist and each names the central table rows and test command for its change.
- **SC-003**: `rg -n 'tableOwner|RoutePerms|store_delete_person|baseline-migrations' .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md` finds all four terms.
- **SC-004**: The private surface and file-label probes still detect HOLYARRS.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/001-holyarrs-code-skill/003-backend-references` | Recipes need the cited backend rules | Wait until phase 003 passes its tasks, then link to its files |
| Dependency | `specs/006-f01-watched-history` | The fork migration series and bookkeeping table come from feature 1 | Point the table recipe to that folder and do not create a second series |
| Dependency | `specs/context/decisions/shared-decisions.md` | A recipe could define a table another feature owns | Use the neutral `example_labels` table only and name the feature spec for real tables |
| Risk | Central tables grow and rows move on a release move | A recipe path or line can go stale | Cite the source, name the table and rerun the phase 010 citation checker after each move |
| Risk | A recipe uses SQL outside a store file or another owner's table | Structure tests fail late | State the `store*.go` rule and `tableOwner` row in the table and event recipes |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Does a planned feature need a new backend module rather than an existing one? Each feature spec decides that.
- Should a worked example table be checked by a fixture test in phase 010? Decision can wait until the check-citations script exists.
<!-- /ANCHOR:questions -->

---

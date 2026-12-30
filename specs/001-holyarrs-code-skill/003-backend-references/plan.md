---
title: "Implementation Plan: Phase 3: backend-references"
description: "Write eight cited backend reference files for HolyArrs 1.4.26, route them from the private skill router and record the release in the skill changelog."
trigger_phrases:
  - "backend references plan"
  - "holyarrs backend references plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: backend-references

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown reference docs and a JSON-like Python router block |
| **Framework** | Standalone class-S sk-code surface built in phase 002 |
| **Storage** | None. Reference files only |
| **Testing** | Skill contract check, private surface probes and citation searches with `rg` |

### Overview
Write eight backend reference files under `fork/sk-code--holyarrs/references/`. Every command in a skill doc names the folder it runs from: every command runs from the root of the repository. Each file gives short rules with exact HolyArrs paths and line ranges for release 1.4.26. Add the backend intent to `ROUTER.md` and prove it with the skill contract check and the private surface probes.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 002 scaffold exists and its skill contract check passes
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0
- [ ] `rg -q "app/backend/internal|tools/structurecheck|0338" .skilled/skills/local-sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Read-only cited evidence base

### Key Components
- **Source tags**: Every citation in these files uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, with the full path from the root of the repository. A short path such as `allow.go:13-41` is not enough, because the checker of phase 010 reads only the tags and fails a file that has none.
- **`references/backend-modules-and-borders.md`**: Records 25 module folders and 13 core packages, counted with `find app/backend/internal -mindepth 1 -maxdepth 1 -type d ! -name core | wc -l` and `find app/backend/internal/core -mindepth 1 -maxdepth 1 -type d | wc -l`. Cites the layer map in `app/backend/tools/structurecheck/allow.go:13-41`, core rows at `:43-61`, package homes at `:63-77`, module docs in `docs/dev/modules.md:17-47`, the wiring in `app/backend/cmd/holyarrs/wiring.go:18-36`, and the Kid wiring example in `mediafiles_wiring.go:27-28` and `routes.go:111`. States the rule that a lower module never imports a higher one.
- **`references/backend-store-sql-and-transactions.md`**: Cites the two SQLite files in `docs/dev/architecture.md:114-123` and `app/backend/internal/core/database/store.go:25-46`. States the SQL placement rule from `tools/structurecheck/allow.go:79-119`, `modules_test.go:206-244` and the 196-line shrinking allowlist `testdata/sql-outside-store.txt`. Names `tableOwner`, shared table owners, `database.Querier`, `Lister`, `Execer` from `core/database/rows.go:28-30` and `query.go:10-30`, the helpers `Select`, `Get`, `Insert`, `Update`, `FormatTime`, and the writer calls `Store.Write`, `WriteEvents`, `WriteCore`, `Read`, `ReadEvents` in `store.go:255-276`. Cites nested write `ErrNestedWrite`, the 20 second write cap and `WithLongWrite` in `writer.go:21-43`, and `AfterCommit`.
- **`references/backend-migrations-and-snapshots.md`**: Cites file naming and loader rules in `core/database/migrate.go:31-33` and corrected range `migrate.go:151-183`. Lists forbidden statements from the loader. Records the counted files: 247 main migrations and 4 event migrations, highest `0338_email_cleared.sql`. States that `plan` applies only versions above the recorded max and that `NewerDataError` reports a database newer than the build, per `migrate.go:58-82` and `migrate.go:195-249`. Cites `TestMigrationsUnchanged` and the 250-line `testdata/baseline-migrations.txt` in `tools/structurecheck/snapshot_test.go:21-105`. Gives the command `go test -tags structure ./app/backend/tools/structurecheck -update -run TestMigrationsUnchanged` and says `0306` is the next free upstream number only until a repin changes it. It also says that our files never stand in `migrations/main`: they are `migrations/fork/<next>_<name>.sql`, the series feature 1 builds, where `<next>` is the first free number in that folder when the phase is built.
- **`references/backend-routes-permissions-scopes.md`**: Cites route registration in `accounts/routes.go:11-16`, central `RoutePerms` in `accounts/scopes.go:10-12` and `scopes.go:756-800`, `RouteScopes` and `ReadRoutes` in `accounts/scope_routes.go:10-12`, `scope_routes.go:236-261` and `scope_closed_test.go:39-59`. States that `accounts/scopes.go` and `core/parts/table.go` have exactly 800 lines, the cap of `TestFileSizeCap`, so no row is added to them. New routes go in a new `accounts/scopes_<name>.go` with its own `init()` and in the one fork parts file `core/parts/table_fork.go`, one `init()` per topic (`table_fork_2.go` near 800 lines), after `accounts/scopes_themes.go` and `core/parts/table_my.go`. The new scopes file also sets `ReadRoutes`. Every new route is also listed in `accounts/plugin_scopes.json`, in the closed list unless a plugin may call it, and `TestEveryRouteMappedOrClosedForPlugins` in `accounts/plugin_scopes_test.go` checks it. Names the `Gate` chain in `cmd/holyarrs/router.go:195-199`, part owners in `core/parts/table.go:1-45` and `controls_test.go:557-577`, hidden route checks in `hiddenroutes_test.go:12-62` with route packages in `openapi_test.go:18-22`, and generated `openapi.json` via `go generate ./app/backend/cmd/holyarrs`. Notes the 920-line `testdata/route-table.txt` snapshot and `go run ./app/backend/tools/apidoc` for `docs/dev/api-routes.md`. A new route gets an empty entry in `openapi.json`, so the summary and answers are written by hand there and kept by the next `go generate` (`openapi_test.go:30-41` and `:124-154`). Also records the gates a new route meets: the pattern is a string literal in `m.HandleFunc` inside one of `routePackages` (`TestNoHiddenRoutes`), it has a `RoutePerms` row (`TestEveryRouteHasAPermission` in `perms_test.go`), every GET stands in exactly one of `ReadRoutes` or `RouteScopes` (`TestEveryGETHasAnExplicitScope`), and every route has an AI key group in `app/backend/internal/ai/mcpkeys/groups.go`, pinned in `testdata/route-groups.txt` by `TestEveryRouteHasAGroup`. The rules give a GET under `/api/v1/my` the group See and a POST or PUT the group Settings, so an everyday action may need a row in `overrides`. Records the request body limit of 1 MiB and `ownLimit` in `cmd/holyarrs/httpguard.go:18-28`, and that `core/parts` holds 22 non-test files under the cap of 25 (`structure_test.go:208-215`).
- **`references/backend-jobs-and-events.md`**: Cites built-in kinds in `core/jobs/kinds.go:3-18` and the rule that stored kind strings never rename. Names `Queue.Handle`, `ProbeSchedule`, `Enqueue`, `EnqueueAt`, `EnqueueIdleAt`, `Start`, retry backoff and dedupe keys from `core/jobs/jobs.go:28-43` and `jobs.go:146-220`. Cites module registration in `library/service.go:135-153`, wiring in `cmd/holyarrs/main.go:385-391` and part checks in `parts_test.go:64-81`. States the `domain.Event` and `AddEvent` rules from `core/database/events.go:36-105`, the quick `OnEvent` rule and the prefix filter. Cites `ForgetMatchTx` table list in `mediaservers/store_change_match.go:14-24`.
- **`references/backend-accounts-and-kids.md`**: Cites roles and permissions in `core/webserver/perms.go:8-20` and defaults at `perms.go:56-70`. Names `mayGrant`, `kidLimit`, `KidMax` and `KidGate` from `accounts/users.go:93-191`, `accounts/kid_max.go:11-22` and `mediafiles/kid.go:388-396`. Cites `KidGate` at `mediafiles/kid.go:388-429` and states what it does for a person with an age limit or hidden parts: 404 on every route whose part owner is a hidden part, 404 on a `/api/v1/titles/{id}` route of a missing or too high title, and 404 on every album route under an age limit. Routes the person may not use pass on, so the permission gate answers 403. It never filters the rows of a list, so a new `/my/*` route filters its own rows. Cites `user_views` in `accounts/saved_views.go:17-32` and `removePersonRow` in `accounts/store_delete_person.go:25-72`, and says that removing a person renames the `users` row and keeps it, so `ON DELETE CASCADE` on `users(id)` never fires and every person table needs its own `DELETE` there. Cites held features in `core/startup/held_features.go:7-26` and `feature.go:33-41`, and part screens in `core/parts/screens_test.go:17-40`.
- **`references/backend-outbound.md`**: Cites `outbound.Begin`, `Finish`, `ErrSuppressed`, `AttemptContext` and outcome values in `core/outbound/outbound.go:21-91`, the defaults of 3 failures, 30 second cooldown and 1024 entries, and `HTTPOutcome` at `:161`. Cites dial policies `MetadataIP`, `NotMetadata` and `PublicOnly` in `core/outbound/dial.go:93-173`. Gives the call pattern from `mediaservers/service_stream.go:46-56` and the corrected citation range `updates/check.go:324-330`. States that `ErrSuppressed` is a temporary unavailable result and the call is not retried by outbound.
- **`references/backend-tests-and-structure-checks.md`**: Cites the 3,207 backend test files, counted with `find app/backend -name '*_test.go' | wc -l`, module test placement, `database.Open` seed pattern and `cmd/holyarrs/api_test.go:26-44`. Cites the scope test pattern in `accounts/scope_update_test.go:12-43` and `scope_test.go:44-61`. Says that no file in `tools/structurecheck` has a build tag, so a plain `go test ./...` runs these tests too and `-tags structure` is the documented form. Lists the structure rules from `tools/structurecheck/structure_test.go:208-328`, `comments_test.go:44-54`, `literals_test.go:103-114` and `allow.go:1-58`: 800-line cap, 25-file core cap, lowercase file names, banned package names, comment hygiene, 80 header names, 2,822 JSON keys, empty `oversized` and `bannedNameAllowed` lists. Gives the everyday checks from `docs/dev/testing.md:16-52` and `AGENTS.md:37-50`, including `go test -tags structure ./app/backend/tools/structurecheck`, `make test` with its 25 minute limit and the web build before Go checks. Cites `cmd/holyarrs/words_test.go:14-15` and `:126-143` for the banned-word test without copying the word list.
- **`ROUTER.md`**: Adds a `BACKEND` intent with keywords for backend, store, migration, route, permission, scope, part, job, event, account, kid, outbound and structurecheck. Its `RESOURCE_MAP` maps that intent to all eight backend files. Keeps `discover_markdown_resources`, `_guard_in_skill`, `UNKNOWN_FALLBACK` and the `MACHINE ROUTER` section last. Bumps the router version to `1.0.1.0`.
- **`changelog/v0.1.1.0.md`**: Lists the eight new backend references, the router update and the test commands.

**Data contract**: Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid account rule: none. Component names: none. Message files: none. This phase defines no app table and no table given to another feature by `specs/context/decisions/shared-decisions.md`. It documents the existing app tables and routes as read-only facts with citations.

**Upstream files edited**: none. All files sit under `fork/sk-code--holyarrs/`, outside the folders of HolyArrs. A move to a newer release with `fork/repin.sh` has no conflict on these files. If a repin moves cited upstream lines or changes counts, reopen the cited file, correct the path and line range, update the number and rerun the skill contract check and citation checks. Do not hand-merge generated files.

### Data Flow
A builder sends a backend prompt. The router scores the `BACKEND` intent and loads the matching reference files from `references/`. Each file points to a source path from the root of the repository and a line range for release 1.4.26. A release move refreshes those citations and the changelog entry.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup checks the phase 002 scaffold and source counts. Implementation writes the eight reference files, updates `ROUTER.md` and adds the changelog entry. Verification runs the skill contract check, the private surface probes, the citation search and the wording checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md`. It prints no lines.

Run these commands from the root of the repository. All must pass.

```bash
rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
rg -n "app/backend/internal|tools/structurecheck|0338" .skilled/skills/local-sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md
```

Expected results: the skill contract check prints `ok`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line with labels holding HOLYARRS and an empty `missing` list. The citation search prints matching lines from the backend reference files, and every path in a Sources section exists from the root of the repository. Also check for no em dash with `rg -n '\x{2014}' fork/sk-code--holyarrs/references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` and expect no lines. Reopen each cited file before claiming the line ranges are current.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phase 002 scaffold in `specs/001-holyarrs-code-skill/002-scaffold-surface-detection`. The read-only HolyArrs source at release 1.4.26, Python 3, Node.js, bash and `rg`. No new package is installed. No dependency on another feature topic is added. The joint feature tables from `specs/context/decisions/shared-decisions.md` stay outside this phase.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the skill contract check fails, a private surface probe fails, or a citation path or line range cannot be resolved from the root of the repository.

Revert the phase commit with `git revert <commit>`. That deletes the eight `references/backend-{modules-and-borders,store-sql-and-transactions,migrations-and-snapshots,routes-permissions-scopes,jobs-and-events,accounts-and-kids,outbound,tests-and-structure-checks}.md` files and `changelog/v0.1.1.0.md` and restores `ROUTER.md` to version `1.0.0.0`. No database, table, route, screen or upstream file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

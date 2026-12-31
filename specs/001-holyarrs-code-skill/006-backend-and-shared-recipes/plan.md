---
title: "Implementation Plan: Phase 6: backend-and-shared-recipes"
description: "Add six copy-ready backend recipes with exact file paths, central table rows, worked request and answer fields, Kid rules and check commands, then route and validate them."
trigger_phrases:
  - "holyarrs backend recipes plan"
  - "holyarrs add a table route migration plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 6: backend-and-shared-recipes

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown recipes in the private HolyArrs code skill, Go source read only |
| **Framework** | sk-doc skill package with the sk-code hub |
| **Storage** | Files under `sk-code--holyarrs/references/recipes` reached through `.skilled/skills/local-sk-code--holyarrs` |
| **Testing** | Skill contract check, private surface probes and `rg` checks |

### Overview
Add 6 recipe files under `sk-code--holyarrs/references/recipes` and route their prompts from `ROUTER.md`. Each recipe gives a worked example with exact columns and types, route methods and fields, permission, scope, part owner, Kid rule, upstream files and check commands. This phase adds no table, route, screen or app file.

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
- [ ] `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other: copy-ready recipe pack

### Key Components
- **Source tags**: Every citation in these files uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, with the full path from the root of the repository. A short path such as `allow.go:13-41` is not enough, because the checker of phase 010 reads only the tags and fails a file that has none.
- **`references/recipes/add-a-table-and-migration.md`**: the worked table, SQL file placement under the fork migration series from `specs/006-f01-watched-history`, `tableOwner` in `app/backend/tools/structurecheck/allow.go`, `store*.go` SQL placement, `removePersonRow` cleanup in `app/backend/internal/accounts/store_delete_person.go` for person tables, and the snapshot update command.
- **`references/recipes/add-a-route-and-permission.md`**: the worked route registration. `app/backend/internal/accounts/scopes.go` and `app/backend/internal/core/parts/table.go` have exactly 800 lines, the cap, so no row is added to them. `RoutePerms` and `ReadRoutes` rows go in a new `accounts/scopes_<name>.go` with its own `init()`, after `scopes_themes.go`. The part owner goes in the one fork file `core/parts/table_fork.go`, with one `init()` per topic, after `table_my.go`. The first route makes the file. A folder may hold 25 files that are no tests, so no other `table_` file is added there. Near 800 lines, `table_fork_2.go` follows. The route is added to `accounts/plugin_scopes.json`, in the closed list unless a plugin may call it, and `TestEveryRouteMappedOrClosedForPlugins` is run. It also gives the Kid rule for `/my/*`, a row in `ownLimit` in `cmd/holyarrs/httpguard.go` for a new upload path, a screen owner row with `go test ./app/backend/internal/core/parts` for a new page, and the snapshot, OpenAPI and apidoc commands.
- **`references/recipes/add-a-job-kind.md`**: the kind string, `q.Handle`, `kindPools` in `app/backend/internal/core/jobs/pools.go`, `jobOwners` set from the topic's `init()` in `app/backend/internal/core/parts/table_fork.go`, checked with `go test ./app/backend/internal/core/parts`, optional `ProbeSchedule` in `app/backend/cmd/holyarrs/main.go`, optional schedule row in the fork migration series and `ScheduleInfos` in `app/backend/internal/health/routes_schedules.go`.
- **`references/recipes/add-an-event.md`**: the `domain.Event` fields, best-effort `Store.AddEvent` after commit, quick `OnEvent` hooks, event kind prefixes and the `server-words.mjs` line update.
- **`references/recipes/add-an-outbound-call.md`**: `outbound.Begin`, `ErrSuppressed`, `Finish`, `AttemptContext`, `HTTPOutcome`, `PublicOnly` and `NotMetadata`, and `outbound.Reset` in tests.
- **`references/recipes/add-a-kid-check.md`**: `accounts.KidMax`, `metadata.View`, `KidGate` 404 behavior, `/my/*` self-filtering, the Kid permission rule and the 403 against 404 order.
- **`ROUTER.md`**: version `1.0.4.0`. Intent `BACKEND_RECIPE` maps to the six recipes.
- **`changelog/v0.1.4.0.md`**: short record of the phase additions.

### Data Flow
A builder prompt enters `ROUTER.md`, loads one recipe, replaces the worked example names with the feature names from its feature spec, edits the listed upstream files, then runs the recipe's test and snapshot commands. Phase 010 later checks the source citations in each recipe.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 002 scaffold, reads the central tables and confirms the table ownership rule. Implementation writes the six recipes, edits `ROUTER.md` and adds the changelog entry. Verification runs the skill contract check, the private surface probes and the required `rg` checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/*.md`. It prints no lines. So does `rg -q 'plugin_scopes.json' sk-code--holyarrs/references/recipes/add-a-route-and-permission.md`, which exits 0.

Run these commands from the repository root. The symlink `.skilled/skills/local-sk-code--holyarrs` must point at `sk-code--holyarrs`.

1. `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' sk-code--holyarrs/SKILL.md && echo ok` prints `ok` and exits 0.
2. `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`.
3. `rg -n "tableOwner|RoutePerms|store_delete_person|baseline-migrations" .skilled/skills/local-sk-code--holyarrs/references/recipes/*.md` finds all four terms in the recipe files.

### Recipe Contracts

Tables added by this phase: none. Routes added by this phase: none. Screens added by this phase: none. Component names: none. Message file touched by the event recipe: `app/frontend/src/lib/core/i18n/messages/en/server-lines.json`.

#### Table and migration worked example

The recipe uses the neutral table `example_labels` owned by `mediafiles`. It is not a planned feature table. Real planned tables keep the owner and columns named by their feature spec and `specs/context/decisions/shared-decisions.md`.

| Column | Type and rule |
|--------|---------------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` |
| `user_id` | `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`, and still a `DELETE` in `removePersonRow` |
| `kind` | `TEXT NOT NULL`, `movie` or `show` |
| `tmdb_id` | `INTEGER NOT NULL` |
| `title_id` | `INTEGER REFERENCES titles(id) ON DELETE SET NULL`, a link that may be empty |
| `label` | `TEXT NOT NULL` |
| `created_at` | `TEXT NOT NULL` |
| `updated_at` | `TEXT NOT NULL` |
| table rule | `UNIQUE (user_id, kind, tmdb_id, label)` |

This is the shape of a person's data in the fork (`shared-decisions.md` sections 3, 43 and 56). The key is kind and TMDB id, so a row can exist for a title outside the Library and stays when the title leaves. The recipe says that `title_id` is set when the row is saved and also by `AFTER INSERT` and `AFTER UPDATE` triggers on `titles`, as the `user_plays` tables of feature 1 do.

SQL file placement: the fork migration series under `app/backend/internal/core/database/migrations/fork/` built by `specs/006-f01-watched-history`, never `migrations/main`. The file is `<next>_<name>.sql`, where `<next>` is the first free number in that folder when the phase is built. Only the first file, `0001`, has a fixed number. Central rows: `tableOwner["example_labels"] = "mediafiles"` in `app/backend/tools/structurecheck/allow.go`, SQL only in `store*.go` of the owner module, a `DELETE FROM example_labels WHERE user_id = ?` row in `removePersonRow` in `app/backend/internal/accounts/store_delete_person.go`, needed because a removed person keeps the `users` row and no cascade runs, and `go test -tags structure ./app/backend/tools/structurecheck -update -run TestMigrationsUnchanged` when the migration snapshot covers the file. At release 1.4.26 `TestMigrationsUnchanged` scans only `migrations/main` and `migrations/events` at `app/backend/tools/structurecheck/snapshot_test.go:85`. So a fork file never changes `baseline-migrations.txt`, and the recipe names that snapshot only for main and events files. A fork file is checked with `go test ./app/backend/internal/core/database -run 'TestFork'`, the tests feature 1 adds.

#### Route and permission worked example

| Method and path | Request fields | Answer fields | Permission | Scope | Part owner | Kid rule |
|-----------------|----------------|---------------|------------|-------|------------|----------|
| `GET /api/v1/my/example-labels` | none | `200 {"labels":[{"id":1,"kind":"movie","tmdb_id":550,"title_id":7,"label":"example"}]}`, `200 {"labels":[]}` when there is none | `webserver.NeedSignedIn` in `RoutePerms`, set in a new `accounts/scopes_<name>.go` | `read`, set in `ReadRoutes` or `RouteScopes` in the same new file | `Media`, registered in `routeOwners` in `core/parts/table_fork.go` | Handler reads `KidMax(r)` and `metadata.View`, drops titles hidden by age rating or hidden parts with `View.Allows(kind, rating)` |
| `PUT /api/v1/my/example-labels/{id}` | `{"label":"example"}` | `200 {"id":1,"kind":"movie","tmdb_id":550,"title_id":7,"label":"example"}`, `400 {"error":"bad label"}`, `404 {"error":"not found"}` | `webserver.NeedSignedIn` | `write` from the default `RouteScope` for a non-GET route | `Media` | A missing row, another person's row and a hidden title all answer `404 {"error":"not found"}`. `KidGate` checks ratings only on title and album routes, so `/my/*` routes filter their own rows |

The recipe also says: the store reads every row with `WHERE user_id = ?` of the signed-in caller, never of an id from the request. A list route answers in a fixed number of queries. It never asks one title at a time (`AllowedTitleIDs` at `mediafiles/kid.go:372-386` runs one query per id). Two tabs at once are safe because the write is one statement in `Store.Write` and a repeated add hits the `UNIQUE` rule and answers like the first. The handler is registered as a string literal with `m.HandleFunc`, a GET stands in exactly one of `ReadRoutes` or `RouteScopes`, the new `openapi.json` entry gets a hand-written summary and answers, and the builder checks the AI key group of each new route in `app/backend/internal/ai/mcpkeys/groups.go` (POST and PUT under `/api/v1/my` fall into Settings) and regenerates `testdata/route-groups.txt` with `go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -update`. Part rows of the whole fork go in one file, `core/parts/table_fork.go`, with one `init()` per topic. The first phase that adds a route makes it and later phases extend it, because the package may hold 25 files that are no tests and has 22 at 1.4.26. Near 800 lines, `table_fork_2.go` follows.

The recipe names the exact upstream files edited when it is applied: the module `routes_*.go`, a new `app/backend/internal/accounts/scopes_<name>.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/cmd/holyarrs/openapi.json` and `docs/dev/api-routes.md`. Test commands are `go test -tags structure ./app/backend/tools/structurecheck -update -run TestRouteTableUnchanged`, `go generate ./app/backend/cmd/holyarrs`, `go run ./app/backend/tools/apidoc`, `go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys ./app/backend/internal/core/parts ./app/backend/cmd/holyarrs` and `go test -tags structure ./app/backend/tools/structurecheck`.

#### Job, event, outbound and Kid worked examples

- Job kind: constant string `"example_sync"`, `q.Handle("example_sync", s.handleExampleSync)` in the module `Register(q *jobs.Queue)`, pool row `"example_sync": jobs.PoolIO` in `kindPools`, part owner row in `jobOwners`, optional `ProbeSchedule("example_sync", probe)` in `app/backend/cmd/holyarrs/main.go`, optional `schedules` insert in a `<next>_<name>.sql` file of the fork series and `ScheduleInfos["example_sync"]` with `Label`, `About`, `Min`, `Max`, `Step`. Checks: `TestEveryJobKindHasAPool` and `TestEveryLoopAndJobKindHasAPart`.
- Event: `domain.Event` fields `Actor`, `Kind`, `TitleID`, `SlotID`, `DownloadID`, `JobID`, `Summary`, `Data map[string]any` and `GroupKey`. Kind example `example_marked`, summary a user-facing sentence, data `{"title_id":7,"by_hand":true}`. Write with `Store.AddEvent(ctx, e)` after commit and treat a failure as best effort. `OnEvent` hooks run on the caller and return quickly. `EventFilter.Kinds` accepts prefixes such as `example_*`. Run `node scripts/server-words.mjs` in `app/frontend` after a new visible summary and review `messages/en/server-lines.json`.
- Outbound call: `outbound.Target{Kind:"example_service", Identity:[]string{baseURL, token}}`, `op, err := outbound.Begin(ctx, target)`, return a temporary unavailable error on `errors.Is(err, outbound.ErrSuppressed)`, `defer op.Finish(outcome)` with `outcome := outbound.Canceled`, `op.AttemptContext(ctx, 15*time.Second)` and `outbound.HTTPOutcome(resp.StatusCode, err, ctx)`. Dial policy: `outbound.PolicyDialer(outbound.PublicOnly)` for public services, `outbound.PolicyDialer(outbound.NotMetadata)` for local-network services, `outbound.BuiltinDialer` for HolyArrs built-in hosts, and `outbound.MetadataIP` is refused by every policy. Tests call `outbound.Reset()`.
- Kid check: `KidMax(r)` returns `metadata.View{Max, Hidden}`. `Limited()`, `Hides(kind)`, `Allows(kind, rating)` and `NoMusic()` give the checks. `KidGate` answers 404 for a `/api/v1/titles/{id}` route of a title over the limit or missing and for every album route under an age limit, and for every route owned by a hidden part, `/my/*` routes included. It passes routes the person may not use to the permission gate for 403. It never filters the rows of a list. A Kid is a member with an age-rating limit and only ask-type permissions, and local-network skip sign-in Kids are refused at `app/backend/internal/accounts/users.go:96`. A new `/my/*` route filters its own rows and returns 404 for one hidden title.

### Upstream files and release moves

This phase itself edits no file of HolyArrs. The recipes name the upstream files a builder edits when applying them: `app/backend/internal/core/database/migrations/fork/`, module `store*.go` and `routes*.go`, `app/backend/tools/structurecheck/allow.go`, `app/backend/internal/accounts/store_delete_person.go`, new `app/backend/internal/accounts/scopes_<name>.go` files, `app/backend/internal/accounts/plugin_scopes.json`, the fork file `app/backend/internal/core/parts/table_fork.go`, `app/backend/cmd/holyarrs/httpguard.go`, `app/backend/internal/core/jobs/pools.go`, `app/backend/internal/health/routes_schedules.go`, `app/backend/cmd/holyarrs/main.go`, `app/backend/cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `baseline-migrations.txt`, `json-keys.txt`, `header-literals.txt`, `app/frontend/src/lib/core/i18n/messages/en/server-lines.json` and English message files.

On a move to a newer release, `fork/repin.sh` aborts and restores the old state on conflict and prints the conflicted files. The hand path is `git rebase --onto <new> <old> sofa-time` at `fork/repin.sh:45`. Solve a conflict in a module file by keeping the new upstream code and re-adding our change. Solve a conflict in a central table by keeping every new upstream row and adding our row again in the same style. Never hand-merge a generated snapshot or OpenAPI file. Regenerate `route-table.txt` and other snapshots with `go test -tags structure ./app/backend/tools/structurecheck -update -run <TestName>`, regenerate `openapi.json` with `go generate ./app/backend/cmd/holyarrs`, regenerate `docs/dev/api-routes.md` with `go run ./app/backend/tools/apidoc`, regenerate `server-lines.json` with `node scripts/server-words.mjs`, then run `make test`, the structure tests and the web checks.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/003-backend-references` for the cited backend rules.
- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, `ROUTER.md`, `changelog/` and the `.skilled/skills/local-sk-code--holyarrs` link.
- `specs/006-f01-watched-history` for the fork migration series and its bookkeeping table.
- `specs/context/decisions/shared-decisions.md` for table ownership and the fork migration decision.
- `bash`, `node`, `python3`, `go` and `rg` as the tools that run the Verify lines.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a recipe names a wrong file, a missing central row or a command that fails a Verify line or the skill contract check. Revert the phase commit with `git revert <commit>`. That removes the six recipe files and `changelog/v0.1.4.0.md` and restores `ROUTER.md`. No app file and no database changes exist in this phase, so no data rollback is needed.
<!-- /ANCHOR:rollback -->

---

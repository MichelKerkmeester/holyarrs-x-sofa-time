---
title: "Backend after a release move"
description: "The backend work after a repin of the HolyArrs fork: the fork migration rule, the snapshots to regenerate and the checks to run. HolyArrs 1.4.26."
trigger_phrases:
  - "holyarrs backend after repin"
  - "holyarrs release move backend snapshots"
  - "holyarrs fork migration folder"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Backend after a release move

Open this file when the backend must be verified after a release move on branch `sofa-time`. A move with `fork/repin.sh` replays our commits on a newer HolyArrs release. Never hand-merge a generated file. Make it again with the command that `generated-files.md` names for it.

---

## 1. OVERVIEW

### Purpose

The file gives the routine that follows a move: reopen the backend files our commits touched, regenerate the snapshots and run the checks, so the moved tree is verified before it is used. No fork feature has edited a backend file yet [SOURCE: fork/README.md:16], so the reopen list is empty today. The day one does, that file joins the list.

### When to Use

- A release move just finished on branch `sofa-time`.
- A backend test fails because a snapshot and the code disagree.
- A fork table is added and needs a migration number.

---

## 2. THE MIGRATION RULE

HolyArrs applies only migrations whose number is higher than the highest one in the database, and it refuses two files with one number [SOURCE: specs/context/decisions/shared-decisions.md:7]. So our files cannot stand in `migrations/main` [SOURCE: specs/context/decisions/shared-decisions.md:9]. Our tables get their own folder `migrations/fork/` with its own bookkeeping table [SOURCE: specs/context/decisions/shared-decisions.md:14].

Our migration files are named `<next>_<name>.sql`. `<next>` is the first free number in `migrations/fork/` when the file is written. No spec fixes a number, except `0001` for the first file [SOURCE: specs/context/decisions/shared-decisions.md:58].

The HolyArrs rule puts a new numbered SQL file under `app/backend/internal/core/database/migrations/main/` [SOURCE: AGENTS.md:19]. That rule applies to HolyArrs tables only. It does not apply to our own series. Our own tables use a migration series of their own, so an update of HolyArrs never skips them [SOURCE: fork/README.md:34].

The folder `migrations/fork/` does not exist yet at release 1.4.26. The first fork migration creates it. At release 1.4.26 the newest main migration is 0338 [SOURCE: specs/context/decisions/shared-decisions.md:205].

---

## 3. SNAPSHOTS TO REGENERATE AFTER A MOVE

Run these from the root of the repository.

- Route table: `go test -tags structure ./app/backend/tools/structurecheck -update -run TestRouteTableUnchanged` rewrites `route-table.txt` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:183].
- Migration baseline: `go test -tags structure ./app/backend/tools/structurecheck -update -run TestMigrationsUnchanged` rewrites `baseline-migrations.txt` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:104]. The test pins only the `main` and `events` folders [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:85]. The `-update` flag rewrites the testdata snapshots [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:21].
- Route groups: `go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -update` rewrites `route-groups.txt` [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:14].
- API contract: `go generate ./app/backend/cmd/holyarrs` rewrites `openapi.json` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15].
- API routes doc: `go run ./app/backend/tools/apidoc` rewrites `docs/dev/api-routes.md` from the route table snapshot [SOURCE: app/backend/tools/apidoc/main.go:1-4]. Run it after the route table snapshot.

The generated files reference lists every generated file with its command and its check.

---

## 4. ERROR TEXTS THAT NAME A SHORTER PATH

Two failure texts name a path relative to `app/backend`. From the root of the repository the command is longer.

`TestOpenAPIGenerated` fails with the text `run go generate ./cmd/holyarrs` [SOURCE: app/backend/cmd/holyarrs/openapi_test.go:135]. From the root the command is `go generate ./app/backend/cmd/holyarrs` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15].

The route group test hints `go test ./internal/ai/mcpkeys/ -run TestEveryRouteHasAGroup -update` [SOURCE: app/backend/internal/ai/mcpkeys/groups_test.go:102]. From the root the command is `go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -update`.

---

## 5. CHECKS TO RUN AFTER A MOVE

- Full Go tests: `make test`. The target sets a 25 minute timeout, because the api package alone runs past Go's 10 minute default [SOURCE: Makefile:14-15]. Never run a plain `go test ./...` for the full suite [SOURCE: docs/dev/testing.md:50-52].
- Structure checks: `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: AGENTS.md:45].
- Web checks: `npm --prefix app/frontend run check`, `lint`, `test` and `e2e -- --project=<area>` [SOURCE: AGENTS.md:46-49]. Build the web app before Go tests that serve it [SOURCE: Makefile:6-9].

The script itself prints the same pointer when a move ends [SOURCE: fork/repin.sh:52].

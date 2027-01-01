---
title: "Move to a newer release"
description: "Copy-ready steps for the owner to move the HolyArrs fork to a newer release with fork/repin.sh on branch sofa-time: the upstream remote, the status and undo commands, the abort on conflict, the migration number check and the generated-file refresh."
trigger_phrases:
  - "holyarrs release move recipe"
  - "holyarrs repin.sh move newer release"
  - "holyarrs rebase abort restore"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Move to a newer release

No builder runs `fork/repin.sh` to move the fork. A real move is a git write that the owner runs [SOURCE: fork/README.md:27]. The rules behind these steps stand in [the repin reference](../repin-and-release-moves.md) and [the generated files reference](../generated-files.md). This recipe only assembles them.

---

## 1. OVERVIEW

### Purpose

A reader moves the fork to a newer upstream release with `fork/repin.sh` and leaves every generated file and recipe citation true again.

### When to Use

- The owner moves the fork to a newer HolyArrs release.
- A move ends in a conflict or must be undone.
- A moved fork needs its generated files and recipe lines refreshed.

---

## 2. PREPARE THE WORK COPY

Commit your work first [SOURCE: fork/README.md:27]. The script moves the branch `sofa-time` [SOURCE: fork/repin.sh:11]. It refuses when another branch is current [SOURCE: fork/repin.sh:17] and when there is uncommitted work [SOURCE: fork/repin.sh:18]. The repository comes from the environment variable `HOLYARRS_FORK`, or from the parent folder of the script [SOURCE: fork/repin.sh:10].

---

## 3. CHECK THE UPSTREAM REMOTE

Every command except `undo` fetches tags from a remote named `upstream` [SOURCE: fork/repin.sh:22]. The fork has the public HolyArrs repository as `upstream`, only for fetching. Pushing there is switched off [SOURCE: specs/context/decisions/shared-decisions.md:155]. A work copy without that remote cannot fetch. The script then stops with `STOP: could not reach GitHub` [SOURCE: fork/repin.sh:22]. Say so and stop. Only the owner adds a remote.

---

## 4. LOOK BEFORE YOU MOVE

```sh
fork/repin.sh status
```

`status` shows the current base, our commits and the newest release [SOURCE: fork/repin.sh:25-28]. The four commands stand in `fork/README.md` [SOURCE: fork/README.md:21-24].

---

## 5. RUN THE MOVE

```sh
fork/repin.sh
fork/repin.sh 1.4.18
```

The first form moves to the newest release. The second moves to that release [SOURCE: fork/repin.sh:3-4]. The script refuses when HolyArrs has no release with the requested tag [SOURCE: fork/repin.sh:38]. It also refuses when the new release is not a descendant of the current base [SOURCE: fork/repin.sh:40].

---

## 6. KNOW WHAT A CONFLICT DOES

The move replays our commits onto the new release with `git rebase --onto` [SOURCE: fork/repin.sh:43]. When HolyArrs and we changed the same files, the script lists the conflicted files [SOURCE: fork/repin.sh:44], runs `git rebase --abort` [SOURCE: fork/repin.sh:45] and puts everything back [SOURCE: fork/repin.sh:7]. Nothing moves. The script prints the hand command for a manual rebase [SOURCE: fork/repin.sh:47].

Solve a conflict by hand on a scratch clone, or let the owner resolve it. Then reopen the cited upstream files, correct paths, line ranges and command text in the recipes, bump the skill changelog and rerun the skill checks. Never hand-merge a generated file. [The generated files reference](../generated-files.md) holds that rule.

---

## 7. UNDO WHEN A MOVE MUST GO BACK

A successful move records the old head in `refs/repin/before` and the new head in `refs/repin/after` [SOURCE: fork/repin.sh:49].

```sh
fork/repin.sh undo
```

`undo` resets the branch to `refs/repin/before` and deletes that ref [SOURCE: fork/repin.sh:33]. It refuses when there is no earlier move [SOURCE: fork/repin.sh:31]. It also refuses when new commits landed after the move, because the reset would drop them [SOURCE: fork/repin.sh:32].

---

## 8. CHECK THE MIGRATIONS AFTER THE MOVE

HolyArrs applies only migrations whose number is higher than the highest one in the database. It refuses two files with one number [SOURCE: specs/context/decisions/shared-decisions.md:7]. Our own tables use a migration series of their own [SOURCE: fork/README.md:34]. Our files stand in `migrations/fork/` with their own bookkeeping table, and that series runs after the main series [SOURCE: specs/context/decisions/shared-decisions.md:14]. After the move, check that no new upstream migration number collides with ours and that the fork series still runs after the new main series.

---

## 9. MAKE EVERY GENERATED FILE AGAIN

After a release move, generated files are made again, never merged by hand. [The generated files reference](../generated-files.md) lists each file with its command. The commands include:

- `go test -run TestOpenAPIGenerated -update .` in `app/backend/cmd/holyarrs`, which rewrites `openapi.json` [SOURCE: app/backend/cmd/holyarrs/openapi.go:15]. `TestOpenAPIGenerated` fails when `openapi.json` drifts from the routes [SOURCE: AGENTS.md:25].
- `go run ./app/backend/tools/apidoc`, which rewrites the API routes doc after a route change [SOURCE: AGENTS.md:25].
- `node scripts/server-words.mjs` in `app/frontend`, which rewrites the server lines file [SOURCE: app/frontend/scripts/server-words.mjs:5].

Then run the usual checks from the root `AGENTS.md` [SOURCE: AGENTS.md:40-50]. Run the full Go tests as `make test`, never as a plain `go test ./...` [SOURCE: Makefile:14-15].

---

## 10. REFRESH THIS SKILL

A move changes upstream line numbers. Reopen `Makefile`, `app/frontend/package.json`, `app/frontend/playwright.config.ts`, `app/tests/whole-app/phone-audit.spec.ts`, `app/backend/internal/core/startup/held_features.go` and `fork/repin.sh`. Refresh the recipe lines and citations, bump the changelog and rerun the local checks that [the skill README](../../README.md) lists.

Nothing is ever pushed [SOURCE: fork/repin.sh:7]. The builder commits on the machine. Pushing needs the word of the owner [SOURCE: specs/context/decisions/shared-decisions.md:190].

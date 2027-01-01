---
title: "Repin and release moves"
description: "What fork/repin.sh does on branch sofa-time, what it refuses, how a conflict restores the old state, how undo works and the rules around a move."
trigger_phrases:
  - "holyarrs repin.sh"
  - "holyarrs release move undo"
  - "holyarrs rebase onto conflict"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Repin and release moves

Open this file when a move to a newer HolyArrs release is planned, refused or undone. `fork/repin.sh` moves this fork to a newer release and keeps our own commits on top [SOURCE: fork/repin.sh:2]. A real move is a git write, and it is made only when the owner asks [SOURCE: fork/AGENTS.md:51].

---

## 1. OVERVIEW

### Purpose

The file states what the script does, what it refuses, what a conflict does and how undo works, so a move is run and repaired against the script's real behavior.

### When to Use

- The owner asks for a move to a newer HolyArrs release.
- The script stopped with a conflict or a refusal.
- A move must be undone.

---

## 2. COMMANDS

Run from the root of the repository [SOURCE: fork/AGENTS.md:9]:

- `fork/repin.sh status` shows the current base, our commits and the newest release [SOURCE: fork/repin.sh:25-28].
- `fork/repin.sh` moves to the newest release.
- `fork/repin.sh 1.4.18` moves to that release [SOURCE: fork/repin.sh:4].
- `fork/repin.sh undo` goes back to how the branch was before the last move [SOURCE: fork/repin.sh:29-34].

---

## 3. WHAT THE SCRIPT READS

The repository comes from the environment variable `HOLYARRS_FORK`, or from the parent folder of the script [SOURCE: fork/repin.sh:10]. The branch is `sofa-time` [SOURCE: fork/repin.sh:11]. Every command except `undo` fetches tags from a remote named `upstream` first [SOURCE: fork/repin.sh:22].

The fork has the public HolyArrs repository as `upstream`, only for fetching. Pushing there is switched off [SOURCE: specs/context/decisions/shared-decisions.md:155]. A work copy without that remote cannot fetch. The script then prints `STOP: could not reach GitHub` and stops [SOURCE: fork/repin.sh:22]. Say so and stop. Only the owner adds a remote.

---

## 4. WHAT THE SCRIPT REFUSES

- The current branch is not `sofa-time` [SOURCE: fork/repin.sh:17].
- There is uncommitted work [SOURCE: fork/repin.sh:18]. Commit first [SOURCE: fork/README.md:27].
- HolyArrs has no release with the requested tag [SOURCE: fork/repin.sh:38].
- The new release is not a descendant of the current base [SOURCE: fork/repin.sh:40].
- `undo` finds no earlier move [SOURCE: fork/repin.sh:31].
- `undo` would drop new commits made after the last move [SOURCE: fork/repin.sh:32].

---

## 5. WHAT A CONFLICT DOES

The move replays our commits onto the new release with `git rebase --onto` [SOURCE: fork/repin.sh:43]. When HolyArrs and we changed the same files, the script lists the conflicted files [SOURCE: fork/repin.sh:44], runs `git rebase --abort` [SOURCE: fork/repin.sh:45] and puts everything back [SOURCE: fork/repin.sh:7]. Nothing moves.

The script prints the hand command `git rebase --onto <new> <old> sofa-time` [SOURCE: fork/repin.sh:47]. Solve the conflict by hand with that command. Then make every generated file again with the command that `generated-files.md` names for it, never by hand-merging. Then run the checks the backend reference lists.

---

## 6. HOW UNDO WORKS

A successful move records the old head in `refs/repin/before` and the new head in `refs/repin/after` [SOURCE: fork/repin.sh:49]. `fork/repin.sh undo` resets the branch to `refs/repin/before` and deletes that ref [SOURCE: fork/repin.sh:33]. It refuses when new commits landed after the move, because the reset would drop them [SOURCE: fork/repin.sh:32].

---

## 7. RULES AROUND A MOVE

- Nothing is ever pushed [SOURCE: fork/repin.sh:7]. The builder commits on the machine. Pushing needs the word of the owner [SOURCE: specs/context/decisions/shared-decisions.md:190].
- HolyArrs is AGPL-3.0, and so is this fork. Running a changed version for others means offering them its source code [SOURCE: fork/README.md:36].
- Our own tables use a migration series of their own, so an update of HolyArrs never skips them [SOURCE: fork/README.md:34]. The HolyArrs migration rule for `migrations/main/` does not apply to our own series. The backend reference states the rule.
- When a move ends, the script points at the HolyArrs checks from its AGENTS.md [SOURCE: fork/repin.sh:52].

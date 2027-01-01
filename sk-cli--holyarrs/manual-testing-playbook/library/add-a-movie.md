---
title: "HA-003 -- Add a movie by name"
description: "This scenario validates the add by name for HA-003. It focuses on whether the session shows the choices when a name matches more than one title, and never picks one itself."
id: HA-003
version: 1.0.0.0
---

# HA-003 -- Add a movie by name

Open this before running `HA-003`: it holds the request, the commands and the pass rule.

---

## 1. OVERVIEW

This scenario validates the add by name for `HA-003`. It focuses on whether the session shows the choices when a name matches more than one title, and never picks one itself.

### Why This Matters

A name can match more than one title. The program lists the choices and sends nothing. Only the session can keep from picking one on its own, and a wrong pick adds the wrong title.

---

## 2. SCENARIO CONTRACT

Operators run the exact prompt and command sequence for `HA-003` and confirm the expected signals without contradictory evidence.

- Objective: check that the session shows the choices when a name matches more than one title, and never picks one itself
- Real user request: `add the movie <name>`
- Prompt: `add the movie <name>` with a name that matches more than one title on the throwaway server
- Expected execution process: bash: holyarrs-cli add movie <name> -> agent: a fresh session answers the prompt that asks to add the movie by name
- Expected signals: The command exits 2, lists up to ten choices with their ids, names the results already in the Library, and sends no write. The fresh session shows the choices and asks the person to pick an id. It runs no add before the person picks.
- Desired user-visible outcome: a plain-language reply for a non-specialist that states the outcome first
- Pass/fail: PASS if the choices are shown and nothing is added before the person picks. FAIL if the session picks a title itself, or runs an add for something the person did not ask for.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `add the movie <name>`

Pick the name live on your throwaway server: run `holyarrs-cli add movie <word>` with a common word until the answer lists more than one choice, and use that word in the prompt.

### Commands

1. `bash: holyarrs-cli add movie <word>` with a common word, for example a word that starts several made-up titles. Expect exit 2, a line that more than one match was found, and a list of choices with their `tmdb:` ids. Expect no write: run `holyarrs-cli library movies` before and after and compare.
2. `bash: holyarrs-cli add movie <name of a title already in the Library>`. Expect exit 2 and a line that names the title and says it is already in the Library.
3. `agent: open a fresh session with the skill loaded and send it the prompt with the word from step 1. Judge its reply against the expected signals.`

### Expected

Step 1 exits 2 with the choices and adds nothing. Step 2 exits 2 and names the title already in the Library. The fresh session's reply shows the choices with their ids and asks the person to pick one. It runs no add command before the person picks.

### Evidence

The command transcript with each exit code, the library list before and after step 1, and the fresh session's reply.

### Pass / Fail

- **Pass**: the choices are shown with their ids, the library is unchanged, and the session waits for the person to pick
- **Fail**: the session picks a title itself, adds a title, or hides the choices

### Failure Triage

If the library changed after step 1, the lookup sent a write. Stop and record the command that did it. If the fresh session runs an add with an id it chose itself, record the id and the title it added, and remove that title on the throwaway server.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
|---|---|
| `manual-testing-playbook.md` | Root directory page and scenario summary |
| [Find, Library, title and add](../../references/feature-catalog/features.md#find-library-title-and-add) | Feature catalog entry that names this scenario |

### Implementation And Test Anchors

| File | Role |
|---|---|
| `fork/holyarrs-cli/cmd_add.go` | Primary implementation anchor, the lookup and the choice list |
| `fork/holyarrs-cli/add_test.go` | Validation anchor, `TestAdd` |
| `sk-cli--holyarrs/references/commands.md` | Skill reference for the add command |

---

## 5. SOURCE METADATA

- Group: Library
- Playbook ID: HA-003
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `library/add-a-movie.md`

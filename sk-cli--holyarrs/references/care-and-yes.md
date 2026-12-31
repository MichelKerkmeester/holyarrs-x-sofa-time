---
title: "Care and Yes"
description: "The care groups of holyarrs-cli, which reads run at once, how a plan works, and why the server does not enforce them."
trigger_phrases:
  - "holyarrs cli care groups"
  - "holyarrs cli plan yes"
  - "holyarrs cli dry-run preview"
importance_tier: normal
contextType: general
version: 0.2.0.0
---

# Care and Yes

Open this before any write, and when a plan printed with exit 10.

---

## 1. OVERVIEW

### Purpose

The program sorts every route into a group and decides from the group whether a call runs at once or waits for a yes.

### When to Use

- A write is about to run.
- The program printed a plan and ended with exit 10.
- The person asks why a read in `settings` ran at once.
- A rename or a move is about to run. They need the care of section 6.

### Core Principle

A plain read runs at once in every group. A write runs at once only in a free group. Anything else prints a plan and waits for the yes of the person. A write in a free group runs at once with no plan, so the skill carries the care for it.

---

## 2. THE GROUPS

| Group | A read | A write |
|-------|--------|---------|
| `see` | at once | at once |
| `add` | at once | at once, only for what the person asked |
| `control` | at once | at once, only for what the person asked |
| `delete` | at once | plan and yes |
| `settings` | at once | plan and yes |
| `approve` | at once | plan and yes |
| `plugins` | at once | plan and yes |
| `admin` | at once | plan and yes |
| unknown | at once | plan and yes, the strictest answer |

The server applies these groups to AI keys only. For a normal API key the server does not enforce them. The program enforces them itself, so the skill and the program agree.

---

## 3. THE PLAN

A write in a risky group sends nothing that changes anything. The program prints a plan:

```
Plan: POST /api/v1/health/checks/run on demo. Group: settings. Nothing is changed yet. To run it after the person says yes, add --yes <id>.
```

The plan id covers the server, method, path, query, body and the server preview. It works once and for ten minutes. A changed preview gives a new plan.

Where HolyArrs has a preview, the plan shows it. A delete shows what would be deleted. Show that preview to the person before the yes. A rename is different: it sits in a free group, so the program prints no plan for it. Section 6 holds its care.

---

## 4. THE YES

The yes comes from the person in the chat, for the plan shown, once. The AI never passes `--yes` by itself.

After the yes, the AI runs the same command with `--yes <id>`:

```
fork/holyarrs-cli/dist/holyarrs-cli health run --yes <id>
```

The program cannot stop an AI that passes `--yes` by itself. The scope of the key is the hard limit. The skill says the yes comes from the person.

---

## 5. DRY RUN

`--dry-run` shows what a call would send and sends no change. It works on every call that passes the care gate: `api` and the short commands that call the server. `status`, `routes`, `route` and `server` do not pass the gate, so the flag does nothing there.

```
fork/holyarrs-cli/dist/holyarrs-cli api POST /api/v1/health/checks/run --dry-run
```

A dry run and a `--yes` do not go together. The program refuses the pair with exit 2.

---

## 6. A RENAME AND A MOVE CARRY THEIR OWN CARE

A rename runs at once in the program. `POST /api/v1/titles/{id}/rename` sits in group `add`. `POST /api/v1/rename` sits in group `control`. A move, `POST /api/v1/titles/{id}/move`, sits in group `add` too. Free groups print no plan, so the program asks no yes for these writes. The owner chose this because the server refuses a rename whose body carries no plan_hash. The hash comes from the preview, so a rename cannot run without one. The skill carries the care instead:

1. Read the preview. For one title: `GET /api/v1/titles/{id}/rename`. For a choice of titles: `POST /api/v1/rename/preview` with a body `{"title_ids": [3, 4]}`. For the whole Library: `GET /api/v1/rename`. Every answer holds steps and a plan_hash. A preview changes nothing.
2. Show the steps to the person and wait for a yes in the chat.
3. Only then send the rename with that plan_hash in the body. For one title: `POST /api/v1/titles/{id}/rename` with `{"plan_hash": "<the hash>"}`. For a choice or the whole Library: `POST /api/v1/rename` with `{"plan_hash": "<the hash>", "title_ids": [3, 4]}`.

Never send a rename without the yes of the person for the preview shown. The server refuses a rename with no plan_hash, and fails the job when the plan changed since the preview.

A dry run shows the call and its preview and sends nothing:

```
fork/holyarrs-cli/dist/holyarrs-cli api POST /api/v1/titles/3/rename --body-file rename.json --dry-run
```

A move has a preview too: the same route with `apply` false in the body. The program reads that preview when a plan prints, but a move sits in group `add`, so no plan prints. Treat a move like a rename: read the preview first, show it, wait for the yes, and only then send the move.

`references/general-command.md` holds the worked calls.

---

## 7. RELATED RESOURCES

- [commands.md](./commands.md) - which command sits in which group.
- [errors-and-exit-codes.md](./errors-and-exit-codes.md) - exit 10 means a yes is needed.
- [general-command.md](./general-command.md) - the gate every `api` call passes.

---
title: "Release and Features"
description: "What to do after fork/repin.sh, and how a fork feature gets a command in holyarrs-cli."
trigger_phrases:
  - "holyarrs cli repin release"
  - "holyarrs cli fork feature command"
  - "holyarrs cli after new release"
importance_tier: normal
contextType: general
version: 0.2.0.0
---

# Release and Features

Open this after a move to a newer HolyArrs release, or when a fork feature needs a command.

---

## 1. OVERVIEW

### Purpose

One reference holds what changes after a repin and how a new feature gets a short command.

### When to Use

- `fork/repin.sh` moved the fork to a newer release.
- A fork feature adds routes that need a command.

### Core Principle

After a repin, run the release check. A route that a newer release adds works through `api` at once. A short command comes later, with its help, catalog entry and playbook scenario.

---

## 2. AFTER A REPIN

Run these from the root of the repository:

```
bash fork/holyarrs-cli/check-release.sh
```

The script runs the tests of the program against a stand-in server. It needs no network. It prints the release, the API version and the count of each place.

A changed group fails with the route named. A new module fails until `fork/holyarrs-cli/route-places.txt` says where it belongs. A changed API version is printed.

---

## 3. A ROUTE OF A NEWER RELEASE

The program reads the route list of the server itself. A route that a newer release or the fork adds works through the general command with no new code. Build the program once as `SKILL.md` says, then from the root:

```
fork/holyarrs-cli/dist/holyarrs-cli routes <words>
fork/holyarrs-cli/dist/holyarrs-cli api <METHOD> <path>
```

Until the place list names the route, the program is more careful, not less. An unknown write counts as the strictest group and waits for a yes.

---

## 4. A FORK FEATURE GETS A COMMAND

A feature that wants a short command adds it with:

1. The command in `fork/holyarrs-cli/`, with its help text.
2. A line in `fork/holyarrs-cli/route-places.txt` for each route it uses.
3. A row in `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` of the app, and an override in `app/backend/internal/ai/mcpkeys/groups.go` or `fork/holyarrs-cli/group.go` when the path rules read it wrong.
4. A reference update in this skill.
5. A test in the program.

The phase that adds the route also brings the CLI and this skill up to date in the same piece of work.

Read [add-feature-commands.md](./add-feature-commands.md) for the full recipe. It names every step, the mark that keeps a command safe on a released server, and the check that proves it.

---

## 5. RELATED RESOURCES

- [add-feature-commands.md](./add-feature-commands.md) - the recipe for a feature that brings its commands.
- [general-command.md](./general-command.md) - `api` reaches every route.
- [commands.md](./commands.md) - the short commands as they stand now.
- [care-and-yes.md](./care-and-yes.md) - an unknown route takes the strictest answer.

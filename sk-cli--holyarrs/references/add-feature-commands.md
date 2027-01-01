---
title: "Add Feature Commands"
description: "How a fork feature brings its routes and short commands to holyarrs-cli and to this skill, with the mark that keeps a command safe on a released server."
trigger_phrases:
  - "holyarrs cli add feature commands"
  - "holyarrs cli feature brings routes"
  - "fork feature cli recipe"
importance_tier: normal
contextType: general
version: 0.1.0.0
---

# Add Feature Commands

Open this when a fork feature adds routes and needs its commands in the program and in this skill.

---

## 1. OVERVIEW

### Purpose

One recipe shows every step a feature phase follows to bring its routes and short commands to the CLI and to this skill.

### When to Use

- A feature phase adds routes to the fork.
- A feature phase only adds fields to an answer.

### Core Principle

Each feature brings its own commands. No command for a real feature stands in the program before its phase builds it. A marked command checks the route list of the server before it sends anything. A server without the route gets a clear answer and exit 5.

---

## 2. THE STEPS

A feature phase that adds routes follows these steps in the same piece of work.

### Step 1: The place of each route

Add a line to `fork/holyarrs-cli/route-places.txt` for each new module. Add a closed line for each route a key may not call. A route in a module that already has a place needs no new line.

### Step 2: The group of each route

Add a row to `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` for each route. Add an override in `fork/holyarrs-cli/group.go` when the path rules read the group wrong. The groups of the app stand in `app/backend/internal/ai/mcpkeys/groups.go`.

### Step 3: The rows in the command route table

Add a row to `commandRoutes` in `fork/holyarrs-cli/commandroutes.go` for each route the command calls. Set the `feature` field to the name of the feature. The mark makes the program check the route list of the server before the command sends anything.

### Step 4: The short command

Add the command in `fork/holyarrs-cli/` when people will use it often. Add its help text in `fork/holyarrs-cli/main.go`. Add its case to the switch in `run()`. A route that is used rarely works through `api` with no short command.

### Step 5: The reference

Add the command to the table in `sk-cli--holyarrs/references/commands.md`. Name its route, its group and what it changes.

### Step 6: The test

Add a test in a `_test.go` file in `fork/holyarrs-cli/`. Add the case to the table in `fork/holyarrs-cli/features_test.go`. The test runs against the stand-in server with and without the routes.

### Step 7: The slash command

Add a slash command in `sk-cli--holyarrs/commands/holyarrs/` when the command needs one.

### Step 8: The catalog entry

Add an entry to `sk-cli--holyarrs/references/feature-catalog/feature-catalog.md` and a per-feature file under `sk-cli--holyarrs/references/feature-catalog/feature-catalog.md`. The catalog lists what the skill does today.

### Step 9: The playbook scenario

Add a scenario to `sk-cli--holyarrs/manual-testing-playbook/manual-testing-playbook.md` and a file under `sk-cli--holyarrs/manual-testing-playbook/`. The playbook holds the test that tries the feature in a conversation.

---

## 3. THE MISSING ROUTE ANSWER

A marked command checks its routes against the route list of the server before it sends anything. When a route is missing, the command sends nothing. It prints:

```
This server does not have <feature>. It comes with our fork.
```

It ends with exit 5. Build the program once and run the built program to see the exit code:

```
(cd fork/holyarrs-cli && go build -o dist/holyarrs-cli .)
fork/holyarrs-cli/dist/holyarrs-cli <command>
```

Never use `go run` for this. `go run` turns every exit code into 1.

The answer stands in one place. The check runs in `run()` in `fork/holyarrs-cli/main.go` before the command dispatch. The helper `missingFeatureRoute` in `fork/holyarrs-cli/commandroutes.go` does the check.

---

## 4. A PHASE THAT ONLY ADDS FIELDS

A phase that only adds fields to an answer has one small task. The CLI shows the field where it helps. Its test knows the field. No new command, no new row in the command route table, no new place line.

---

## 5. THE CHECK

Run these from the root of the repository after the steps:

```
bash fork/holyarrs-cli/check-release.sh
bash sk-cli--holyarrs/scripts/check-names.sh
```

The first check runs the tests of the program. It fails when a route has no place, when a command names a route that does not exist, or when the groups do not match. The second check fails when a name in the skill does not resolve.

---

## 6. THE WORKED EXAMPLE

The file `fork/holyarrs-cli/example_feature_test.go` holds one worked example. It shows a command on the invented route GET on `/api/v1/my/example`. Only the tests build it. Read it before you add your own command.

---

## 7. RELATED RESOURCES

- [release-and-features.md](./release-and-features.md) - what to do after a repin.
- [commands.md](./commands.md) - the short commands as they stand now.
- [care-and-yes.md](./care-and-yes.md) - what the groups mean for a write.

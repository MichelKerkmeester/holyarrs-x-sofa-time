---
title: "Feature Specification: HolyArrs CLI and its skill"
description: "A command line program and an AI skill that let an AI do in HolyArrs what its person and key may do."
trigger_phrases:
  - "holyarrs cli phase parent spec"
importance_tier: "important"
contextType: "implementation"
_memory:
  continuity:
    packet_pointer: "005-holyarrs-cli"
    last_updated_at: "2026-04-11T00:00:00Z"
    last_updated_by: "template-author"
    recent_action: "Phase parent created, child phases own continuity"
    next_safe_action: "Plan or resume a child phase folder"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "template-session"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: phase-parent-spec | v2.3 -->

<!-- SPECKIT_LEVEL: 2 -->
<!-- CONTENT DISCIPLINE: PHASE PARENT
  FORBIDDEN content (do NOT author at phase-parent level):
    - merge/migration/consolidation narratives (consolidate*, merged from, renamed from, collapsed, X→Y, reorganization history)
    - migrated from, ported from, originally in
    - heavy docs: plan.md, tasks.md, decision-record.md, implementation-summary.md — these belong in child phase folders only
  REQUIRED content (MUST author at phase-parent level):
    - Root purpose: what problem does this entire phased decomposition solve?
    - Sub-phase list: which child phase folders exist and what each one does
    - What needs done: the high-level outcome the phases work toward
-->

# Feature Specification: HolyArrs CLI and its skill

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 2 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-30 |
| **Branch** | `main` |
| **Parent Spec** | `../spec.md` |
| **Parent Packet** | 005-holyarrs-cli |
| **Predecessor** | 004-holyarrs-git-skill |
| **Successor** | 006-f01-watched-history |
| **Handoff Criteria** | The owner has approved the build phases of this folder |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
An AI that helps with HolyArrs has only the web app and the held back AI connection, which offers a few tools with tight limits. It cannot do the jobs its person can do.

### Purpose
Give an AI one program, `holyarrs-cli`, and one skill, `sk-cli--holyarrs`, to do in HolyArrs what its person and key may do, with a yes before anything risky (shared decision 116).

> **Phase-parent note:** This spec.md is the ONLY authored document at the parent level. All detailed planning, task breakdowns, checklists, and decisions live in the child phase folders listed in the Phase Documentation Map below. This keeps the parent from drifting stale as phases execute and pivot.
<!-- /ANCHOR:problem -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Connect and read: holyarrs-cli adds a server with a hidden key, shows who the key is, learns the routes of that server and calls every read route, on a released HolyArrs.
- Care and writes: The general command sends every method, groups decide what runs at once and what needs a plan and a yes, with dry run, job waiting and long lists.
- Route places check: Every route of the source has a place, closed routes say why, and one command after a move to a newer release finds what changed.
- Everyday library commands: Short commands find titles, show them, add and ask for them, decide requests, search now and delete, on a released HolyArrs.
- Everyday activity commands: Short commands for downloads, calendar, history, watched, messages, jobs and health, on a released HolyArrs.
- Skill and slash commands: An AI finds the skill sk-cli-holyarrs, follows its rules and runs the slash commands, and leaves server and VPN work to the NAS skill.
- Feature catalog and playbook: The skill has a feature catalog of what the program does today and a hand test playbook that checks the safety rules.
- How a feature brings its commands: A recipe, a check and one worked example show how a feature adds its routes and short commands to the CLI and its skill.

### Out of Scope
- Publishing anything: the fork stays private
- Changes on the running HolyArrs on the NAS
- Tables and parts that `specs/context/decisions/shared-decisions.md` gives to another feature

### Files to Change

The main files per phase. The full list stands in each child.

| File Path | Change Type | Phase | Description |
|-----------|-------------|-------|-------------|
| `fork/holyarrs-cli/go.mod` | Create or modify | 002-connect-and-read | Connect and read |
| `fork/holyarrs-cli/.gitignore` | Create or modify | 002-connect-and-read | Connect and read |
| `fork/holyarrs-cli/build.sh` | Create or modify | 002-connect-and-read | Connect and read |
| `fork/holyarrs-cli/main.go` | Create or modify | 002-connect-and-read | Connect and read |
| `fork/holyarrs-cli/exit.go` | Create or modify | 002-connect-and-read | Connect and read |
| `fork/holyarrs-cli/config.go` | Create or modify | 002-connect-and-read | Connect and read |
| `fork/holyarrs-cli/group.go` | Create or modify | 003-care-and-writes | Care and writes |
| `fork/holyarrs-cli/care.go` | Create or modify | 003-care-and-writes | Care and writes |
| `fork/holyarrs-cli/plan.go` | Create or modify | 003-care-and-writes | Care and writes |
| `fork/holyarrs-cli/confirm.go` | Create or modify | 003-care-and-writes | Care and writes |
| `fork/holyarrs-cli/jobs.go` | Create or modify | 003-care-and-writes | Care and writes |
| `fork/holyarrs-cli/lists.go` | Create or modify | 003-care-and-writes | Care and writes |
| `fork/holyarrs-cli/route-places.txt` | Create or modify | 004-route-places-check | Route places check |
| `fork/holyarrs-cli/places.go` | Create or modify | 004-route-places-check | Route places check |
| `fork/holyarrs-cli/commandroutes.go` | Create or modify | 004-route-places-check | Route places check |
| `fork/holyarrs-cli/cmd_api.go` | Create or modify | 004-route-places-check | Route places check |
| `fork/holyarrs-cli/cmd_routes.go` | Create or modify | 004-route-places-check | Route places check |
| `fork/holyarrs-cli/places_test.go` | Create or modify | 004-route-places-check | Route places check |
| `fork/holyarrs-cli/cmd_find.go` | Create or modify | 005-everyday-library | Everyday library commands |
| `fork/holyarrs-cli/cmd_library.go` | Create or modify | 005-everyday-library | Everyday library commands |
| `fork/holyarrs-cli/cmd_add.go` | Create or modify | 005-everyday-library | Everyday library commands |
| `fork/holyarrs-cli/cmd_asks.go` | Create or modify | 005-everyday-library | Everyday library commands |
| `fork/holyarrs-cli/cmd_search.go` | Create or modify | 005-everyday-library | Everyday library commands |
| `fork/holyarrs-cli/cmd_delete.go` | Create or modify | 005-everyday-library | Everyday library commands |
| `fork/holyarrs-cli/cmd_downloads.go` | Create or modify | 006-everyday-activity | Everyday activity commands |
| `fork/holyarrs-cli/cmd_calendar.go` | Create or modify | 006-everyday-activity | Everyday activity commands |
| `fork/holyarrs-cli/cmd_history.go` | Create or modify | 006-everyday-activity | Everyday activity commands |
| `fork/holyarrs-cli/cmd_messages.go` | Create or modify | 006-everyday-activity | Everyday activity commands |
| `fork/holyarrs-cli/cmd_jobs.go` | Create or modify | 006-everyday-activity | Everyday activity commands |
| `fork/holyarrs-cli/cmd_health.go` | Create or modify | 006-everyday-activity | Everyday activity commands |
| `fork/sk-cli--holyarrs/SKILL.md` | Create or modify | 007-skill-and-commands | Skill and slash commands |
| `fork/sk-cli--holyarrs/ROUTER.md` | Create or modify | 007-skill-and-commands | Skill and slash commands |
| `fork/sk-cli--holyarrs/references/README.md` | Create or modify | 007-skill-and-commands | Skill and slash commands |
| `fork/sk-cli--holyarrs/references/commands.md` | Create or modify | 007-skill-and-commands | Skill and slash commands |
| `fork/sk-cli--holyarrs/references/general-command.md` | Create or modify | 007-skill-and-commands | Skill and slash commands |
| `fork/sk-cli--holyarrs/references/care-and-yes.md` | Create or modify | 007-skill-and-commands | Skill and slash commands |
| `fork/sk-cli--holyarrs/feature-catalog/feature-catalog.md` | Create or modify | 008-catalog-and-playbook | Feature catalog and playbook |
| `fork/sk-cli--holyarrs/feature-catalog/connect/servers-and-status.md` | Create or modify | 008-catalog-and-playbook | Feature catalog and playbook |
| `fork/sk-cli--holyarrs/feature-catalog/connect/routes-and-general-command.md` | Create or modify | 008-catalog-and-playbook | Feature catalog and playbook |
| `fork/sk-cli--holyarrs/feature-catalog/library/find-and-add.md` | Create or modify | 008-catalog-and-playbook | Feature catalog and playbook |
| `fork/sk-cli--holyarrs/feature-catalog/library/requests.md` | Create or modify | 008-catalog-and-playbook | Feature catalog and playbook |
| `fork/sk-cli--holyarrs/feature-catalog/library/delete.md` | Create or modify | 008-catalog-and-playbook | Feature catalog and playbook |
| `fork/holyarrs-cli/standin_test.go` | Create or modify | 009-fork-feature-commands | How a feature brings its commands |
| `fork/holyarrs-cli/example_feature_test.go` | Create or modify | 009-fork-feature-commands | How a feature brings its commands |
| `fork/holyarrs-cli/features_test.go` | Create or modify | 009-fork-feature-commands | How a feature brings its commands |
| `fork/sk-cli--holyarrs/references/add-feature-commands.md` | Create or modify | 009-fork-feature-commands | How a feature brings its commands |
| `fork/sk-cli--holyarrs/references/release-and-features.md` | Create or modify | 009-fork-feature-commands | How a feature brings its commands |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:phase-map -->
## PHASE DOCUMENTATION MAP

> This spec uses phased decomposition. Each phase is an independently executable child spec folder. All implementation details (plan, tasks, checklist, decisions, continuity) live inside the phase children.

| Phase | Folder | Focus | Status |
|-------|--------|-------|--------|
| 1 | 001-research-holyarrs-cli/ | Research: how keys, groups, routes and jobs work, what a key cannot do, the design and the build phases | Complete |
| 2 | 002-connect-and-read/ | holyarrs-cli adds a server with a hidden key, shows who the key is, learns the routes of that server and calls every read route, on a released HolyArrs. | Draft |
| 3 | 003-care-and-writes/ | The general command sends every method, groups decide what runs at once and what needs a plan and a yes, with dry run, job waiting and long lists. | Draft |
| 4 | 004-route-places-check/ | Every route of the source has a place, closed routes say why, and one command after a move to a newer release finds what changed. | Draft |
| 5 | 005-everyday-library/ | Short commands find titles, show them, add and ask for them, decide requests, search now and delete, on a released HolyArrs. | Draft |
| 6 | 006-everyday-activity/ | Short commands for downloads, calendar, history, watched, messages, jobs and health, on a released HolyArrs. | Draft |
| 7 | 007-skill-and-commands/ | An AI finds the skill sk-cli-holyarrs, follows its rules and runs the slash commands, and leaves server and VPN work to the NAS skill. | Draft |
| 8 | 008-catalog-and-playbook/ | The skill has a feature catalog of what the program does today and a hand test playbook that checks the safety rules. | Draft |
| 9 | 009-fork-feature-commands/ | A recipe, a check and one worked example show how a feature adds its routes and short commands to the CLI and its skill. | Draft |

### Phase Transition Rules

- Each phase MUST pass `validate.sh` independently before the next phase begins
- `fork/holyarrs-cli/` is a Go module of its own. `go test ./...` at the root tests HolyArrs and does not take the CLI along. The CLI is tested with `(cd fork/holyarrs-cli && go test ./...)`. The comment check of HolyArrs reads the code files of both
- Parent spec tracks aggregate progress via this map
- Use `/speckit:resume [parent-folder]/[NNN-phase]/` to resume a specific phase
- Run `validate.sh --recursive` on parent to validate all phases as integrated unit

### Phase Handoff Criteria

| From | To | Criteria | Verification |
|------|-----|----------|--------------|
| 001-research-holyarrs-cli | 002-connect-and-read | The owner approved the phase list | Approval recorded in this file |
| 002-connect-and-read | 003-care-and-writes | holyarrs-cli adds a server with a hidden key, shows who the key is, learns the routes of that server and calls every read route, on a released HolyArrs. | Every Verify line in `tasks.md` of 002-connect-and-read passes |
| 003-care-and-writes | 004-route-places-check | The general command sends every method, groups decide what runs at once and what needs a plan and a yes, with dry run, job waiting and long lists. | Every Verify line in `tasks.md` of 003-care-and-writes passes |
| 004-route-places-check | 005-everyday-library | Every route of the source has a place, closed routes say why, and one command after a move to a newer release finds what changed. | Every Verify line in `tasks.md` of 004-route-places-check passes |
| 005-everyday-library | 006-everyday-activity | Short commands find titles, show them, add and ask for them, decide requests, search now and delete, on a released HolyArrs. | Every Verify line in `tasks.md` of 005-everyday-library passes |
| 006-everyday-activity | 007-skill-and-commands | Short commands for downloads, calendar, history, watched, messages, jobs and health, on a released HolyArrs. | Every Verify line in `tasks.md` of 006-everyday-activity passes |
| 007-skill-and-commands | 008-catalog-and-playbook | An AI finds the skill sk-cli-holyarrs, follows its rules and runs the slash commands, and leaves server and VPN work to the NAS skill. | Every Verify line in `tasks.md` of 007-skill-and-commands passes |
| 008-catalog-and-playbook | 009-fork-feature-commands | The skill has a feature catalog of what the program does today and a hand test playbook that checks the safety rules. | Every Verify line in `tasks.md` of 008-catalog-and-playbook passes |
<!-- /ANCHOR:phase-map -->

---

<!-- ANCHOR:questions -->
## 4. OPEN QUESTIONS

- None that block the start. Smaller choices stand in the children
<!-- /ANCHOR:questions -->

---

## RELATED DOCUMENTS

- **Phase children**: See sub-folders `[0-9][0-9][0-9]-*/` for per-phase spec.md, plan.md, tasks.md
- **Parent Spec**: See `../spec.md`
- **Graph Metadata**: See `graph-metadata.json` for `derived.last_active_child_id` pointer

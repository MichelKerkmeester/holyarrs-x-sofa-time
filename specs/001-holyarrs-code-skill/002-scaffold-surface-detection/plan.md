---
title: "Implementation Plan: Phase 2: scaffold-surface-detection"
description: "Create the private HOLYARRS standalone skill root, its surface metadata, its two probe scripts in fork/, then prove detection with the skill probes."
trigger_phrases:
  - "scaffold surface detection plan"
  - "holyarrs code skill scaffold plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: scaffold-surface-detection

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown, JSON and Node.js CommonJS scripts on macOS or Linux |
| **Framework** | Standalone class-S sk-code surface with external `surface_detection` |
| **Storage** | Files under `fork/sk-code--holyarrs/` tracked in the one repository, a local link, no database |
| **Testing** | Two Node probes, `rg` checks and git checks |

### Overview
Create one private standalone skill root at `fork/sk-code--holyarrs/` and link it at `.skilled/skills/local-sk-code--holyarrs`. Its metadata declares `family: sk-code` and a HOLYARRS surface for the fork. Two Node scripts prove detection before reference files are added. Hub route visibility for private surfaces stays blocked on compiled-route support.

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
- [ ] `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS`
- [ ] `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`
- [ ] `! test -e fork/.git && test -n "$(git ls-files fork/sk-code--holyarrs/SKILL.md)" && git check-ignore -q .skilled/skills/local-sk-code--holyarrs && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy AGENTS.md .gitignore && echo ok` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Standalone skill package with external surface metadata

### Key Components
- **`SKILL.md`**: Runtime contract for `sk-code-holyarrs` at version `0.1.0.0`. It has the required sections WHEN TO USE, SMART ROUTING, HOW IT WORKS, RULES, SUCCESS CRITERIA, INTEGRATION POINTS and REFERENCES AND RELATED RESOURCES. It lists Read, Bash, Grep and Glob as allowed tools. Its SMART ROUTING section stays at 12 lines or fewer and 180 words or fewer and links to `./ROUTER.md`.
- **`ROUTER.md`**: Sibling machine router at version `1.0.0.0`. Its last H2 section is `MACHINE ROUTER` and holds `DEFAULT_RESOURCE`, `INTENT_SIGNALS`, `RESOURCE_MAP`, `UNKNOWN_FALLBACK_CHECKLIST`, `ROOT_RESOURCES` and the guarded functions `discover_markdown_resources` and `_guard_in_skill`. In this phase the initial intents route to `SKILL.md` through `ROOT_RESOURCES` until phase 003 adds references. Copy the shape of `reference/transcriber/sk-code--skilled-transcriber/ROUTER.md`.
- **`README.md`**: Short overview, coverage, routing rule, local checks and links to the skill files.
- **`graph-metadata.json`**: Advisor identity. It carries `schema_version: 2`, `skill_id: sk-code-holyarrs`, `family: sk-code`, `category: app`, the `surface_detection` block with label `HOLYARRS`, role `specific`, path markers, file markers and content markers, one `fileLabels` regression for `app/frontend/package.json`, a sibling edge to `sk-code`, domains, at least eight `intent_signals` and the `derived` block with `causal_summary` and `key_files`. Markers include `fork/repin.sh`, `app/backend/tools/structurecheck/`, `app/frontend/src/structure-graph.ts`, and `app/frontend/src/lib/core/i18n/messages/en/` as paths, `structure-graph.ts` and `repin.sh` as files, and `holyarrs` and `tools/structurecheck` as content. `app/frontend/package.json` and `#lib/` are not markers, because many other web projects have them. Copy the JSON shape of `reference/transcriber/sk-code--skilled-transcriber/graph-metadata.json`.
- **`fork/` in the one repository**: `fork/` is a plain folder with no repository of its own (shared decision 139). `fork/.gitignore` and `specs/.gitignore` hold only what that decision says, and no file of HolyArrs is edited. The repository is public, so no file of `fork/` holds a key, a home network address, personal history or a real name. The skill holds no leaf manifest, because it is checked with its own scripts only.
- **`scripts/detect-workspace-surface.cjs`**: Accepts one project directory argument. It requires `SKILLED_ROOT`, reads its own `graph-metadata.json`, and prints the label when at least one `pathMarkers` entry exists under the project directory or one `fileMarkers` name is a file directly in it. Else it prints `null` and exits 0. It does not read `contentMarkers` and does not load the OpenCode plugin, unlike the Transcriber probe. It exits 2 on a bad argument and exits 3 with `SKIP:` when `SKILLED_ROOT` is unset.
- **`scripts/check-file-labels.cjs`**: Reads `fileLabels` from its own `graph-metadata.json`, loads `.skilled/skills/sk-code/sk-code-quality/scripts/lib/gate-files.cjs` through `SKILLED_ROOT`, evaluates each regression row, prints one JSON line per file and exits 1 when a required label is missing. Follow `reference/transcriber/sk-code--skilled-transcriber/scripts/check-file-labels.cjs`: it builds the facts `fileLabels` needs (`matchPath`, `text`, `insideHub`, `hubLabels`, `skillRoots`) and lowercases the markers.
- **Supporting files**: `changelog/README.md`, `changelog/v0.1.0.0.md`, `manual-testing-playbook/manual-testing-playbook.md`, `benchmark/README.md` and `benchmark/reports/README.md` follow the standalone skill shape and the Transcriber layout.

**Data contract**: Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid account rule: none. Component names: none. Message files: none. This phase adds no app table, route, screen, component or message file. It defines no table from `specs/context/decisions/shared-decisions.md`.

**Upstream files edited**: none. Every created file lives under `fork/sk-code--holyarrs/` or is the local link `.skilled/skills/local-sk-code--holyarrs`, both outside the folders of HolyArrs. A move to a newer HolyArrs release with `fork/repin.sh` therefore touches none of these files. A move replays our commits, and HolyArrs has no folder `fork/`, so they do not collide. If `fork/repin.sh` reports a conflict, abort the move and restore the old state.

### Data Flow
The project directory goes into `detect-workspace-surface.cjs`, the script compares it with the markers in `graph-metadata.json` and prints HOLYARRS. `check-file-labels.cjs` sends one real HolyArrs file through the hub `fileLabels` matcher and prints its labels. Hub route visibility for private `local-*` metadata stays blocked on compiled-route support and no phase command runs the compiled route probe.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms release 1.4.26 and creates the skill root and its link. Implementation makes sure git ignores the tool folder, writes the contract, router, metadata, scripts and supporting files and commits them. Verification runs the skill contract check, both skill probes and the repository checks. Hub route visibility for private surfaces stays blocked on compiled-route support.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. All must pass.

```bash
rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok
! test -e fork/.git && test -n "$(git ls-files fork/sk-code--holyarrs/SKILL.md)" && git check-ignore -q .skilled/skills/local-sk-code--holyarrs && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy AGENTS.md .gitignore && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
```

Expected results: the skill contract check prints `ok`. The repository check prints `ok`. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line with labels holding HOLYARRS and an empty `missing` list. Hub route visibility for private surfaces is blocked on compiled-route support and is not a passing check in this phase. No step runs a `--fix` script, a hub guard or a leaf generator.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Node.js, git, bash, `rg` and the read-only `gate-files.cjs` in `.skilled`. No new package is installed. The phase needs the read-only `reference/transcriber/sk-code--skilled-transcriber` example and the read-only HolyArrs source. For advisor processes in a session, set `SPECKIT_PRIVATE_SKILL_ROOTS` to the folder that contains the link target, namely `$PWD/fork`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the skill contract check fails, a repository check fails, the surface probe does not print HOLYARRS, or the file-label probe misses HOLYARRS.

Delete `fork/sk-code--holyarrs/` and remove the local link with `rm .skilled/skills/local-sk-code--holyarrs`. Take the line that this phase added out of `.git/info/exclude`. No database, table, route, screen or upstream file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

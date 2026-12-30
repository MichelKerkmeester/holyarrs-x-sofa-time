---
title: "Implementation Plan: Phase 10: citation-checker-and-final-pass"
description: "Add a dependency-free citation and wording checker with a self-test, finish the skill docs and metadata, and run the skill checks to a clean final pass."
trigger_phrases:
  - "citation checker and final pass plan"
  - "holyarrs citation checker final pass plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 10: citation-checker-and-final-pass

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js CommonJS checker, Markdown docs, JSON metadata and TypeScript-free scripts |
| **Framework** | Standalone class-S sk-code surface built in phase 002 |
| **Storage** | None. Skill files under `fork/sk-code--holyarrs/` only |
| **Testing** | Checker default run and self-test, skill contract check and private surface probes |

### Overview
Add `scripts/check-citations.cjs` to scan the skill docs for source citation tags, required topics, banned words and em dashes. Update `README.md`, `SKILL.md`, `ROUTER.md`, `graph-metadata.json` and add the `0.1.8.0` changelog. Run all four commands from `../phases.json`, fix only skill files named by a failure, and leave the package clean.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Phase 009 checklists, templates and playbook scenarios exist
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and prints `citations: ok`
- [ ] `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] Every private surface probe from `../phases.json` passes
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Deterministic source-citation checker and final package gate

### Key Components
- **`scripts/check-citations.cjs`**: Dependency-free Node CommonJS script with a shebang and `'use strict'`. It resolves the skill root from `__dirname` and takes the repo root as the first argument. It exits 2 with a usage line when the argument is missing or not a directory. It scans `.md` files under `references/`, `recipes/`, `assets/` and `manual-testing-playbook/` plus `SKILL.md`, `ROUTER.md` and `README.md`, and skips `changelog/` and scripts.
  - **Citation check**: It reads source citation tags in the form `SOURCE: <path>:<line>` or `SOURCE: <path>:<line>-<line>` inside square brackets. Text inside fenced code blocks and inline code is not read for tags, so the docs can show the tag form. The path ends at the last `:<line>]`, so a path with `[id]` in it is read whole. For every tag it checks that the path exists under the given repo root and is a file, that the start line is 1 or more, that the end line is not before the start line, and that the end line is not beyond the file line count. A malformed tag, a missing file or a bad range prints `FAIL <skill-relative-file>:<line> <reason>` and exits 1. A `.md` file under `references/` or `recipes/` with no tag at all prints `FAIL <skill-relative-file>:1 no source tag` and exits 1. It prints no app content and writes no file.
  - **Required topics**: It requires the sixteen topic terms `-tags structure`, `make test`, `precompress`, `phone-audit`, `repin.sh`, `server-words`, `held_features`, `RoutePerms`, `RouteScopes`, `ReadRoutes`, `tableOwner`, `store_delete_person`, `baseline-migrations`, `routeOwners`, `routePackages` and `openapi.json` across the scanned corpus. A missing topic prints one `FAIL` line with the topic name and exits 1. The list matches the checks required by the earlier phases and by the phase tests in `../phases.json`.
  - **Wording check**: It fails on any em dash U+2014 and any banned word as a whole word, case-sensitive, from the list in `app/backend/cmd/holyarrs/words_test.go:14-15` (matched as at `:30-36`). That list is the longest one: it also holds words that `app/frontend/scripts/check-words.mjs:6-8` leaves out. It reports the skill-relative file and line and exits 1. The list is kept inside the script and never copied into the skill docs.
  - **Default output**: On success it prints one line `citations: ok files=<n> tags=<n>` and exits 0. On failure it prints each `FAIL` line, then `citations: <n> problem(s)`, and exits 1.
  - **`--self-test` mode**: The checks are one function that takes the skill root and the repo root, so the self-test can point it at made-up folders. It builds a temporary skill root and source tree under the OS temp folder with `fs.mkdtempSync(path.join(os.tmpdir(), 'holyarrs-citations-'))`, runs nine fixed cases and removes the folder afterwards. The cases are: a valid tag with `[id]` in its path passes beside a placeholder tag in inline code, a missing file fails, a line beyond the file end fails, a reversed range fails, a malformed tag fails, a missing required topic fails, a banned word fails, an em dash fails and a reference file without a tag fails. It prints `self-test: ok (9 cases)` and exits 0 when every case has the expected result, and exits 1 with the failing case name otherwise.
- **`README.md`**: Adds the checker command to the local checks, states the final package version `0.1.8.0` when the README carries one, lists all final check commands, and keeps the design system sync rule: a change to a screen or rule updates `design-system/` and this code skill in the same piece of work and runs `node design-system/scripts/check.mjs` from the repository root.
- **`SKILL.md`**: Adds the checker command to the completion checks and REFERENCES, keeps the required sections WHEN TO USE, SMART ROUTING, HOW IT WORKS, RULES, SUCCESS CRITERIA, INTEGRATION POINTS and REFERENCES AND RELATED RESOURCES, keeps SMART ROUTING at 12 lines or fewer and 180 words or fewer with the `./ROUTER.md` link, and sets version `0.1.8.0`. These limits match the skill template rules. The name stays `sk-code-holyarrs` while the folder stays `fork/sk-code--holyarrs`, and no phase runs the packaging check that compares the name with the folder.
- **`ROUTER.md`**: Adds a final check intent whose resources are `SKILL.md` and `README.md` and whose prompt text names the checker command. It bumps the router version to `1.0.8.0`, keeps `discover_markdown_resources`, `_guard_in_skill`, `UNKNOWN_FALLBACK` and the `MACHINE ROUTER` section last.
- **`graph-metadata.json`**: Adds the final check phrases and `scripts/check-citations.cjs` to `domains`, `intent_signals`, `derived.key_files` and the related resource fields while keeping `schema_version: 2`, `skill_id: sk-code-holyarrs`, `family: sk-code` and the HOLYARRS `surface_detection` block unchanged. It keeps the existing `fileLabels` regression.
- **`changelog/v0.1.8.0.md`**: Records the checker, the self-test, the README and router updates and the final pass at version `0.1.8.0`, in the compact changelog shape used by the skill.

**Final commands**: The four commands in `../phases.json` are the release gate. They are the checker run, the checker self-test, the skill contract check and the two private probes in one line. The contract check verifies `name: sk-code-holyarrs` and the ROUTER link, and REQ-007 adds the version. No step runs `ci-skill-root-metadata.cjs --fix`, the leaf generator, the hub parent check, a route guard or a drift guard. Those tools work on `.skilled`, which git ignores in this checkout, so a `--fix` there drops leaves and cannot be undone.

**Data contract**: Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid account rule: none. Component names: none. Message files: none. This phase defines no app table and no table given to another feature by `specs/context/decisions/shared-decisions.md`. The checker reads the skill docs and the read-only HolyArrs files only.

**Upstream files edited**: none. Every created or edited file lives under `fork/sk-code--holyarrs/`, outside the folders of HolyArrs. A move to a newer release with `fork/repin.sh` therefore never conflicts on these files. If a move changes an upstream path or line count, the checker reports the stale citation and the final pass stops. Solve the conflict or the stale citation by reopening the upstream file and correcting the skill doc, then rerun the checker, skill contract check and private probes. Never edit an upstream file.

### Data Flow
The checker takes the repo root, walks the skill docs, resolves each source citation tag against the read-only HolyArrs tree and checks the wording and topic lists. It prints one summary line and an exit code. The final pass runs the checker, its self-test, the skill contract check and the private probes. A failure names the file to fix and the pass repeats until all commands exit 0.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 009 corpus and the probes. Implementation writes the checker and its self-test, updates the README, skill contract, router and metadata, writes the changelog entry and commits the change. Verification runs the checker, its self-test, the skill contract check, the private probes and the file checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository. All must pass.

```bash
node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test
node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .
rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '^version: 0.1.8.0$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .
SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .
```

Expected results: the self-test prints `self-test: ok (9 cases)`. The checker prints a line starting `citations: ok` and exits 0. The skill contract check prints `ok` and exits 0. The surface probe prints `HOLYARRS`. The file-label probe prints one JSON line with labels holding HOLYARRS and an empty `missing` list.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Phase 009 checklists, templates and playbook in `specs/001-holyarrs-code-skill/009-checklists-templates-playbook`, the phase 002 scaffold and metadata, and the reference source `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill`. The design system folder and check command from `specs/002-holyarrs-design-system`. The read-only HolyArrs source at release 1.4.26, Node.js, Python 3, bash and `rg`. No new package is installed. No dependency on another feature topic is added. The joint feature tables from `specs/context/decisions/shared-decisions.md` stay outside this phase.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the checker fails on the skill corpus, its self-test fails, the skill contract check fails or a private surface probe fails.

Revert the phase commit with `git revert <commit>`. That deletes `scripts/check-citations.cjs` and `changelog/v0.1.8.0.md` and restores `README.md`, `SKILL.md`, `ROUTER.md` and `graph-metadata.json` to the phase 009 versions. No database, table, route, screen or upstream file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

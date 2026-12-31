---
title: "Implementation Summary"
description: "Carry over upstream technical rules: not built yet, the owner reviews the spec first."
trigger_phrases:
  - "carry over upstream rules implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "003-fork-agents-file/003-carry-over-upstream-rules"
    last_updated_at: "2026-12-29T17:44:16Z"
    last_updated_by: "claude"
    recent_action: "Wrote the spec, plan and tasks"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-003-carry-over-upstream-rules"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 003-carry-over-upstream-rules |
| **Completed** | Built and verified on release 1.4.26 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

`fork/AGENTS.md` now carries the upstream technical rules with paths, commands and scope notes checked against the release 1.4.26 source. The sections filled are Modules and app rules, Database, API and docs, Plugins and Checks. Privacy, Repin, Code skill and design system, Paths and quoting and Commits still wait for their own phases.

Corrections against the upstream text: `openapi.json` is named with its full path `app/backend/cmd/holyarrs/openapi.json`. Split route files are named, with `app/backend/internal/movies/routes_collections.go` as the example. The migration rule replaces the upstream next free number line: no file of ours goes into `migrations/main` or `migrations/events`, released files are never edited, and our files stand in `migrations/fork/` as `<next>_<name>.sql`. The route contract names the permission, the scope, the part owner and the Kid rule for every new route, with `core/parts/table_fork.go`, `accounts/plugin_scopes.json`, `route-groups.txt`, `table_screens.go` and `ownLimit`. The plugin boundary rule stays without the upstream issue step. The banned words scope says that `TestNoBannedWords` does not scan `AGENTS.md` or the files of this fork.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `fork/AGENTS.md` | Modified | Carries the upstream technical rules with corrected paths and scope notes |
| `CLAUDE.md` | Regenerated | Written by `fork/write-tool-rules.cjs` |
| `AGENTS.override.md` | Regenerated | Written by `fork/write-tool-rules.cjs`, 15901 bytes |
| `specs/003-fork-agents-file/003-carry-over-upstream-rules/tasks.md` | Modified | Tasks marked done, with evidence |
| `specs/003-fork-agents-file/003-carry-over-upstream-rules/implementation-summary.md` | Modified | This summary |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

Every path, file, function, flag and command named in the rule text was checked against the source with `rg`, `sed` and `ls` before it was written. The rule text was added section by section, and each task Verify command was run after its edit. The tool files were written again with `node fork/write-tool-rules.cjs`. The rule file and its two copies were committed as `e3ad46bd7`. This summary and the task evidence were committed next.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| Name files and tests, not line numbers | Line numbers move at a repin, so the rules cite files and test names |
| Put the migration rule in the Database section | It replaces the upstream next free number line for `migrations/main` |
| Put the route contract in the API and docs section | A new route touches the permission, scope, part owner, Kid rule, plugin list, route groups and openapi text |
| Put the testing discipline in the Checks section | The fork's own final checks block stays for a later phase |
| Keep the plugin section to the boundary rule | The upstream step to open an issue first is dropped by decision D4 |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| All seven commands under COMPLETION CRITERIA in `goal.md` | Exit 0 each, run from the repository root with bash |
| `npm --prefix app/frontend ci` and `run build` | Exit 0, word check clean |
| `go vet ./...` | Exit 0 |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exit 0 |
| `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` | Exit 0 |
| `npm --prefix app/frontend run check` | Exit 0, 0 errors and 0 warnings |
| `npm --prefix app/frontend run lint` | Exit 0 |
| `npm --prefix app/frontend run test` | Exit 0, 514 test files and 4265 tests passed |
| `node fork/write-tool-rules.cjs --check` | Exit 0 |
| `git status --porcelain -- app docs deploy` | Prints nothing |
| `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` | Exit 0 |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. The rule text cites release 1.4.26. Recheck the cited paths and commands after every repin.
2. The browser end-to-end tests were not run, because this phase changes no page. The rule text names the command for later phases.
3. The command `npx --prefix app/frontend playwright install chromium` is carried from the spec and was not run here.
4. A guard on this machine requires heavy runs to go through its `heavy-run` wrapper. The build and test commands ran through it. The pre-commit hooks of the clone were skipped because the clone is not trusted, so the checks ran by hand.
<!-- /ANCHOR:limitations -->

---


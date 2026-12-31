---
title: "Implementation Summary"
description: "Fork-only rules and addenda: built and verified on release 1.4.26."
trigger_phrases:
  - "add fork rules implementation summary"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 004-add-fork-rules |
| **Completed** | Built and verified on release 1.4.26 |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

`fork/AGENTS.md` now carries the fork-only rules. The Privacy section names the public repository `skilled_app_holyarrs-x-sofatime` on branch `sofa-time`, the ban on pushing to `upstream`, the word of the owner before a push, the check on private details, the never-public paths and the AGPL-3.0 note with synthetic fixtures. The Repin section gives the steps for `fork/repin.sh`, the conflict handling with the printed `git rebase --onto` command, the fetch-only `upstream` remote and the release check of the CLI once it exists. Where things are gained the one repository rule and a Spec folders subsection that names `specs/NNN-<slug>`, the research child and the shared decisions file. Modules and app rules gained the light, dark, desktop, phone and right to left rule. Database gained the sentence that our files never renumber. API and docs gained the CLI rule with `route-places.txt`. Code skill and design system holds the conditional pointers with their owner topics and fallbacks. Paths and quoting holds the quoting rule, the root of the clone, whole `path:line` citations and the path-with-spaces rule. Commits holds the one repository rule, the git skill pointer, the small signed commits and the ban on footers and trailers. Checks gained the final checks block: one fenced `sh` block, one command per line, run from the root with no `cd` in front.

`fork/README.md` names the public repository and the branch, names `migrations/fork/` for the own migration series, carries the privacy rule and keeps no later pull request wording.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `fork/AGENTS.md` | Modified | Carries the fork-only rules and the conditional pointers |
| `fork/README.md` | Modified | Matches the fork rules, without the later pull request wording |
| `CLAUDE.md` | Regenerated | Written by `fork/write-tool-rules.cjs` |
| `AGENTS.override.md` | Regenerated | Written by `fork/write-tool-rules.cjs`, 23349 bytes |
| `specs/003-fork-agents-file/004-add-fork-rules/tasks.md` | Modified | Tasks marked done, with evidence |
| `specs/003-fork-agents-file/004-add-fork-rules/implementation-summary.md` | Modified | This summary |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

Every path, file, command and term named in the rule text was checked against the source with `rg`, `sed`, `ls` and `test -e` before it was written. The rule text was added section by section, and each task Verify command was run after its edit, with every term searched by itself. The tool files were written again with `node fork/write-tool-rules.cjs`. The rule file, the README and the two copies were committed as `d8cd75acd`. This summary and the task evidence were committed next.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| Keep the final checks as one fenced block with bare lines | The goal reads each line with `rg -qxF`, so no line may carry indentation |
| Name the never-public paths with their `specs/` prefix | The ignore rules stand in `specs/.gitignore`, so the full path from the root reads `specs/context/...` |
| Phrase the CLI, git skill and check script pointers with "once it exists" | Those folders do not exist yet, and topics 004, 005 and 002 own them |
| Name `migrations/fork/` in the README as built by feature 1 | The folder does not exist on disk yet, and the risk table of the spec says feature 1 owns it |
| Put the spec-folder rules under Where things are | They describe where the plan stands, next to the one repository rule |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| All seven commands under COMPLETION CRITERIA in `goal.md` | Exit 0 each, run from the repository root with bash |
| `npm --prefix app/frontend ci` and `run build` | Exit 0, word check and precompress clean |
| `go vet ./...` | Exit 0 |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exit 0, ok in 9.574s |
| `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` | Exit 0 |
| `node fork/write-tool-rules.cjs --check` | Exit 0, `AGENTS.override.md` is 23349 bytes |
| `git status --porcelain -- app docs deploy` | Prints nothing |
| `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md` | Exit 0 |
| `bash fork/repin.sh status` | Stops with `STOP: could not reach GitHub`, no `upstream` remote in this work copy |
| `make test` | Exit 2 in both runs, on tests of HolyArrs itself. See Known Limitations |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. The rule text cites release 1.4.26. Recheck the cited paths and commands after every repin.
2. `bash fork/repin.sh status` could not report the base, because this work copy has no `upstream` remote. The base was confirmed with `git describe --tags --abbrev=0`, which printed `1.4.26`. Only the owner adds the remote.
3. `make test` exited 2 in both runs, on tests of HolyArrs itself. Run 1 hit the 25 minute timeout in `app/backend/cmd/holyarrs` with `TestRetiredSiteCostsNoWait` at 1308s, and that test passes in isolation in 3.64s. Run 2 failed `TestDoctorFoldersLookOnlyReadOnly` and the `TestAddArtist*` tests on folder case and Unicode normalization. The Go tree is byte-identical to release 1.4.26, this phase changed markdown only, and no Go test reads those files. No task Verify line and no goal criterion names `make test`.
4. The browser end-to-end tests were not run, because this phase changes no page. The rule text names the command for later phases.
5. The never-public paths (`specs/z_personal/`, `specs/context/library/mobbin-phone/`, `specs/context/inspiration/`) do not exist in this work copy, because git ignores them. Their presence on disk could not be checked.
6. A guard on this machine requires builds and full test runs to go through its `heavy-run` wrapper. The build and the Go checks ran through it, one at a time. The pre-commit hooks of the clone were skipped, because the clone is not trusted, so the checks ran by hand.
<!-- /ANCHOR:limitations -->

---

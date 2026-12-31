---
title: "Implementation Summary"
description: "Maintenance loop and release gate: version check, release diff, planned gate, both guides and the driver order, built and committed."
trigger_phrases:
  - "maintenance release gate implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "002-holyarrs-design-system/013-maintenance-release-gate"
    last_updated_at: "2026-12-29T17:45:14Z"
    last_updated_by: "claude"
    recent_action: "Wrote the spec, plan and tasks"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-013-maintenance-release-gate"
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
| **Spec Folder** | 013-maintenance-release-gate |
| **Completed** | Version check, release diff, planned gate, both guides, driver order and front page links. One goal criterion stays red on a phase 014 file |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

The maintenance loop and the release gate for the design system folder.

`design-system/version.json` now pins `holyarrsVersion` 1.4.26 and the `sourceCommit` of the release tag. `design-system/scripts/check-version.mjs` compares the pin with `VERSION` and prints `version ok 1.4.26`.

`design-system/scripts/release-diff.mjs` reports added, removed, renamed and changed tokens, parts, props, icons and routes between two refs. It reads both refs with git and never checks one out. A rename prints only for one clear pair. `design-system/scripts/test_release_diff.mjs` covers a renamed token, prop and route and the two-candidate case.

The planned gate now guards three manifests with one wording. `build-manifest.mjs` checks the fresh build and the `components.json` on disk, and syncs `planned.md` from `planned.json`. `check-pages.mjs` checks `pages/pages.json`. `component-pages.mjs` calls the same shared message helper. The phrase `planned id leaked` now lives in one file.

`design-system/scripts/check.mjs` runs the version check first and the icon check last, with the seven earlier steps in between.

`design-system/guides/keeping-it-true.md` writes the same commit rule, the change types, the commands, the stale picture handling and the one Refresh step. `design-system/guides/releases.md` writes the release baseline step, the baseline bump steps and the conflict rule. `design-system/README.md` and `design-system/START.md` link both guides and state the pinned version. The code skill reference names the same change rule and points at both guides.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `design-system/version.json` | Modify | Hold `holyarrsVersion` and `sourceCommit` |
| `design-system/scripts/check-version.mjs` | Create | Compare the pin with `VERSION` |
| `design-system/scripts/test_check_version.mjs` | Create | Version tests and planned-gate leak fixtures |
| `design-system/scripts/release-diff.mjs` | Create | Report changes between two refs |
| `design-system/scripts/test_release_diff.mjs` | Create | Diff fixtures and an end-to-end git test |
| `design-system/scripts/build-manifest.mjs` | Modify | Disk gate, `planned.md` sync, one leak wording |
| `design-system/scripts/check-pages.mjs` | Modify | Planned gate on `pages/pages.json` |
| `design-system/scripts/component-pages.mjs` | Modify | Call the shared leak wording instead of two inline copies. Outside the Files to Change list, forced by the one-path criterion. See Key Decisions |
| `design-system/scripts/check.mjs` | Modify | Version check first, icon check last |
| `design-system/guides/keeping-it-true.md` | Create | Same commit rule and the Refresh step |
| `design-system/guides/releases.md` | Create | Release baseline step and conflict rule |
| `design-system/README.md` | Modify | Maintenance links and two new commands |
| `design-system/START.md` | Modify | Maintenance rows, version line, Refresh step link |
| `sk-code--holyarrs/references/frontend/traps-and-release-moves.md` | Modify | Same change wording and guide pointers |
| `specs/002-holyarrs-design-system/013-maintenance-release-gate/tasks.md` | Modify | Task marks and evidence |
| `specs/002-holyarrs-design-system/013-maintenance-release-gate/implementation-summary.md` | Modify | This summary |

`design-system/planned.json` and `design-system/planned.md` needed no content change. The file already held the final schema with an empty parts array, and the generated table matches `planned.md` byte for byte.
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in order, each with its Verify command. The two new test files pass 25 tests together. All nine pre-existing script test files still pass, 236 tests in total. `bash fork/check-skills.sh sk-code--holyarrs` passes after the skill edit. The work is committed on `sofa-time` in two commits. The first commit stated a wrong test total in this file. The second commit corrects it. Nothing was pushed.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| The release diff exits 0 on changes and 2 on bad use | Decision D1. The maintainer reads the report and decides |
| A rename prints only for one clear pair | Decision D1 and REQ-010. Two candidates on one side stay removed and added |
| The planned gate compares whole string values | Decision D2. A short id can never block an unrelated name |
| The leak wording lives in `build-manifest.mjs` only | Decision D2 and the one-path criterion. `check-pages.mjs` and `component-pages.mjs` call the shared helper |
| `component-pages.mjs` was edited although it is not in Files to Change | The one-path criterion cannot pass while its two inline copies hold the phrase. The edit is three lines, keeps its 23 tests green and preserves the message prefix its tests match. Reported here as a spec gap |
| The driver runs the version check first and the icon check last | Decision D3 |
| The Refresh step is defined once, in `guides/keeping-it-true.md` | Decision D4 and shared decision 96 |
| The `planned.md` sync runs only when `planned.json` exists and `planned.md` exists or holds parts | The phase 004 fixture trees hold a `planned.json` with no parts and no `planned.md`. Their tests pin the exact output of `--apply` and `--check`, and this phase may not edit them |
| The commit title uses `docs(design-system): add the release gate` | The dispatcher rule asks for `type(scope): summary`. T025 named a literal title. The dispatcher rule wins. The T025 verify command does not read the title |
| The phase spans two commits | T025 asked for one commit. The first commit carried a wrong test total here (214 instead of 236). Amending is not allowed, so a second commit corrects the number |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| Goal criterion 1: both maintenance test files | Exit 0. 25 tests pass, 0 fail |
| Goal criterion 2: the pin names the release and its commit | Exit 0. Prints `version ok 1.4.26`, `sourceCommit` equals `git rev-parse '1.4.26^{commit}'` |
| Goal criterion 3: the report covers both releases | Exit 0. Prints `tokens:`, `parts:`, `icons:` and `routes:` |
| Goal criterion 4: one check guards the planned list | Exit 0. `rg -l` prints one path, `design-system/scripts/build-manifest.mjs` |
| Goal criterion 5: nine steps run in order and pass | Exit 1. The order scan passes. The driver runs version, tokens, manifest, pages, pictures, links and routes green, then stops at the shape step on `design-system/scripts/README.md` lines 310, 324 and 330. Those faults came with commit 3a5e4a015 of phase 014, which owns that file and still runs. `node design-system/scripts/check-icons.mjs` exits 0 on its own |
| Goal criterion 6: the refresh step and the release baseline step are written | Exit 0. All six command strings print in the guide, `Refresh step` in START.md, `Release baseline step` in releases.md |
| Goal criterion 7: no HolyArrs file changed | Exit 0. `git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` is clean |
| Full shape walk `node design-system/scripts/check-readme-shape.mjs` | Exit 1. `documents 382 with faults 1 issues 4`. The one faulted file is `design-system/scripts/README.md` of phase 014. Both new guides and both front pages add no fault |
| All pre-existing script tests | Exit 0. build-manifest 24, check-pages 21, component-links 20, component-pages 23, check-icons 22, tokens-export 22, check-readme-shape 60, part-preview 7, capture-screenshots 37. All pass |
| `bash fork/check-skills.sh sk-code--holyarrs` | Exit 0 after the skill edit |
| `node design-system/scripts/component-links.mjs --older` | Exit 0. Prints `no older pictures` |
| T025 verify command | Exit 0 after both commits. Prints `ok` |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **Goal criterion 5 stays red.** The driver stops at the shape step on `design-system/scripts/README.md`. That file belongs to phase 014 and its faults came with commit 3a5e4a015. This phase may not edit it. Phase 014 needs to shorten the three lines, or the owner grants this phase permission. Same situation as phase 012, which reported its red driver criterion the same way.
2. **`component-pages.mjs` was edited outside the Files to Change list.** The one-path criterion forced it. The edit is minimal and its tests pass. The owner may want to add the file to the spec.
3. **The commit title differs from the T025 literal.** The dispatcher format rule won. The verify command does not read the title.
4. **The release diff reads four sources.** `tokens.css`, the `lib/ui` Svelte parts, `Icon.svelte` and the route `+page.svelte` files. Helper `.ts` files are not diffed. The spec names parts, props, tokens, icons and routes, and no helpers.
5. **The Go and web suites were not run.** This phase changes no app code. The plan states they are not required for a docs-and-scripts phase.
<!-- /ANCHOR:limitations -->

---

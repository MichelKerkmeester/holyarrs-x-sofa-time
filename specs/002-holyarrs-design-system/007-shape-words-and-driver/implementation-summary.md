---
title: "Implementation Summary"
description: "Shape, words and one driver check: the shape checker, its fixture tests, the check.mjs driver, the script README rules and the code skill pointer, built and verified."
trigger_phrases:
  - "shape words and driver implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "002-holyarrs-design-system/007-shape-words-and-driver"
    last_updated_at: "2026-12-30T15:48:19Z"
    last_updated_by: "vibe"
    recent_action: "Built the shape checker, its tests and the driver, and ran every verify"
    next_safe_action: "Land phases 005 and 006, then rerun the three red verifies"
    blockers:
      - "phases 005 and 006 scripts and pictures are missing in this copy"
      - "nine part page intro sentences exceed 22 words and belong to the part doc phases"
    key_files:
      - "design-system/scripts/check-readme-shape.mjs"
      - "design-system/scripts/test_check_readme_shape.mjs"
      - "design-system/scripts/check.mjs"
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "build-007-shape-words-and-driver"
      parent_session_id: null
    completion_pct: 80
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
| **Spec Folder** | 007-shape-words-and-driver |
| **Completed** | 2026-12-30, built and verified on branch `sofa-time` |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

One command, `node design-system/scripts/check.mjs`, now runs every design system check in a fixed order. A new checker enforces the shape limits, the section lists, the picture rule, the page front matter keys, the relative links and the banned words on the design system Markdown. Its fixture tests cover every rule. The script README records the rules and the step order. The code skill pointer names the command.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `design-system/scripts/check-readme-shape.mjs` | Create | Shape, link and banned-word checker |
| `design-system/scripts/test_check_readme_shape.mjs` | Create | 59 fixture tests for every rule |
| `design-system/scripts/check.mjs` | Create | Ordered driver with one `STEPS` array |
| `design-system/scripts/README.md` | Modify | Commands, limits, section lists, step order |
| `sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Names the driver command, with source tags |
| `design-system/guides/tokens.md` | Modify | Repairs: long paragraphs and sentences split |
| `design-system/tokens/README.md` | Modify | Repairs: two bullet lead-ins became `###` headings |
| `specs/002-holyarrs-design-system/007-shape-words-and-driver/tasks.md` | Modify | Task marks and blocker notes |
| `specs/002-holyarrs-design-system/007-shape-words-and-driver/implementation-summary.md` | Modify | This evidence |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks ran in order. The checker came first, then its tests, then the driver, then the two READMEs. Every verify command ran from the repository root. The full tree check ran after each repair. The driver was proven in a temporary folder with seven stand-in scripts, green and red. Nothing was pushed. No server or browser was started. No file under `app/`, `docs/` or `deploy/` changed.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| All shape limits apply to the hand text of every document but the top `design-system/README.md` | goal.md D2 states the limits with no form scope, and the goal criterion says they hold in every document. The plan carves out only the top README, which checks links and banned words only |
| Sentence limits apply to paragraphs and bullets, not to table cells | A cell is a fragment. The 25-word cell limit would conflict with a 22-word sentence limit inside one cell |
| Numbered items count as bullets, and a bullet belongs to the nearest heading above it | The plan excludes any list from paragraphs, so numbered items need the bullet rules. Counting per nearest heading keeps each bullet under exactly one heading |
| Links are checked on every line outside fenced code and inline code, including front matter and generated blocks | The plan link rule says every line outside fenced code and inline code. D3 exempts front matter only from the shape and word checks |
| Banned words and semicolons scan visible prose only | Code spans, images and link targets are not prose. Link text is prose and stays scanned |
| Front matter is parsed as simple `key: value` lines | The docs hold flat string keys. A full YAML parser would add a dependency |
| The entry check uses `realpathSync` in both new scripts | On this machine `/tmp` is a symlink. A symlinked invocation path made the first driver proof exit 0 without running anything. A checker must never fail silent |
| Literal lines in `design-system/scripts/README.md` sit in fenced blocks of their own | The dispatch note says those lines go in one block of their own. Fenced blocks also keep commands and section names out of the shape checks, which is what the note protects |
| Repairs stayed inside the four allowed locations | The dispatch named `design-system/README.md`, `design-system/scripts/README.md`, `design-system/guides` and `design-system/tokens`. `design-system/components` was not touched |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

All commands ran from the repository root on branch `sofa-time`.

| Check | Result |
|-------|--------|
| `node --test design-system/scripts/test_check_readme_shape.mjs` | Exit 0. 59 tests pass in under one second. Tests share nothing and run under one parent with `concurrency: true` |
| `node --check design-system/scripts/check-readme-shape.mjs` | Exit 0 |
| `node --check design-system/scripts/check.mjs` | Exit 0 |
| Goal criterion 1, the test suite | Exit 0 |
| Goal criterion 2, the checker on the tree | Exit 1. `documents 106 with faults 91 issues 100`. All 100 issues stand in `design-system/components`, which this phase must not touch. See the fault list below |
| Goal criterion 3, the driver prints `design check: ok` | Exit 1. The driver stops at `pictures` and prints `design check: failed at pictures`. `capture-screenshots.mjs` belongs to phase 005 and is missing in this copy |
| Goal criterion 4, the seven steps stand in order | Exit 0 |
| Goal criterion 5, the skill names `check.mjs` | Exit 0 |
| Goal criterion 6, no upstream change against tag `1.4.26` | Exit 0 |
| `git diff --quiet -- app/backend app/frontend docs/dev` | Exit 0, clean |
| `rg` step order over `check.mjs` | Seven lines in order |
| `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` | Exit 0. `citations: ok files=61 tags=1494`. Ran before and after the skill edit |
| `go test -tags structure ./app/backend/tools/structurecheck -run TestCommentHygiene` | Exit 0, before and after staging the new scripts |
| `node --test` over the three earlier phase test files | All exit 0. No regression |
| `tokens-export.mjs --check`, `build-manifest.mjs --check`, `component-pages.mjs --check` | All exit 0. Driver steps 1 to 3 pass |

### Faults the full check found

The first full run found 110 issues in 94 documents. Repairs fixed every fault outside `design-system/components`.

Repaired, all inside the four allowed locations:

```text
design-system/guides/tokens.md: 5 paragraphs over 40 words and 2 sentences over 22 words, split without changing any claim
design-system/tokens/README.md: 1 heading with 12 bullets, fixed by two ### subheadings
design-system/scripts/README.md: 2 paragraphs over 40 words, fixed while the file gained the new rule sections
```

Still red, all inside `design-system/components`, which the dispatch forbids this phase to touch:

```text
91 faults: image target does not exist, one per part page, for example components/atoms/button/README.md:13 image target does not exist: button.png
           Phase 005 captures these pictures. No .png file exists in the tree yet.
9 faults: sentence over 22 words in a part page intro line, all at line 11:
           components/atoms/icon/README.md (26 words)
           components/atoms/keep-tick/README.md (23)
           components/molecules/person-circle/README.md (23)
           components/molecules/setting-row/README.md (23)
           components/organisms/folder-field/README.md (24)
           components/organisms/library-row/README.md (23)
           components/organisms/page-loader/README.md (25)
           components/organisms/sheet/README.md (26)
           components/organisms/title-info-menu/README.md (26)
           These intro sentences belong to the part doc phases.
```

No fault stands outside `design-system/components`. `design-system/README.md`, `design-system/scripts/README.md`, `design-system/guides`, `design-system/tokens`, `design-system/pages` and every layer page pass clean.

### Driver proof in a temporary folder

The driver was copied to a temp folder with seven small stand-in scripts, one per step. The folder sat under `/private/tmp` because `/tmp` is a symlink on this machine.

```text
green, all stand-ins exit 0:
  check tokens ... check shape, then "design check: ok", exit 0
  The same run through a symlinked path also prints "design check: ok", exit 0.

red, capture-screenshots.mjs removed:
  stops after "check pictures", prints "design check: failed at pictures", exit 1.
  stderr names the missing script. The step is never skipped.

red, the component-links stand-in exits 3:
  stops after "check links", prints "design check: failed at links", exit 3.

red, the tokens stand-in exits 1:
  stops after "check tokens", prints "design check: failed at tokens", exit 1.
  No later step runs.
```
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **Two goal criteria stay red in this copy.** Criterion 2 (the tree check) and criterion 3 (the driver) cannot pass until phases 005 and 006 land their scripts and pictures, and until the part doc phases shorten nine intro sentences. The dispatch predicted this and asked for the driver proof above, which passes green and red.
2. **T001, T009 and T010 stay open in `tasks.md`.** Their verifies wait on the same missing work. Every other task is marked done.
3. **The commit title follows the dispatch format.** The dispatch rule `type(scope): summary` wins over the task note, so the title reads `feat(design-system): add the shape check and the driver`.
4. **Sentence checks skip table cells.** The plan lists a 25-word cell limit and a 22-word sentence limit. Applying both inside one cell would conflict, so cells take the cell limit only. This reading is recorded in `design-system/scripts/README.md`.
5. **Front matter links are checked.** The plan link rule reads every line outside fenced code and inline code. No current document holds a link in front matter, so the choice changes nothing today. It is recorded in the script README.
6. **Not checked: the full Go suite and the web build.** This phase changes no Go or Svelte file. The structure comment test and the citation checker were run because they read the new scripts and the skill file. The 800-line cap in `structure_test.go` covers only `.go`, `.svelte` and `.ts` files, so the new `.mjs` files are outside it.
7. **UNKNOWN: how phases 005 and 006 will name their steps.** The driver step names (`tokens`, `manifest`, `pages`, `pictures`, `links`, `routes`, `shape`) come from the plan table. If a later phase renames a step, the failure line changes with it.
<!-- /ANCHOR:limitations -->

---

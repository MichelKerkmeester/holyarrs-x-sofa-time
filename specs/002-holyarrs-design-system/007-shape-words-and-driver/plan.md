---
title: "Implementation Plan: Phase 7: Shape, words and one driver check"
description: "Add a shape, link and banned-word checker for design system Markdown, its fixture tests and one ordered check.mjs driver that runs every check without an upstream package.json edit."
trigger_phrases:
  - "shape words and driver plan"
  - "holyarrs readme shape checker"
  - "design system check driver"
  - "phase 7 shape words and driver plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 7: Shape, words and one driver check

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM `.mjs` scripts and tests. Markdown is read only. |
| **Framework** | Node.js 24 built-ins `node:fs`, `node:path`, `node:test` and `node:child_process`. No browser, server or package install. |
| **Storage** | No new data file. The checker reads `design-system/**/*.md`, the route source path and `app/backend/cmd/holyarrs/words_test.go`. |
| **Testing** | `node --test design-system/scripts/test_check_readme_shape.mjs`, `node design-system/scripts/check-readme-shape.mjs` and `node design-system/scripts/check.mjs`. |

### Overview
Add `check-readme-shape.mjs` to enforce the shape limits, section order, picture rule, relative links and banned words on the design system Markdown. Add `test_check_readme_shape.mjs` with a fixture for each rule. Add `check.mjs` with the ordered list of all existing design system checks and prove the order and final output.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `ls design-system/scripts/tokens-export.mjs design-system/scripts/build-manifest.mjs design-system/scripts/component-pages.mjs design-system/scripts/capture-screenshots.mjs design-system/scripts/component-links.mjs design-system/scripts/check-pages.mjs` from the repository root prints six paths.
- [ ] `node design-system/scripts/component-links.mjs --check` from the repository root exits 0.
- [ ] `node design-system/scripts/check-pages.mjs` from the repository root exits 0.
- [ ] `test -f app/backend/cmd/holyarrs/words_test.go` from the repository root exits 0.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0.
- [ ] `node design-system/scripts/check-readme-shape.mjs` prints a line ending `with faults 0 issues 0` and exits 0.
- [ ] `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0.
- [ ] `git diff --quiet -- app/backend app/frontend docs/dev` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Rule engine over Markdown with an ordered child-process driver

### Key Components
- **`design-system/scripts/check-readme-shape.mjs`**: CLI `node design-system/scripts/check-readme-shape.mjs [--root <dir>] [paths...]`. Without paths it checks every `*.md` under `<root>/design-system`. Without `--root` the root is two folders above the script, namely the root of the repository. It prints one line `<relative path>:<line>: <message>` per fault and one summary line `documents <N> with faults <F> issues <I>`. It exits 0 when `I` is 0 and 1 otherwise. It exits 2 on a bad argument. It writes nothing.
- **Document forms**: Form comes from the path under `design-system/`.
  - Part: `components/<layer>/<part>/README.md` for `atoms`, `molecules`, `organisms` and `skeletons`.
  - Page: `pages/.../README.md` except `pages/README.md`, `.../code/README.md` and `.../screenshots/README.md`.
  - Token: `tokens/README.md` and `components/tokens/<part>/README.md`.
  - Text: every other Markdown file. The top `design-system/README.md` checks links and banned words only. The other text files check paragraphs, bullets, tables, headings, links and words.
- **Shape rules**: A sentence holds at most 22 words. A paragraph holds 2 to 40 words. A bullet holds 2 to 35 words. A table cell holds at most 25 words. One heading has at most 8 bullets below it. Heading depth is at most 3. Hand text holds no semicolons and no em dashes. Part and page docs hold one `![` picture before their first `##` section. Part, page and token docs hold their required sections in order and no unknown `##` heading. The exact lists stand in the next table.
- **Counting**: A word is a run without spaces that holds a letter or a digit. A code span counts as one word. A link counts as the words of its text, and an image counts as none. A sentence ends at `.`, `!`, `?` or `:` followed by a space or the end of its block, so `Button.svelte` and `1.4.26` do not end one. A table cell and a bullet are each their own block. A paragraph is a run of text lines between blank lines that is no heading, list, table, image or fence.
- **Front matter**: A leading `---` block is skipped by shape and word rules. A page doc must hold string keys `title`, `description` and `route` with a non-empty value.
- **Links**: The checker reads every line outside a fenced code block and outside inline code. It finds Markdown links and images. It skips `http:`, `https:`, `mailto:`, `tel:`, `data:` and pure `#anchor` targets. It strips a `#fragment` or `?query` suffix and resolves the rest from the document folder. A target that does not exist or leaves the repo root is a fault. Links inside generated blocks are checked.
- **Banned words**: The checker exports `BANNED_WORDS` with the 14 words from `app/backend/cmd/holyarrs/words_test.go`. It builds a word-boundary regex with no case folding. It checks hand text only and skips front matter, fenced code, inline code and generated blocks. The test file parses `words_test.go` and fails when the lists differ.
- **`design-system/scripts/test_check_readme_shape.mjs`**: Node tests with temporary roots under the OS temp folder. It covers every shape limit, each doc form, section order, picture placement, page front matter keys, a dead hand link, a dead generated link, a link skipped in a code fence, a banned word in prose, a banned word in a code fence, the summary line and exit codes.
- **`design-system/scripts/check.mjs`**: CLI `node design-system/scripts/check.mjs`. It owns a single ordered `STEPS` array. Each row has a `name`, a script path and an argument list. It runs each step with `process.execPath` in the root of the repository, inherits the step output and stops at the first non-zero exit. Before each step it prints `check <name>`. On success it prints `design check: ok` and exits 0. On a failed step it prints `design check: failed at <name>` and exits with the step code. It starts no server and needs no browser.
- **`design-system/scripts/README.md`**: Records the commands, the shape limits, the exact section lists, the page front matter keys, the driver step order and the review note 002 decision about `app/frontend/package.json`.

### Section Lists

| Form | Required sections in order | Optional sections |
|------|----------------------------|-------------------|
| Part | `When to use it`, `Anatomy`, `States`, `Keyboard and screen reader`, `Properties`, `Tokens`, `Where it is used` | `Variants`, `Sizes`, `Behaviour`, `Notes for engineers` |
| Part order | The optional heading sits at its fixed place in this sequence: `When to use it`, `Anatomy`, `Variants`, `Sizes`, `States`, `Behaviour`, `Keyboard and screen reader`, `Properties`, `Tokens`, `Where it is used`, `Notes for engineers`. | Same four sections. |
| Page | `What you can do`, `Layout`, `Window width`, `States` | `Rules`, `Keyboard and screen reader`, `Change this page`, `More about this page` |
| Page order | `What you can do`, `Layout`, `Window width`, `States`, `Rules`, `Keyboard and screen reader`, `Change this page`, `More about this page`. | Same four sections. |
| Token | `When to use it`, `What it holds` | `Rules`, `Change it safely` |
| Token order | `When to use it`, `What it holds`, `Rules`, `Change it safely`. | Same two sections. |

Required headings must be present. Optional headings may be absent. Present headings must follow the full order. Part, page and token skeletons from phases 004 and 006 already hold every required heading with a short line, so the tree passes before phases 008, 009, 011 and 012 write the prose.

### Driver Step Order

| Order | Name | Script | Arguments |
|-------|------|--------|-----------|
| 1 | `tokens` | `design-system/scripts/tokens-export.mjs` | `--check` |
| 2 | `manifest` | `design-system/scripts/build-manifest.mjs` | `--check` |
| 3 | `pages` | `design-system/scripts/component-pages.mjs` | `--check` |
| 4 | `pictures` | `design-system/scripts/capture-screenshots.mjs` | `--check` |
| 5 | `links` | `design-system/scripts/component-links.mjs` | `--check` |
| 6 | `routes` | `design-system/scripts/check-pages.mjs` | none |
| 7 | `shape` | `design-system/scripts/check-readme-shape.mjs` | none |

Later phases add their new steps inside this one `STEPS` array in the same pattern. Phase 013 adds `check-icons.mjs` and the version check. No other file keeps a second copy of the order except the prose list in `scripts/README.md`.

### Data Contract

Tables: none. Table columns and types: none. Route methods: none. Request and answer fields: none. Permission: none. Scope: none. Part owner: none. Kid rule: none. Component names: none. The phase reads no Svelte component and changes none. Message files: none. This phase defines no table from `specs/context/decisions/shared-decisions.md`.

Rule constants in `check-readme-shape.mjs`:

| Constant | Type | Value |
|----------|------|-------|
| `SENTENCE_WORDS` | number | `22` |
| `PARAGRAPH_MIN` | number | `2` |
| `PARAGRAPH_MAX` | number | `40` |
| `BULLET_MIN` | number | `2` |
| `BULLET_MAX` | number | `35` |
| `CELL_WORDS` | number | `25` |
| `LIST_ITEMS` | number | `8` |
| `HEADING_DEPTH` | number | `3` |
| `FRONT_MATTER_PAGE_KEYS` | string array | `["title", "description", "route"]` |
| `PART_SECTIONS` | string array | The 11 headings in the order above. |
| `PART_OPTIONAL` | string array | `["Variants", "Sizes", "Behaviour", "Notes for engineers"]` |
| `PAGE_SECTIONS` | string array | The 8 headings in the order above. |
| `PAGE_OPTIONAL` | string array | `["Rules", "Keyboard and screen reader", "Change this page", "More about this page"]` |
| `TOKEN_SECTIONS` | string array | The 4 headings in the order above. |
| `TOKEN_OPTIONAL` | string array | `["Rules", "Change it safely"]` |
| `BANNED_WORDS` | string array | The 14 words parsed from `words_test.go`. |

### Upstream Files and Release Conflict
- Upstream files edited in this phase: none. All four changed files live under `design-system/`, which is fork-owned.
- Review note 002 forbids a change to `app/frontend/package.json` and `docs/dev`. No npm script is added. The one command is `node design-system/scripts/check.mjs` from the repository root.
- On a move to a newer release, no merge conflict is expected because no upstream file is touched. If upstream adds or removes a word in `app/backend/cmd/holyarrs/words_test.go`, the parity test fails on the old `BANNED_WORDS` copy. Update the constant to match the new source list and rerun the tests. If upstream changes Markdown under `docs` or `app/frontend/src`, the design system check does not read those trees.

### Data Flow
`check-readme-shape.mjs` walks the chosen Markdown files, splits front matter, code fences and generated blocks, then applies the shape rules and word list to hand text and checks every link target. `test_check_readme_shape.mjs` writes small Markdown fixtures into temporary roots and runs the script with `--root`. `check.mjs` reads its step table and starts each script in order as a child process, stopping at the first non-zero exit.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the earlier scripts and the banned-word source exist. Implementation writes the shape checker, its tests, the driver and the README rules, and updates the code skill pointer. Verification runs the tests, the shape checker, the driver and the upstream-clean check.

The last task, T013, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `node --test design-system/scripts/test_check_readme_shape.mjs` | Exits 0 and runs every shape, link, word and front matter test. |
| `node design-system/scripts/check-readme-shape.mjs` | Prints a summary line ending `with faults 0 issues 0` and exits 0. |
| `node design-system/scripts/check.mjs` | Prints `design check: ok` and exits 0. |
| `git diff --quiet -- app/backend app/frontend docs/dev` | Exits 0, so no existing upstream file changed. |

The full Go and web suites are not needed for this tooling change. The driver runs only file checks and starts no server or browser.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Node.js 24 with built-in `node:fs`, `node:path`, `node:test`, `node:assert/strict` and `node:child_process`.
- Earlier scripts from `specs/002-holyarrs-design-system/003-token-export-and-guide/`, `004-manifest-and-part-pages/`, `005-capture-screenshots/` and `006-links-and-pages/`.
- The word source `app/backend/cmd/holyarrs/words_test.go` in HolyArrs 1.4.26.
- The code skill pointer file `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` from `specs/001-holyarrs-code-skill/004-frontend-references/`.
- No new npm package, Go module, browser or database change.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the shape checker rejects valid scaffold docs after the chosen section list is fixed, the driver runs a step out of order, or a later phase cannot extend the step list. Revert the single phase commit with `git revert <commit>`. This removes `check-readme-shape.mjs`, its test and `check.mjs`, restores `design-system/scripts/README.md` and the code skill pointer, which is part of the same commit. No upstream file, app code, database, route or message changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

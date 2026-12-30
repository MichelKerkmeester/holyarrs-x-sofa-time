---
title: "Feature Specification: Phase 7: Shape, words and one driver check"
description: "Check design system README shape, links and banned words, and add one driver command, node design-system/scripts/check.mjs, that runs every design system check in order."
trigger_phrases:
  - "shape words and driver"
  - "holyarrs design check"
  - "design system readme shape rules"
  - "phase 7 shape words and driver"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 7: Shape, words and one driver check

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 7 of 14 |
| **Predecessor** | 006-links-and-pages |
| **Successor** | 008-part-docs-atoms |
| **Handoff Criteria** | The shape checker, its tests and `node design-system/scripts/check.mjs` pass from the repository root, and no upstream file changes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 7** of the Design system for the HolyArrs fork specification.

**Scope Boundary**: Add `check-readme-shape.mjs`, its tests and the `check.mjs` driver. Document the shape limits, section lists and check order in `scripts/README.md` and update the code skill pointer. Do not edit `app/frontend/package.json`, `docs/dev`, part docs or page docs.

**Dependencies**:
- `specs/002-holyarrs-design-system/006-links-and-pages/` for page folders, page skeleton READMEs and `pages.json`.
- `specs/002-holyarrs-design-system/005-capture-screenshots/` for `capture-screenshots.mjs --check`.
- `specs/002-holyarrs-design-system/004-manifest-and-part-pages/` for `build-manifest.mjs`, `component-pages.mjs` and part READMEs.
- `specs/002-holyarrs-design-system/003-token-export-and-guide/` for `tokens-export.mjs`.
- `specs/001-holyarrs-code-skill/` for the code skill pointer under `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`.
- No dependency on feature topic folders `specs/006-f01-watched-history/` through `specs/015-f10-public-profiles/`. This phase defines no table owned by those topics.

**Deliverables**:
- `design-system/scripts/check-readme-shape.mjs` and `design-system/scripts/test_check_readme_shape.mjs`.
- `design-system/scripts/check.mjs` with the ordered check list.
- Updated `design-system/scripts/README.md`.
- Updated code skill pointer.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Design system Markdown can grow into long paragraphs, deep headings, broken links and words the app bans. The app's own word test walks `app/frontend/src`, `docs` and `README.md` only, so a root `design-system/` folder escapes it. There is also no single command that runs the token, manifest, page, link, picture, route and shape checks in one order.

### Purpose
Give the design system one shape and word checker and one command, `node design-system/scripts/check.mjs`, that runs every design system rule in a fixed order without any upstream `package.json` edit.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls design-system/scripts/check-readme-shape.mjs design-system/scripts/check.mjs 2>&1
node -e "const p=require('./app/frontend/package.json'); console.log(Object.keys(p.scripts).join(', '))"
rg -n 'design-system' app/frontend/package.json docs/dev/testing.md docs/dev/contributing.md || true
ls: design-system/scripts/check-readme-shape.mjs: No such file or directory
ls: design-system/scripts/check.mjs: No such file or directory
dev, build, postbuild, lint, check, test, e2e, test:e2e:plugins, test:e2e:phone-audit
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add `check-readme-shape.mjs` to enforce sentence, paragraph, bullet, table cell and heading limits, section order, a picture before the first section, relative link targets and banned words.
- Read the banned word list from the same 14 words as `app/backend/cmd/holyarrs/words_test.go`.
- Skip front matter, fenced code and generated `component-pages` blocks for shape and word checks. Check links in hand text and generated blocks.
- Use one heading for keyboard use on part and page docs: `Keyboard and screen reader`.
- Add `test_check_readme_shape.mjs` with fixture documents for every rule, the page front matter keys and the banned word list parity.
- Add `check.mjs` with an ordered step list and the success line `design check: ok`.
- Update `design-system/scripts/README.md` with the limits, exact section lists, step order and commands.
- Update the code skill pointer when a design rule changes.

### Out of Scope
- Editing `app/frontend/package.json`, `docs/dev` or any existing upstream file - review note 002 forbids upstream edits.
- Writing final part docs, page docs, guides or icons - owned by phases `008` to `012`.
- Version checks, release diff and the planned-list gate - owned by `013-maintenance-release-gate`. This phase leaves the step list easy to extend.
- App code, tokens, routes, messages, tables or API routes - read only in this phase.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `design-system/scripts/check-readme-shape.mjs` | Create | Shape, link and banned-word checker |
| `design-system/scripts/test_check_readme_shape.mjs` | Create | Node tests for the checker |
| `design-system/scripts/check.mjs` | Create | Ordered design system check driver |
| `design-system/scripts/README.md` | Modify | Document the shape rules, section lists, check order and commands |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify only when a rule changes | Keep the code skill pointer in step |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `check-readme-shape.mjs` enforces the exact shape limits: sentence at most 22 words, paragraph 2 to 40 words, bullet 2 to 35 words, table cell at most 25 words, at most 8 bullets under one heading, heading depth at most 3, no semicolons and no em dashes. | `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0 and includes a failing fixture for each limit. |
| REQ-002 | The checker enforces the exact section lists and order for part, page and token docs, requires a picture before the first section on part and page docs, and requires the page front matter keys `title`, `description` and `route`. | The test file passes part, page and token fixtures, rejects a missing required section, a wrong order and a page without one of the three front matter keys. |
| REQ-003 | Every relative Markdown link and image target resolves. External URLs and anchors are skipped. Links in rendered hand text and generated blocks are checked. Links inside fenced code are skipped. | The test file passes a valid relative link and fails a dead link in hand text and in a generated block. |
| REQ-004 | Banned words match the 14 words in `app/backend/cmd/holyarrs/words_test.go`, use word boundaries and are case sensitive. The check skips front matter, fenced code, inline code and generated blocks. | The test file asserts the hardcoded list equals the parsed list from `words_test.go`, rejects a banned word in prose and accepts it in a code fence. |
| REQ-005 | `check-readme-shape.mjs` exits 0 on the tree and prints a summary line ending `issues 0`. It prints `<path>:<line>: <message>` for each fault and exits 1 when any fault exists. | `node design-system/scripts/check-readme-shape.mjs` prints a line matching `documents <n> with faults 0 issues 0` and exits 0. |
| REQ-006 | `check.mjs` runs the existing checks in fixed order, stops on the first failure, names the failed step and prints `design check: ok` on success. | `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0. A temporary failure in one step makes it exit 1 and print `design check: failed at <step>`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-007 | The step list is ordered `tokens-export --check`, `build-manifest --check`, `component-pages --check`, `capture-screenshots --check`, `component-links --check`, `check-pages` and `check-readme-shape`. | `rg -n 'tokens-export|build-manifest|component-pages|capture-screenshots|component-links|check-pages|check-readme-shape' design-system/scripts/check.mjs` lists the seven steps in order. |
| REQ-008 | `design-system/scripts/README.md` records the shape limits, the exact required and optional section lists for part, page and token docs, the step order and the one command. | `rg -n 'What you can do|When to use it|Change it safely|check.mjs' design-system/scripts/README.md` prints the section and command lines. |
| REQ-009 | No existing upstream file changes and the phase does not add a `package.json` script. | `git diff --quiet -- app/backend app/frontend docs/dev && echo clean` prints `clean`. |
| REQ-010 | The code skill records the design check command when a rule changes. | `rg -n 'check\\.mjs' fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` prints at least one line. |
| REQ-011 | The phase ends with its work committed: on branch `sofa-time`, in one commit with any changed code skill file. Nothing is pushed. | T013 in `tasks.md` prints `ok`: no open change is left in HolyArrs, `design-system/` or the code skill. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `node --test design-system/scripts/test_check_readme_shape.mjs` exits 0.
- **SC-002**: `node design-system/scripts/check-readme-shape.mjs` prints `issues 0` and exits 0.
- **SC-003**: `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0.
- **SC-004**: `git diff --quiet -- app/backend app/frontend docs/dev` exits 0, so no upstream file changes.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/002-holyarrs-design-system/006-links-and-pages/` for page folders and skeleton READMEs | The checker has no page docs to read | Wait for phase 006. A missing page README is already a `component-links` failure. |
| Dependency | Earlier scripts `tokens-export.mjs`, `build-manifest.mjs`, `component-pages.mjs`, `capture-screenshots.mjs`, `component-links.mjs` and `check-pages.mjs` | The driver cannot run a step whose script is missing | Each step checks for its script and fails with `design check: failed at <step>`. The step list is added in the plan order. |
| Risk | Earlier folder README or part skeleton uses a heading that differs from the chosen section list | The checker fails on docs owned by other phases | Pick one list, write it in `scripts/README.md` and fix any scaffold README the first strict run names in the same commit. Later doc phases follow the same list. |
| Risk | A banned word appears in a route path or a generated link | A correct page doc fails the word check | Check hand text only, skip generated blocks and code, use word boundaries and case-sensitive matching like `words_test.go`. Name the `/activity/playback` page `Playback` in `pages.json`. |
| Risk | Someone adds an npm alias or edits `app/frontend/package.json` to run the check | An upstream edit breaks review note 002 and conflicts on release moves | Keep the one command `node design-system/scripts/check.mjs`. Record it in `scripts/README.md`. Do not edit `package.json`. |
| Risk | A new phase adds a check out of order | A later rule never runs or runs after a consumer | Keep one `STEPS` array in `check.mjs` with numbered entries. Prose in `scripts/README.md` lists the same order. |
| Risk | A path with a space breaks browser build commands in earlier steps | `capture-screenshots --check` is hash-only and safe, but later recapture and builds fail | Run all commands from a clone path without spaces, per review note 001. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which section lists should the checker enforce? Decision: the exact lists from the research reference. Part: `When to use it`, `Anatomy`, `Variants`, `Sizes`, `States`, `Behaviour`, `Keyboard and screen reader`, `Properties`, `Tokens`, `Where it is used` and `Notes for engineers`. Optional part sections are `Variants`, `Sizes`, `Behaviour` and `Notes for engineers`. Page: `What you can do`, `Layout`, `Window width`, `States`, `Rules`, `Keyboard and screen reader`, `Change this page` and `More about this page`. Optional page sections are the last four. Token: `When to use it`, `What it holds`, `Rules` and `Change it safely`. Optional token sections are the last two.
- Which command runs the design system checks? Decision: `node design-system/scripts/check.mjs` from the repository root. No npm script is added and `app/frontend/package.json` stays untouched.
- Are generated blocks, code and front matter left out of the shape check? Decision: yes. Links inside generated blocks are still checked because a dead generated link breaks a reader.
- Does the shape checker require front matter on part docs? Decision: no required part keys. Page docs require `title`, `description` and `route` so phases 011 and 012 keep one shape.
- Should `check.mjs` run the picture hash check without a server? Decision: yes. `capture-screenshots.mjs --check` reads hashes only and starts no browser, so it joins the driver as step 4.
<!-- /ANCHOR:questions -->

---

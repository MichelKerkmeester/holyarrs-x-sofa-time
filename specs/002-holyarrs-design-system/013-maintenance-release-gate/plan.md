---
title: "Implementation Plan: Maintenance loop and release gate"
description: "Add version and release diff checks, the planned-list gate and two maintenance guides with a release baseline step so the design system stays true over time."
trigger_phrases:
  - "maintenance release gate plan"
  - "design system release checks plan"
  - "planned list gate plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 13: maintenance-release-gate

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM scripts and tests, Markdown guides and JSON manifests. Git reads refs for the release diff. |
| **Framework** | HolyArrs design system check scripts and release docs |
| **Storage** | `design-system/version.json`, `planned.json`, `planned.md`, `guides/` and `scripts/` |
| **Testing** | `node --test` for `test_check_version.mjs` and `test_release_diff.mjs`, `check-version.mjs` and `node design-system/scripts/check.mjs` |

### Overview
Add a version check against `VERSION`, a release diff report for parts, props, tokens, icons and routes, and a gate that keeps planned ids out of existing manifests. Write the same-commit and release guides, link them from the two front pages, and put the release baseline step in `guides/releases.md`. Prove the work with both test files, the scripts and the single driver.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `node design-system/scripts/check.mjs` exits 0 after phase `012-page-docs-settings`.
- [ ] `ls design-system/scripts/check.mjs design-system/scripts/build-manifest.mjs design-system/scripts/check-pages.mjs design-system/version.json design-system/planned.json` prints five paths.
- [ ] `cat VERSION` prints `1.4.26`.

### Definition of Done
- [ ] `node design-system/scripts/check-version.mjs` prints `version ok 1.4.26`.
- [ ] `node --test design-system/scripts/test_check_version.mjs design-system/scripts/test_release_diff.mjs` exits 0.
- [ ] `node design-system/scripts/release-diff.mjs 1.4.23..1.4.26` exits 0 and prints all four category lines.
- [ ] `node design-system/scripts/check.mjs` exits 0.
- [ ] `node design-system/scripts/check.mjs` prints `design check: ok` and exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Source-driven maintenance checks with one ordered driver

### Key Components
- **Version check**: `design-system/scripts/check-version.mjs` compares `design-system/version.json` with `VERSION`.
- **Release diff**: `design-system/scripts/release-diff.mjs` reads two git refs and reports added, removed, renamed and changed parts, props, tokens, icons and routes.
- **Planned gate**: The check that phase 004 already exports from `build-manifest.mjs`, now also called by `check-pages.mjs`. No second copy is written. It keeps planned ids out of `components.json` and `pages/pages.json`, and keeps `planned.md` in sync with `planned.json`.
- **Driver**: `design-system/scripts/check.mjs` runs the version check first, then the earlier checks in their fixed order, and `check-icons.mjs` last.
- **Guides**: `guides/keeping-it-true.md` and `guides/releases.md` write the loop down.
- **Release baseline step**: Written in `design-system/guides/releases.md` only. No upstream file is edited.

### Data and API Contract
No database table, backend route, request field or answer field is added or changed.

| Contract item | Exact value for this phase |
|---|---|
| Tables | None. Tables for the ten features belong to the feature topics in `specs/context/decisions/shared-decisions.md`. This phase defines none. |
| Table columns and types | None. No SQL file is edited. |
| Route methods | None new. No backend GET, POST, PUT, DELETE or PATCH route is added or changed. |
| Request and answer fields | None new. Scripts read local files and git refs only. |
| Permission | None new. The scripts run as the local user and add no app permission check. |
| Scope | None new. No API or session scope changes. |
| Part owner | Tooling and guides are owned by `specs/002-holyarrs-design-system`. The running app and its modules are read only. |
| Kid rule | None new. No screen or user data is touched, so no Kid rule changes. |
| Component names | None changed. The scripts are Node ESM commands with no Svelte component. |
| Message files | None changed. No `app/frontend/src/lib/core/i18n/messages/` file is edited. |

### JSON Schemas
| File | Fields and types |
|---|---|
| `design-system/version.json` | `holyarrsVersion` string, required, equals `VERSION` with no leading `v`. The `source` field of phase 002 stays. `sourceCommit` string, required, 40 lowercase hex characters from `git rev-parse <release-tag>^{commit}`. |
| `design-system/planned.json` | Top object with `parts` array. Each part is an object with `id` string slug matching `^[a-z0-9][a-z0-9-]*$`, `name` string, `status` literal string `planned`, `conceptRef` string path from the root of the repository, as phase 002 defines it, and `notes` string that may be empty. |
| `design-system/planned.md` | Heading and one Markdown table generated from `planned.json`. Columns: `Id` string, `Name` string, `Status` string, `Concept ref` string, `Notes` string. |

### Script Contracts
| Script | Inputs | Output and exit |
|---|---|---|
| `check-version.mjs` | Reads `VERSION` and `design-system/version.json` from the repo root. Exports `checkVersion(root)` for tests. | Prints `version ok <version>` and exits 0 on a match. Prints `version mismatch: VERSION <v> does not match design-system/version.json <d>` and exits 1 on a mismatch, bad JSON or missing file. |
| `release-diff.mjs` | CLI argument `<old-ref>..<new-ref>`. Exports `collectSnapshot(files)` and `diffSnapshots(old, new)` for tests. | Prints four sections in order: `tokens:`, `parts:`, `icons:`, `routes:`. Each section lists `added:`, `removed:`, `renamed:` and `changed:` items. A part prop rename appears as `parts: prop renamed <Part>.<old> -> <Part>.<new>`. Exits 0 for a valid report and 2 for bad usage or an unknown ref. |
| `build-manifest.mjs` | Adds `--check` and `--apply` handling for `planned.md`. Exports the planned gate helper for tests. | `--check` exits 1 when `planned.md` differs from `planned.json`, or when a planned id equals any string value in `components.json`. `--apply` rewrites `planned.md` only inside `design-system/`. |
| `check-pages.mjs` | Reuses the same planned gate against `pages/pages.json`. | Exits 1 when a planned id equals any string value in `pages/pages.json`. Exits 0 on a clean tree. |

### Release diff rules
The script runs in the repository root and reads both refs with `git ls-tree` and `git show`. It never checks a ref out. A removed and an added item of one kind are a rename only when exactly one candidate stands on each side and this matches. Otherwise both lines are printed as removed and added.

| Kind | A rename means |
|---|---|
| Token | The same value in every context |
| Part | The same file content, or the same prop names and types |
| Prop | The same part, type text and default |
| Icon | The same path data |
| Route | The same `+page.svelte` content |

An empty list prints `none`. Items are sorted by name.

### Planned Gate Rule
- Walk the parsed JSON of `components.json` or `pages/pages.json` and collect every string value.
- Compare each value to every `id` in `planned.json` with exact equality, case sensitive.
- Fail with a message naming the planned id and the manifest file.
- Never match substrings, so a short planned id cannot block an unrelated name.
- Planned ids stay only in `planned.json`, `planned.md` and the feature topic specs. They never enter generated lists.

### Driver Order
`check.mjs` prints the name of each step and stops at the first non-zero exit.
1. `check-version.mjs`
2. `tokens-export.mjs --check`
3. `build-manifest.mjs --check`, which also checks `planned.md` and the planned gate
4. `component-pages.mjs --check`
5. `capture-screenshots.mjs --check`
6. `component-links.mjs --check`
7. `check-pages.mjs`, which also checks the planned gate
8. `check-readme-shape.mjs`
9. `check-icons.mjs`

### Guide Content
| Guide | Content |
|---|---|
| `guides/keeping-it-true.md` | Same-commit rule: code, README, tokens or manifest and picture change together. Change types: token, part, page, route, icon, theme and word. Commands: `node design-system/scripts/check.mjs`, `node design-system/scripts/component-links.mjs --older`, and the scoped `git diff` over `tokens.css`, `lib/ui`, `routes` and `lib/core`. Rules: generated writes stay inside `design-system/`, never hand-edit generated marker blocks, update `fork/sk-code--holyarrs/` in the same change when a shared rule changes, with its own commit. |
| `guides/releases.md` | Release baseline step: set `design-system/version.json` to `VERSION` and the release commit, run `node design-system/scripts/check.mjs`, recapture stale pictures with `node design-system/scripts/capture-screenshots.mjs`, and inspect the release diff with `node design-system/scripts/release-diff.mjs <old-tag>..<new-tag>` and `git diff <old-tag>..<new-tag> -- app/frontend/src/lib/core/tokens.css app/frontend/src/lib/ui app/frontend/src/routes`. Baseline bump steps: set `version.json` `holyarrsVersion` and `sourceCommit`, run `node design-system/scripts/check-version.mjs`, run `node design-system/scripts/release-diff.mjs <old-tag>..<new-tag>`, run `node design-system/scripts/component-links.mjs --older`, recapture stale pictures, update hand prose, archive removed page folders, run `node design-system/scripts/check.mjs`. Conflict rule: `fork/repin.sh` aborts and restores on conflict. Fix by hand on a branch, re-read changed files and never overwrite upstream text with old docs. |

### Refresh Step

This is the one refresh step of shared decision 96. Every later phase that changes the interface names it once in its last tasks. `guides/keeping-it-true.md` holds it under the heading `Refresh step` with these commands, and `START.md` links to it.

Run from the repository root, from a path without spaces. Once per machine first: `npx --prefix app/frontend playwright install chromium`.

```sh
npm --prefix app/frontend ci
npm --prefix app/frontend run build
node design-system/scripts/build-manifest.mjs --apply
node design-system/scripts/component-pages.mjs --apply
node design-system/scripts/component-links.mjs --apply
node design-system/scripts/capture-screenshots.mjs --apply
node design-system/scripts/check-icons.mjs
node design-system/scripts/check.mjs
```

The manifest, the part pages, the links and the pictures are written with `--apply`. `capture-screenshots.mjs --apply` starts the throwaway demo install of `app/tests/setups/design-system.mjs` by itself, so no app has to run and `HA_URL` stays unset. Icons have no `--apply`: a new name is added by hand inside the index markers of `assets/icons.md`, and `check-icons.mjs` proves it. The changed `components.json`, part READMEs, `pictures.json` and `screenshots/` folders are committed with the change.

### Upstream File Edit and Conflict Rule
No upstream file is edited in this phase. Every file lives under `design-system/` or `fork/sk-code--holyarrs/`, so a release move creates no upstream conflict. The release baseline step lives only in `guides/releases.md`, and no upstream release doc is changed. If upstream changes its own release docs, our guide still holds the full loop.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state. Setup confirms the dependencies and files. Implementation writes the version check, release diff, planned gate, guides, front page links, the release baseline step in the guide and code skill sync. Verification runs both test files, version check, driver, driver step order and a clean upstream tree.

The last task, T025, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the root of the repository.

| Command | Expected result |
|---|---|
| `node --test design-system/scripts/test_check_version.mjs design-system/scripts/test_release_diff.mjs` | Exits 0. Covers version match, version mismatch, planned-id leak in each manifest and the clean manifest. Covers renamed token, prop and route in the diff. |
| `node design-system/scripts/check-version.mjs` | Prints `version ok 1.4.26` and exits 0. |
| `node design-system/scripts/release-diff.mjs 1.4.23..1.4.26` | Exits 0 and prints `tokens:`, `parts:`, `icons:` and `routes:` sections. |
| `node design-system/scripts/check.mjs` | Exits 0 and prints the ordered check names. |
| `node design-system/scripts/component-links.mjs --older` | Exits 0. It may list stale pictures for inspection. |

The full Go and web suites are not required for this docs-and-scripts phase. Build and test from a path without spaces because the HolyArrs web build rejects spaces in the folder path.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Predecessor `specs/002-holyarrs-design-system/012-page-docs-settings/` for completed page docs and guides.
- Earlier design system phases for `check.mjs`, `tokens-export.mjs`, `build-manifest.mjs`, `component-pages.mjs`, `check-pages.mjs`, `component-links.mjs`, `check-readme-shape.mjs`, `check-icons.mjs` and `capture-screenshots.mjs`.
- Phase `007-shape-words-and-driver` for `check.mjs` and the single check command.
- `git` in the repository root with tags such as `1.4.23` and `1.4.26` for the release diff.
- Node.js and bash. No new npm package, Go module, Python package or database change.
- The code skill folder `fork/sk-code--holyarrs/` for the sync rule.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the version check blocks a release because `version.json` was not bumped, the planned gate rejects a valid manifest, the release diff crashes on valid refs, or the driver order fails. Revert the commit or commits of this phase with `git revert <commit>`. For a version-only slip, set `design-system/version.json` back to the previous version and commit. No app code, table, route or database row changes, so no data rollback is needed.
<!-- /ANCHOR:rollback -->

---

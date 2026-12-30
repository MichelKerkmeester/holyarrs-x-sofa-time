---
title: "Implementation Plan: Phase 2: scaffold-planned-list"
description: "Create the design-system folder, version pin, empty manifests, planned concept-parts list and folder READMEs at the repository root. Prove the result with JSON parse checks, the planned-id leak check and the Go structure check."
trigger_phrases:
  - "scaffold holyarrs design system plan"
  - "planned parts list schema"
  - "phase 2 scaffold planned list plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 2: scaffold-planned-list

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | JSON, Markdown and Node.js checks. No app code. |
| **Framework** | None. Static scaffold under `design-system`. |
| **Storage** | JSON and Markdown files only. No database. |
| **Testing** | Node.js one-line parse and leak checks plus `go test -tags structure ./app/backend/tools/structurecheck` |

### Overview
Create `design-system/` as a new folder at the root of the repository. Write the baseline version pin, empty manifests, the separate planned list and short folder READMEs with marker comments for later generated blocks. Prove the result with JSON parse commands, the planned-id leak command and the existing structure check.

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
- [ ] `node -e "const fs=require('node:fs'); for (const f of ['design-system/components.json','design-system/pages/pages.json','design-system/planned.json','design-system/version.json']) JSON.parse(fs.readFileSync(f,'utf8')); console.log('ok')"` prints `ok` from the repository root
- [ ] `go test -tags structure ./app/backend/tools/structurecheck` exits 0 from the repository root
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Static documentation scaffold

### Key Components
- **`design-system/version.json`**: Pins the documented release to `1.4.26` so later checks can compare it with `VERSION`.
- **`design-system/components.json`**: Empty manifest with the final top-level keys so phase 004 fills it in place.
- **`design-system/pages/pages.json`**: Empty page manifest with the final top-level keys so phase 006 fills it in place.
- **`design-system/planned.json` and `planned.md`**: Separate concept-parts list that feature topics may add to without touching real manifests.
- **Folder READMEs**: Real short files with links and marker comments for later generated blocks.
- **`README.md`, `START.md` and `DESIGN.md`**: Entry pages with folder map, change lookup and baseline facts.

### Data Flow
`VERSION` holds `1.4.26`. The value is copied by hand into `version.json`, `components.json`, `pages/pages.json` and `planned.json`. Feature topics add planned entries to `planned.json` and `planned.md` only. Phase 003 fills `tokens/` and phase 004 fills `components.json`, part READMEs and the root manifest list.

### File formats and exact fields

`design-system/version.json`:

| Field | Type | Value in this phase |
|-------|------|---------------------|
| `holyarrsVersion` | string | `"1.4.26"` copied from `VERSION` |
| `source` | string | `"VERSION"` |

`design-system/components.json`:

| Field | Type | Value in this phase |
|-------|------|---------------------|
| `description` | string | One sentence naming the file as the shared part manifest |
| `holyarrsVersion` | string | `"1.4.26"` |
| `tiers` | object | `{}` |
| `layers` | object | `{}` |
| `components` | array | `[]` |
| `internals` | array | `[]` |

`design-system/pages/pages.json`:

| Field | Type | Value in this phase |
|-------|------|---------------------|
| `description` | string | One sentence naming the file as the page manifest |
| `holyarrsVersion` | string | `"1.4.26"` |
| `pages` | array | `[]` |

`design-system/planned.json`:

| Field | Type | Value in this phase |
|-------|------|---------------------|
| `description` | string | One sentence saying planned parts stay out of real manifests |
| `schema` | object | Map of field name to string description for `id`, `name`, `status`, `conceptRef` and `notes` |
| `parts` | array | `[]` |

Each entry in `planned.json` `parts` has these fields. The phase starts with no entries.

| Field | Type | Rule |
|-------|------|------|
| `id` | string | kebab-case unique part id |
| `name` | string | Human part name |
| `status` | string | Always `"planned"` |
| `conceptRef` | string | Path to `specs/context/holyarrs/concept/feature-NN.md` |
| `notes` | string | Short note naming the feature or screen |

`design-system/planned.md` has the table columns `Id`, `Name`, `Status`, `Concept ref` and `Notes`, plus the rule that a planned part moves to `components.json` only when its code, README, picture and gallery exist.

Layer READMEs `components/atoms/README.md`, `components/molecules/README.md` and `components/organisms/README.md` each hold an empty `folder-list` marker pair. `README.md` holds an empty `manifest-list` marker pair under `## All parts`. Exact markers are `<!-- component-pages:<kind>:start -->` and `<!-- component-pages:<kind>:end -->`.

All prose written here already follows the limits that phase 007 checks. A sentence holds at most 22 words. A paragraph holds 2 to 40 words. A bullet holds 2 to 35 words and a table cell at most 25. No heading is deeper than `###`. No text holds a semicolon or an em dash.

### Tables, routes, permissions, components and messages
- Tables: none. This phase defines no database table, column or SQL file and reads no table assigned by `specs/context/decisions/shared-decisions.md`.
- Routes: none. No method, path, request field or answer field exists. Permission, scope, part owner and Kid rule are not applicable because no route is added.
- Components: none. No Svelte component is added or changed. No message file under `app/frontend/src/lib/core/i18n/messages/` changes.
- Checks: no `design-system.html` catalogue link, no banned words and no em dashes in new prose.

### Upstream files edited and release-move conflicts
No upstream file is edited. The work adds only new files under `design-system/`. Review note 002 forbids edits to `app/frontend/package.json` and `docs/dev`, and `app/backend/tools/structurecheck/structure_test.go:147-164` allows a root `design-system/` folder. On a move to a newer release, the new folder is ours and upstream 1.4.26 does not contain it, so a rebase has no conflict. If a newer release adds a root `design-system/` path, stop the move, keep our folder as source of truth, move any upstream file out of our paths, and record the choice in the parent spec.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup checks the release pin and that `design-system/` is absent. Implementation writes the JSON files, planned list, folder READMEs and front pages. Verification runs the JSON parse command, the planned-id leak command, the no-HTML check, the banned-word check and the Go structure check.

The last task, T010, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a path without spaces.

1. `node -e "const fs=require('node:fs'); for (const f of ['design-system/components.json','design-system/pages/pages.json','design-system/planned.json','design-system/version.json']) JSON.parse(fs.readFileSync(f,'utf8')); console.log('ok')"` prints `ok`.
2. `node -e "const fs=require('node:fs'); const p=JSON.parse(fs.readFileSync('design-system/planned.json','utf8')); const c=fs.readFileSync('design-system/components.json','utf8'); const pg=fs.readFileSync('design-system/pages/pages.json','utf8'); for(const x of p.parts) if(c.includes(x.id)||pg.includes(x.id)) throw new Error('planned id leaked '+x.id); console.log('ok')"` prints `ok`.
3. `go test -tags structure ./app/backend/tools/structurecheck` exits 0.

Also check `find design-system -name README.md | wc -l` prints 10, `test -f design-system/assets/screenshots/.gitkeep` exits 0 and `! rg -q 'design-system\.html' design-system` exits 0.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Node.js for the JSON checks, the Go toolchain for `go test -tags structure`, `rg` for the forbidden-text checks and `git` for commits. No package is installed. The sync task edits `fork/sk-code--holyarrs/references/frontend/traps-and-release-moves.md`, owned by topic 001 phase 004. This phase depends on `001/frontend-references`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: the folder fails the parse check or the structure check, or the planned-list rule is rejected. Revert the single phase commit. This deletes `design-system/` completely and restores no app file. The code skill file is part of the same commit. No database, route, screen or message file changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

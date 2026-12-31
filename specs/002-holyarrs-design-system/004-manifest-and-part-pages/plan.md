---
title: "Implementation Plan: Phase 4: manifest-and-part-pages"
description: "Build the manifest generator and component-page renderer for HolyArrs lib/ui, create part and layer READMEs with generated blocks, and prove them with node --test and both --check commands."
trigger_phrases:
  - "holyarrs manifest plan"
  - "component pages generator plan"
  - "phase 4 manifest and part pages plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 4: manifest-and-part-pages

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Node.js ESM `.mjs`, JSON and Markdown. No app code. |
| **Framework** | Svelte compiler parse plus TypeScript AST from `app/frontend/node_modules` |
| **Storage** | `design-system/components.json`, part and layer READMEs, generated Markdown blocks |
| **Testing** | `node --test` for both scripts plus `--check` for both commands |

### Overview
Scan `app/frontend/src/lib/ui` into `components.json` with one entry per Svelte part and one entry per shared helper. Generate the five marker block kinds from the manifest, the part source and the token export, then write part and layer README skeletons. Both scripts are idempotent, write only inside `design-system/`, and fail on stale content or leaked planned ids.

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
- [ ] `node design-system/scripts/build-manifest.mjs --check` prints `manifest check: ok (91 components, 43 internals)`
- [ ] `node design-system/scripts/component-pages.mjs --check` prints `component pages check: ok (96 pages)`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Generated manifest and marker blocks

### Key Components
- **`design-system/scripts/build-manifest.mjs`**: Resolves `typescript` and `svelte/compiler` with `createRequire` from `app/frontend/package.json`. Scans `lib/ui`, applies the frozen layer table and tier rule, parses Svelte props and helpers, computes hashes, and writes or checks `components.json`. Exports `parseSveltePart`, `parseHelper`, `classifyLayer`, `buildManifest` and `diffManifest`.
- **`design-system/scripts/test_build_manifest.mjs`**: `node:test` suite with inline fixture files in temp folders and real-source assertions.
- **`design-system/scripts/component-pages.mjs`**: Reads `components.json`, `tokens/tokens.json`, source files and callers, renders five block kinds, splices blocks inside exact markers, creates skeleton pages with `--apply`, and checks with `--check`. Exports `BLOCK_KINDS`, `marker`, `renderProperties`, `renderTokens`, `renderWhereUsed`, `renderFolderList`, `renderManifestList`, `spliceBlocks`, `buildTargets` and `runCheck`.
- **`design-system/scripts/test_component_pages.mjs`**: `node:test` suite for splice, marker errors, renderers, planned-id leak, local variable names, dropped token, dry run, apply and real-source check.
- **`design-system/components.json`**: Generated manifest with all parts and helpers.
- **Part, layer and root READMEs**: Real Markdown files with generated blocks and hand prose outside markers.

### `components.json` schema and exact types

Top-level object:

| Field | Type | Meaning |
|-------|------|---------|
| `description` | string | Says generated from `lib/ui` by `build-manifest.mjs` and never edited by hand |
| `holyarrsVersion` | string | Read from `VERSION`, `1.4.26` today |
| `generatedBy` | string | `design-system/scripts/build-manifest.mjs` |
| `tiers` | object | Keys `"1"` and `"2"` with one-sentence definitions |
| `layers` | object | Keys `tokens`, `atoms`, `molecules`, `organisms`, `skeletons` with one-sentence definitions |
| `components` | array | 91 objects sorted by layer order then name |
| `internals` | array | 43 objects sorted by file path |

Each entry in `components`:

| Field | Type | Meaning |
|-------|------|---------|
| `name` | string | Svelte part name, PascalCase, for example `Button`, `SkCard` |
| `component` | string | Same Svelte part name |
| `layer` | string | One of `atoms`, `molecules`, `organisms`, `skeletons` |
| `tier` | number | `1` or `2` |
| `file` | string | Repo-relative path, for example `app/frontend/src/lib/ui/Button.svelte` |
| `page` | string | `design-system/components/<layer>/<kebab>/README.md` |
| `gallery` | string | Kebab-case folder and picture name, for example `button` |
| `props` | array | Objects `{ name: string, type: string, optional: boolean, default: string \| null }` in destructure order |
| `axes` | array | Objects `{ property: string, type: string, values: string[], default: string \| null }` for props with a string literal union |
| `slots` | array | Prop names whose type text contains `Snippet` |
| `parts` | array | Imported local `lib/ui` Svelte part names, unique and sorted |
| `model` | array | Imported local `lib/ui` helper file basenames, unique and sorted |
| `tokens` | array | `var(--...)` names in the file, unique and sorted |
| `lines` | number | Line count of the part file |
| `hash` | string | `sha256:<hex>` of the exact file bytes |

Each entry in `internals`:

| Field | Type | Meaning |
|-------|------|---------|
| `name` | string | File stem without `.ts` and without trailing `.svelte` |
| `file` | string | Repo-relative path under `app/frontend/src/lib/ui` |
| `kind` | string | `ts` or `svelte-state` for a `.svelte.ts` file |
| `exports` | array | Exported symbol names, unique and sorted |
| `usedBy` | number | Count of caller files that import the helper |
| `reason` | string | `Shared helper in lib/ui used by N files.` or `Shared rune state in lib/ui used by N files.` |
| `hash` | string | `sha256:<hex>` of the exact file bytes |

### Layer table and tier rule

The frozen table covers all 81 root parts and 10 `sk/` parts. A missing or extra file name fails with exit 1 and names the part.

| Layer | Parts |
|-------|-------|
| `atoms` (26) | ActionButton, AdminLinkButton, ArtPill, ArtPlaceholder, Avatar, Badge, BrandMark, Button, ConnectHelp, Field, Icon, IconButton, Isolated, KeepTick, OrbitMark, PersonText, PillButton, Poster, ProgressBar, RowIcon, SettingsTile, Skeleton, StatusDot, StatusIcon, TestTag, Words |
| `molecules` (28) | AddChoices, CardBadges, Chip, ChoiceBar, EmptyState, FilterChips, FolderSeen, FollowButton, FormActions, LibrarySection, LoadError, MoreOptions, PageHeader, PersonCircle, RatingsStrip, SegmentedControl, SettingGroup, SettingPick, SettingRow, SettingsGroup, SettingsLinks, StatusCard, StatusLabel, StatusPill, TitleSection, TitleTabs, VersionRoutingFields, VersionRows |
| `organisms` (27) | ActionMenu, Billboard, Confirm, FolderBrowse, FolderField, FolderPopup, GrowCard, HeroMotion, HoverPreview, LibraryRow, Menu, PageLoader, PluginCards, Popover, PosterCard, SaveBar, SettingsCard, Sheet, Shelf, TagInput, TitleCast, TitleHero, TitleInfoMenu, TitleReviews, TitleRows, TrailerPlayer, WideCard |
| `skeletons` (10) | Orbit, Silhouette, SkCard, SkGrid, SkPerson, SkRail, SkRowTitle, SkSettings, SkTrackRow, SkWide |

The layer lists are the ones in `../008-part-docs-atoms/spec.md` and `../009-part-docs-organisms/spec.md`. `find design-system/components/atoms design-system/components/molecules -mindepth 2 -maxdepth 2 -name README.md | wc -l` prints 54, and the same command on `organisms` and `skeletons` prints 37.

Kebab folder name inserts `-` before each capital that follows a lowercase letter or digit, lowercases all letters, and keeps runs such as `SkCard` to `sk-card`. For example `ActionButton` is `action-button`, `SkCard` is `sk-card` and `Icon` is `icon`.

Tier rule: tier 2 when the part source contains `$state` or the layer is `organisms`, else tier 1. `components.json` `tiers` states this rule.

### Prop extraction rules

- Parse each Svelte file with `svelte/compiler` `parse(source, { modern: true })` and run TypeScript `createSourceFile` on each script block.
- Find the `$props()` call with a destructured object pattern. Extract each property name, local alias, default initializer and rest marker. Exclude this part's own test files from the scan.
- Find the type annotation on the `$props()` binding. If it is an identifier, resolve `type Props = ...` in the same script. If it is an inline type literal, use it directly.
- For each prop with a matching property signature in that local type literal or `type Props` object literal, copy the type node text and the `?` marker. For names from an inherited helper type such as `Omit<HTMLButtonAttributes, 'children'>`, set `type` to `inherited` and `optional` to true unless a default exists.
- Set `default` to the initializer source text, or `null` when there is none.
- Build `axes` only for prop types whose cleaned text matches one or more single-quoted string literals joined by `|`. Store each literal without quotes in `values`.

### Block kinds, markers and exact output

Markers are exact lines `<!-- component-pages:<kind>:start -->` and `<!-- component-pages:<kind>:end -->` for `properties`, `tokens`, `where-used`, `folder-list` and `manifest-list`. `spliceBlocks` replaces only bodies between a matching start and end, appends a missing pair at the end, and throws on a start without an end or an end without a start.

- Part README `properties`: table with columns `Prop`, `Type`, `Required`, `Default`. Escape `|` inside type text as `\|`. Required is `Yes` or `No`. Default is a code span or `none`. If there are no props the block prints `This part takes no props.`
- Part README `tokens`: table with columns `Token`, `Light`, `Dark`. Token is a code span. Values come from `tokens/tokens.json` effective `light` and `dark` values or the alias text. Only names that exist in `tokens.json` get a row. All other names in the part follow the table in one line, `Set in the part or at run time:`, as code spans. Examples are `--av` in `Avatar.svelte` line 14. If there are neither, the block prints `This part uses no tokens.` A dropped token is a name in the `Token` column of the current block that the part still uses and `tokens.json` no longer holds. `--check` exits 1 and names the part file and the token. `--apply` moves it to the local line, prints `dropped token <name> in <file>` and exits 0, so the writer can inspect it.
- Part README `where-used`: sorted bullet list of repo-relative caller paths as code spans. A caller is any file under `app/frontend/src` or `app/tests` whose import resolves to the part file. For a `sk/` part, also count a named import from a path ending `sk/index.ts`. Exclude the part file and `*.test.ts` files under `lib/ui`. If none, print `No other file imports this part.`
- Layer README `folder-list`: sorted bullets `- [<Name>](<kebab>/README.md): \`<component>\` in \`<file>\`.` for parts in that layer. Used in `components/atoms/README.md`, `components/molecules/README.md`, `components/organisms/README.md` and `components/skeletons/README.md`.
- Root README `manifest-list`: headings `### atoms`, `### molecules`, `### organisms`, `### skeletons` in that order, each followed by sorted bullets `- [<Name>](components/<layer>/<kebab>/README.md) (\`<component>\`)`.
- `components/tokens/README.md` stays hand-written and carries no generated block.

### Skeleton part README created by `--apply`

A missing part page is written with this exact structure. Existing files are never overwritten whole, only blocks inside markers change.

```markdown
---
title: "<Name>"
description: "Shared <layer> part."
layer: "<layer>"
component: "<Name>"
file: "<file>"
---

# <Name>

Shared part in the <layer> layer.

![<Name> gallery](<gallery>.png)

| Fact | Value |
|------|-------|
| Layer | <Atom or Molecule or Organism or Skeleton> |
| Kind | <Single part or Compound part> |
| Svelte component | `<Name>` |
| Code | `../../../../<file>` |
| Follows | Own design |

## When to use it

Not written yet.

## Anatomy

Not written yet.

## States

Not written yet.

## Keyboard and screen reader

Not written yet.

## Properties

<!-- component-pages:properties:start -->
<!-- component-pages:properties:end -->

## Tokens

<!-- component-pages:tokens:start -->
<!-- component-pages:tokens:end -->

## Where it is used

<!-- component-pages:where-used:start -->
<!-- component-pages:where-used:end -->
```

`Kind` is `Compound part` when the manifest `parts` of the part holds a name other than `Icon`, else `Single part`. `Follows` starts as `Own design`. Phases 008 and 009 replace it with the shared part or `app.css` pattern the part takes its anatomy from, when there is one.

The seven headings are the required part sections of phase 007, so an unwritten skeleton passes its shape check. Phase 008 and phase 009 replace every `Not written yet.` line and add the optional sections. Phase 014 adds the real picture file named in the image line.

### Counts are computed

Later feature phases add parts and helpers. The scripts print the numbers they count and hold no expected total. The numbers 91, 43 and 96 in this folder are the values of 1.4.26 before any feature. Tests compare the real tree with a directory listing, not with a literal. A new part fails with `unknown part <Name>` until one line adds it to the layer table. `scripts/README.md` says so.

### CLI contract

`build-manifest.mjs`:

| Command | Writes | Exit 0 | Exit 1 | Exit 2 |
|---------|--------|--------|--------|--------|
| `--apply` | `design-system/components.json` only | prints `manifest: wrote design-system/components.json (91 components, 43 internals)` | unknown part, unknown layer or missing `VERSION` | bad flag |
| `--check` | nothing | prints `manifest check: ok (91 components, 43 internals)` | stale or missing manifest, unknown part or planned id leak | bad flag |

`component-pages.mjs`:

| Command | Writes | Exit 0 | Exit 1 | Exit 2 |
|---------|--------|--------|--------|--------|
| `--apply` | part, layer and root README files inside `design-system/` | prints `component pages: wrote 91 part pages, 4 layer pages, 1 root page` | unclosed marker, planned id leak | bad flag or missing manifest |
| `--check` | nothing | prints `component pages check: ok (96 pages)` | stale, missing or unclosed block, dropped token, planned id leak | bad flag or missing manifest |
| `--dry-run DIR` | skeleton pages only under `DIR` | prints `component pages: dried 91 part pages, 4 layer pages, 1 root page` | bad target | missing `DIR` argument |

No argument behaves like `--check` for both scripts. Unknown flag or two mode flags exit 2 with a usage line. Both scripts read `planned.json` and fail with `planned id leaked <id>` when a planned id equals a whole string value in `components.json`, a whole code span in a generated block or a whole folder name in a generated link. Substrings never count. Export this check once from `build-manifest.mjs`, because phase 013 reuses it. A missing `tokens/tokens.json` exits 2 in `component-pages.mjs` with the phase 003 command.

### Tables, routes, permissions, components and messages
- Tables: none. No database table, column, migration or SQL is added. This phase defines no table from `specs/context/decisions/shared-decisions.md`.
- Routes: none. No method, path, request field or answer field exists. Permission, scope, part owner and Kid rule are not applicable because no route is added.
- Component names: the manifest lists the 91 names in the layer table above and does not add or change a Svelte component. Message files: none under `app/frontend/src/lib/core/i18n/messages/` change.
- Generated docs avoid banned words, em dashes and semicolons.

### Upstream files edited and release-move conflicts
No upstream file is edited. Both scripts read `app/frontend/src/lib/ui`, `tokens.css` via the token export, `VERSION` and `planned.json`, and write only inside `design-system/`. Review note 002 forbids edits to `app/frontend/package.json` and `docs/dev`. On a move to a newer release, a new, renamed or removed part, prop, token or caller makes `--check` exit 1 with the file and field. Run `--apply`, update hand prose in the same commit, and keep our new `design-system/` files untouched by upstream. If upstream ever adds a root `design-system/` path, stop the move and reconcile by hand while keeping our folder as source of truth.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup checks the source counts, phase 003 token export and installed frontend modules. Implementation writes both scripts and tests, generates `components.json`, creates part and layer READMEs and fills generated blocks. Verification runs both test files, both `--check` commands, marker counts and the code skill pointer update.

The last task, T013, commits the work and any changed code skill file on branch `sofa-time` in one commit, and pushes nothing. The next phase and `fork/repin.sh` need a tree without open changes.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run from the repository root on a path without spaces after `npm --prefix app/frontend ci`.

1. `node --test design-system/scripts/test_build_manifest.mjs design-system/scripts/test_component_pages.mjs` exits 0. Do not match on the report text, which differs per Node release.
2. `node design-system/scripts/build-manifest.mjs --check` prints `manifest check: ok (91 components, 43 internals)`.
3. `node design-system/scripts/component-pages.mjs --check` prints `component pages check: ok (96 pages)`.

`test_build_manifest.mjs` covers a `type Props` part, an inline `$props()` type part, a `sk/` part, a helper with a type and a function export, ignored `*.test.ts` files, layer rejection, tier rule, SHA-256 hash, planned-id rejection, a fixture tree with one more part and the real counts against a directory listing. `test_component_pages.mjs` covers splice preservation, append, unclosed markers, each renderer, local variable line, dropped token failure, planned-id leak, `--dry-run` under `os.tmpdir()`, `--apply` idempotence and the real pages. Tests never write into `app/` or the real `design-system/` tree except through the intended `--apply` task.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

Node.js 20 or newer, `npm --prefix app/frontend ci` for `typescript` (`^6.0.3`) and `svelte/compiler` (`svelte ^5.57.2`) from `app/frontend/package.json`, phase 002 scaffold, phase 003 `tokens/tokens.json`, and `rg` for the doc checks. No new package is added. The sync task edits `sk-code--holyarrs/references/recipes/frontend/add-ui-part.md`, owned by topic 001 phase 007. This phase depends on `001/frontend-recipes`.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: either `--check` fails after a clean `--apply`, or a planned id leaks into a generated list. Revert the single phase commit. This deletes both scripts and tests, restores `components.json` to the phase 002 empty manifest, removes the 91 part README folders and the skeletons layer README, and restores the root README and scripts README to their phase 002 and phase 003 content. The code skill file is part of the same commit. No app file, database, route, screen or message changes, so no data restore is needed.
<!-- /ANCHOR:rollback -->

---

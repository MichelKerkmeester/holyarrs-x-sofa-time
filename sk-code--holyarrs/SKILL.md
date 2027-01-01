---
name: sk-code-holyarrs
description: "sk-code HOLYARRS surface: HolyArrs fork Go backend, Svelte frontend, structure checks and docs rules."
allowed-tools: [Read, Bash, Grep, Glob]
version: 0.1.11.0
metadata:
  family: sk-code
---

<!-- Keywords: HolyArrs, sk-code-holyarrs, sk-code, HOLYARRS, fork, repin, structurecheck, structure-graph -->

# HolyArrs Surface - Fork Evidence

Read-only evidence for the HolyArrs fork in this repository. This surface owns the fork-specific Go backend, Svelte frontend, structure check and docs rules that the shared `sk-code` hub does not cover.

---

## 1. WHEN TO USE

- A task touches the HolyArrs fork or the HolyArrs source at release 1.4.26.
- The change touches a Go backend module, a Svelte frontend page or a structure check of the fork.
- The task needs HolyArrs build, repin, docs or verification rules.

### When NOT to Use

- Generic Go or Svelte style that the shared `sk-code` hub already covers: use the hub surface.
- Work on another app in this repository: use that app's own surface.
- Review findings or author-side quality gates: use `sk-code-review` or `sk-code-quality` from the hub.

---

## 2. SMART ROUTING

The `sk-code` hub routes a request here when the `HOLYARRS` surface detection matches, through the path markers or content markers in `graph-metadata.json`.
This surface covers the fork tools, the Go backend, the Svelte frontend, the structure checks and the docs of the HolyArrs source at release 1.4.26.
Every run loads this contract first, because `DEFAULT_RESOURCE` names `SKILL.md`.
Read [`ROUTER.md`](./ROUTER.md) before selecting skill-local resources and open only the matched files.
`ROUTER.md` holds the `DEFAULT_RESOURCE`, `INTENT_SIGNALS`, `RESOURCE_MAP`, `ROOT_RESOURCES` and `NO_LOAD_INTENTS` blocks and the guarded router pseudocode for all intents.
Specific intents load references and recipes. General ones load this contract only.
A backend or frontend recipe intent loads its references with the rules, so one request gets both.
When a request fits a general and a specific intent equally well, the specific one wins.
A request that matches no intent returns `UNKNOWN_FALLBACK` with the router checklist instead of a silent default.

---

## 3. HOW IT WORKS

1. The advisor or the `sk-code` hub detects the `HOLYARRS` surface from the activation markers in `graph-metadata.json`, filed as `surface_detection` with label `HOLYARRS`. The path markers name this repository's own folders and scripts, so a workspace matches only when it holds one of those paths.
2. The intent in the request selects resources from the resource map in `ROUTER.md`.
3. The shared `sk-code` implement, debug and verify doctrine applies through the hub.
4. The acting agent makes the change. This surface stays read-only evidence.
5. Verification runs the checks named in this contract and in the manual testing playbook.

Short tick lists stand in `assets/checklists/`, copy-ready shapes in `assets/templates/` and the manual scenarios in `manual-testing-playbook/`. The intents `CHECKLIST`, `TEMPLATE` and `PLAYBOOK` in `ROUTER.md` route to them.

### Read-only contract

The frontmatter allows `Read`, `Bash`, `Grep` and `Glob` only. The skill itself changes nothing and never runs an install. The agent that uses it makes the change.

---

## 4. RULES

### ALWAYS

- Read the target source and its folder `README.md` before changing it.
- Keep stored and sent names as they are: tables, columns, settings keys, JSON fields, job names and API paths. Add new ones, never rename old ones.
- Keep SQL in the owning module's store files and route outside calls through `core/outbound`.
- Put new app text in the English message files under `app/frontend/src/lib/core/i18n/messages/en/`, not in the page itself.
- Verify against the commit and the release that actually ran.

### NEVER

- Never change app code that the current spec does not name. Each edit in a file of HolyArrs can conflict at the next release move, so keep it small and put new code in own files.
- Never commit a key, a home network address, a path of one machine or a real name of a person.
- Never run a `--fix` script, a hub guard or a leaf generator in `.skilled`.

### ESCALATE IF

- A rule needs a machine-global write such as a symlink outside the repository or a trusted-root change.
- A change touches the database schema without a new numbered migration file.
- A gate fails three fixes in a row for the same symptom.

---

## 5. SUCCESS CRITERIA

- The changed behaviour has tests and the relevant regression tests pass.
- The structure checks and the docs word checks stay at baseline.
- The docs, playbook and changelog match the changed behaviour.
- No private data, colleague name or home address enters a tracked file.
- The citation checker passes from the repository root: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` prints `citations: ok`.

---

## 6. INTEGRATION POINTS

- Shared hub: `sk-code` reaches this surface through its `surface_detection` block and `family: sk-code`.
- Repository docs: `AGENTS.md` at the repository root and `fork/README.md` point here.
- Local link: `.skilled/skills/local-sk-code--holyarrs` points at `sk-code--holyarrs` and is never committed.

---

## 7. REFERENCES AND RELATED RESOURCES

- Entry: `README.md`.
- Machine router: `ROUTER.md`.
- Detection and graph identity: `graph-metadata.json`.
- Root metadata: `leaf-manifest.config.json` declares the workflow mode and the leaf roots. `leaf-manifest.json` and `leaf-aliases.json` are generated, never hand-edited. `bash fork/check-skills.sh --write sk-code--holyarrs` writes both.
- File label data: `file-labels.json` holds the regression rows that `scripts/check-file-labels.cjs` reads. The root metadata contract allows no extra key in `graph-metadata.json`, so the rows live in their own file.
- Surface probe: `scripts/detect-workspace-surface.cjs`.
- File label probe: `scripts/check-file-labels.cjs`.
- Changelog: `changelog/README.md` holds the index and `changelog/v0.1.9.0.md` is the newest entry.
- Checklists: `assets/checklists/` holds six tick lists for a backend change, a frontend change, frontend verify, build and test, a new feature and a repin.
- Templates: `assets/templates/` holds seven copy-ready shapes for a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan and a Playwright project.
- Recipes: `references/recipes/` holds the copy-ready steps for the backend and frontend jobs. The leaf contract admits no top-level recipes root, so the recipes live under `references/`.
- Feature catalog: [`references/feature-catalog/feature-catalog.md`](references/feature-catalog/feature-catalog.md) holds one entry per feature, each with its source files, its tests and the playbook scenario that tries it. The `FEATURE_CATALOG` intent in `ROUTER.md` routes to it.
- Playbook: `manual-testing-playbook/manual-testing-playbook.md` holds the manual scenarios.
- Benchmark layout: `benchmark/README.md`.
- Citation and wording checker: `scripts/check-citations.cjs` checks the source tags, the required topics, the banned words and the em dashes in the skill docs.

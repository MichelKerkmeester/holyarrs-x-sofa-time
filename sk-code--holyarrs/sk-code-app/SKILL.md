---
name: sk-code-app
description: "sk-code-app packet: HolyArrs fork Go backend, Svelte frontend, structure checks and docs rules."
allowed-tools: [Read, Bash, Grep, Glob]
version: 0.1.0.0
metadata:
  family: sk-code
  packetKind: surface
---

<!-- Keywords: HolyArrs, sk-code-app, sk-code, HOLYARRS, fork, repin, structurecheck, structure-graph -->

# HolyArrs App Packet - Fork Evidence

Read-only evidence for the HolyArrs fork in this repository. This packet owns the fork-specific Go backend, Svelte frontend, structure check and docs rules that the shared `sk-code` hub does not cover. It is the `sk-code-app` mode of the `sk-code-holyarrs` hub.

---

## 1. WHEN THE HUB BUNDLES THIS

The `sk-code-holyarrs` hub bundles this packet when a request matches the `sk-code-app` mode vocabulary in `hub-router.json`.

- A task touches the HolyArrs fork or the HolyArrs source at release 1.4.26.
- The change touches a Go backend module, a Svelte frontend page or a structure check of the fork.
- The task needs HolyArrs build, repin, docs or verification rules.

This packet writes nothing. The acting agent applies the guidance it loads.

### When NOT to Use

- Generic Go or Svelte style that the shared `sk-code` hub already covers: use the hub surface.
- Work on another app in this repository: use that app's own surface.
- To improve, redesign or judge the look of an existing screen or page: use the `sk-code-frontend` mode of this hub.
- Review findings or author-side quality gates: use `sk-code-review` or `sk-code-quality` from the hub.

---

## 2. REFERENCE MAP

- Backend rules: `references/backend-modules-and-borders.md`, `references/backend-store-sql-and-transactions.md`, `references/backend-migrations-and-snapshots.md`, `references/backend-routes-permissions-scopes.md`, `references/backend-jobs-and-events.md`, `references/backend-accounts-and-kids.md`, `references/backend-outbound.md` and `references/backend-tests-and-structure-checks.md`.
- Frontend rules: the seven files under `references/frontend/` cover architecture, state, routes, i18n, tokens, testing and traps.
- Build and test: `references/build-and-run.md`, `references/testing.md`, `references/structure-checks.md`, `references/browser-tests.md` and `references/generated-files.md`.
- Repin and release moves: `references/repin-and-release-moves.md`, `references/backend-repin-and-release-move.md` and `references/recipes/move-to-a-newer-release.md`.
- Private surface setup: `references/private-surface-setup.md`.
- Backend recipes: `references/recipes/` holds the copy-ready steps for tables, routes, job kinds, events, outbound calls and Kid checks.
- Frontend recipes: `references/recipes/frontend/` holds the copy-ready steps for pages, modules, messages, state, UI parts, tokens and tests.
- Strings and page tests: `references/recipes/add-strings.md` and `references/recipes/add-a-page-and-test.md`.
- Held-back features: `references/recipes/add-a-held-back-feature.md`.
- Checklists: `assets/checklists/` holds six tick lists for a backend change, a frontend change, frontend verify, build and test, a new feature and a repin.
- Templates: `assets/templates/` holds seven copy-ready shapes for a route handler, a store function, a fork migration, a module test, a frontend route page, a frontend test plan and a Playwright project.
- Feature catalog: [`../references/feature-catalog/feature-catalog.md`](../references/feature-catalog/feature-catalog.md) at the hub root holds one entry per feature, each with its source files, its tests and the playbook scenario that tries it.
- Playbook: [`../manual-testing-playbook/manual-testing-playbook.md`](../manual-testing-playbook/manual-testing-playbook.md) at the hub root holds the manual scenarios.

---

## 3. SMART ROUTING

The `sk-code-holyarrs` hub routes a request here when the request matches the `sk-code-app` mode vocabulary in `hub-router.json`.
This packet covers the fork tools, the Go backend, the Svelte frontend, the structure checks and the docs of the HolyArrs source at release 1.4.26.
Every run loads this contract first, because `DEFAULT_RESOURCE` names `SKILL.md`.
Read [`ROUTER.md`](./ROUTER.md) before selecting skill-local resources and open only the matched files.
`ROUTER.md` holds the `DEFAULT_RESOURCE`, `INTENT_SIGNALS`, `RESOURCE_MAP`, `ROOT_RESOURCES` and `NO_LOAD_INTENTS` blocks and the guarded router pseudocode for all intents.
Specific intents load references and recipes. General ones load this contract only.
A backend or frontend recipe intent loads its references with the rules, so one request gets both.
When a request fits a general and a specific intent equally well, the specific one wins.
A request that matches no intent returns `UNKNOWN_FALLBACK` with the router checklist instead of a silent default.

---

## 4. SURFACE STANDARDS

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

## 5. HOW IT WORKS

1. The `sk-code-holyarrs` hub resolves the `sk-code-app` mode from the request vocabulary in `hub-router.json` and loads this packet.
2. The intent in the request selects resources from the resource map in `ROUTER.md`.
3. The shared `sk-code` implement, debug and verify doctrine applies through the hub.
4. The acting agent makes the change. This packet stays read-only evidence.
5. Verification runs the checks named in this contract and in the manual testing playbook at the hub root.

Short tick lists stand in `assets/checklists/`, copy-ready shapes in `assets/templates/`. The intents `CHECKLIST` and `TEMPLATE` in `ROUTER.md` route to them.

### Read-only contract

The frontmatter allows `Read`, `Bash`, `Grep` and `Glob` only. The skill itself changes nothing and never runs an install. The agent that uses it makes the change.

---

## 6. SUCCESS CRITERIA

- The changed behaviour has tests and the relevant regression tests pass.
- The structure checks and the docs word checks stay at baseline.
- The docs, playbook and changelog match the changed behaviour.
- No private data, colleague name or home address enters a tracked file.
- The citation checker passes from the repository root: `node sk-code--holyarrs/scripts/check-citations.cjs .` prints `citations: ok`.

---

## 7. INTEGRATION POINTS

- Parent hub: `sk-code-holyarrs` routes to this packet through `mode-registry.json` and `hub-router.json`.
- Shared hub: `sk-code` reaches the hub through its `surface_detection` block and `family: sk-code`.
- Repository docs: `AGENTS.md` at the repository root and `fork/README.md` point here.

---

## 8. REFERENCES AND RELATED RESOURCES

- Entry: `README.md`.
- Machine router: `ROUTER.md`.
- Packet changelog: `changelog/` holds this packet's release notes.
- Detection and graph identity: [`../graph-metadata.json`](../graph-metadata.json) at the hub root.
- File label data: [`../file-labels.json`](../file-labels.json) at the hub root holds the regression rows that `../scripts/check-file-labels.cjs` reads.
- Surface probe: [`../scripts/detect-workspace-surface.cjs`](../scripts/detect-workspace-surface.cjs) at the hub root.
- File label probe: [`../scripts/check-file-labels.cjs`](../scripts/check-file-labels.cjs) at the hub root.
- Hub changelog: [`../changelog/README.md`](../changelog/README.md) holds the hub release index.
- Citation and wording checker: [`../scripts/check-citations.cjs`](../scripts/check-citations.cjs) at the hub root checks the source tags, the required topics, the banned words and the em dashes in the skill docs.

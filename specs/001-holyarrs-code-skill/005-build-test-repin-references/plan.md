---
title: "Implementation Plan: Phase 5: build-test-repin-references"
description: "Add 8 cited reference files for HolyArrs build, test, browser test, generated file, repin and private surface rules and route them from ROUTER.md, with no change to a file of HolyArrs."
trigger_phrases:
  - "holyarrs build and repin references plan"
  - "holyarrs testing reference plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 5: build-test-repin-references

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Markdown references in the private HolyArrs code skill, Go and Svelte 5 source read only |
| **Framework** | sk-doc skill package with the sk-code hub |
| **Storage** | Files under `fork/sk-code--holyarrs` reached through `.skilled/skills/local-sk-code--holyarrs` |
| **Testing** | Skill contract check, private surface probes and `rg` checks |

### Overview
Create 8 reference files under `fork/sk-code--holyarrs/references` and route the common prompts to them from `ROUTER.md`. Each rule names the HolyArrs source by file and line, gives the exact command, the folder it runs from and the expected result. This phase edits no file of HolyArrs and adds no table, route or screen.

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
- [ ] `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Other: cited markdown reference pack

### Key Components
- **Source tags**: Every citation in these files uses the exact form `[SOURCE: <path>:<line>]` or `[SOURCE: <path>:<line>-<line>]`, with the full path from the root of the repository. A short path such as `allow.go:13-41` is not enough, because the checker of phase 010 reads only the tags and fails a file that has none.
- **`references/build-and-run.md`**: `make ui`, `make build`, `npm --prefix app/frontend run build`, `npm --prefix app/frontend run dev`, `./bin/holyarrs -config ./config`, port 6262, `-addr`, `-config`, and `HOLYARRS_FLAGS`. It records the path with a space failure in `app/frontend/scripts/precompress.mjs:10` and `app/frontend/scripts/server-words.mjs:13` and tells the builder to use a path without spaces until repaired.
- **`references/testing.md`**: `go build ./...`, `go vet ./...`, `make test` with its 25 minute limit, `go test -tags structure ./app/backend/tools/structurecheck`, `npm --prefix app/frontend run check`, `lint`, `test`, `e2e -- --project=<area>`, `npm --prefix app/frontend run test:e2e:phone-audit` and the one-time `npx --prefix app/frontend playwright install chromium`. It says CI does not run the structure tests or the web checks, the web build must come before Go tests that serve it, and a plain `go test ./...` also runs `tools/structurecheck` because no file there has a build tag.
- **`references/structure-checks.md`**: the layer map and core rows in `app/backend/tools/structurecheck/allow.go`, the 800 line file cap, the 25 file core package cap, banned package names, comment rules, `TestSQLOnlyInStore`, `TestTableOwnership`, `TestSQLAllowlistShrinks`, `TestNoBannedWords`, `TestMigrationsUnchanged`, `TestRouteTableUnchanged`, `TestHeaderAndJSONLiteralsUnchanged`, and the snapshot files `baseline-migrations.txt` (250 lines), `route-table.txt` (920 lines), `json-keys.txt`, `header-literals.txt` and `sql-outside-store.txt`.
- **`references/browser-tests.md`**: `app/frontend/playwright.config.ts` with explicit `testMatch` projects, `setup` first-run project, workers 1, retries 0, `app/tests/setups/server.mjs` on port 18741, `urlbase-server.mjs` behind port 18735, fakes under `app/tests/fakes`, `phone-audit.config.ts` on port 18797, `app/tests/whole-app/phone-audit.spec.ts` pages and `notAudited`, helpers `owner`, `signIn`, `axe` and `noSidewaysScroll`, and the rule never to call a real outside service.
- **`references/generated-files.md`**: `app/frontend/dist` from `npm --prefix app/frontend run build`, `app/frontend/static/vendor/hls-<version>.min.js` from `scripts/vendor-hls.mjs`, `lang-out/*` and `src/lib/core/i18n/packs/fit.json` from `scripts/pack-lang.mjs`, `src/lib/core/i18n/messages/en/server-lines.json` from `node scripts/server-words.mjs` with `--check`, `openapi.json` from `go generate ./app/backend/cmd/holyarrs` (summaries and answers of a new route are written by hand), `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` from `go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -update`, `docs/dev/api-routes.md` from `go run ./app/backend/tools/apidoc`, snapshots from `go test -tags structure ./app/backend/tools/structurecheck -update -run <TestName>`, and `.svelte-kit` from `svelte-kit sync` inside `npm --prefix app/frontend run check`.
- **`references/backend-repin-and-release-move.md`**: the backend files to reopen after a move, the migration rule from `specs/context/decisions/shared-decisions.md`: our files are `migrations/fork/<next>_<name>.sql`, `<next>` is the first free number in that folder when the phase is built, only `0001` is fixed, and they never stand in `migrations/main`, the regeneration commands for route, route group and migration snapshots, and the `TestOpenAPIGenerated` error text that names `go generate ./cmd/holyarrs` while the repo root command is `go generate ./app/backend/cmd/holyarrs`.
- **`references/repin-and-release-moves.md`**: `fork/repin.sh` on branch `sofa-time`, `HOLYARRS_FORK`, `status`, `undo`, refs `refs/repin/before` and `refs/repin/after`, refusal when not on the branch, dirty or not a descendant, abort and restore on conflict at lines 41 to 46, the hand command `git rebase --onto <new> <old> sofa-time` at line 45, the rule never to push and the AGPL-3.0 rule from `fork/README.md:24`. It says that the script fetches from a remote named `upstream` for every command except `undo` (`repin.sh:20`), that the fork has the remote `upstream` only for fetching, with pushing switched off, that a work copy without it says so and stops, and that the migration line in `fork/README.md` does not apply to our own series.
- **`references/private-surface-setup.md`**: the `local-*` skill folder `fork/sk-code--holyarrs`, the local, never committed link `.skilled/skills/local-sk-code--holyarrs`, `SPECKIT_PRIVATE_SKILL_ROOTS` for a symlink target outside `.skilled/skills/`, `graph-metadata.json` with `family: sk-code` and top-level `surface_detection` with `role: specific`, a non-blank `label` and at least one marker array, the folder `fork/` in the one repository, which has no repository of its own, and the skill's own checks `detect-workspace-surface.cjs` and `check-file-labels.cjs`. It says that no `--fix` script, hub guard or leaf manifest is run, because `.skilled` is ignored by git and a `--fix` there drops files for good. It cites `[SOURCE: app/frontend/package.json:1]` for the file label row.
- **`ROUTER.md`**: version `1.0.3.0`. Intent `BUILD_TEST` maps to build, testing, structure, browser test and generated files references, `REPIN` to the two release move references and `PRIVATE_SURFACE` to the setup reference.
- **`changelog/v0.1.3.0.md`**: short record of the phase additions.

### Data Flow
A builder prompt enters `ROUTER.md`, which points to one reference file. The reference gives the source file, as a path from the root of the repository, and the line, the exact command and the expected result. Phase 010 later checks every citation path and line range with `scripts/check-citations.cjs`.
<!-- /ANCHOR:architecture -->


---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the phase 002 scaffold and the source line numbers. Implementation writes the 8 reference files, edits `ROUTER.md` and adds the changelog entry. Verification runs the skill contract check, the private surface probes and the required `rg` checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

The source tag check from `../phases.json` must also pass: `rg --files-without-match '\[SOURCE: .+:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/*.md`. It prints no lines.

Run these commands from the repository root. The symlink `.skilled/skills/local-sk-code--holyarrs` must point at `fork/sk-code--holyarrs`.

Tables added: none. Route methods: none. Request and answer fields: none. Permission, scope, part owner and Kid rule: none. Component names: none. Message files: none. This phase writes references only.

1. `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok` and exits 0.
2. `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` prints `HOLYARRS` and `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs .` exits 0 with `HOLYARRS`.
3. `rg -n -- "-tags structure|make test|precompress|phone-audit|repin.sh" .skilled/skills/local-sk-code--holyarrs/references/*.md` finds all five terms in the reference files.

No upstream file is edited by this phase, so no upstream generated file changes. The references name the upstream files that a future feature change may edit, such as `app/backend/tools/structurecheck/allow.go`, `app/backend/tools/structurecheck/testdata/baseline-migrations.txt`, `route-table.txt`, `json-keys.txt`, `header-literals.txt`, `app/backend/cmd/holyarrs/openapi.json`, `docs/dev/api-routes.md` and `app/frontend/src/lib/core/i18n/messages/en/server-lines.json`. On a move to a newer release, a conflict in one of those files is solved by regenerating it with its command above, never by hand-merging generated output. `fork/repin.sh` aborts and restores the old state on conflict. The hand path is `git rebase --onto <new> <old> sofa-time` followed by regeneration and `make test`, the structure tests and the web checks.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- `specs/001-holyarrs-code-skill/002-scaffold-surface-detection` for the skill root, `ROUTER.md`, `changelog/` and the `.skilled/skills/local-sk-code--holyarrs` link.
- `specs/001-holyarrs-code-skill/003-backend-references` and `specs/001-holyarrs-code-skill/004-frontend-references` for the earlier cited references.
- `specs/002-holyarrs-design-system` for the separate design system docs. This phase does not edit them.
- `bash`, `node`, `python3`, `go` and `rg` as the tools that run the Verify lines.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a new reference states a command or line that fails a Verify line or the skill contract check. Revert the phase commit with `git revert <commit>`. That removes the 8 reference files and `changelog/v0.1.3.0.md` and restores `ROUTER.md`. No app file and no database changes exist in this phase, so no data rollback is needed.
<!-- /ANCHOR:rollback -->

---

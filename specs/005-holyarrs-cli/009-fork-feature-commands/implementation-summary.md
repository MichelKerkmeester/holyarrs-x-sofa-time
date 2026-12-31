---
title: "Implementation Summary"
description: "Phase 9: fork-feature-commands. The recipe, the mark, the missing route answer and one worked example are built and checked."
trigger_phrases:
  - "fork feature commands implementation summary"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 009-fork-feature-commands |
| **Completed** | Built and checked. All seven completion criteria pass |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

A feature of the fork now has one written way to bring its routes and short commands to the CLI and its skill. A marked command checks the route list of the server before it sends anything. A server without the route gets a clear answer and exit 5. One worked example on invented routes shows the pattern. Only the tests build it.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `fork/holyarrs-cli/commandroutes.go` | Modify | Adds the `feature` field to `commandRoute`. Adds `featureRows` and `missingFeatureRoute` helpers |
| `fork/holyarrs-cli/main.go` | Modify | `run()` checks marked rows against the route list before dispatch. A missing route ends with exit 5 |
| `fork/holyarrs-cli/standin_test.go` | Modify | Adds `withExample` flag and `newStandinWithExample` for a server with and without the invented routes |
| `fork/holyarrs-cli/example_feature_test.go` | Create | The worked example. One command on `GET /api/v1/my/example`, built by the tests only |
| `fork/holyarrs-cli/features_test.go` | Create | The `featureCases` table that later phases extend. `TestFeatureCases` and `TestFeatureMissing` |
| `sk-cli--holyarrs/references/add-feature-commands.md` | Create | The recipe. Nine steps from the place line to the playbook scenario |
| `sk-cli--holyarrs/references/release-and-features.md` | Modify | Points to the recipe |
| `sk-cli--holyarrs/ROUTER.md` | Modify | Routes the words of the recipe to it through the RELEASE intent |

### The Mark

A row in `commandRoutes` carries a `feature` field. An empty field means a route of the release. A filled field means a fork route. The program reads the marked rows of a command in `run()` before the dispatch. It loads the route list of the server and checks each marked route. A missing route prints `This server does not have <feature>. It comes with our fork.` and ends with exit 5. Nothing is sent.

### The Worked Example

`example_feature_test.go` holds one command on the invented route `GET /api/v1/my/example`. The stand-in serves it only when `newStandinWithExample` builds it. `TestExampleFeature` runs the command against a server with the route (it works) and against one without (exit 5, nothing sent).

### The Recipe

`add-feature-commands.md` names nine steps. Each step names the file it changes and the check that proves it. The recipe also covers a phase that only adds fields to an answer (shared decision 136). It says that a feature adds its catalog entry and its playbook scenario too.

<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:checks-run -->
## Checks Run

All commands run from the root of the repository.

| Check | Result |
|-------|--------|
| `go build ./...` in `fork/holyarrs-cli` | Pass |
| `go vet ./...` in `fork/holyarrs-cli` | Pass |
| `go test ./... -count=1` in `fork/holyarrs-cli` | Pass |
| `bash fork/holyarrs-cli/check-release.sh` | Pass |
| `bash sk-cli--holyarrs/scripts/check-names.sh` | Pass |
| All seven completion criteria in `goal.md` | Pass |

<!-- /ANCHOR:checks-run -->

---

<!-- ANCHOR:deviations -->
## Deviations and Findings

| Item | Note |
|------|------|
| Pre-existing check-names.sh failures | Two paths failed before this phase: `.skilled/skills/local-sk-cli--holyarrs` (a local symlink) and `fork/holyarrs-cli/dist/holyarrs-cli` (a gitignored build artifact). Both are mentioned in skill files that predate this phase. The symlink was created with `node sk-cli--holyarrs/scripts/link.cjs`. The binary was built with `go build -o dist/holyarrs-cli .`. Another worker repairs `check-names.sh` at the same time |
| No real feature command | The `commandRoutes` table has no marked rows yet. The first feature phase adds them |
| Example command not in main switch | The worked example lives in a test file. It is called directly by its test, not through `run()`. Real feature commands go in the main switch and get the check automatically |

<!-- /ANCHOR:deviations -->

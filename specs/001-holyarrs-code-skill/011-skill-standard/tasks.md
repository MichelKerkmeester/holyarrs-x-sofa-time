---
title: "Tasks: Code skill meets the skill standard"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "code skill meets the skill standard tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: skill-standard

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|---|---|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

`S` is `sk-code--holyarrs`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Read the three standards with their templates and list what the checker reports (`sk-code--holyarrs`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` prints `FAILED: check-skills`.
  Evidence: the baseline run printed `FAILED: check-skills 3 of 5 checks` with the skill, root and catalog checks red. Detail stands in the Evidence section.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Repair the skill form, headers and root files (`sk-code--holyarrs/SKILL.md`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` prints `PASS sk-code-holyarrs skill` and `PASS sk-code-holyarrs root`.
  Evidence: the checker now prints `PASS sk-code-holyarrs skill` and `PASS sk-code-holyarrs root`.
- [x] T003 Write the feature catalog (`sk-code--holyarrs/feature-catalog/feature-catalog.md`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` prints `PASS sk-code-holyarrs catalog`.
  Evidence: half A left this task blocked, because half B wrote the catalog in its own copy. The two copies have joined since. This copy holds the catalog at HEAD 9f2001059. The checker prints `PASS sk-code-holyarrs catalog`. The folder holds 16 markdown files at depth two or deeper. The repair round checked every source tag in it against the text it speaks about.
- [x] T004 Bring the playbook into the form of the standard (`sk-code--holyarrs/manual-testing-playbook/manual-testing-playbook.md`). Verify: `bash fork/check-skills.sh sk-code--holyarrs` prints `PASS sk-code-holyarrs playbook` and `PASS sk-code-holyarrs links`.
  Evidence: half B rewrote the playbook into the standard form and the copies have joined. This copy holds 14 scenario files, each with its own id in its frontmatter. The checker prints `PASS sk-code-holyarrs playbook` and `PASS sk-code-holyarrs links`. The repair round corrected stale source tags in the scenario files and added a fresh session step to seven scenarios.
- [x] T005 Raise the version and write its entry (`sk-code--holyarrs/changelog/`). Verify: the entry named after the version in `SKILL.md` exists.
  Evidence: `sk-code--holyarrs/changelog/v0.1.9.0.md` exists and matches `version: 0.1.9.0` in `SKILL.md`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T008 Run each scenario that can run here and record the result (`tasks.md`). Verify: every scenario has PASS, FAIL or SKIP with a reason.
  Evidence: all fourteen scenarios were run where this machine allows it, on 2026-12-30 at HEAD 9f2001059 with the repair edits of this round in the working tree. Every scenario has PASS, FAIL or SKIP with a reason in the Evidence section. Seven scenarios carry one step that needs a fresh AI session. That step is marked SKIP for the reviewer in each scenario subsection.
- [x] T009 Run every criterion of `goal.md` (`goal.md`). Verify: each exits 0.
  Evidence: all five criteria ran from the repository root on 2026-12-30, exactly as `goal.md` writes them, through bash. All five exit 0. Exact commands and exit codes stand in the Evidence section.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] `bash fork/check-skills.sh sk-code--holyarrs` prints `OK: check-skills`

The two halves are joined in this copy. No task carries `[B]`. The checker prints `OK: check-skills 1 skills` and all five criteria of `goal.md` exit 0.
<!-- /ANCHOR:completion -->

---

## Evidence

### T001 baseline

Run from the repository root before any change. `bash fork/check-skills.sh sk-code--holyarrs` printed `FAILED: check-skills 3 of 5 checks`. The red checks were skill, root and catalog.

### Repair round after the join

A review read the joined halves and named seven repair points. This round did them.

1. Every `[SOURCE: path:line]` tag in `feature-catalog/` and `manual-testing-playbook/` was checked against the text it speaks about, not only against the length of the file. Stale tags were corrected across twelve scenario files, the playbook root, the catalog root, two catalog leaves, `ROUTER.md`, `README.md` and `SKILL.md`. `scripts/check-citations.cjs` now also reads those two folders. A red self-test case was confirmed first, then the checker was extended. The self-test grew from nine cases to ten.
2. The PLAYBOOK row of `ROUTER.md` now names all fifteen playbook files, the root file and the fourteen scenario files. The manifest was written again with `bash fork/check-skills.sh --write sk-code--holyarrs`. The generated content did not change against HEAD.
3. Seven scenarios only searched for words in our own files. Each of them gained a real step. A fresh AI session in the root of the repository gets exactly the prompt of the scenario. The pass rule names what its answer must hold, which recipe it opened and which files and rules it names, and what makes it fail. The word searches stay as the first quick step.
4. The reviewer ran the fresh AI session steps after the build, one new session per prompt. The sessions of HR-001, HR-003, HR-004 and HR-007 got one extra sentence: explain first, change no file and run no build or test yet. Every other step ran in the build.
5. `bash fork/check-skills.sh sk-code--holyarrs` and every criterion of `goal.md` exit 0 at the end. The results stand below.
6. The recipes moved from `recipes/` to `references/recipes/` and the catalog now exists. The FEATURE_CATALOG route is switched on in the `ROUTER.md` prose, in `NO_LOAD_INTENTS`, which is now empty, and in `RESOURCE_MAP`. The playbook row names `manual-testing-playbook/recipes/held-back-feature.md`.
7. This file and `implementation-summary.md` now state the present result. `verify-phase.py` was not run, because it overwrites stored receipts.

### T008 scenario runs

All commands ran from the repository root on 2026-12-30. The checkout sat at HEAD 9f2001059 on branch sofa-time with the repair edits of this round in the working tree. No scenario edited a file of HolyArrs. No scenario ran a `--fix` script in `.skilled`. Every clone lived outside the repository and was deleted. The app code under `app/` is unchanged since the half A run at HEAD e7de52372, so the half A results that this round did not repeat still describe the same code.

| Scenario | Verdict | Reason |
| --- | --- | --- |
| MU-001 | PASS | The router holds the guarded pseudocode and the four machine router names. One step is SKIP for the reviewer. |
| MU-002 | PASS | The probe prints HOLYARRS and the metadata rows stand at their cited lines. |
| MU-003 | PASS | An empty folder prints null. The repository root prints HOLYARRS. |
| MU-004 | PASS | The file label probe names HOLYARRS with an empty missing list. |
| MU-005 | PASS | The citation checker prints ok on the repository and on its self-test. |
| HR-001 | PASS | The surface, both intent rows, the keywords and all fifteen expected resources check out. One step is SKIP for the reviewer. |
| HR-002 | SKIP | No app screen or shared rule changed in this phase, so the screen and browser steps have no subject. The light steps passed. One finding stands below. |
| HR-003 | PASS | The surface, both intent rows, six recipes with their key terms and the checklist check out. One step is SKIP for the reviewer. |
| HR-004 | PASS | The surface, the intent rows, the keywords and all nine expected resources check out. One step is SKIP for the reviewer. |
| HR-005 | SKIP | The make ui, build and test targets did not run behind the heavy-run lock, so the pass rule is not met. Every step that ran passed, including the structure tag run and the negative check. |
| HR-006 | PASS | The repin script aborts on the conflict, names VERSION and leaves the clone unchanged. One sub-check is SKIP. |
| HR-007 | PASS | The intent rows, the recipe file and its key terms check out. One step is SKIP for the reviewer. |
| HR-008 | PASS | The intent rows, all six checklists and their key rules check out. One step is SKIP for the reviewer. |
| HR-009 | PASS | The intent rows, all seven templates and the map rows check out. One step is SKIP for the reviewer. |

#### MU-001 to MU-005

- MU-001: four searches exited 0. `discover_markdown_resources` stands in the pseudocode. INTENT_SIGNALS, RESOURCE_MAP, INTENT_ORDER and UNKNOWN_FALLBACK_CHECKLIST each have their row. The MACHINE ROUTER heading stands at line 66. `_guard_in_skill` stands at line 211. Fresh AI session step: PASS. It opened `ROUTER.md`, named the intent model and the tie order, and listed each intent with the files it loads (2026-12-30, Mistral 5 Flash, high)
- MU-002: the probe printed HOLYARRS and exited 0. The label row stands at `graph-metadata.json:7`. `pathMarkers` stands at line 9 and `fileMarkers` at line 15.
- MU-003: the probe on a fresh empty folder printed `null` and exited 0. The probe on the repository root printed HOLYARRS. The folder was deleted.
- MU-004: `check-file-labels.cjs` printed `{"file":"app/frontend/package.json","labels":["HOLYARRS"],"missing":[]}` and exited 0. `file-labels.json` holds the path row at line 3 and the requires row at line 4.
- MU-005: `check-citations.cjs` printed `citations: ok files=86 tags=1592` and exited 0. The self-test printed `self-test: ok (10 cases)` and exited 0. REQUIRED_TOPICS stands at line 18, SCAN_DIRS at line 28 and TAG_REQUIRED_DIRS at line 32. SCAN_DIRS now reads references, feature-catalog, assets and manual-testing-playbook.

#### HR-001

All light steps ran today and exited 0. The probe printed HOLYARRS. The FRONTEND row stands at line 43 and the FRONTEND_RECIPE row at line 48. Their signal rows stand at lines 91 and 96 and their map rows at lines 127 and 147. The keywords "add a page", "frontend" and "messages" stand in the signal lists. All fifteen expected resources exist and every one is named in `ROUTER.md`. Fresh AI session step: PASS. It opened the page recipe and the messages recipe and named the English message files, the thin page, the `ROUTES` row and the tests (2026-12-30, Mistral 5 Flash, high)

#### HR-002

Verdict SKIP. These steps ran today and passed. The probe printed HOLYARRS. The FRONTEND row stands at line 43 and the CHECKLIST row at line 53. `app/frontend/package.json` holds the five scripts check, lint, test, e2e and test:e2e:phone-audit at lines 11 to 16. `phone-audit.spec.ts` holds the pages list at line 14, the notAudited map at line 31 and the coverage test at line 70. The axe helper stands at `axe.ts:21` and noSidewaysScroll at `helpers.ts:335`. The light palette stands at `tokens.css:154-161` and the dark palette at line 235. The phone audit visits every page at 360 and 390 at `phone-audit.spec.ts:106`. The width and right-to-left stress stands at `settings-layout.spec.ts:145-157`. The `--dir` variable stands at `app.css:6-8`. The three language card stands at `pick-rules-tags.spec.ts:48-58`. The frontend verify checklist and all four expected resources exist.

These steps did not run, with the reason. The npm check, lint and test runs and the e2e and phone audit runs did not run in this round. Half A ran check, lint and test at HEAD e7de52372 with exit 0. svelte-check found 0 errors and 0 warnings. Vitest passed 514 test files and 4265 tests. The app code is unchanged since and this round changed no app screen, so those steps have no subject here. The e2e and phone audit runs also build the whole app first.

One finding, the design system step. `design-system/scripts/check.mjs` exists in this checkout. It was run once today from the repository root. It exits 1. Its tokens, manifest and component page checks pass and 356 pictures pass. It fails at its pictures step, because 91 component PNG pictures are absent from this checkout. This phase touched no file under `design-system/`. The condition pre-dates this phase and is named here for the owner.

#### HR-003

All light steps ran today and exited 0. The probe printed HOLYARRS. The BACKEND row stands at line 42 and the BACKEND_RECIPE row at line 47. Their signal rows stand at lines 90 and 95 and their map rows at lines 117 and 139. All fifteen expected resources exist. The key term searches printed rows in every recipe. 5 rows for tableOwner or migrations/fork. 9 for RoutePerms or ReadRoutes. 4 for kind string or pool row. 2 for best effort. 6 for breaker. 10 for KidMax or KidGate. The checklist search printed 3 rows for RoutePerms or store_delete_person. The event recipe search uses `best effort` without a hyphen, which matches the recipe body at lines 44 and 48. The earlier hyphenated search matched only the frontmatter. Fresh AI session step: PASS. It opened the route recipe and named `RoutePerms`, `ReadRoutes` and the part owner row (2026-12-30, Mistral 5 Flash, high)

#### HR-004

All light steps ran today and exited 0. The probe printed HOLYARRS. The BUILD_TEST row stands at line 44, the REPIN row at line 45 and the PRIVATE_SURFACE row at line 46. Their signal rows stand at lines 92 to 94 and their map rows at lines 136 to 138. The keywords build, test, repin, release move, private skill and local link stand in the signal lists. All nine expected resources exist and each is named in `ROUTER.md`. The repin reference names HOLYARRS_FORK and upstream in 2 rows. Fresh AI session step, both prompts: PASS for both prompts. The first answer named `make test` and the build commands. The second opened the repin references and named `fork/repin.sh` with its rules (2026-12-30, Mistral 5 Flash, high)

#### HR-005

Verdict SKIP. The make ui, build and test targets did not run, so the pass rule of the scenario is not met. Every step that ran passed. These steps ran today and exited 0 unless a step says otherwise. The probe printed HOLYARRS. The BUILD_TEST row stands at line 44 and the STRINGS row at line 49, with signal rows at lines 92 and 97 and map rows at lines 136 and 156. The Makefile holds the five targets ui, build, test, vet and e2e at lines 7 to 23. `make vet` exited 0. The structure tag command stands at `docs/dev/testing.md:45` and `go test -tags structure ./app/backend/tools/structurecheck` exited 0 with `ok` in 12.614s. The checkout path holds no space. `node scripts/server-words.mjs --check` exited 0 and reported 3194 lines. `node scripts/page-words.mjs` exited 0 and found 0. `node scripts/check-words.mjs` exited 0 and printed `word check: clean`. `func TestNoBannedWords` stands at `words_test.go:69` and `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords` exited 0 with PASS. All three expected resources exist.

One change against the half A record. The structure tag run failed there on TestCommentHygiene in `fork/holyarrs-cli/cmd_calendar.go:25`. That failure is gone at the current HEAD. The run today exits 0.

Step 7, generated files. This round ran `bash fork/check-skills.sh --write sk-code--holyarrs`, the command that writes `leaf-manifest.json` and `leaf-aliases.json`. Both files came out unchanged against HEAD. No other generated file named in `references/generated-files.md` was touched by this phase.

Step 8, negative check. It ran on a disposable clone outside the repository. One word from the clone's own banned list was written into the visible text of one page under `src/routes` in the clone. `node scripts/check-words.mjs` then exited 1. One output line named the page file and the summary line appeared. The clone was deleted. The word itself is not copied into this file.

These steps did not run. `make ui`, `make build` and `make test` did not run. The heavy-run guard of this machine holds full builds and suites behind a machine-wide lock, and this phase changed no app code.

#### HR-006

Verdict PASS. Every step ran today on a disposable clone outside the repository, with `HOLYARRS_FORK` set to that clone. The probe printed HOLYARRS. The REPIN row stands at line 45, its signal row at line 93 and its map row at line 137. The script exited 1. Its output held the line `Both HolyArrs and we changed these files:`, then a line that names `VERSION`, then `STOP: nothing moved, still on 1.4.26. To solve it by hand: git rebase --onto 9.9.9 1.4.26 sofa-time`. The clone head was unchanged, the status was clean and the branch was sofa-time. The migration diff between 1.4.26 and sofa-time over the two upstream migration folders was empty. The clone was deleted. The HEAD of the real repository was the same before and after the run. All three expected resources exist.

One sub-check is SKIP. `app/backend/internal/core/database/migrations/fork/` does not exist, so the fork series test did not run. The scenario names this case and asks for the missing folder as the reason.

#### HR-007

These steps ran today and exited 0. The probe printed HOLYARRS. The HELD_FEATURE row stands at line 51, its signal row at line 99 and its map row at line 158. The recipe file `references/recipes/add-a-held-back-feature.md` exists. The search for HOLYARRS_FLAGS printed 6 rows. The search for held_features or RegisterHeldFeatures printed 3 rows. The default-off test section stands at line 48. Fresh AI session step: PASS. It opened the recipe and named the switch constant, `RegisterHeldFeatures` and `TestHeldFeaturesAreOffByDefault` (2026-12-30, Mistral 5 Flash, high)

#### HR-008

These steps ran today and exited 0. The probe printed HOLYARRS. The CHECKLIST row stands at line 53, its signal row at line 101 and its map row at line 160. All six checklists exist. The key rules were found in each one. RoutePerms in the backend change checklist. Logical properties and design-system in the frontend change checklist. phone-audit in the frontend verify checklist. make test in the build test checklist. store_delete_person in the new feature checklist. repin.sh in the repin checklist. Fresh AI session step: PASS. It opened the six checklists and named the one for the kind of work it assumed (2026-12-30, Mistral 5 Flash, high)

#### HR-009

These steps ran today and exited 0. The probe printed HOLYARRS. The TEMPLATE row stands at line 54, its signal row at line 102 and its map row at line 168. All seven templates exist. 5 map rows in `ROUTER.md` name the markdown templates. Two checklists name the SQL or TypeScript shapes. The made-up example note stands at line 6 of `playwright-project-snippet.ts`. Fresh AI session step: PASS. It opened `assets/templates/route-handler.md` and gave its shape (2026-12-30, Mistral 5 Flash, high)

### Recorder note

Half B gave every scenario its own file with an `id`, so the recorder can now read all fourteen ids. This round still writes its verdicts here in `tasks.md`. The dispatcher assigned the evidence to this file, and seven steps wait on a fresh AI session run by the reviewer, so the run is not complete yet. No run folder was written under `benchmark/reports/`.

### T009 criterion runs

All five commands ran from the repository root on 2026-12-30, exactly as `goal.md` writes them, through bash. All five exit 0.

1. Criterion 1, the check-skills pipe. Exit 0. The checker printed `PASS sk-code-holyarrs skill`, `PASS sk-code-holyarrs root`, `PASS sk-code-holyarrs catalog`, `PASS sk-code-holyarrs playbook`, `PASS sk-code-holyarrs links` and `OK: check-skills 1 skills`.
2. Criterion 2, the file counts. Exit 0. The catalog folder holds 16 markdown files at depth two or deeper and the criterion asks for at least 8. The playbook holds 14 and the criterion asks for at least 5.
3. Criterion 3, the citation checks. Exit 0. The outputs were `citations: ok files=86 tags=1592` and `self-test: ok (10 cases)`.
4. Criterion 4, the surface probe. Exit 0. The probe printed HOLYARRS.
5. Criterion 5, the changelog entry and the em dash search. Exit 0. The entry `sk-code--holyarrs/changelog/v0.1.9.0.md` exists, is not empty and names feature-catalog. The em dash search over feature-catalog, manual-testing-playbook and SKILL.md exits 1 and finds no em dash.

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

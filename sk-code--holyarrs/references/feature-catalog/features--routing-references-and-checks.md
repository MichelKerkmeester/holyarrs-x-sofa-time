---
title: "sk-code-holyarrs: Routing references and checks"
description: "Feature catalog for routing, reference library and checks."
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "Intent routing and resource selection"
  - "holyarrs skill intent routing"
  - "ROUTER.md resource map"
  - "HOLYARRS surface detection"
  - "holyarrs workspace probe"
  - "detect-workspace-surface.cjs"
  - "File label regression probe"
  - "holyarrs file label probe"
  - "check-file-labels.cjs"
  - "Backend reference set"
  - "holyarrs backend references"
  - "BACKEND intent resources"
  - "Frontend reference set"
  - "holyarrs frontend references"
  - "FRONTEND intent resources"
  - "Build and test reference set"
  - "holyarrs build test references"
  - "BUILD_TEST intent resources"
  - "Repin and setup reference set"
  - "holyarrs repin references"
  - "private surface setup reference"
  - "Citation and wording checks"
  - "holyarrs citation checker"
  - "check-citations.cjs self-test"
  - "Change checklists"
  - "holyarrs change checklists"
  - "CHECKLIST intent resources"
---

# sk-code-holyarrs: Routing references and checks

[All features](feature-catalog.md) · [Intent routing and resource selection](#intent-routing-and-resource-selection) · [HOLYARRS surface detection](#holyarrs-surface-detection) · [File label regression probe](#file-label-regression-probe) · [Backend reference set](#backend-reference-set) · [Frontend reference set](#frontend-reference-set) · [Build and test reference set](#build-and-test-reference-set) · [Repin and setup reference set](#repin-and-setup-reference-set) · [Citation and wording checks](#citation-and-wording-checks) · [Change checklists](#change-checklists)

---

## Intent routing and resource selection

Use this to find which files the skill loads for your request. ROUTER.md is the only routing map of this skill.

### How it works

- ROUTER.md holds the intent model in prose and one machine-readable projection under the MACHINE ROUTER heading.
- INTENT_SIGNALS gives every intent a weight and its keywords.
- Recipe intents weigh 3 and reference intents weigh 1, so a request that names one job selects the recipe.
- INTENT_ORDER breaks ties, with the specific intents first.
- RESOURCE_MAP lists the files each intent loads, and no resource loads before an intent selects it.
- The general intents load the contract through ROOT_RESOURCES, which names SKILL.md.
- The inventory comes from the markdown files under the skill root.
- SKILL.md keeps the short routing prose and points here.

### Limits

- The pseudocode guards every load. The guard resolves each path inside the skill root and refuses anything that is not markdown, so the SQL and TypeScript templates are not routable and the checklist that uses them names them.
- A request that fires no intent returns UNKNOWN_FALLBACK with its three-point checklist, never a silent default and never an empty result.
- Every path in the map stays inside the skill folder.

### Source

| File | Type | Role |
|---|---|---|
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | Intent model, INTENT_SIGNALS, RESOURCE_MAP, INTENT_ORDER and the guarded machine router |
| [`SKILL.md`](../../SKILL.md) | Document | Contract that every general intent loads through ROOT_RESOURCES |
| [`graph-metadata.json`](../../graph-metadata.json) | Config | Advisor identity, surface markers and intent signals |
| [`../manual-testing-playbook/surface/routing-map.md`](../../manual-testing-playbook/surface/routing-map.md) | Playbook | Scenario MU-001 proves the routing map and its guarded pseudocode exist |
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Playbook | Scenario HR-001 tries the FRONTEND and FRONTEND_RECIPE intent rows |
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Playbook | Scenario HR-003 tries the BACKEND and BACKEND_RECIPE intent rows |
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Playbook | Scenario HR-004 tries the BUILD_TEST and REPIN intent rows |
| `fork/check-skills.sh` | Test | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [HOLYARRS surface detection](#holyarrs-surface-detection) - The probe that decides whether the HOLYARRS surface matches at all
- [File label regression probe](#file-label-regression-probe) - The probe that guards the labels of named files

---

## HOLYARRS surface detection

Use this to know whether a workspace is a HolyArrs project. The probe prints HOLYARRS or null.

### How it works

- The workspace probe reads the surface_detection markers in graph-metadata.json and prints HOLYARRS when the project holds a marked path or file, and null when it holds none.
- The probe takes one project directory and reads only its own metadata.
- A path marker names a folder or file under the project directory, and a file marker names a file directly in it.
- The markers stand in the surface_detection block of graph-metadata.json: the fork repin script, the structure check folder, the structure graph source, the English message folder, and the two file markers.
- When any marker hits, the probe prints the label HOLYARRS. When none hits, it prints null.
- The shared sk-code hub reads this label ahead of its own fallback, so a HolyArrs workspace routes to this surface and another workspace does not.

### Limits

- The probe refuses to run when the caller named no SKILLED_ROOT, because the hub contract names the workspace root there.
- It exits with a usage error when the argument is not a project directory.
- It reads no plugin and no file text, so a match needs only the marked paths to exist.
- Content markers are declared in the metadata but the probe does not read file text.

### Source

| File | Type | Role |
|---|---|---|
| [`scripts/detect-workspace-surface.cjs`](../../scripts/detect-workspace-surface.cjs) | Code | Workspace probe that prints the surface label or null |
| [`graph-metadata.json`](../../graph-metadata.json) | Config | surface_detection block with label, role, path markers, file markers and content markers |
| [`SKILL.md`](../../SKILL.md) | Document | Contract that names the probe and the detection flow |
| [`../manual-testing-playbook/surface/workspace-detection.md`](../../manual-testing-playbook/surface/workspace-detection.md) | Playbook | Scenario MU-002 proves the repository detects as HOLYARRS |
| [`../manual-testing-playbook/surface/empty-folder-detection.md`](../../manual-testing-playbook/surface/empty-folder-detection.md) | Playbook | Scenario MU-003 proves an empty folder detects as null |
| `fork/check-skills.sh` | Test | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [Intent routing and resource selection](#intent-routing-and-resource-selection) - The intent map the surface routes into
- [File label regression probe](#file-label-regression-probe) - The companion probe for file labels

---

## File label regression probe

Use this to guard the labels of named files. The probe prints one JSON line per file.

### How it works

- The file label probe checks the files named in the fileLabels block of graph-metadata.json and prints one JSON line per file with its labels and its missing list.
- The probe reads the fileLabels list from graph-metadata.json. Each entry names a repository file and the labels it requires.
- The probe loads the per-file matcher of the shared sk-code quality scripts, decides the surface of the project from the same surface_detection block the workspace probe reads, and prints one JSON line per named file.
- The line carries the file path, the labels the matcher found, and the missing list.
- Today the block names app/frontend/package.json with the required label HOLYARRS.
- The block guards files whose labels must not drift.

### Limits

- The probe refuses to run when the caller named no SKILLED_ROOT, and it stops with a skip when the shared per-file matcher is absent.
- The probe fails when a required label is missing from a named file. A named file whose required label is missing lands in the missing list, so the regression shows in the output instead of passing silently.

### Source

| File | Type | Role |
|---|---|---|
| [`scripts/check-file-labels.cjs`](../../scripts/check-file-labels.cjs) | Code | File label regression probe that prints one JSON line per named file |
| [`graph-metadata.json`](../../graph-metadata.json) | Config | fileLabels block naming the guarded files and their required labels |
| [`../manual-testing-playbook/surface/file-label-regression.md`](../../manual-testing-playbook/surface/file-label-regression.md) | Playbook | Scenario MU-004 proves the label regression holds for app/frontend/package.json |
| `fork/check-skills.sh` | Test | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [HOLYARRS surface detection](#holyarrs-surface-detection) - The workspace probe that shares the detection metadata
- [Intent routing and resource selection](#intent-routing-and-resource-selection) - The intent map the probes feed

---

## Backend reference set

Use this for the backend rules when you change modules, store, migrations, routes, jobs, accounts, outbound calls or tests.

### How it works

- Eight reference files hold the backend rules for modules and borders, store and SQL, migrations and snapshots, routes and scopes, jobs and events, accounts and Kids, outbound calls, and tests with structure checks.
- The BACKEND intent loads all eight when a request names backend work, and the backend recipes link back to them for the rules behind their steps.
- The eight files split the backend rules by topic.
- Modules and borders says where a change belongs and how a module talks across its border.
- Store, SQL and transactions holds the data rules.
- Migrations and snapshots holds the numbered migration files and the snapshot checks.
- Routes, permissions and scopes holds the route registration, the permission rows and the scope files.
- Jobs and events holds the job kinds, the pools and the history events.
- Accounts and Kids holds the account rules and the Kid age-rating checks.
- Outbound holds the calls to outside services.
- Tests and structure checks holds the backend test rules and the structure check commands.
- The router loads these files for the BACKEND intent and the BACKEND_RECIPE intent, so a frontend request never pulls backend rules.

### Limits

- Every file carries source tags that name the repository file and the lines each rule comes from, and the citation checker fails when a tag names a missing file or a line beyond the end.

### Source

| File | Type | Role |
|---|---|---|
| [`references/backend-modules-and-borders.md`](../../sk-code-app/references/backend-modules-and-borders.md) | Document | Module borders and where a change belongs |
| [`references/backend-store-sql-and-transactions.md`](../../sk-code-app/references/backend-store-sql-and-transactions.md) | Document | Store, SQL and transaction rules |
| [`references/backend-migrations-and-snapshots.md`](../../sk-code-app/references/backend-migrations-and-snapshots.md) | Document | Numbered migrations and snapshot checks |
| [`references/backend-routes-permissions-scopes.md`](../../sk-code-app/references/backend-routes-permissions-scopes.md) | Document | Routes, permissions and scope files |
| [`references/backend-jobs-and-events.md`](../../sk-code-app/references/backend-jobs-and-events.md) | Document | Job kinds, pools and history events |
| [`references/backend-accounts-and-kids.md`](../../sk-code-app/references/backend-accounts-and-kids.md) | Document | Account rules and Kid checks |
| [`references/backend-outbound.md`](../../sk-code-app/references/backend-outbound.md) | Document | Calls to outside services |
| [`references/backend-tests-and-structure-checks.md`](../../sk-code-app/references/backend-tests-and-structure-checks.md) | Document | Backend tests and structure checks |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | BACKEND intent row that loads the eight files |
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Playbook | Scenario HR-003 proves the eight files exist and the BACKEND intent row names them |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Frontend reference set](#frontend-reference-set) - The frontend half of the reference library
- [Build and test reference set](#build-and-test-reference-set) - The build and test rules every change runs

---

## Frontend reference set

Use this for the frontend rules when you change Svelte pages, state, routes, messages, tokens or tests.

### How it works

- Seven reference files under references/frontend/ hold the frontend rules for architecture and modules, state and runes, routes and guards, messages, tokens with right-to-left and accessibility, testing, and traps after a release move.
- The FRONTEND intent loads all seven when a request names Svelte or frontend work, and the frontend recipes link back to them for the rules behind their steps.
- The seven files split the frontend rules by topic.
- Architecture and modules holds the module folders and their borders.
- State and runes holds the exported state records and the runes rules.
- Routes and guards holds the route pages, the route map and the permission guards.
- Messages holds the English message files and the translation helpers.
- Tokens, right-to-left and accessibility holds the design tokens, the logical properties and the accessibility helpers.
- Testing and checks holds the web checks and the browser test rules.
- Traps and release moves holds the traps that appear after a move to a newer release.
- The router loads these files for the FRONTEND intent and the FRONTEND_RECIPE intent.

### Limits

- Every file carries source tags that name the repository file and the lines each rule comes from, and the citation checker fails when a tag names a missing file or a line beyond the end.

### Source

| File | Type | Role |
|---|---|---|
| [`references/frontend/architecture-and-modules.md`](../../sk-code-app/references/frontend/architecture-and-modules.md) | Document | Module folders and borders |
| [`references/frontend/state-and-runes.md`](../../sk-code-app/references/frontend/state-and-runes.md) | Document | State records and runes rules |
| [`references/frontend/routes-and-guards.md`](../../sk-code-app/references/frontend/routes-and-guards.md) | Document | Route pages, route map and guards |
| [`references/frontend/i18n-and-messages.md`](../../sk-code-app/references/frontend/i18n-and-messages.md) | Document | Message files and translation helpers |
| [`references/frontend/ui-tokens-rtl-a11y.md`](../../sk-code-app/references/frontend/ui-tokens-rtl-a11y.md) | Document | Tokens, right-to-left and accessibility |
| [`references/frontend/testing-and-checks.md`](../../sk-code-app/references/frontend/testing-and-checks.md) | Document | Web checks and browser test rules |
| [`references/frontend/traps-and-release-moves.md`](../../sk-code-app/references/frontend/traps-and-release-moves.md) | Document | Traps after a release move |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | FRONTEND intent row that loads the seven files |
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Playbook | Scenario HR-001 proves the seven files exist and the FRONTEND intent row names them |
| [`../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Playbook | Scenario HR-002 runs the verification path the testing reference describes |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Backend reference set](#backend-reference-set) - The backend half of the reference library
- [Build and test reference set](#build-and-test-reference-set) - The build and test rules every change runs

---

## Build and test reference set

Use this for the commands that build, run and test HolyArrs, and for the generated files.

### How it works

- Five reference files hold the rules for building and running, testing, structure checks, browser tests, and the generated files with the command that remakes each one.
- The BUILD_TEST intent loads all five when a request names build, run, test or generated file work, and every change runs their commands before it claims completion.
- Build and run holds the commands that build the web app and run HolyArrs on your own machine.
- Testing holds the Go tests, the web checks and the browser tests, and says why the order matters.
- Structure checks holds the structure check rules and the command that runs them with the structure tag.
- Browser tests holds the Playwright rules and the main config.
- Generated files lists each generated file with the command that remakes it, so a generated file is never edited by hand.
- The references state that every command runs from the root of the repository and that copy-ready steps stay in the recipes.

### Limits

- The citation checker fails when a source tag in these files names a missing file or a line beyond the end.

### Source

| File | Type | Role |
|---|---|---|
| [`references/build-and-run.md`](../../sk-code-app/references/build-and-run.md) | Document | Build and run commands |
| [`references/testing.md`](../../sk-code-app/references/testing.md) | Document | Go tests, web checks and browser tests, with the order rule |
| [`references/structure-checks.md`](../../sk-code-app/references/structure-checks.md) | Document | Structure check rules and the structure tag command |
| [`references/browser-tests.md`](../../sk-code-app/references/browser-tests.md) | Document | Playwright browser test rules and the main config |
| [`references/generated-files.md`](../../sk-code-app/references/generated-files.md) | Document | Each generated file with the command that remakes it |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | BUILD_TEST intent row that loads the five files |
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Playbook | Scenario HR-004 proves the five files exist and the BUILD_TEST intent row names them |
| [`../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Playbook | Scenario HR-005 runs the build and test commands and the word checks |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Repin and setup reference set](#repin-and-setup-reference-set) - The rules for a move to a newer release
- [Backend reference set](#backend-reference-set) - The backend rules the build and test commands prove

---

## Repin and setup reference set

Use this for a release move on the fork and for the private surface setup with its local link.

### How it works

- Three reference files hold the rules for release moves, the backend after a release move, and the private surface setup with its local link.
- The REPIN intent loads the two release move files with the release move recipe, and the PRIVATE_SURFACE intent loads the setup file on its own.
- Repin and release moves says what the repin script does on the fork branch, what it refuses, how a conflict restores the old state, and how undo works.
- Backend after a release move holds the backend work that follows a move: the fork migration rule, the snapshots to regenerate and the checks to run.
- Private surface setup holds how the local skill link is set up, the folder it points at, and the detection metadata and checks that come with it.

### Limits

- A real move is a git write that the owner runs on the real fork. An agent works on a disposable clone only and records SKIP with the missing clone named as the blocker when no clone can be made. Nothing is ever pushed.
- The citation checker fails when a source tag in these files names a missing file or a line beyond the end.

### Source

| File | Type | Role |
|---|---|---|
| [`references/repin-and-release-moves.md`](../../sk-code-app/references/repin-and-release-moves.md) | Document | What the repin script does, refuses and restores |
| [`references/backend-repin-and-release-move.md`](../../sk-code-app/references/backend-repin-and-release-move.md) | Document | Backend work after a release move |
| [`references/private-surface-setup.md`](../../sk-code-app/references/private-surface-setup.md) | Document | Private local link setup, metadata and checks |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | REPIN and PRIVATE_SURFACE intent rows |
| `fork/repin.sh` | Code | The release move script the references describe |
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Playbook | Scenario HR-004 proves the three files exist and the intent rows name them |
| [`../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Playbook | Scenario HR-006 proves the conflict abort and the restored state on a disposable clone |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Build and test reference set](#build-and-test-reference-set) - The build and test rules that run after a move
- [Release move recipe](features--recipes-and-templates.md#release-move-recipe) - The copy-ready steps for the move itself

---

## Citation and wording checks

Use this to check the source tags, topics, banned words and em dashes in the skill docs before a release.

### How it works

- The citation checker reads the source tags, the required topics, the banned words, and the em dashes in the skill docs, and its self-test runs ten fixed pass and fail cases in a temporary folder.
- The checker scans the references with the recipes under them, the feature catalog, the assets and the manual playbook docs plus SKILL.md, ROUTER.md and README.md.
- Every source tag must name a file that exists under the repository root with the cited lines inside it, and a reference or recipe file without a tag fails.
- The checker requires its listed topics and fails when one is missing from the corpus.
- It carries the case-sensitive banned word list of the app word test itself and fails on a whole-word match or an em dash.
- The FINAL_CHECK intent names this checker next to SKILL.md and README.md, and the skill success criteria require it to pass from the repository root before a release.

### Limits

- Tags inside inline code and inside fenced code are not read as citations, so a doc can show the tag form as an example.
- The self-test builds ten fixed cases in a temporary folder, each with its own expected problem, and prints the ok line only when every case behaves as expected.
- A scan that read no tag at all cannot pass, because it proves nothing.
- The checker needs no dependency and writes no file.

### Source

| File | Type | Role |
|---|---|---|
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Code | Citation and wording checker with its self-test |
| [`SKILL.md`](../../SKILL.md) | Document | Success criteria that require the checker to pass |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | FINAL_CHECK intent row that names the checker |
| `app/backend/cmd/holyarrs/words_test.go` | Code | The app word test whose banned list the checker carries |
| [`../manual-testing-playbook/surface/citation-checker.md`](../../manual-testing-playbook/surface/citation-checker.md) | Playbook | Scenario MU-005 runs the checker and its self-test from the repository root and requires the ok lines and exit 0 from both |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | The --self-test run executes ten fixed pass and fail cases in a temporary folder |
| `fork/check-skills.sh` | Test | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [Change checklists](#change-checklists) - The tick lists that name the checks a change runs
- [Intent routing and resource selection](#intent-routing-and-resource-selection) - The FINAL_CHECK intent row that routes here

---

## Change checklists

Use these tick lists to track the rules for a backend change, a frontend change, frontend verify, build and test, a new feature, or a repin.

### How it works

- Six short tick lists cover a backend change, a frontend change, frontend verify, build and test, a new feature, and a repin.
- The CHECKLIST intent loads all six when a request names a checklist, a tick list or a change check, and each list names the rules a builder ticks while working.

#### Backend change list

Covers the table and store, the route and permission, the part owner, the generated files, the words and the people checks.

#### Frontend change list

Covers the thin page, the module import, the route map, the message files, the tokens, the logical properties and the design system sync rule.

#### Frontend verify list

Covers the web checks, the explicit browser project, the phone audit, the accessibility helpers, the themes, the directions and the build path.

#### Build and test list

Covers the make targets, the everyday checks, the structure tag, the word checks, the generated files and the build path.

#### New feature list

Covers the shared decisions, the fork migration series, the table owners, the route and screen rules and the skill contract check.

#### Repin list

Covers the status, the clean tree, the conflict abort, the undo, the migration numbers, the generated files and the citation refresh.

### Limits

- Every list carries source tags, and the citation checker fails when a tag names a missing file or a line beyond the end.
- The lists name the SQL and TypeScript templates that the router cannot load, because the guard loads markdown only.

### Source

| File | Type | Role |
|---|---|---|
| [`assets/checklists/backend-change-checklist.md`](../../sk-code-app/assets/checklists/backend-change-checklist.md) | Document | Tick list for a backend change |
| [`assets/checklists/frontend-change-checklist.md`](../../sk-code-app/assets/checklists/frontend-change-checklist.md) | Document | Tick list for a frontend change |
| [`assets/checklists/frontend-verify-checklist.md`](../../sk-code-app/assets/checklists/frontend-verify-checklist.md) | Document | Tick list for proving a frontend change |
| [`assets/checklists/build-test-checklist.md`](../../sk-code-app/assets/checklists/build-test-checklist.md) | Document | Tick list for build and test |
| [`assets/checklists/new-feature-checklist.md`](../../sk-code-app/assets/checklists/new-feature-checklist.md) | Document | Tick list for a new feature packet |
| [`assets/checklists/repin-checklist.md`](../../sk-code-app/assets/checklists/repin-checklist.md) | Document | Tick list for a release move |
| [`ROUTER.md`](../../sk-code-app/ROUTER.md) | Document | CHECKLIST intent row that loads the six lists |
| [`../manual-testing-playbook/assets/checklist-coverage.md`](../../manual-testing-playbook/assets/checklist-coverage.md) | Playbook | Scenario HR-008 proves the six lists and the CHECKLIST intent row |
| [`../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Playbook | Scenario HR-002 ticks the frontend verify list |
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Playbook | Scenario HR-003 ticks the backend change list |
| [`../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Playbook | Scenario HR-005 ticks the build and test list |
| [`../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Playbook | Scenario HR-006 ticks the repin list |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Test | Fails on banned words and em dashes in the asset docs and on broken source tags |

### Related

- [Citation and wording checks](#citation-and-wording-checks) - The checker that guards the wording of the lists
- [Copy-ready templates](features--recipes-and-templates.md#copy-ready-templates) - The copy-ready shapes the lists name

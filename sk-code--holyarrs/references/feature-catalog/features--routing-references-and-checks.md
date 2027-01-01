---
title: "sk-code-holyarrs: ROUTING REFERENCES AND CHECKS"
description: "Feature catalog for ROUTING, REFERENCE LIBRARY and CHECKS."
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

# sk-code-holyarrs: ROUTING REFERENCES AND CHECKS

## Intent routing and resource selection

**Intent routing and resource selection (ROUTER.md)**

ROUTER.md maps each request intent to the skill-local files it loads, scores the intent keywords, and answers UNKNOWN_FALLBACK with a checklist when no intent matches.

ROUTER.md maps each request intent to the skill-local files it loads, scores the intent keywords, and answers UNKNOWN_FALLBACK with a checklist when no intent matches.

The router is the only routing map of this skill. SKILL.md keeps the short routing prose and points here, and every path in the map stays inside the skill folder.

### How It Works

#### Core Behavior

ROUTER.md holds the intent model in prose and one machine-readable projection under the MACHINE ROUTER heading. INTENT_SIGNALS gives every intent a weight and its keywords. Recipe intents weigh 3 and reference intents weigh 1, so a request that names one job selects the recipe. INTENT_ORDER breaks ties, with the specific intents first. RESOURCE_MAP lists the files each intent loads, and no resource loads before an intent selects it. The general intents load the contract through ROOT_RESOURCES, which names SKILL.md.

#### Quality Gates

The pseudocode guards every load. The guard resolves each path inside the skill root and refuses anything that is not markdown, so the SQL and TypeScript templates are not routable and the checklist that uses them names them. A request that fires no intent returns UNKNOWN_FALLBACK with its three-point checklist, never a silent default and never an empty result. The inventory comes from the markdown files under the skill root.

Try it: [MU-001](../../manual-testing-playbook/surface/routing-map.md) proves the routing map and its guarded pseudocode exist. [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md), [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md) and [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) try the intent rows for frontend, backend, build and repin requests.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`ROUTER.md`](../../ROUTER.md) | Shared | Intent model, INTENT_SIGNALS, RESOURCE_MAP, INTENT_ORDER and the guarded machine router |
| [`SKILL.md`](../../SKILL.md) | Shared | Contract that every general intent loads through ROOT_RESOURCES |
| [`graph-metadata.json`](../../graph-metadata.json) | Shared | Advisor identity, surface markers and intent signals |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/surface/routing-map.md`](../../manual-testing-playbook/surface/routing-map.md) | Manual playbook | Scenario MU-001 proves the routing map and its guarded pseudocode exist |
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 tries the FRONTEND and FRONTEND_RECIPE intent rows |
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 tries the BACKEND and BACKEND_RECIPE intent rows |
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 tries the BUILD_TEST and REPIN intent rows |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [HOLYARRS surface detection](#holyarrs-surface-detection) - The probe that decides whether the HOLYARRS surface matches at all
- [File label regression probe](#file-label-regression-probe) - The probe that guards the labels of named files

## HOLYARRS surface detection

**HOLYARRS surface detection (detect-workspace-surface.cjs)**

The workspace probe reads the surface_detection markers in graph-metadata.json and prints HOLYARRS when the project holds a marked path or file, and null when it holds none.

The workspace probe reads the surface_detection markers in graph-metadata.json and prints HOLYARRS when the project holds a marked path or file, and null when it holds none.

The shared sk-code hub reads this label ahead of its own fallback, so a HolyArrs workspace routes to this surface and another workspace does not.

### How It Works

#### Core Behavior

The probe takes one project directory and reads only its own metadata. A path marker names a folder or file under the project directory, and a file marker names a file directly in it. The markers stand in the surface_detection block of graph-metadata.json: the fork repin script, the structure check folder, the structure graph source, the English message folder, and the two file markers. When any marker hits, the probe prints the label HOLYARRS. When none hits, it prints null. Content markers are declared in the metadata but the probe does not read file text.

#### Quality Gates

The probe refuses to run when the caller named no SKILLED_ROOT, because the hub contract names the workspace root there. It exits with a usage error when the argument is not a project directory. It reads no plugin and no file text, so a match needs only the marked paths to exist.

Try it: [MU-002](../../manual-testing-playbook/surface/workspace-detection.md) proves this repository detects as HOLYARRS, and [MU-003](../../manual-testing-playbook/surface/empty-folder-detection.md) proves an empty folder detects as null.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/detect-workspace-surface.cjs`](../../scripts/detect-workspace-surface.cjs) | Script | Workspace probe that prints the surface label or null |
| [`graph-metadata.json`](../../graph-metadata.json) | Shared | surface_detection block with label, role, path markers, file markers and content markers |
| [`SKILL.md`](../../SKILL.md) | Shared | Contract that names the probe and the detection flow |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/surface/workspace-detection.md`](../../manual-testing-playbook/surface/workspace-detection.md) | Manual playbook | Scenario MU-002 proves the repository detects as HOLYARRS |
| [`../manual-testing-playbook/surface/empty-folder-detection.md`](../../manual-testing-playbook/surface/empty-folder-detection.md) | Manual playbook | Scenario MU-003 proves an empty folder detects as null |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [Intent routing and resource selection](#intent-routing-and-resource-selection) - The intent map the surface routes into
- [File label regression probe](#file-label-regression-probe) - The companion probe for file labels

## File label regression probe

**File label regression probe (check-file-labels.cjs)**

The file label probe checks the files named in the fileLabels block of graph-metadata.json and prints one JSON line per file with its labels and its missing list.

The block guards files whose labels must not drift, and the probe fails when a required label is missing from a named file.

### How It Works

#### Core Behavior

The probe reads the fileLabels list from graph-metadata.json. Each entry names a repository file and the labels it requires. The probe loads the per-file matcher of the shared sk-code quality scripts, decides the surface of the project from the same surface_detection block the workspace probe reads, and prints one JSON line per named file. The line carries the file path, the labels the matcher found, and the missing list. Today the block names app/frontend/package.json with the required label HOLYARRS.

#### Quality Gates

The probe refuses to run when the caller named no SKILLED_ROOT, and it stops with a skip when the shared per-file matcher is absent. A named file whose required label is missing lands in the missing list, so the regression shows in the output instead of passing silently.

Try it: [MU-004](../../manual-testing-playbook/surface/file-label-regression.md) proves the label regression holds for app/frontend/package.json.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/check-file-labels.cjs`](../../scripts/check-file-labels.cjs) | Script | File label regression probe that prints one JSON line per named file |
| [`graph-metadata.json`](../../graph-metadata.json) | Shared | fileLabels block naming the guarded files and their required labels |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/surface/file-label-regression.md`](../../manual-testing-playbook/surface/file-label-regression.md) | Manual playbook | Scenario MU-004 proves the label regression holds for app/frontend/package.json |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [HOLYARRS surface detection](#holyarrs-surface-detection) - The workspace probe that shares the detection metadata
- [Intent routing and resource selection](#intent-routing-and-resource-selection) - The intent map the probes feed

## Backend reference set

**Backend reference set (BACKEND intent)**

Eight reference files hold the backend rules for modules and borders, store and SQL, migrations and snapshots, routes and scopes, jobs and events, accounts and Kids, outbound calls, and tests with structure checks.

The BACKEND intent loads all eight when a request names backend work, and the backend recipes link back to them for the rules behind their steps.

### How It Works

#### Core Behavior

The eight files split the backend rules by topic. Modules and borders says where a change belongs and how a module talks across its border. Store, SQL and transactions holds the data rules. Migrations and snapshots holds the numbered migration files and the snapshot checks. Routes, permissions and scopes holds the route registration, the permission rows and the scope files. Jobs and events holds the job kinds, the pools and the history events. Accounts and Kids holds the account rules and the Kid age-rating checks. Outbound holds the calls to outside services. Tests and structure checks holds the backend test rules and the structure check commands.

#### Quality Gates

Every file carries source tags that name the repository file and the lines each rule comes from, and the citation checker fails when a tag names a missing file or a line beyond the end. The router loads these files for the BACKEND intent and the BACKEND_RECIPE intent, so a frontend request never pulls backend rules.

Try it: [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md) proves the eight files exist and that the BACKEND intent row names them.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/backend-modules-and-borders.md`](../backend-modules-and-borders.md) | Shared | Module borders and where a change belongs |
| [`references/backend-store-sql-and-transactions.md`](../backend-store-sql-and-transactions.md) | Shared | Store, SQL and transaction rules |
| [`references/backend-migrations-and-snapshots.md`](../backend-migrations-and-snapshots.md) | Shared | Numbered migrations and snapshot checks |
| [`references/backend-routes-permissions-scopes.md`](../backend-routes-permissions-scopes.md) | Shared | Routes, permissions and scope files |
| [`references/backend-jobs-and-events.md`](../backend-jobs-and-events.md) | Shared | Job kinds, pools and history events |
| [`references/backend-accounts-and-kids.md`](../backend-accounts-and-kids.md) | Shared | Account rules and Kid checks |
| [`references/backend-outbound.md`](../backend-outbound.md) | Shared | Calls to outside services |
| [`references/backend-tests-and-structure-checks.md`](../backend-tests-and-structure-checks.md) | Shared | Backend tests and structure checks |
| [`ROUTER.md`](../../ROUTER.md) | Shared | BACKEND intent row that loads the eight files |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 proves the eight files exist and the BACKEND intent row names them |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Frontend reference set](#frontend-reference-set) - The frontend half of the reference library
- [Build and test reference set](#build-and-test-reference-set) - The build and test rules every change runs

## Frontend reference set

**Frontend reference set (FRONTEND intent)**

Seven reference files under references/frontend/ hold the frontend rules for architecture and modules, state and runes, routes and guards, messages, tokens with right-to-left and accessibility, testing, and traps after a release move.

The FRONTEND intent loads all seven when a request names Svelte or frontend work, and the frontend recipes link back to them for the rules behind their steps.

### How It Works

#### Core Behavior

The seven files split the frontend rules by topic. Architecture and modules holds the module folders and their borders. State and runes holds the exported state records and the runes rules. Routes and guards holds the route pages, the route map and the permission guards. Messages holds the English message files and the translation helpers. Tokens, right-to-left and accessibility holds the design tokens, the logical properties and the accessibility helpers. Testing and checks holds the web checks and the browser test rules. Traps and release moves holds the traps that appear after a move to a newer release.

#### Quality Gates

Every file carries source tags that name the repository file and the lines each rule comes from, and the citation checker fails when a tag names a missing file or a line beyond the end. The router loads these files for the FRONTEND intent and the FRONTEND_RECIPE intent.

Try it: [HR-001](../../manual-testing-playbook/frontend/routing-and-recipes.md) proves the seven files exist and that the FRONTEND intent row names them, and [HR-002](../../manual-testing-playbook/frontend/verification-and-phone.md) runs the verification path they describe.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/frontend/architecture-and-modules.md`](../frontend/architecture-and-modules.md) | Shared | Module folders and borders |
| [`references/frontend/state-and-runes.md`](../frontend/state-and-runes.md) | Shared | State records and runes rules |
| [`references/frontend/routes-and-guards.md`](../frontend/routes-and-guards.md) | Shared | Route pages, route map and guards |
| [`references/frontend/i18n-and-messages.md`](../frontend/i18n-and-messages.md) | Shared | Message files and translation helpers |
| [`references/frontend/ui-tokens-rtl-a11y.md`](../frontend/ui-tokens-rtl-a11y.md) | Shared | Tokens, right-to-left and accessibility |
| [`references/frontend/testing-and-checks.md`](../frontend/testing-and-checks.md) | Shared | Web checks and browser test rules |
| [`references/frontend/traps-and-release-moves.md`](../frontend/traps-and-release-moves.md) | Shared | Traps after a release move |
| [`ROUTER.md`](../../ROUTER.md) | Shared | FRONTEND intent row that loads the seven files |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/frontend/routing-and-recipes.md`](../../manual-testing-playbook/frontend/routing-and-recipes.md) | Manual playbook | Scenario HR-001 proves the seven files exist and the FRONTEND intent row names them |
| [`../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Manual playbook | Scenario HR-002 runs the verification path the testing reference describes |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Backend reference set](#backend-reference-set) - The backend half of the reference library
- [Build and test reference set](#build-and-test-reference-set) - The build and test rules every change runs

## Build and test reference set

**Build and test reference set (BUILD_TEST intent)**

Five reference files hold the rules for building and running, testing, structure checks, browser tests, and the generated files with the command that remakes each one.

The BUILD_TEST intent loads all five when a request names build, run, test or generated file work, and every change runs their commands before it claims completion.

### How It Works

#### Core Behavior

Build and run holds the commands that build the web app and run HolyArrs on your own machine. Testing holds the Go tests, the web checks and the browser tests, and says why the order matters. Structure checks holds the structure check rules and the command that runs them with the structure tag. Browser tests holds the Playwright rules and the main config. Generated files lists each generated file with the command that remakes it, so a generated file is never edited by hand.

#### Quality Gates

The references state that every command runs from the root of the repository and that copy-ready steps stay in the recipes. The citation checker fails when a source tag in these files names a missing file or a line beyond the end.

Try it: [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) proves the five files exist and that the BUILD_TEST intent row names them, and [HR-005](../../manual-testing-playbook/build-test-repin/build-and-test.md) runs the build and test path they describe.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/build-and-run.md`](../build-and-run.md) | Shared | Build and run commands |
| [`references/testing.md`](../testing.md) | Shared | Go tests, web checks and browser tests, with the order rule |
| [`references/structure-checks.md`](../structure-checks.md) | Shared | Structure check rules and the structure tag command |
| [`references/browser-tests.md`](../browser-tests.md) | Shared | Playwright browser test rules and the main config |
| [`references/generated-files.md`](../generated-files.md) | Shared | Each generated file with the command that remakes it |
| [`ROUTER.md`](../../ROUTER.md) | Shared | BUILD_TEST intent row that loads the five files |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 proves the five files exist and the BUILD_TEST intent row names them |
| [`../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Manual playbook | Scenario HR-005 runs the build and test commands and the word checks |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Repin and setup reference set](#repin-and-setup-reference-set) - The rules for a move to a newer release
- [Backend reference set](#backend-reference-set) - The backend rules the build and test commands prove

## Repin and setup reference set

**Repin and setup reference set (REPIN and PRIVATE_SURFACE intents)**

Three reference files hold the rules for release moves, the backend after a release move, and the private surface setup with its local link.

The REPIN intent loads the two release move files with the release move recipe, and the PRIVATE_SURFACE intent loads the setup file on its own.

### How It Works

#### Core Behavior

Repin and release moves says what the repin script does on the fork branch, what it refuses, how a conflict restores the old state, and how undo works. Backend after a release move holds the backend work that follows a move: the fork migration rule, the snapshots to regenerate and the checks to run. Private surface setup holds how the local skill link is set up, the folder it points at, and the detection metadata and checks that come with it.

#### Quality Gates

A real move is a git write that the owner runs on the real fork. An agent works on a disposable clone only and records SKIP with the missing clone named as the blocker when no clone can be made. Nothing is ever pushed. The citation checker fails when a source tag in these files names a missing file or a line beyond the end.

Try it: [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) proves the three files exist and that the REPIN and PRIVATE_SURFACE intent rows name them, and [HR-006](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) proves the conflict abort on a disposable clone.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/repin-and-release-moves.md`](../repin-and-release-moves.md) | Shared | What the repin script does, refuses and restores |
| [`references/backend-repin-and-release-move.md`](../backend-repin-and-release-move.md) | Shared | Backend work after a release move |
| [`references/private-surface-setup.md`](../private-surface-setup.md) | Shared | Private local link setup, metadata and checks |
| [`ROUTER.md`](../../ROUTER.md) | Shared | REPIN and PRIVATE_SURFACE intent rows |
| `fork/repin.sh` | Script | The release move script the references describe |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 proves the three files exist and the intent rows name them |
| [`../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Manual playbook | Scenario HR-006 proves the conflict abort and the restored state on a disposable clone |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

### Related

- [Build and test reference set](#build-and-test-reference-set) - The build and test rules that run after a move
- [Release move recipe](features--recipes-and-templates.md#release-move-recipe) - The copy-ready steps for the move itself

## Citation and wording checks

**Citation and wording checks (check-citations.cjs)**

The citation checker reads the source tags, the required topics, the banned words, and the em dashes in the skill docs, and its self-test runs ten fixed pass and fail cases in a temporary folder.

The FINAL_CHECK intent names this checker next to SKILL.md and README.md, and the skill success criteria require it to pass from the repository root before a release.

### How It Works

#### Core Behavior

The checker scans the references with the recipes under them, the feature catalog, the assets and the manual playbook docs plus SKILL.md, ROUTER.md and README.md. Every source tag must name a file that exists under the repository root with the cited lines inside it, and a reference or recipe file without a tag fails. The checker requires its listed topics and fails when one is missing from the corpus. It carries the case-sensitive banned word list of the app word test itself and fails on a whole-word match or an em dash. Tags inside inline code and inside fenced code are not read as citations, so a doc can show the tag form as an example.

#### Quality Gates

The self-test builds ten fixed cases in a temporary folder, each with its own expected problem, and prints the ok line only when every case behaves as expected. A scan that read no tag at all cannot pass, because it proves nothing. The checker needs no dependency and writes no file.

Try it: [MU-005](../../manual-testing-playbook/surface/citation-checker.md) runs the checker and its self-test from the repository root and requires the ok lines and exit 0 from both.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Script | Citation and wording checker with its self-test |
| [`SKILL.md`](../../SKILL.md) | Shared | Success criteria that require the checker to pass |
| [`ROUTER.md`](../../ROUTER.md) | Shared | FINAL_CHECK intent row that names the checker |
| `app/backend/cmd/holyarrs/words_test.go` | Test | The app word test whose banned list the checker carries |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/surface/citation-checker.md`](../../manual-testing-playbook/surface/citation-checker.md) | Manual playbook | Scenario MU-005 runs the checker and its self-test from the repository root |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Node test | The --self-test run executes ten fixed pass and fail cases in a temporary folder |
| `fork/check-skills.sh` | Test harness | Strict checks of the skill form, the catalog, the playbook and the links |

### Related

- [Change checklists](#change-checklists) - The tick lists that name the checks a change runs
- [Intent routing and resource selection](#intent-routing-and-resource-selection) - The FINAL_CHECK intent row that routes here

## Change checklists

**Change checklists (CHECKLIST intent)**

Six short tick lists cover a backend change, a frontend change, frontend verify, build and test, a new feature, and a repin.

The CHECKLIST intent loads all six when a request names a checklist, a tick list or a change check, and each list names the rules a builder ticks while working.

### How It Works

#### Core Behavior

Each list is a short tick list for one kind of work. The backend change list covers the table and store, the route and permission, the part owner, the generated files, the words and the people checks. The frontend change list covers the thin page, the module import, the route map, the message files, the tokens, the logical properties and the design system sync rule. The frontend verify list covers the web checks, the explicit browser project, the phone audit, the accessibility helpers, the themes, the directions and the build path. The build and test list covers the make targets, the everyday checks, the structure tag, the word checks, the generated files and the build path. The new feature list covers the shared decisions, the fork migration series, the table owners, the route and screen rules and the skill contract check. The repin list covers the status, the clean tree, the conflict abort, the undo, the migration numbers, the generated files and the citation refresh.

#### Quality Gates

Every list carries source tags, and the citation checker fails when a tag names a missing file or a line beyond the end. The lists name the SQL and TypeScript templates that the router cannot load, because the guard loads markdown only.

Try it: [HR-008](../../manual-testing-playbook/assets/checklist-coverage.md) proves all six lists exist and that the CHECKLIST intent row names them. [HR-002](../../manual-testing-playbook/frontend/verification-and-phone.md), [HR-003](../../manual-testing-playbook/backend/backend-change-recipes.md), [HR-005](../../manual-testing-playbook/build-test-repin/build-and-test.md) and [HR-006](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) each tick one list inside its own flow.

### Implementation

| File | Layer | Role |
|---|---|---|
| [`assets/checklists/backend-change-checklist.md`](../../assets/checklists/backend-change-checklist.md) | Shared | Tick list for a backend change |
| [`assets/checklists/frontend-change-checklist.md`](../../assets/checklists/frontend-change-checklist.md) | Shared | Tick list for a frontend change |
| [`assets/checklists/frontend-verify-checklist.md`](../../assets/checklists/frontend-verify-checklist.md) | Shared | Tick list for proving a frontend change |
| [`assets/checklists/build-test-checklist.md`](../../assets/checklists/build-test-checklist.md) | Shared | Tick list for build and test |
| [`assets/checklists/new-feature-checklist.md`](../../assets/checklists/new-feature-checklist.md) | Shared | Tick list for a new feature packet |
| [`assets/checklists/repin-checklist.md`](../../assets/checklists/repin-checklist.md) | Shared | Tick list for a release move |
| [`ROUTER.md`](../../ROUTER.md) | Shared | CHECKLIST intent row that loads the six lists |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../manual-testing-playbook/assets/checklist-coverage.md`](../../manual-testing-playbook/assets/checklist-coverage.md) | Manual playbook | Scenario HR-008 proves the six lists and the CHECKLIST intent row |
| [`../manual-testing-playbook/frontend/verification-and-phone.md`](../../manual-testing-playbook/frontend/verification-and-phone.md) | Manual playbook | Scenario HR-002 ticks the frontend verify list |
| [`../manual-testing-playbook/backend/backend-change-recipes.md`](../../manual-testing-playbook/backend/backend-change-recipes.md) | Manual playbook | Scenario HR-003 ticks the backend change list |
| [`../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Manual playbook | Scenario HR-005 ticks the build and test list |
| [`../manual-testing-playbook/build-test-repin/repin-conflict-abort.md`](../../manual-testing-playbook/build-test-repin/repin-conflict-abort.md) | Manual playbook | Scenario HR-006 ticks the repin list |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Fails on banned words and em dashes in the asset docs and on broken source tags |

### Related

- [Citation and wording checks](#citation-and-wording-checks) - The checker that guards the wording of the lists
- [Copy-ready templates](features--recipes-and-templates.md#copy-ready-templates) - The copy-ready shapes the lists name

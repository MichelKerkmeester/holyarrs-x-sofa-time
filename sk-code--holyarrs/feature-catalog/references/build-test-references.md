---
title: "Build and test reference set"
description: "Five reference files hold the rules for building and running, testing, structure checks, browser tests, and the generated files with the command that remakes each one."
trigger_phrases:
  - "Build and test reference set"
  - "holyarrs build test references"
  - "BUILD_TEST intent resources"
version: 1.0.0.0
---

# Build and test reference set (BUILD_TEST intent)

## 1. OVERVIEW

Five reference files hold the rules for building and running, testing, structure checks, browser tests, and the generated files with the command that remakes each one.

The BUILD_TEST intent loads all five when a request names build, run, test or generated file work, and every change runs their commands before it claims completion.

---

## 2. HOW IT WORKS

### Core Behavior

Build and run holds the commands that build the web app and run HolyArrs on your own machine. Testing holds the Go tests, the web checks and the browser tests, and says why the order matters. Structure checks holds the structure check rules and the command that runs them with the structure tag. Browser tests holds the Playwright rules and the main config. Generated files lists each generated file with the command that remakes it, so a generated file is never edited by hand.

### Quality Gates

The references state that every command runs from the root of the repository and that copy-ready steps stay in the recipes. The citation checker fails when a source tag in these files names a missing file or a line beyond the end.

Try it: [HR-004](../../manual-testing-playbook/build-test-repin/routing.md) proves the five files exist and that the BUILD_TEST intent row names them, and [HR-005](../../manual-testing-playbook/build-test-repin/build-and-test.md) runs the build and test path they describe.

---

## 3. SOURCE FILES

### Implementation

| File | Layer | Role |
|---|---|---|
| [`references/build-and-run.md`](../../references/build-and-run.md) | Shared | Build and run commands |
| [`references/testing.md`](../../references/testing.md) | Shared | Go tests, web checks and browser tests, with the order rule |
| [`references/structure-checks.md`](../../references/structure-checks.md) | Shared | Structure check rules and the structure tag command |
| [`references/browser-tests.md`](../../references/browser-tests.md) | Shared | Playwright browser test rules and the main config |
| [`references/generated-files.md`](../../references/generated-files.md) | Shared | Each generated file with the command that remakes it |
| [`ROUTER.md`](../../ROUTER.md) | Shared | BUILD_TEST intent row that loads the five files |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [`../../manual-testing-playbook/build-test-repin/routing.md`](../../manual-testing-playbook/build-test-repin/routing.md) | Manual playbook | Scenario HR-004 proves the five files exist and the BUILD_TEST intent row names them |
| [`../../manual-testing-playbook/build-test-repin/build-and-test.md`](../../manual-testing-playbook/build-test-repin/build-and-test.md) | Manual playbook | Scenario HR-005 runs the build and test commands and the word checks |
| [`scripts/check-citations.cjs`](../../scripts/check-citations.cjs) | Automated test | Requires a valid source tag in every reference file and fails on banned words and em dashes |

---

## 4. SOURCE METADATA

- Group: Reference Library
- Canonical catalog source: `feature-catalog.md`
- Feature file path: `references/build-test-references.md`

Related references:
- [repin-and-setup-references.md](repin-and-setup-references.md) - The rules for a move to a newer release
- [backend-references.md](backend-references.md) - The backend rules the build and test commands prove

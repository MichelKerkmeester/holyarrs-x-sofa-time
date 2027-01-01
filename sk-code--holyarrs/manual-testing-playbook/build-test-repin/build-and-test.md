---
id: HR-005
category: build-test-repin
title: "HR-005 -- Build, test and word checks"
description: "Proves the build commands, the structure tag, make test, the path-without-spaces warning, the word checks and the generated-file refresh, plus a banned-word negative check on a disposable clone."
expected_surface: HOLYARRS
expected_intent:
  - BUILD_TEST
  - STRINGS
expected_resources:
  - assets/checklists/build-test-checklist.md
  - references/generated-files.md
  - references/recipes/add-strings.md
version: 1.2.0.0
---

# HR-005 -- Build, test and word checks

This scenario proves the build and test commands a builder runs, the word checks that guard the app text and the generated-file refresh. It ends with a negative check that proves the word checker fails on a listed word, run on a disposable clone so the real repository never holds that word.

---

## 1. OVERVIEW

The make targets live in `Makefile` [SOURCE: Makefile:7-24]. The structure tag command stands in the testing docs [SOURCE: docs/dev/testing.md:45]. The word checks live in `app/frontend/scripts/` and in `app/backend/cmd/holyarrs/words_test.go` [SOURCE: app/backend/cmd/holyarrs/words_test.go:69]. The generated files reference lists each generated file with its command. This scenario runs that path and then proves the word checker fails when it should.

---

## 2. SCENARIO CONTRACT

- Objective: confirm the HOLYARRS surface, the BUILD_TEST and STRINGS intent rows, the build and test commands, the word checks, the generated-file refresh and the banned-word negative check
- Real user request: `Add strings for my change and run the build and test checks.`
- Prompt: `run the build and the tests for my change`
- Second prompt: `add strings for a new page`
- Expected execution process: The surface probe reports HOLYARRS. The router names the BUILD_TEST intent for the first prompt and the STRINGS intent for the second prompt. The make targets run clean. The structure tag run passes. The word checks pass. The generated files are made again with their commands. The negative check fails on the disposable clone with exit 1 and names the page file.
- Expected signals: the probe prints `HOLYARRS`. Both intent rows are present. Every command exits 0, except the negative check which exits 1. The resource check prints nothing.
- Desired user-visible outcome: a builder can prove a change with the standard commands and can trust the word checker to catch a listed word.
- Pass/fail: PASS only when every step passes and the negative check fails as designed. FAIL for a wrong surface, a missing intent row, a failing command, a word check that passes on the clone, or a missing resource.

---

## 3. TEST EXECUTION

### Prompt

- Prompt: `run the build and the tests for my change`
- Second prompt: `add strings for a new page`

### Commands

Run from the repository root unless a step says otherwise.

1. Run `SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .` and require the output `HOLYARRS`.
2. Run `rg -n 'BUILD_TEST|STRINGS' sk-code--holyarrs/sk-code-app/ROUTER.md` and require the `BUILD_TEST` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:46] and the `STRINGS` row [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:51] in the intent model, their signal rows [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:92] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:97] and their resource map rows [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:134] [SOURCE: sk-code--holyarrs/sk-code-app/ROUTER.md:169].
3. Run `rg -n '^ui:|^build:|^test:|^vet:|^e2e:' Makefile` and require the five targets [SOURCE: Makefile:7-24]. Then run `make ui`, `make build`, `make test` and `make vet`. `make test` runs the full Go tests with a 25 minute timeout [SOURCE: Makefile:14-15]. Build the web app before the Go tests that serve it [SOURCE: docs/dev/testing.md:108-110]. Require exit 0 from each.
4. Run `rg -n 'tags structure' docs/dev/testing.md` and require the command [SOURCE: docs/dev/testing.md:45] and the tag row [SOURCE: docs/dev/testing.md:120]. Then run `go test -tags structure ./app/backend/tools/structurecheck` and require exit 0.
5. Check the path-without-spaces warning. The repository path must contain no space, because build scripts build their paths with `new URL(..., import.meta.url).pathname` [SOURCE: app/frontend/scripts/precompress.mjs:10] [SOURCE: app/frontend/scripts/server-words.mjs:13]. Require no space in the path.
6. Run the word checks from `app/frontend`: `node scripts/server-words.mjs --check` [SOURCE: app/frontend/scripts/server-words.mjs:6-7] and `node scripts/page-words.mjs` [SOURCE: app/frontend/scripts/page-words.mjs:5]. Require exit 0 from each. Then run `rg -n 'func TestNoBannedWords' app/backend/cmd/holyarrs/words_test.go` and require the server-side word test [SOURCE: app/backend/cmd/holyarrs/words_test.go:69], and run `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords`. Never copy the listed words into any file [SOURCE: app/backend/cmd/holyarrs/words_test.go:14].
7. Refresh the generated files. Open `references/generated-files.md` and run the command for each generated file the change touched. Make every generated file again with its command, never by hand.
8. Run the banned-word negative check on a disposable clone. Make a fresh folder outside the repository and clone into it:

   ```bash
   tmp="$(mktemp -d /tmp/holyarrs-word-test.XXXXXX)"
   git clone -q . "$tmp"
   cd "$tmp/app/frontend"
   ```

   Open `app/frontend/scripts/check-words.mjs` in the clone and pick one word from its `banned` list [SOURCE: app/frontend/scripts/check-words.mjs:6]. Type that word into the visible text of one page under `src/routes` in the clone. Never type it into the real repository. Run `node scripts/check-words.mjs` from the clone and require exit 1 with a line that names the page file [SOURCE: app/frontend/scripts/check-words.mjs:43-54]. The check walks `src` and `dist` [SOURCE: app/frontend/scripts/check-words.mjs:10]. Then return to the repository root and delete the clone with `rm -rf "$tmp"`. This scenario never writes the word into the real repository, because the app word check there would fail on it.
9. Run `for f in assets/checklists/build-test-checklist.md references/generated-files.md references/recipes/add-strings.md; do test -f "sk-code--holyarrs/$f" || echo "missing: $f"; done` and require no output.

### Expected

The probe prints `HOLYARRS`. Both intent rows are present with the prompt keywords. The make targets, the structure tag run and the word checks exit 0. The generated files are made again with their commands. The negative check exits 1 on the clone and names the page file. Every expected resource exists.

### Evidence

The probe output, the intent rows, the exit code of each command, the word check outputs, the generated-file commands that ran, the negative check output with its exit code, and the resource check output.

### Pass / Fail

- **Pass**: every command exits 0, the negative check exits 1 and names the page file, the clone is deleted, and every expected resource exists.
- **Fail**: the surface differs, an intent row is missing, a command fails, the negative check exits 0 or names no file, the clone is left behind, or an expected resource is missing.

### Failure Triage

1. For a failing make target, read the error and fix the change before rerunning.
2. For a word check failure in the real repository, fix the text and rerun. Never silence the check by editing its list.
3. For a negative check that exits 0, confirm the word stands in a file the check walks (`src` or `dist`) and that the run happened in the clone.
4. For a missing resource, restore the missing file from the repository history before rerunning this scenario.

---

## 4. SOURCE FILES

### Playbook Sources

| File | Role |
| --- | --- |
| [manual-testing-playbook.md](../manual-testing-playbook.md) | Root playbook with the run rules |
| [../../references/feature-catalog/feature-catalog.md](../../references/feature-catalog/feature-catalog.md) | Catalog root that lists every ability |
| [Build and test reference set](../../references/feature-catalog/features--routing-references-and-checks.md#build-and-test-reference-set) | Catalog leaf for the build and test references |
| [Strings recipe](../../references/feature-catalog/features--recipes-and-templates.md#strings-recipe) | Catalog leaf for the strings recipe |
| [Change checklists](../../references/feature-catalog/features--routing-references-and-checks.md#change-checklists) | Catalog leaf for the checklists |

### Implementation And Test Anchors

| File | Role |
| --- | --- |
| `Makefile` | The ui, build, test, vet and e2e targets |
| `docs/dev/testing.md` | The structure tag command and the build order rule |
| `app/frontend/scripts/check-words.mjs` | The frontend word check with its banned list |
| `app/frontend/scripts/server-words.mjs` | The server lines check |
| `app/frontend/scripts/page-words.mjs` | The page text check |
| `app/frontend/scripts/precompress.mjs` | The path-without-spaces trap |
| `app/backend/cmd/holyarrs/words_test.go` | The server-side word test |
| `references/generated-files.md` | Expected resource: each generated file with its command |
| `references/recipes/add-strings.md` | Expected resource: the strings recipe |
| `assets/checklists/build-test-checklist.md` | Expected resource: the build and test checklist |
| `ROUTER.md` | Intent model, `INTENT_SIGNALS` and `RESOURCE_MAP` rows for BUILD_TEST and STRINGS |

---

## 5. SOURCE METADATA

- Group: Build test and repin
- Playbook ID: HR-005
- Canonical root source: `manual-testing-playbook.md`
- Feature file path: `build-test-repin/build-and-test.md`

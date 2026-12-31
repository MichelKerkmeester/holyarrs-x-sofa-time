---
title: "Tasks: Private details check"
description: "Ordered tasks with one Verify command each."
trigger_phrases:
  - "private details check tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 3: private-details-check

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

`C` is `sk-git--holyarrs/scripts/check-private.sh`.

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Confirm the dependencies (`sk-git--holyarrs/tests/lib.sh`). Verify: `test -f sk-git--holyarrs/tests/lib.sh && gitleaks version` exits 0.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Write the lists (`sk-git--holyarrs/assets/private-patterns.tsv`). Verify: `test -s sk-git--holyarrs/assets/private-patterns.tsv && test -s sk-git--holyarrs/assets/forbidden-paths.txt && echo ok` prints `ok`.
- [x] T003 Write the check (`sk-git--holyarrs/scripts/check-private.sh`). Verify: `bash -n sk-git--holyarrs/scripts/check-private.sh` exits 0.
- [x] T004 Write the tests (`sk-git--holyarrs/tests/test-check-private.sh`). Verify: `bash sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`.
- [x] T005 Write the recipe and the route (`sk-git--holyarrs/references/recipes/check-private.md`). Verify: `rg -n 'private-words.txt' sk-git--holyarrs/references/recipes/check-private.md` prints a line and `rg -n 'check-private' sk-git--holyarrs/ROUTER.md` prints a line.
- [x] T006 Update contract and changelog (`sk-git--holyarrs/SKILL.md`). Verify: `rg -n 'check-private' sk-git--holyarrs/SKILL.md` prints a line and `test -f sk-git--holyarrs/changelog/v0.2.0.0.md` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T007 Run all tests (`sk-git--holyarrs/tests/run-all.sh`). Verify: `bash sk-git--holyarrs/tests/run-all.sh` exits 0.
- [x] T008 Run the check on the skill itself before its commit (`sk-git--holyarrs`). Verify: `git add sk-git--holyarrs && bash sk-git--holyarrs/scripts/check-private.sh . --staged` prints `OK: check-private`.
- [x] T009 Show the owner one full run over all our commits (`.`). Verify: `bash sk-git--holyarrs/scripts/check-private.sh . --all` exits 0 or 1, and the counts per rule are written below this list.

### T009 evidence: counts per rule on a full run over all our commits

Command: `HOLYARRS_PRIVATE_WORDS=<test word list> bash sk-git--holyarrs/scripts/check-private.sh . --all`

The test word list held one made-up word. The run exits 1 because the history holds findings. The history is not repaired. This table is the run after the repair round. The first build reported 162 `forbidden-path` and 26 `picture` findings, all pictures of the own concept. They are allowed now. `home-path` and `private-address` grew because the repaired scan reads whole lines and file names.

| Rule | Findings | Places |
|---|---|---|
| `home-path` | 109 | 37 |
| `private-address` | 31 | 12 |
| `email` | 7 | 5 |
| `private-host` | 2 | 2 |
| `private-word` | 2 | 1 |
| `secret` | 1 | 1 |
| `forbidden-path` | 0 | 0 |
| `picture` | 0 | 0 |

Places by rule, listed without the found values:

- `home-path`: 18 files under `sk-holyarrs-nas/`, 8 files under `specs/002-`, `specs/003-`, `specs/004-` and `specs/007-`, 7 files under `specs/context/checks/`, `specs/context/holyarrs/README.md`, a README in the folder `home` under `specs/context/holyarrs/pages/` (the file name itself holds a home path), and the made-up example texts inside `sk-git--holyarrs/assets/private-allow.tsv` and `sk-git--holyarrs/assets/private-patterns.tsv`
- `private-address`: 10 files under `sk-holyarrs-nas/`, and the made-up example texts inside `sk-git--holyarrs/assets/private-allow.tsv` and `sk-git--holyarrs/references/recipes/check-private.md`
- `email`: `sk-code--holyarrs/manual-testing-playbook/build-test-repin/repin-conflict-abort.md`, `sk-git--holyarrs/tests/lib.sh`, `sk-git--holyarrs/tests/test-check-ignored.sh`, `sk-holyarrs-nas/references/troubleshooting.md`, `specs/003-fork-agents-file/002-skeleton-and-discovery/goal.md`
- `private-host`: `fork/write-tool-rules.cjs`, `specs/003-fork-agents-file/002-skeleton-and-discovery/spec.md`
- `private-word`: `specs/004-holyarrs-git-skill/003-private-details-check/goal.md` (the made-up test word stands in the completion criteria of that goal)
- `secret`: `specs/015-f10-public-profiles/001-research-public-profiles/research/iterations/iteration-002.md`
- `forbidden-path` and `picture`: no finding. All pictures in the history stand under `specs/context/holyarrs/concept/` and are allowed

### Repair round evidence: one test case per review point

At the end of the repair round `tests/test-check-private.sh` held 44 cases. 23 cases were ported from the first build. 21 cases were added for the review points. The same test file was run against the first build (script and lists from commit `6fcb5d39d`) and against the repaired build. Before: 23 pass, 21 fail. After: all 44 pass in under 10 seconds. D6 added 15 cases later, 64 in all. See the D6 evidence below.

| Point | Test case | Before (first build) | After (repaired) |
|---|---|---|---|
| 1 whole lines, tabs kept | `tab_content` | FAIL, exit 0 | pass |
| 2 failing git, awk, sort stops | `git_fails`, `awk_fails`, `sort_fails` | FAIL, exit 0 or 1 | pass, exit 2 with `STOP:` |
| 3 gitleaks own exit code, no allow comment | `gitleaks_crash`, `gitleaks_allow_comment` | FAIL, exit 0 | pass |
| 4 `--text` runs gitleaks | `text_secret` | FAIL, exit 0 | pass |
| 5 every commit, merges against every parent | `merge_side_branch` | FAIL, exit 0 | pass |
| 6 names get the content rules | `filename_word`, `filename_home_path`, `filename_renamed` | FAIL, exit 0 | pass |
| 7 names with quotes, spaces, non-ASCII | `name_quote`, `name_space_b`, `name_nonascii` | FAIL, mangled place or exit 0 | pass |
| 8 machine settings stay out | `git_config_proof` | FAIL, no secret found | pass |
| 9 separators that cannot stand in a text | `separator_author`, `separator_message` | FAIL, exit 1 or wrong line | pass |
| 10 a missing tag stops | `tag_missing` | FAIL, exit 0 | pass, exit 2 with `STOP:` |
| 11 concept pictures allowed from a list file | `concept_pictures` | FAIL, concept paths reported | pass |
| 12 path rules ignore letter case | `case_paths` | FAIL, exit 0 | pass |
| 13 no interval expressions | `no_intervals` | FAIL, interval in the pattern file | pass |

### D6 evidence: reviewed fingerprints free a false secret

D6 added one option, one list file and 15 test cases. The cases were written first and run against the script without D6. 14 failed there, `allow_never_secret` passed as a guard. After the build all 64 cases pass.

| Case | Proves |
|---|---|
| `reviewed_frees` | `--fingerprints` prints the fingerprint of an open secret, and one entry frees exactly that finding |
| `reviewed_other_file` | the same line in another file is not freed, the path counts |
| `reviewed_wrong_rule` | the same fingerprint under another rule frees nothing, the rule counts |
| `reviewed_changed_line` | staged reads the index, and a changed line brings the finding back |
| `reviewed_text` | `--text` reads the file |
| `reviewed_second_secret` | two secrets in one file, an entry frees only its own line |
| `reviewed_multiline` | a finding over several lines takes all of them |
| `reviewed_weird_path` | a path with spaces, quotes and non-ASCII letters stays whole |
| `reviewed_malformed` | a malformed entry stops with exit 2 and the line number, never the line text |
| `reviewed_missing` | a missing or unreadable list stops the check |
| `no_hash_tool` | without `shasum` and `sha256sum` the check stops |
| `hash_tool_fails` | a hash tool that fails stops the check |
| `allow_never_secret` | the allow list never frees a secret |
| `output_contract` | the new lines keep the readers of the output working, the `OK:` line keeps its form and stands last |
| `consumer_check_text` | a freed finding lets `check-text.sh` pass, and the new lines do not break its reading |

Each new case was proven by breaking the code once and watching it fail. The fingerprint formula without the path line redded `reviewed_frees`, `reviewed_changed_line`, `reviewed_text`, `reviewed_multiline` and `reviewed_weird_path`. A key without the rule field redded `reviewed_wrong_rule`. A key without the fingerprint field redded `reviewed_changed_line` and `reviewed_second_secret`. A build that ignores the path everywhere redded `reviewed_other_file`. Ignoring `--fingerprints` redded every case that reads a `FINGERPRINT` line. Suppressing the `REVIEWED` line redded every case that reads it. Printing freed findings again redded `reviewed_frees`, `output_contract` and `consumer_check_text`. Ignoring EndLine redded `reviewed_multiline`. Reading the index in `--text` mode redded `reviewed_text` and `consumer_check_text`. Processing only the first finding redded `reviewed_second_secret`. Stripping spaces from the hashed path redded `reviewed_weird_path`. Tolerating a malformed entry redded `reviewed_malformed`. Tolerating a missing list redded `reviewed_missing`. Tolerating a missing hash tool redded `no_hash_tool`. Tolerating a failing hash tool redded `hash_tool_fails`. Letting the allow list free a secret redded `allow_never_secret`. Every break was reverted, and the suite passed again after each revert.

Two bugs were found while the new cases were brought up. The fingerprint records were keyed by the gitleaks rule, while a findings line carries the rule name `secret`, so no `FINGERPRINT` line ever printed. The records now key on the same fields as the findings line. The case `consumer_check_text` declared `local rc` between a command and `rc=$?`, which reset the exit code to 0. The declaration moved above the command.

`assets/reviewed-secrets.tsv` ships with comment lines only. No entry stands in it, because the owner has not said yes to any finding yet.

The T009 table above is the run from the repair round. The history has changed since, through later phases and repins, so a full run today gives other counts: 15 `email`, 8 `home-path`, 6 `private-address`, 1 `private-host`, 2 `private-word` and 5 `secret`, exit 1. The script from before D6 and the script after D6 print byte-identical output on that run, so D6 changed no present finding. The v0.7.0.0 evidence below gives the counts of the current script.

### v0.7.0.0 evidence: the machine-name rule and the ignore-file hole

Two additions came after D6. Both were built test-first, and both stand in the script, the tests, the recipe and the changelog of v0.7.0.0.

**The machine-name rule.** At each run the check reads names of the machine into its own temp folder only: the computer name and the local host name, the login name, the known wifi names, and each `HostName` and `User` value of the ssh config that is no public host. A value found in added lines, file names, messages or the branch name is a finding `PRIVATE machine-name <place>`. The match ignores letter case and counts a whole word only. No output holds a value, not in a finding, not in a `SKIPPED` line, not in a stop reason. Skips print `SKIPPED machine-name <kind> <reason>` with the reason `too short`, `common word`, `origin owner`, `not available`, `pattern` or `public host`. A source that fails stops the check with exit 2. An allow entry never frees the rule. Author, committer and tag records are not scanned.

21 cases were added to `tests/test-check-private.sh`, 85 in all. They were written first and run against the script without the rule. 16 machine-name cases failed there, and `machine_name_author_tag` passed as a guard. Each new case was then proven by one break of the code, each break reverted, with the suite green after each revert:

| Break | What went red |
|---|---|
| B1 the rule never matches | `machine_name_line`, `machine_name_filename`, `machine_name_message`, `machine_name_branch`, `machine_name_login`, `machine_name_wifi`, `machine_name_ssh`, `machine_name_whole_word`, `machine_name_allow`, `machine_name_text`, `machine_name_staged` |
| B2 the match reads letter case | `machine_name_line` |
| B3 no whole-word boundary | `machine_name_whole_word` |
| B4 no too-short skip | `machine_name_short`, `machine_name_ssh` |
| B5 the common-word list emptied | `machine_name_common_word` |
| B6 the origin-owner comparison broken | `machine_name_login_origin` |
| B7 the not-available line silenced | `machine_name_not_available` |
| B8 a failing source read as empty | `machine_name_source_fails` |
| B9 the allow list frees the rule | `machine_name_allow` |
| B10 the report keeps the value | `machine_name_filename` |
| B11 the wifi source not read | `machine_name_wifi` |
| B12 the ssh source not read | `machine_name_ssh` |
| B13 the login source not read | `machine_name_login`, `machine_name_short` |
| B14 tag records scanned | `machine_name_author_tag` |
| B15 the computer-name source not read | 11 cases, among them `machine_name_line` and `machine_name_text` |
| B17 no public-host skip | `machine_name_ssh` |
| B18 no pattern skip | `machine_name_ssh` |

Every one of the 21 new cases is reddened by at least one break. Five bugs were found while the cases were brought up. macOS awk ignores an inline program next to `-f`, so each program now stands in its own file. The owner part of origin was never parsed, because a `sed` replacement was empty. The ssh pattern skip matched only values ending in a wildcard. The case test must put the different letter case in the scanned content, because stored values are lower case. One break produced invalid awk and was redone as a valid break.

**The ignore-file hole.** A `.gitleaksignore` at the root of the scanned repository hid a secret in the git modes, even though the ignore discovery pointed at an empty folder. Four cases were written first with a stand-in repository that holds a planted key and an ignore file with its fingerprint, and one more with a config file: `gitleaksignore_all`, `gitleaksignore_range`, `gitleaksignore_staged` and `gitleaks_toml`. All four failed against the old script with exit 0 instead of 1, which proved the hole. The git modes now scan a mirror clone in the temp folder. The clone holds every ref under the same name and has no working tree, so no ignore file and no config file of the scanned repository reaches gitleaks. The scanned repository is never written to. `--staged` copies the index into the clone, so the staged diff is the same. The ends of a range are resolved to commit ids before the scan, because the clone can name its refs differently. Break B16, scanning the repository instead of the clone, reddened all four cases. A full run over all our commits takes about 13 seconds, under one minute. The recipe, the script comments and the known limitations now describe the fixed behavior. `--text` passes the file itself to `gitleaks dir` and rejects a directory, and a config or ignore file next to that file does not reach gitleaks on the installed version, verified with a stand-in.

**The full run on this machine.** Command: `HOLYARRS_PRIVATE_WORDS=<one made-up word> bash sk-git--holyarrs/scripts/check-private.sh . --all`. Exit 1, about 13 seconds. Counts per rule: 15 `email`, 8 `home-path`, 92 `machine-name`, 6 `private-address`, 1 `private-host`, 4 `private-word`, 5 `secret`. The word list held one made-up word, so the 4 `private-word` findings are that word in old files. The run printed 5 `SKIPPED` lines: 4 wifi values too short, and the ssh config not available in this sandbox.

The 92 `machine-name` findings were attributed with stand-in programs that answer nothing for one source at a time, and no value was printed. 78 findings match a wifi name of five characters that is an everyday word in the prose of the design-system docs. 14 findings match the login name, which stands in old files as the owner part of GitHub addresses. The computer name and the host name match nothing in this history. The login name is not skipped here, because origin of this build repository is a local path with no owner part. On a fork whose origin is a GitHub remote, the origin-owner skip would hide those 14 findings. The fixed common-word list was not grown to fit this machine, because the rule forbids a list of names. Whether an everyday word belongs in that fixed list is the owner's decision.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] `bash sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`
- [x] All 6 completion criteria in `goal.md` exit 0, run from the repository root with bash
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---


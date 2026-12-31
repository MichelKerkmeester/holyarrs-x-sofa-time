---
title: "Implementation Summary"
description: "Private details check: built and tested."
trigger_phrases:
  - "private details check implementation summary"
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
| **Spec Folder** | 003-private-details-check |
| **Completed** | Yes |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

The private details check scans commits, a history, staged changes or a text for secrets and private details. It prints one line per finding with the rule and the place. It never prints the found value. It stops with exit 2 when it cannot check.

The check has four modes. `--range a..b` scans a commit range. `--all` scans every commit since the last release tag. `--staged` scans the staged changes. `--text file` scans one text file.

Ten rules run. `secret` comes from gitleaks. `home-path` finds home folder paths. `private-address` finds private network addresses. `private-host` finds local host names. `email` finds mail addresses outside the allowed domains. `identity` finds author or committer addresses that are not noreply addresses. `private-word` finds words from a private list. `machine-name` finds a name of the machine that the check reads at each run. `forbidden-path` finds paths that never go public. `picture` finds new pictures outside the allowed folders.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `sk-git--holyarrs/scripts/check-private.sh` | Create, repaired, extended with D6 and v0.7.0.0 | The check itself |
| `sk-git--holyarrs/assets/private-patterns.tsv` | Create, repaired | Content patterns per rule, no interval expressions |
| `sk-git--holyarrs/assets/forbidden-paths.txt` | Create | Path patterns that never go public |
| `sk-git--holyarrs/assets/private-allow.tsv` | Create | Allow entries for known fine text |
| `sk-git--holyarrs/assets/allowed-pictures.txt` | Create in the repair round | Picture paths allowed under a forbidden folder |
| `sk-git--holyarrs/references/recipes/check-private.md` | Create, repaired, extended with D6 and v0.7.0.0 | How to run the check and repair findings |
| `sk-git--holyarrs/tests/test-check-private.sh` | Create, repaired, extended with D6 and v0.7.0.0 | One test case per rule, 85 cases after v0.7.0.0 |
| `sk-git--holyarrs/tests/run-all.sh` | Modify | Runs test files in parallel, prints in fixed order |
| `sk-git--holyarrs/SKILL.md` | Modify, version 0.7.0.0 with v0.7.0.0 | Names the check in the contract |
| `sk-git--holyarrs/ROUTER.md` | Modify, version 0.7.0.0 with v0.7.0.0 | Routes the check job |
| `sk-git--holyarrs/changelog/v0.2.0.0.md` | Create, repaired | Release notes |
| `sk-git--holyarrs/assets/reviewed-secrets.tsv` | Create with D6 | Reviewed false secrets as fingerprints, ships without an entry |
| `sk-git--holyarrs/changelog/v0.6.0.0.md` | Create with D6 | Release notes for the reviewed fingerprints |
| `sk-git--holyarrs/changelog/v0.7.0.0.md` | Create with v0.7.0.0 | Release notes for the machine names and the mirror clone |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

The tasks in `tasks.md` ran in order. Each task has one Verify command. All commands pass.

The repaired check reads the commit list with `rev-list` into a file and checks the exit code. It reads the messages with one `log` call into a second file. Per commit it reads the file names as a NUL separated list and the patch as text, each into its own file. Two awk programs turn them into records. The records use a control character as separator, so tabs and pipes in a text stay whole. A third awk program scans the records against the patterns. Every git, awk, sort and grep call writes to a file first and checks its exit code. A full run over the real history stays under one minute.

The test runner starts the cases side by side, each in its own folder, at most eight at a time. A case that changes a list file works on a temporary copy of the whole skill folder. No test writes into the repository. The suite ran in under 10 seconds after the repair round. With the D6 cases it takes about 20 seconds.

D6 added the reviewed fingerprints. The gitleaks report parser now writes one field file per finding. A review loop reads the text of each finding from the commit, the index or the file, hashes the rule, the path and the lines, and frees the finding only when fingerprint, rule and path all equal one entry. The list is validated before the scan, so a malformed entry stops the check with its line number and never with the line text. The report prints `REVIEWED <n> secret findings` when findings were freed, and one `FINGERPRINT` line per open secret with `--fingerprints`. The new cases were written before the script change and failed against the old script. Each one was then proven by breaking the code once and watching it fail.

v0.7.0.0 added the machine-name rule and closed the ignore-file hole. The check reads the computer name, the host name, the login name, the known wifi names and the ssh config values at each run, into its own temp folder only. One shared awk helper library holds the loader, the whole-word match and the redaction, and the scan and report programs are written to files because macOS awk ignores an inline program next to `-f`. The git modes scan a mirror clone in the temp folder, with the range ends resolved to commit ids and the index copied in for `--staged`. The 21 new cases were written first and failed against the old script, and each one was proven by one break of the code, 18 breaks in all.

<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| Records use a control character as separator | A tab or a pipe can stand in a text. Byte 1 cannot. Only awk reads the records, because bash read cannot split on byte 1 |
| File names come from a NUL separated list | The diff header quotes and mangles names with spaces, quotes or non-ASCII letters. `--name-status -z` keeps them exact |
| The diff flags follow the subcommand | git rejects them in front of the subcommand. The calls that cannot take them use `-c` instead |
| Machine settings are pinned twice | The flags name the output format, and environment pairs reach the git that `gitleaks` starts |
| `gitleaks` gets its own exit code | A leak and a crash both exited 1 before. Now a leak exits 10 and every other non-zero code stops the check |
| Patterns are read with `getline` | BSD awk processes backslashes differently in `-v` assignments than in `getline`. `getline` keeps the pattern as written |
| No interval expressions in the patterns | They do not work in every awk. Repeated characters are written out |
| The allow list uses exact text | An entry frees one rule, one path and one exact text. This keeps the list small and auditable |
| The concept picture exception lives in a list file | The review asked for it next to the patterns, not in the script |
| New test data is built from parts | The first build allowlisted its planted values. Building them from parts keeps the test file clean without new allow entries |
| The email filter allows noreply@github.com | The spec says GitHub noreply addresses pass. The code already checked this for the identity rule. The content filter now does the same |
| The fingerprint covers rule, path and line text | An entry that held the value would be a finding itself. The hash holds no value and no commit, so it outlives a rebase |
| The text comes from the commit, the index or the file | The finding is judged on what was scanned, not on the working tree |
| Fingerprint, rule and path are all compared | The rule or the path alone would free too much. The tests prove that each field counts |
| The list is validated before the scan | A broken list never passes as an empty one. The stop names the line, never the text |
| The list ships without an entry | The owner has not said yes to any finding yet |
| `shasum` or `sha256sum`, whichever exists | macOS ships the first, Linux the second. Without both the check stops |
| The git modes scan a mirror clone | gitleaks reads an ignore file and a config file at the root of the scanned repository, even when the ignore discovery points at an empty folder. The clone has no working tree, so neither file reaches gitleaks, and the scanned repository is never written to |
| Range ends are resolved to commit ids | The clone can name its refs differently, so the scan must read the same commits by id |
| `--staged` copies the index into the clone | A local clone carries every object, so the staged diff in the clone is the same as in the scanned repository |
| Machine names are read at each run | Fewer names need the hand-written word list. The values stay in the temp folder, and no output holds one |
| The match counts a whole word only | A short name must not hit inside another word. A letter or digit directly around the match blocks it |
| False alarms are avoided by rule | A minimum length, a fixed short list of common words and the origin-owner skip. No list of names of a machine |
| A failing source stops the check | A broken source must never pass silently. A missing source is skipped with a line that holds no value |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| `bash -n sk-git--holyarrs/scripts/check-private.sh` | Exit 0 |
| `bash sk-git--holyarrs/tests/test-check-private.sh` | PASS, 85 cases after v0.7.0.0, about 21 seconds |
| Each new D6 case proven by one break of the code | 16 breaks, each reddened its cases, every break reverted |
| Each new v0.7.0.0 case proven by one break of the code | 18 breaks, each reddened its cases, every break reverted |
| Test-first run of the v0.7.0.0 cases against the old script | 65 pass, 20 fail: 16 machine-name cases and 4 ignore-file cases |
| Same test file against the first build (commit `6fcb5d39d`) | 23 pass, the 21 repair cases fail |
| `bash sk-git--holyarrs/tests/run-all.sh` | Exit 0, all 13 test files pass |
| `bash sk-git--holyarrs/scripts/check-skill.sh` | `OK: check-skill`, exit 0 |
| `check-private.sh . --staged` on the skill itself, in a throwaway clone | `OK: check-private`, exit 0 |
| `check-private.sh . --all` on the real repo | Exit 1, about 13 seconds, counts in `tasks.md` under the v0.7.0.0 evidence |
| All 6 completion criteria in `goal.md` | Each exits 0 |

## Repair Round

A review found 13 misses in the first build. Each point got one test case. The case was run against the first build and failed there, then the script and the lists were repaired and the case passed. The before and after results per point stand in `tasks.md` under the repair round evidence. The repair changed the script, the pattern file and the test file, and added `assets/allowed-pictures.txt`.

Three bugs were found in the repair itself and fixed before the suite passed. The diff flags must follow the git subcommand. bash read cannot split records on the separator byte, so the report printing moved into awk. The scan appended findings with a truncating redirect and wiped the `gitleaks` findings. The `gitleaks` report parser left the opening quote in three fields, and the test assertions for secret findings now check the exact output line.
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **The history holds findings.** The `--all` run on the real repo finds private addresses, home paths and other details in old commits. The history is not repaired. The owner decides what to do.
2. **BSD awk regex handling.** Patterns are read with `getline` because BSD awk processes backslashes in dynamic regexes differently than gawk. The pattern file uses standard ERE syntax without interval expressions.
3. **The allow list is specific.** Each entry frees one rule, one path and one exact text. If the text changes, the entry stops working. This is by design.
4. **An allow entry cannot hold a tab.** The list is tab separated, so a text with a tab cannot be freed. The made-up example texts inside the tab separated asset files are therefore reported in a full run. An entry whose text matches a rule also reports itself, for the same reason.
5. **mawk is not installed here.** Point 13 was verified with a static grep over the pattern files and with the awk of macOS. How mawk reads the patterns is UNKNOWN.
6. **gitleaks can fail open on bad log options.** A bad `--log-opts` makes gitleaks exit 0 with an empty report. Our own `rev-list` validates the range before gitleaks runs, so the checked paths cannot reach that case. A future change to the range handling could.
7. **A config file next to a scanned text was verified not to reach gitleaks on the installed version.** `gitleaks dir` reads a `.gitleaks.toml` only when the scan target is a directory. The check passes the file itself to `--text` and rejects a directory, and a stand-in run on gitleaks 8.30.1 found the planted key with a config and an ignore file next to it, from every working folder. Another gitleaks version may differ, so this stays a limitation rather than a guarantee.
8. **Some git calls cannot name the diff flags.** `describe`, `for-each-ref`, `symbolic-ref`, `tag` and `rev-parse` reject them, and `rev-parse` echoes unknown flags into its output. Those calls use `-c` settings instead. The review point asked for the flags in every git call, which is impossible for these commands.
9. **Fixed in v0.7.0.0: a `.gitleaksignore` at the root of the scanned repository reached `gitleaks`.** The ignore discovery was pointed at an empty folder, but `gitleaks` read a `.gitleaksignore` at the repository root anyway, and a config file worked the same way. Such a file could hide a `secret` finding in the git modes. The git modes now scan a mirror clone without a working tree, so neither file reaches gitleaks. Verified by the four ignore-file cases, each proven red against the old script with exit 0 instead of 1.
10. **A `FINGERPRINT` line prints only when the fingerprint could be computed.** When the text of a finding cannot be read, the finding stays open and no fingerprint line prints for it. Such a finding can never be freed, because no fingerprint exists for it.
11. **A CRLF line end keeps its carriage return in the fingerprint.** The hash takes the line without its newline. A `\r` before the newline stays in the text, so an entry for a CRLF file must be computed from that text. No test plants CRLF.
12. **A machine name that is an everyday word alarms on prose that uses the word.** On this machine one wifi name of five characters matches 78 lines of the own history, all in the prose of the design-system docs. The fixed common-word list in the script is the only relief, and it was not grown to fit this machine, because the rule forbids a list of names. The owner decides whether an everyday word belongs in that list.
13. **The login name is skipped only when origin has an owner part.** A local origin path has none, so the login name is watched. On this machine it matched 14 old lines that name the same account as the owner part of GitHub addresses. On a fork whose origin is a GitHub remote, the skip hides those findings.
<!-- /ANCHOR:limitations -->

---

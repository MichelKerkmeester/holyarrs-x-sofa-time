---
title: "Feature Specification: Private details check"
description: "One script that reads every commit, a tree or a text and stops on secrets, private places, addresses, names and forbidden files, without printing what it found."
trigger_phrases:
  - "private details check"
  - "git skill phase 3"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 3: private-details-check

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|---|---|
| **Level** | 1 |
| **Priority** | P0 |
| **Status** | Complete |
| **Created** | 2026-12-30 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 3 of 6 |
| **Predecessor** | 002-skill-skeleton-and-modes |
| **Successor** | 004-fork-mode |
| **Handoff Criteria** | `test-check-private.sh` passes and one real run over all our commits has been shown to the owner. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 3** of the HolyArrs Git skill specification.

**Scope Boundary**: The check, its lists, its recipe and its tests. It blocks nothing by itself. Phase 004 calls it before a push.

**Dependencies**:
- `004/skill-skeleton-and-modes` gives the skill root and the stand-in repositories.
- `gitleaks` on the machine.
- `shasum` or `sha256sum` on the machine, for the fingerprints.

**Deliverables**:
- `scripts/check-private.sh`.
- Pattern, forbidden path and allow lists.
- A recipe.
- Tests with made-up secrets.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Decisions 120 and 139 make code, tools and specs public in one repository and ask for a check before every push. The specs folder holds 55 log files with paths of this machine, and nothing reads commits for such details.

### Purpose
A push or a posted text holds no key, no home network address, no personal history and no real name.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
$ gitleaks version
8.30.1
$ rg -l '/Users/[a-z]' specs | sed 's/.*\.//' | sort | uniq -c
  55 out
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- `check-private.sh <repo-dir>` with exactly one of `--range <a>..<b>`, `--all [<rev>]`, `--staged` or `--text <file>`. `--tag <name>` also reads an annotated tag message. `--fingerprints` prints the fingerprint of each open `secret` finding. `--all` reads every commit of ours: from the release tag that `git describe --tags --abbrev=0 --match '[0-9]*.[0-9]*.[0-9]*'` finds below `<rev>` up to `<rev>`, `HEAD` when none is given. That covers code, tools and specs. Without such a tag it ends with exit 2.
- For commits it reads each commit of the set: added lines (merges against the first parent), added and renamed file names, message, author, committer and the branch name. A line that a later commit removes still counts.
- It runs `gitleaks` with `--redact` on the same set, then its own rules.
- The word list is `~/.config/holyarrs-git/private-words.txt`, or the file in `HOLYARRS_PRIVATE_WORDS`. It stands outside every repository. One word or phrase per line, found without regard to case. The owner writes it: names of people, host names, share names and titles of the own history.
- Exit 0 prints `OK: check-private <n> commits, <m> files`. Exit 1 prints one `PRIVATE <rule> <commit>:<path>:<line>` per finding. When the reviewed list freed findings, the check also prints `REVIEWED <n> secret findings`, with nothing about their content. With `--fingerprints` each open `secret` finding prints one more line, `FINGERPRINT <sha256> <gitleaks rule> <commit>:<path>:<line>`, which holds no value and changes no exit code. Exit 2 prints `STOP: <reason>` when it cannot check: no `gitleaks`, no `shasum` and no `sha256sum`, no word list, an empty word list, a bad range, a missing or unreadable `reviewed-secrets.tsv`, a malformed entry in it, or a hash call that fails.
- A new or changed picture outside `design-system/`, `app/`, `docs/`, `.github/` and `specs/context/holyarrs/concept/shots/` is a finding. The check cannot read a picture, so its output lists new pictures with `LOOK: <path>` for the owner.

### Out of Scope
- Cleaning old files or rewriting history - the check reports, the owner decides.
- A Git hook. The machine hooks stay as they are.
- Scanning commits of HolyArrs, which are public already.

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `sk-git--holyarrs/scripts/check-private.sh` | Create | The check |
| `sk-git--holyarrs/assets/private-patterns.tsv` | Create | Rule name and pattern |
| `sk-git--holyarrs/assets/forbidden-paths.txt` | Create | Path patterns that never go public |
| `sk-git--holyarrs/assets/private-allow.tsv` | Create | Rule, path, exact made-up text and reason |
| `sk-git--holyarrs/assets/reviewed-secrets.tsv` | Create | Reviewed false secrets as fingerprints, starts without an entry |
| `sk-git--holyarrs/changelog/v0.6.0.0.md` | Create | Notes on the reviewed fingerprints |
| `sk-git--holyarrs/references/recipes/check-private.md` | Create | How to run it, what each rule means, how to repair |
| `sk-git--holyarrs/tests/test-check-private.sh` | Create | One case per rule |
| `sk-git--holyarrs/SKILL.md` | Modify | The check runs before every push and every posted text |
| `sk-git--holyarrs/ROUTER.md` | Modify | Route the job |
| `sk-git--holyarrs/changelog/v0.2.0.0.md` | Create | Notes |

### Rules

| Rule | Finds |
|---|---|
| `secret` | What `gitleaks` reports |
| `home-path` | `/Users/<name>`, `/home/<name>`, `C:\Users\<name>`, `/volume<n>/` |
| `private-address` | `10.x`, `172.16.x` to `172.31.x`, `192.168.x`, `100.64.x` to `100.127.x`, IPv6 addresses that start with `fd` |
| `private-host` | Names that end in `.local`, `.lan`, `.home.arpa` or `.ts.net` |
| `email` | A mail address other than a GitHub noreply address, `@example.com`, `@example.org`, `@example.net` or the public addresses of HolyArrs |
| `identity` | Author or committer address that is not the noreply address of `user.email`. The committer of GitHub itself passes |
| `private-word` | A word of the list |
| `forbidden-path` | `local/`, `specs/z_personal/`, `ref/`, `.skilled/`, pictures under `specs/context/library/`, `specs/context/holyarrs/` and `specs/context/library/other-apps/` (the notes may go), `specs/**/context/inspiration/`, `.env`, `*.db`, `*.pem`, `*.key`, `*.out`, `*.log` |
| `picture` | A new picture outside the folders above |

`secret` and `private-word` can never be allowed by the allow list. The list is public, so it holds no real value.

A false `secret` is freed only by an entry in `assets/reviewed-secrets.tsv`. An entry is a fingerprint, a tab, the `gitleaks` rule, a tab, the path, a tab, the date of the owner's yes as `YYYY-MM-DD`, a tab and a reason. The fingerprint is a SHA-256 in lower case hex over the rule, a newline, the path, a newline and the full text of the line without its line end. A finding over several lines takes all lines from StartLine to EndLine, joined by newlines. The text comes from the commit for `--range` and `--all`, from the index for `--staged` and from the file for `--text`. A finding is freed only when its own fingerprint, rule and path all equal one entry. When the text of a finding cannot be read, the finding stays. The list ships without an entry, and the owner says yes to each entry that is added.
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | Each rule of the table is found in a made-up commit, also when a later commit removes the line. | `bash sk-git--holyarrs/tests/test-check-private.sh` exits 0 with one case per rule. |
| REQ-002 | No output holds the found value. | The test greps every output for each planted value and finds none. |
| REQ-003 | Without `gitleaks` or with a missing or empty word list the check ends with exit 2. | Test cases `no-gitleaks`, `no-words` and `empty-words` expect `STOP:` and exit 2. |
| REQ-004 | `--all`, `--range`, `--staged` and `--text` work and a clean set passes. | The test runs each form on clean input and expects `OK: check-private` and exit 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-005 | An allow entry frees only its rule, path and exact text, and never `secret` or `private-word`. | Test case `allow` expects a pass for the listed text and a finding for the same text in another file. |
| REQ-006 | The owner sees one real run over all our commits before any first push. | `bash sk-git--holyarrs/scripts/check-private.sh . --all` is run once, and its counts per rule are recorded in `tasks.md`. Findings are not repaired here. |
| REQ-007 | A reviewed fingerprint frees only a `secret` with the same `gitleaks` rule, path and line text. | Test cases expect a pass for the reviewed line, and a finding for the same line in another file, for a changed line, for a second secret in the same file and for a malformed entry. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A planted made-up key, address, path and word are each reported, and none is printed.
- **SC-002**: The check never changes the repository it reads.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | A private detail that no rule names | It goes public | The owner reads the diff before the word to push. The word list grows. |
| Risk | Too many false findings | People stop reading them | Allow entries with a reason, narrow patterns, scan added lines only. |
| Dependency | The word list of the owner | The check stops | Say how to make it. An AI never writes real names into a repository. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which words go into the list is for the owner. None blocks the build, the tests use made-up words.
<!-- /ANCHOR:questions -->

---


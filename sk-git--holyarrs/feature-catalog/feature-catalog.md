---
title: "sk-git-holyarrs: Feature Catalog"
description: "Current-state inventory of the sk-git-holyarrs skill: mode detection, the preflight, the publication gates, the contribute mode tools, the fork mode workflows and the completeness check."
trigger_phrases:
  - "sk-git-holyarrs feature catalog"
  - "holyarrs git skill capabilities"
  - "git skill feature inventory"
importance_tier: normal
contextType: general
last_updated: "2026-12-30"
version: 1.0.0.0
---

# sk-git-holyarrs: Feature Catalog

This document is the current feature inventory for the `sk-git--holyarrs` skill. It covers what the skill does today: how it picks the fork or contribute mode, how it checks the repository before work and before a push, how it carries one fix to HolyArrs, how it works on our own fork, and how it proves that no piece of itself is missing. Each entry links to one per-feature file with the source files, the tests and the playbook scenario that tries the feature or the reason why none does.

---

## 1. OVERVIEW

Use this catalog as the canonical inventory for the live `sk-git-holyarrs` feature surface. The numbered sections below group the skill by capability area, so a reader can move from a top-level summary into the per-feature files without losing the source or test context. The playbook in `manual-testing-playbook/` holds the scenarios that try these features by hand, and each per-feature file names the scenario that tries it or the reason why none does.

---

## 2. MODE AND PREFLIGHT

### Mode detection

#### Description

Picks the fork or contribute mode from the remotes, the branch and the goal, and asks with an ASK: line when the answer is unclear.

#### Current Reality

`scripts/mode.sh` reads the fetch urls of `upstream` and `origin`, the current branch and the goal from the request. It prints `MODE: fork` or `MODE: contribute` with exit 0. It prints `ASK: <reason>` with exit 2 when a remote is unknown, when the branch is detached, when the goal and the branch disagree, or when the branch is neither `sofa-time` nor a `contrib/*` branch. It changes nothing, and the agent says the line and waits for the owner instead of choosing a mode.

#### Source Files

See [`mode-and-preflight/mode-detection.md`](mode-and-preflight/mode-detection.md) for full implementation and test file listings.

---

### Mode protect stop

#### Description

Reads the owner's stop file `local/MODE-PROTECT.md` before both modes, and its stop wins over every other rule of the skill.

#### Current Reality

When this checkout has `local/MODE-PROTECT.md`, the skill reads it before both modes and follows it before each commit, push or post. Git ignores that folder. The file holds the private checks of the owner, and its stop wins over every other rule of the skill. The file is private, so the skill describes what it does and never what it holds. No script reads it. The agent reads it when the skill loads.

#### Source Files

See [`mode-and-preflight/mode-protect-stop.md`](mode-and-preflight/mode-protect-stop.md) for full implementation and test file listings.

---

### Preflight before work

#### Description

Checks the settings of the repository before work starts, reads them only, and stops with one STOP: line when a setting is wrong.

#### Current Reality

`scripts/preflight.sh` reads the remotes, the push url of `upstream`, the signing settings, the commit address and, in fork mode, the ignore state of `specs/`. It prints `OK: preflight <mode>` with exit 0 when every reading is right. It prints one `STOP: <reason>` line with exit 1 when a reading is wrong. It never sets a setting, and on a stop the work does not start.

#### Source Files

See [`mode-and-preflight/preflight-before-work.md`](mode-and-preflight/preflight-before-work.md) for full implementation and test file listings.

---

## 3. PUBLICATION GATES

### Ignore check before publication

#### Description

Probes the ignore rules before a first publication, lists the ignored files of our folders, and stops on a probe that answers wrong.

#### Current Reality

`scripts/check-ignored.sh` reads every row of `assets/ignore-probes.tsv` and checks that each keep path is not ignored and each ignore path is ignored. It stops when a tracked file matches a rule of any `.gitignore` file in the repository. Otherwise it lists every ignored file under `fork/`, `sk-*/`, `specs/` and `design-system/` with `IGNORED:` lines and prints `OK: check-ignored`.

#### Source Files

See [`publication-gates/ignore-check-before-publication.md`](publication-gates/ignore-check-before-publication.md) for full implementation and test file listings.

---

### Private details check

#### Description

Scans commits, a history, staged changes or a text for secrets and private details before a push or a post, and prints the rule and the place of each finding, never the value.

#### Current Reality

`scripts/check-private.sh` runs `gitleaks` and its own rules over the records of the chosen mode: `--range`, `--all`, `--staged` or `--text`, with `--tag` for an annotated tag message. It prints `OK: check-private <n> commits, <m> files` with exit 0 when the scan is clean. It prints one `PRIVATE <rule> <commit>:<path>:<line>` line per finding with exit 1, and the line never shows the found value. It prints `STOP: <reason>` with exit 2 when it cannot check. A false secret is freed only by an entry the owner said yes to in `assets/reviewed-secrets.tsv`, and `--fingerprints` prints the fingerprint of each open secret for that review.

#### Source Files

See [`publication-gates/private-details-check.md`](publication-gates/private-details-check.md) for full implementation and test file listings.

---

### Push gate

#### Description

Runs every check before a push in fork mode, prints the one push command for the owner, and never runs a push itself.

#### Current Reality

`scripts/push-check.sh` runs the preflight, the ignore check, the private check on every commit of ours, a signature check on each of them and the workflow check. When all of them pass it prints one `PUSH (needs the word of the owner):` line with the push command, or one `FORCED PUSH, only the owner runs this:` line with `--force-with-lease` and the old id when the branch was rewritten. It then prints `OK: push-check` and exits 0. It never runs the command and changes nothing.

#### Source Files

See [`publication-gates/push-gate.md`](publication-gates/push-gate.md) for full implementation and test file listings.

---

### Workflow check

#### Description

Stops on a workflow file that has no row in the workflow list, and with --live reads the workflow states with GET calls only.

#### Current Reality

`scripts/check-workflows.sh` compares every file under `.github/workflows/` with the rows of `assets/workflows.tsv` and prints `STOP: new workflow <file>` with exit 1 on a file without a row. With `--live <owner/repo>` it also reads the workflow states with GET calls and prints `ON: <file>` for each workflow that is not `disabled_manually`. It reads only, turns nothing off and edits no file.

#### Source Files

See [`publication-gates/workflow-check.md`](publication-gates/workflow-check.md) for full implementation and test file listings.

---

### Repository settings check

#### Description

Reads the settings of the fork with GET calls only and prints DIFF: for each setting that differs from the wanted list.

#### Current Reality

`scripts/check-repo-settings.sh` reads the settings of one repository with `gh api` GET calls and compares them with `assets/repo-settings.md` and `assets/ruleset-main-protection.json`. It prints `DIFF: <setting>` for each difference and exits 1, `BY HAND: <setting>` for each row the owner confirms by hand, `OK: check-repo-settings` with exit 0 when nothing differs, and `STOP: <reason>` with exit 2 when it cannot read. It writes nothing.

#### Source Files

See [`publication-gates/repository-settings-check.md`](publication-gates/repository-settings-check.md) for full implementation and test file listings.

---

## 4. CONTRIBUTE MODE

### Upstream rules check

#### Description

Compares the pinned rule files of HolyArrs, read fresh from upstream/main, with the lock file, and stops the work on a changed file.

#### Current Reality

`scripts/check-upstream-rules.sh` fetches `upstream` and compares the checksum of each pinned file on `upstream/main` with `assets/upstream-rules.lock`. A difference prints `CHANGED: <path>` and exits 1, and the work stops. `--pin` writes the new sums into the lock file and runs only after the owner read the change. A condition that prevents the check prints `STOP: <reason>` with exit 2.

#### Source Files

See [`contribute-mode/upstream-rules-check.md`](contribute-mode/upstream-rules-check.md) for full implementation and test file listings.

---

### Start a contribution

#### Description

Makes the clean work folder for one fix on a contrib branch that starts at upstream/main, outside the repository.

#### Current Reality

`scripts/start-contribution.sh` runs the upstream rules check and then makes the branch `contrib/<issue>-<slug>` at `upstream/main` in a work folder outside the repository. It prints `OK: start-contribution <branch> <dir>` with exit 0. A changed rule file relays `CHANGED: <path>` with exit 1, and a condition that prevents the start prints `STOP: <reason>` with exit 2. It posts nothing.

#### Source Files

See [`contribute-mode/start-a-contribution.md`](contribute-mode/start-a-contribution.md) for full implementation and test file listings.

---

### Contribution branch check

#### Description

Checks a contribution branch against the rules of contribute mode and prints one FORK line per finding.

#### Current Reality

`scripts/check-contribution.sh` reads the paths of every commit on the branch, with the old and new name of a rename and with removed files, and the added lines of each file patch. It compares them with `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`. It prints `FORK <rule> <place>` for each finding with exit 1, `OK: check-contribution` with exit 0 on a clean branch, and `STOP: <reason>` with exit 2 when it cannot check. It changes nothing.

#### Source Files

See [`contribute-mode/contribution-branch-check.md`](contribute-mode/contribution-branch-check.md) for full implementation and test file listings.

---

### Text check and seal

#### Description

Checks an issue, pull request or reply text for contribute mode, seals it with a checksum, and verifies that a text still matches its seal.

#### Current Reality

`scripts/check-text.sh` runs the private check and the marker words over a text. A pull request text also needs a `Refs #<number>` line, the headings of their template and the unticked CLA box. A ticked CLA box in any Markdown list form stops every text. `seal <file>` prints `SEAL <sha256>`, and `verify <file> <sha256>` prints `OK: same text` or `STOP: the text changed, ask again`. A rule violation prints `STOP: <reason>` with exit 1.

#### Source Files

See [`contribute-mode/text-check-and-seal.md`](contribute-mode/text-check-and-seal.md) for full implementation and test file listings.

---

## 5. FORK MODE

### Commit in fork mode

#### Description

Makes one small signed commit per step on the branch sofa-time, titled Area: what changes, with a plain body and no trailer.

#### Current Reality

The recipes `references/recipes/start-work.md` and `references/recipes/commit.md` and the rules of `references/mode-fork.md` hold the way of working on our own fork. Work starts after the mode and the preflight answer, on the branch `sofa-time` by fast-forward. Each step is one small commit with a cryptographic signature, a title of the form `Area: what changes` and a plain body that says why. No trailer is added, and the owner runs every push.

#### Source Files

See [`fork-mode/commit-in-fork-mode.md`](fork-mode/commit-in-fork-mode.md) for full implementation and test file listings.

---

### Repin to a new release

#### Description

Moves the branch sofa-time to a new release of HolyArrs and replays all our commits on top of it, and pushes nothing.

#### Current Reality

`fork/repin.sh` with the recipe `references/recipes/repin.md` moves our fork to a newer HolyArrs release when the owner asks. `status` prints the current base, our commits and the newest release. The move replays all our commits on the new base, rewrites the tool rules and runs the checks. It pushes nothing, and the forced push with a lease stays in the hand of the owner. `undo` runs only before new commits exist.

#### Source Files

See [`fork-mode/repin-to-a-new-release.md`](fork-mode/repin-to-a-new-release.md) for full implementation and test file listings.

---

## 6. SKILL MAINTENANCE

### Skill completeness check

#### Description

Checks that no recipe, route, test or link of the skill is missing, and prints OK: check-skill when the skill is complete.

#### Current Reality

`scripts/check-skill.sh` checks that the nine recipes exist in `references/recipes/` and are routed in `ROUTER.md`, that every script in `scripts/` has a test in `tests/`, and that every relative link in the Markdown files of the skill resolves. It prints one `STOP:` line per problem with exit 1, or `OK: check-skill` with exit 0. It changes nothing, and a copy of the skill checks itself.

#### Source Files

See [`skill-maintenance/skill-completeness-check.md`](skill-maintenance/skill-completeness-check.md) for full implementation and test file listings.

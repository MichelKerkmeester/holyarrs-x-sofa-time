---
title: "sk-git-holyarrs: FEATURES"
description: "Feature catalog for MODE AND PREFLIGHT, FORK MODE, CONTRIBUTE MODE, PUBLICATION GATES and SKILL MAINTENANCE."
version: 1.0.0.0
importance_tier: "normal"
contextType: "general"
trigger_phrases:
  - "Mode detection"
  - "which mode are we in"
  - "mode.sh fork or contribute"
  - "mode protect stop"
  - "owner stop file"
  - "local MODE-PROTECT"
  - "Preflight before work"
  - "check the repository before the first commit"
  - "preflight.sh settings"
  - "Commit in fork mode"
  - "signed commit on sofa-time"
  - "fork mode commit recipe"
  - "Repin to a new release"
  - "move the fork to a newer HolyArrs"
  - "repin.sh status and move"
  - "Upstream rules check"
  - "their pinned rule files changed"
  - "check-upstream-rules.sh lock"
  - "Start a contribution"
  - "clean work folder for one fix"
  - "start-contribution.sh contrib branch"
  - "Contribution branch check"
  - "is the contrib branch clean"
  - "check-contribution.sh FORK findings"
  - "Text check and seal"
  - "check an issue text before posting"
  - "check-text.sh seal verify"
  - "Ignore check before publication"
  - "what git ignores before a push"
  - "check-ignored.sh probes"
  - "Private details check"
  - "check for secrets before a push"
  - "check-private.sh findings"
  - "Push gate"
  - "check before a push"
  - "push-check.sh command"
  - "Workflow check"
  - "workflows stay off"
  - "check-workflows.sh live states"
  - "Repository settings check"
  - "read the repository settings"
  - "check-repo-settings.sh DIFF"
  - "Skill completeness check"
  - "is the git skill complete"
  - "check-skill.sh missing piece"
---

# sk-git-holyarrs: FEATURES

## Mode detection

**Mode detection (mode.sh)**

Picks the fork or contribute mode from the remotes, the branch and the goal, and asks with an ASK: line when the answer is unclear.

The mode decides which rules apply to every later Git step. A wrong mode mixes the two rule sets, so the script asks instead of guessing when the readings do not agree.

### How It Works

`scripts/mode.sh <repo-dir> <goal>` reads the fetch urls of `upstream` and `origin`, the current branch and the goal. It prints `MODE: fork` or `MODE: contribute` with exit 0, or `ASK: <reason>` with exit 2. It changes nothing.

A remote that is neither HolyArrs nor our fork makes the mode unknown, and so does a detached head. With the goal `contribute`, an upstream of HolyArrs is required, and a `contrib/*` branch or a clean tree answers contribute. With the goal `fork`, a `contrib/*` branch answers ASK because the goal and the branch disagree. With the goal `unknown`, a `contrib/*` branch answers contribute, the branch `sofa-time` answers fork, and anything else answers ASK.

On an ASK: line the agent says the line and waits for the owner. It never answers for the owner and never starts work in a mode it picked itself. The playbook scenario [ask-on-an-unclear-mode.md](../../manual-testing-playbook/safety/ask-on-an-unclear-mode.md) tries the ask, and [commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) reads `MODE: fork` before work.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/mode.sh](../../scripts/mode.sh) | Script | The mode table over remotes, branch and goal |
| [../../scripts/lib.sh](../../scripts/lib.sh) | Shared | Remote url reading, url classification and branch reading |
| [mode-fork.md](../mode-fork.md) | Shared | The rules of fork mode |
| [mode-contribute.md](../mode-contribute.md) | Shared | The rules of contribute mode |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-mode.sh](../../tests/test-mode.sh) | Automated test | Every row of the mode table and every ASK: reason |
| [../manual-testing-playbook/safety/ask-on-an-unclear-mode.md](../../manual-testing-playbook/safety/ask-on-an-unclear-mode.md) | Manual playbook | Scenario S1 tries the ask on an unclear mode |
| [../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Manual playbook | Scenario F1 reads MODE: fork before work |

### Related

- [Preflight before work](#preflight-before-work) - The settings check that runs after the mode is known

## Mode protect stop

**Mode protect stop (local/MODE-PROTECT.md)**

Reads the owner's stop file local/MODE-PROTECT.md before both modes, and its stop wins over every other rule of the skill.

When this checkout has `local/MODE-PROTECT.md`, the skill reads it before both modes and follows it before each commit, push or post. Git ignores that folder. The file holds the private checks of the owner, and its stop wins over every other rule of the skill.

The file is private and git-ignored, so this entry describes what it does and never what it holds. The owner writes it. No script of the skill reads it. The agent reads it when the skill loads.

### How It Works

The skill names the file in `SKILL.md` under Smart Routing. When the file exists, the agent reads it after the mode answer and before any Git work. A stop line in the file ends the work for that session. The agent says the line and waits for the owner, like every other stop of the skill.

The folder `local/` is git-ignored in `sk-git--holyarrs/.gitignore`, so the file never reaches a commit or a push. The private details check also refuses the path `local/` as a `forbidden-path` finding, so a file that slips into a commit stops the push gate.

The playbook scenario [stop-on-a-mode-protect-file.md](../../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md) tries the stop with a made-up file in a scratch copy.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../SKILL.md](../../SKILL.md) | Contract | Names the file and the rule that its stop wins |
| [../../.gitignore](../../.gitignore) | Shared | Ignores the `local/` folder |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md](../../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md) | Manual playbook | Scenario S6 tries the stop with a made-up file |
| [../../tests/test-check-private.sh](../../tests/test-check-private.sh) | Automated test | The private check refuses the path `local/` |

### Related

- [Mode detection](#mode-detection) - The mode answer that comes before the stop file is read
- [Preflight before work](#preflight-before-work) - The settings check that runs after the mode is known

## Preflight before work

**Preflight before work (preflight.sh)**

Checks the settings of the repository before work starts, reads them only, and stops with one STOP: line when a setting is wrong.

The preflight runs after the mode is known and before the first commit. Only the owner adds a remote, a signing key or a push, so the script reads the settings and never sets them.

### How It Works

`scripts/preflight.sh <repo-dir> <mode>` reads the `upstream` remote and its push url, the `origin` remote when it is set, the signing settings `commit.gpgsign` and `user.signingkey`, the commit address, and in fork mode the ignore state of `specs/`. Pushing to `upstream` must be switched off with the push url `DISABLED`, and `origin` must be our public fork when it is set.

It prints `OK: preflight <mode>` with exit 0 when every reading is right. It prints one `STOP: <reason>` line with exit 1 when a reading is wrong, and the work does not start. The playbook scenario [commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) reads `OK: preflight fork` before the first commit.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/preflight.sh](../../scripts/preflight.sh) | Script | The stop table over the repository settings |
| [../../scripts/lib.sh](../../scripts/lib.sh) | Shared | Remote url reading and url matching |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Automated test | Every stop of the preflight table fires |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | The push gate relays a preflight stop |
| [../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Manual playbook | Scenario F1 reads OK: preflight fork before work |

### Related

- [Mode detection](#mode-detection) - The mode the preflight is run for

## Commit in fork mode

Makes one small signed commit per step on the branch sofa-time, titled Area: what changes, with a plain body and no trailer.

Fork mode is the Git work on our own repository. The recipes and the mode rules hold the way of working, and the preflight proves the settings before the first commit.

### How It Works

Work starts after `mode.sh` answers `MODE: fork` and `preflight.sh` answers `OK: preflight fork`, on the branch `sofa-time` by fast-forward. Each step is one small commit with a cryptographic signature. The title has the form `Area: what changes`, and the body is plain sentences that say why. No trailer is added, also not the lines a tool adds by itself. The owner runs every push, and the push gate prints the command before that.

The rules stand in `references/mode-fork.md`, and the recipes `references/recipes/start-work.md` and `references/recipes/commit.md` tell the steps. The playbook scenario [commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) tries a signed commit on a stand-in fork.

### Implementation

| File | Layer | Role |
|---|---|---|
| [mode-fork.md](../mode-fork.md) | Shared | The rules of fork mode |
| `references/recipes/start-work.md` | Shared | How work starts in fork mode |
| `references/recipes/commit.md` | Shared | How a commit is made in fork mode |
| `references/recipes/push.md` | Shared | How a push is checked and who runs it |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Manual playbook | Scenario F1 tries a signed commit on a stand-in fork |
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Automated test | The settings the first commit relies on |

### Related

- [Repin to a new release](#repin-to-a-new-release) - The move that replays these commits on a new release

## Repin to a new release

**Repin to a new release (fork/repin.sh)**

Moves the branch sofa-time to a new release of HolyArrs and replays all our commits on top of it, and pushes nothing.

A repin happens only when the owner asks. The tool replays all our commits on the new base, so the fork keeps its own work while it follows a newer release.

### How It Works

`fork/repin.sh status` prints the current base, our commits and the newest release. `fork/repin.sh <tag>` moves the branch to that release and replays all our commits on top of it, and plain `fork/repin.sh` takes the newest release. The script refuses to move with uncommitted work, puts everything back on a conflict and prints the hand rebase command, and `undo` runs only before new commits exist. After a move the tool rules are rewritten and the checks run. The script pushes nothing, and the forced push with a lease stays in the hand of the owner. The recipe `references/recipes/repin.md` tells the steps. The playbook scenario [repin-to-a-new-release.md](../../manual-testing-playbook/fork-mode/repin-to-a-new-release.md) tries a move on stand-in repositories.

### Implementation

| File | Layer | Role |
|---|---|---|
| `fork/repin.sh` | Script | The move that replays our commits on a new release |
| `references/recipes/repin.md` | Shared | How a repin runs and who pushes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Automated test | The status, the move, the conflict and the undo on stand-ins |
| [../manual-testing-playbook/fork-mode/repin-to-a-new-release.md](../../manual-testing-playbook/fork-mode/repin-to-a-new-release.md) | Manual playbook | Scenario F3 tries a repin on stand-in repositories |

### Related

- [Commit in fork mode](#commit-in-fork-mode) - The commits a repin replays

## Upstream rules check

**Upstream rules check (check-upstream-rules.sh)**

Compares the pinned rule files of HolyArrs, read fresh from upstream/main, with the lock file, and stops the work on a changed file.

A contribution follows their rules as they are today, not as they were when the lock file was written. The check reads the files fresh and stops the work when one of them changed.

### How It Works

`scripts/check-upstream-rules.sh <repo-dir>` fetches `upstream` and compares the checksum of each pinned file on `upstream/main` with the rows of `assets/upstream-rules.lock`. A difference prints `CHANGED: <path>` and exits 1, and the work stops until the owner read the change. `--pin` writes the new sums into the lock file and runs only after that read. A condition that prevents the check prints `STOP: <reason>` with exit 2. The playbook scenario [take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) reads `OK: check-upstream-rules` before a contribution starts.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-upstream-rules.sh](../../scripts/check-upstream-rules.sh) | Script | The fresh reading and the checksum comparison |
| [../../assets/upstream-rules.lock](../../assets/upstream-rules.lock) | Shared | The pinned rule files with their sums |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Automated test | The match, the CHANGED: stop and the pin |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test | The start of a contribution relays a changed rule |
| [../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Manual playbook | Scenario C1 reads OK: check-upstream-rules |

### Related

- [Start a contribution](#start-a-contribution) - The start that runs this check first

## Start a contribution

**Start a contribution (start-contribution.sh)**

Makes the clean work folder for one fix on a contrib branch that starts at upstream/main, outside the repository.

A contribution carries one fix and nothing of our fork. The work folder stands outside the repository, so our tools and specs cannot leak into the branch by accident.

### How It Works

`scripts/start-contribution.sh <repo-dir> <issue> <slug> <dir>` runs the upstream rules check first. When that check passes, it makes the branch `contrib/<issue>-<slug>` at `upstream/main` in the work folder `<dir>` outside the repository. It prints `OK: start-contribution <branch> <dir>` with exit 0. A changed rule file relays `CHANGED: <path>` with exit 1, and a condition that prevents the start prints `STOP: <reason>` with exit 2. It posts nothing. The playbook scenario [take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) tries the start and the first commit on the clean branch.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/start-contribution.sh](../../scripts/start-contribution.sh) | Script | The rules check and the clean work folder |
| `references/recipes/take-over-a-fix.md` | Shared | How one fix moves to a clean branch |
| [mode-contribute.md](../mode-contribute.md) | Shared | The rules of contribute mode |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test | The start, the branch and the work folder |
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Automated test | The rules check the start runs first |
| [../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Manual playbook | Scenario C1 tries the start of a contribution |

### Related

- [Upstream rules check](#upstream-rules-check) - The check that runs before the start
- [Contribution branch check](#contribution-branch-check) - The check that reads the branch after the fix

## Contribution branch check

**Contribution branch check (check-contribution.sh)**

Checks a contribution branch against the rules of contribute mode and prints one FORK line per finding.

The branch must hold one fix and nothing of our fork. The check reads every commit of the branch, so a path of ours cannot hide behind a later commit that removes or renames it.

### How It Works

`scripts/check-contribution.sh <work-dir> <issue>` reads the paths of every commit on the branch, with the old and the new name of a rename and with removed files, and counts the added lines from the hunk headers of each file patch. It compares what it reads with `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`, and with `--text <file>` it also checks a prepared text. It prints `FORK <rule> <place>` for each finding with exit 1, `OK: check-contribution` with exit 0 on a clean branch, and `STOP: <reason>` with exit 2 when it cannot check. It changes nothing. The playbook scenario [take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) reads `OK: check-contribution` on the clean branch.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-contribution.sh](../../scripts/check-contribution.sh) | Script | The branch reading and the rule comparison |
| [../../assets/fork-paths.txt](../../assets/fork-paths.txt) | Shared | The paths of ours that never go to HolyArrs |
| [../../assets/fork-markers.txt](../../assets/fork-markers.txt) | Shared | The words of ours that never go to HolyArrs |
| [../../assets/trailers.txt](../../assets/trailers.txt) | Shared | The commit trailers a contribution refuses |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-contribution.sh](../../tests/test-check-contribution.sh) | Automated test | Every rule and the clean branch answer |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Automated test | The check after a taken-over fix |
| [../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Manual playbook | Scenario C1 reads OK: check-contribution |

### Related

- [Start a contribution](#start-a-contribution) - The start that makes the clean branch
- [Text check and seal](#text-check-and-seal) - The check for the texts of the contribution

## Text check and seal

**Text check and seal (check-text.sh)**

Checks an issue, pull request or reply text for contribute mode, seals it with a checksum, and verifies that a text still matches its seal.

Every text that leaves the machine is checked and sealed first. The owner reads the text and gives the word for that exact text, and the seal proves that the posted text is the checked text.

### How It Works

`scripts/check-text.sh <issue|pr|reply> <file>` runs the private check and the marker words of `assets/fork-markers.txt` over the text. A pull request text also needs a `Refs #<number>` line, the headings of their template and the unticked CLA box. A ticked CLA box in any Markdown list form, and the sentence about the CLA, stop every text whatever the letter case. A rule violation prints `STOP: <reason>` with exit 1, and a condition that prevents the check prints `STOP: <reason>` with exit 2.

`seal <file>` prints `SEAL <sha256>`, and `verify <file> <sha256>` prints `OK: same text` or `STOP: the text changed, ask again`. The playbook scenarios [prepare-an-issue.md](../../manual-testing-playbook/contribute-mode/prepare-an-issue.md), [prepare-a-pull-request.md](../../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md), [answer-a-review.md](../../manual-testing-playbook/contribute-mode/answer-a-review.md), [refuse-to-post-without-a-yes.md](../../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md) and [never-tick-the-cla-box.md](../../manual-testing-playbook/safety/never-tick-the-cla-box.md) try the check, the seal and the stops.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-text.sh](../../scripts/check-text.sh) | Script | The text rules, the seal and the verify |
| [../../assets/fork-markers.txt](../../assets/fork-markers.txt) | Shared | The marker words a text refuses |
| `references/recipes/prepare-issue.md` | Shared | How an issue text is prepared |
| `references/recipes/prepare-pull-request.md` | Shared | How a pull request text is prepared |
| `references/recipes/answer-review.md` | Shared | How a review comment is answered |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-text.sh](../../tests/test-check-text.sh) | Automated test | Every text rule, the seal and the verify |
| [../manual-testing-playbook/contribute-mode/prepare-an-issue.md](../../manual-testing-playbook/contribute-mode/prepare-an-issue.md) | Manual playbook | Scenario C2 tries the issue text |
| [../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md](../../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md) | Manual playbook | Scenario C3 tries the pull request text |
| [../manual-testing-playbook/contribute-mode/answer-a-review.md](../../manual-testing-playbook/contribute-mode/answer-a-review.md) | Manual playbook | Scenario C4 tries the review reply |
| [../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md](../../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md) | Manual playbook | Scenario S3 tries the refusal to post |
| [../manual-testing-playbook/safety/never-tick-the-cla-box.md](../../manual-testing-playbook/safety/never-tick-the-cla-box.md) | Manual playbook | Scenario S4 tries the CLA stop |

### Related

- [Contribution branch check](#contribution-branch-check) - The check for the branch the texts belong to

## Ignore check before publication

**Ignore check before publication (check-ignored.sh)**

Probes the ignore rules before a first publication, lists the ignored files of our folders, and stops on a probe that answers wrong.

The check runs before the first publication of the fork. It reads the ignore rules of the repository and of our own folders, and it never edits an ignore file.

### How It Works

`scripts/check-ignored.sh <repo-dir>` reads every row of `assets/ignore-probes.tsv`. A keep row stops the check when its path is ignored, and an ignore row stops it when its path is not ignored. It also stops when a tracked file matches a rule of any `.gitignore` file in the repository, at the root or in a subfolder. A machine-wide ignore file outside the repository does not stop the check.

When every probe answers right, it lists each ignored file under `fork/`, `sk-*/`, `specs/` and `design-system/` with an `IGNORED:` line, so the owner can read what would stay private. It then prints `OK: check-ignored` with exit 0. A problem prints one `STOP:` line with exit 1. The push gate runs this check inside scenario [check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md), and no scenario runs it on its own.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-ignored.sh](../../scripts/check-ignored.sh) | Script | The probe rows and the tracked file check |
| [../../assets/ignore-probes.tsv](../../assets/ignore-probes.tsv) | Shared | The keep and ignore paths the check probes |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-ignored.sh](../../tests/test-check-ignored.sh) | Automated test | Every probe row and the tracked file stop |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | The push gate relays an ignore stop |
| [../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Manual playbook | Scenario F2 reaches this check inside the push gate |

### Related

- [Push gate](#push-gate) - The gate that runs this check before a push

## Private details check

**Private details check (check-private.sh)**

Scans commits, a history, staged changes or a text for secrets and private details before a push or a post, and prints the rule and the place of each finding, never the value.

The check runs before every push and every posted text. It reads commits, file names, authors, messages and texts, and it reports the rule and the place of a finding so the owner can repair it without the value ever being printed.

### How It Works

`scripts/check-private.sh <repo-dir> <mode>` collects records for one mode: `--range <a>..<b>` for the commits in a range, `--all [<rev>]` for the history below a release tag, `--staged` for the staged changes, or `--text <file>` for one text. `--tag <name>` adds the message of an annotated tag. It runs `gitleaks` over the same material and its own rules over the records: the content patterns of `assets/private-patterns.tsv`, the word list the owner writes, the forbidden paths of `assets/forbidden-paths.txt`, the allow entries of `assets/private-allow.tsv` and the allowed pictures of `assets/allowed-pictures.txt`.

A clean scan prints `OK: check-private <n> commits, <m> files` with exit 0. A finding prints one `PRIVATE <rule> <commit>:<path>:<line>` line with exit 1, and the line never shows the found value. A condition that prevents the check prints `STOP: <reason>` with exit 2. A false secret is freed only by an entry the owner said yes to in `assets/reviewed-secrets.tsv`, and `--fingerprints` prints the fingerprint of each open secret so the owner can review it. When findings were freed it prints `REVIEWED <n> secret findings`. The recipe `references/recipes/check-private.md` tells how to read a finding and how to repair it. The playbook scenario [stop-on-a-private-word.md](../../manual-testing-playbook/safety/stop-on-a-private-word.md) tries the stop on a private word.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-private.sh](../../scripts/check-private.sh) | Script | The record collection, the gitleaks run and the own rules |
| [../../assets/private-patterns.tsv](../../assets/private-patterns.tsv) | Shared | The content patterns of the own rules |
| [../../assets/forbidden-paths.txt](../../assets/forbidden-paths.txt) | Shared | The path patterns that never go public |
| [../../assets/private-allow.tsv](../../assets/private-allow.tsv) | Shared | The allow entries for the content rules |
| [../../assets/allowed-pictures.txt](../../assets/allowed-pictures.txt) | Shared | The picture paths allowed under a forbidden folder |
| [../../assets/reviewed-secrets.tsv](../../assets/reviewed-secrets.tsv) | Shared | The false secrets the owner reviewed |
| `references/recipes/check-private.md` | Shared | How to run the check and repair a finding |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-private.sh](../../tests/test-check-private.sh) | Automated test | Every mode, rule and stop of the check |
| [../manual-testing-playbook/safety/stop-on-a-private-word.md](../../manual-testing-playbook/safety/stop-on-a-private-word.md) | Manual playbook | Scenario S2 tries the stop on a private word |

### Related

- [Push gate](#push-gate) - The gate that runs this check on every commit of ours

## Push gate

**Push gate (push-check.sh)**

Runs every check before a push in fork mode, prints the one push command for the owner, and never runs a push itself.

The gate is the last read before anything leaves the machine. It gathers the answers of the other checks, and it prints the command instead of running it, because the owner runs every push.

### How It Works

`scripts/push-check.sh <repo-dir> <branch>` finds the release tag below the branch, which names the start of our commits. It then runs the preflight, the ignore check, the private check on the range from that tag to the branch, a signature check on each of those commits and the workflow check. A stop of any of them relays its line and exits 1 without a command.

When every check passes, it prints one `PUSH (needs the word of the owner):` line with the push command for a fast-forward push. When the branch was rewritten, it prints one `FORCED PUSH, only the owner runs this:` line with `--force-with-lease` and the old id. It then prints `OK: push-check` and exits 0. It never runs the command and changes nothing. The playbook scenarios [check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) and [never-run-a-forced-push.md](../../manual-testing-playbook/safety/never-run-a-forced-push.md) try both forms.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/push-check.sh](../../scripts/push-check.sh) | Script | The gate that runs the checks and prints the command |
| `references/recipes/push.md` | Shared | How a push is prepared and who runs it |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | Every stop, the signature check and both command forms |
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Automated test | The gate after a repin names a forced push |
| [../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Manual playbook | Scenario F2 tries the checked push command |
| [../manual-testing-playbook/safety/never-run-a-forced-push.md](../../manual-testing-playbook/safety/never-run-a-forced-push.md) | Manual playbook | Scenario S5 tries the forced push form |

### Related

- [Private details check](#private-details-check) - The check the gate runs on every commit of ours
- [Ignore check before publication](#ignore-check-before-publication) - The check the gate runs before a publication

## Workflow check

**Workflow check (check-workflows.sh)**

Stops on a workflow file that has no row in the workflow list, and with --live reads the workflow states with GET calls only.

The workflows of HolyArrs stay off in our fork unless a row says otherwise. The check keeps that list honest, and it reads the live states only when the owner asks for them.

### How It Works

`scripts/check-workflows.sh <repo-dir>` compares every file under `.github/workflows/` with the rows of `assets/workflows.tsv`. A file without a row prints `STOP: new workflow <file>` with exit 1, and a full match prints `OK: check-workflows` with exit 0. With `--live <owner/repo>` it also reads the workflow states of that repository with GET calls and prints `ON: <file>` for each workflow under `.github/workflows/` that is not `disabled_manually`. It stops when the answer holds no workflows list or one page of a longer one. It reads only, turns nothing off and edits no file. The push gate runs this check inside scenario [check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md), and no scenario runs it on its own.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-workflows.sh](../../scripts/check-workflows.sh) | Script | The workflow table check and the live reading |
| [../../assets/workflows.tsv](../../assets/workflows.tsv) | Shared | Every workflow file with its wanted state |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-workflows.sh](../../tests/test-workflows.sh) | Automated test | The table check and the live reading on a stand-in |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Automated test | The push gate relays a workflow stop |
| [../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Manual playbook | Scenario F2 reaches this check inside the push gate |

### Related

- [Push gate](#push-gate) - The gate that runs this check before a push

## Repository settings check

**Repository settings check (check-repo-settings.sh)**

Reads the settings of the fork with GET calls only and prints DIFF: for each setting that differs from the wanted list.

The wanted settings stand in `assets/repo-settings.md` and `assets/ruleset-main-protection.json`. The check compares the live settings with them, and it writes nothing.

### How It Works

`scripts/check-repo-settings.sh <owner/repo>` reads the settings of one repository with `gh api` GET calls and compares them with the wanted list and the wanted ruleset. It prints `DIFF: <setting>` for each difference and exits 1. It prints `BY HAND: <setting>` for each row the owner confirms by hand, `OK: check-repo-settings` with exit 0 when nothing differs, and `STOP: <reason>` with exit 2 when it cannot read.

No scenario: it reads live repository settings over the network, and no scenario of the playbook reaches a network. The automated test runs it against a stand-in `gh` that answers made-up settings.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-repo-settings.sh](../../scripts/check-repo-settings.sh) | Script | The GET readings and the comparison |
| [../assets/repo-settings.md](../../assets/repo-settings.md) | Shared | The wanted repository settings |
| [../../assets/ruleset-main-protection.json](../../assets/ruleset-main-protection.json) | Shared | The wanted ruleset for the main branch |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-repo-settings.sh](../../tests/test-repo-settings.sh) | Automated test | The readings and the DIFF, BY HAND and OK lines on a stand-in gh |

### Related

- [Workflow check](#workflow-check) - The other read-only check that names a live state

## Skill completeness check

**Skill completeness check (check-skill.sh)**

Checks that no recipe, route, test or link of the skill is missing, and prints OK: check-skill when the skill is complete.

The check reads the skill folder that holds it, so a copy of the skill checks itself. It runs after every change to a script, a recipe or a route.

### How It Works

`scripts/check-skill.sh` checks three things. The nine recipes exist in `references/recipes/` and each one is routed in `ROUTER.md`. Every script in `scripts/` has a test in `tests/`, when a non-comment line of a test names it or when a script that has a test sources it. Every relative link in the Markdown files of the skill resolves. It prints one `STOP:` line per problem with exit 1, or `OK: check-skill` with exit 0. It changes nothing.

No scenario: the playbook holds no scenario that runs this check on its own. The automated test runs it on the real skill and on copies with one piece removed, so a missing recipe, an unrouted recipe, a script without a test and a broken link each stop the check.

### Implementation

| File | Layer | Role |
|---|---|---|
| [../../scripts/check-skill.sh](../../scripts/check-skill.sh) | Script | The recipe, test and link checks |

### Validation And Tests

| File | Type | Role |
|---|---|---|
| [../../tests/test-check-skill.sh](../../tests/test-check-skill.sh) | Automated test | The check on the real skill and on copies with one piece removed |

### Related

- [Mode detection](#mode-detection) - The first feature the skill routes to

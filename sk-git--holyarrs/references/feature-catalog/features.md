---
title: "sk-git-holyarrs: Features"
description: "Feature catalog for mode and preflight, fork mode, contribute mode, publication gates and skill maintenance."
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

# sk-git-holyarrs: Features

[All features](feature-catalog.md) · [Mode detection](#mode-detection) · [Mode protect stop](#mode-protect-stop) · [Preflight before work](#preflight-before-work) · [Commit in fork mode](#commit-in-fork-mode) · [Repin to a new release](#repin-to-a-new-release) · [Upstream rules check](#upstream-rules-check) · [Start a contribution](#start-a-contribution) · [Contribution branch check](#contribution-branch-check) · [Text check and seal](#text-check-and-seal) · [Ignore check before publication](#ignore-check-before-publication) · [Private details check](#private-details-check) · [Push gate](#push-gate) · [Workflow check](#workflow-check) · [Repository settings check](#repository-settings-check) · [Skill completeness check](#skill-completeness-check)

---

## Mode detection

Use this to learn which rule set applies to the Git work in this checkout. A wrong mode mixes the two rule sets, so the script asks instead of guessing when the readings disagree.

### How it works

- `scripts/mode.sh <repo-dir> <goal>` reads the fetch urls of `upstream` and `origin`, the current branch and the goal.
- It prints `MODE: fork` or `MODE: contribute` with exit 0, or `ASK: <reason>` with exit 2.
- A remote that is neither HolyArrs nor our fork makes the mode unknown, and so does a detached head.
- With the goal `contribute`, an upstream of HolyArrs is required, and a `contrib/*` branch or a clean tree answers contribute.
- With the goal `fork`, a `contrib/*` branch answers ASK because the goal and the branch disagree.
- With the goal `unknown`, a `contrib/*` branch answers contribute and the branch `sofa-time` answers fork. Anything else answers ASK.

### Limits

- It changes nothing.
- On an ASK: line the agent says the line and waits for the owner. It never answers for the owner and never starts work in a mode it picked itself.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/mode.sh](../../scripts/mode.sh) | Code | The mode table over remotes, branch and goal |
| [../../scripts/lib.sh](../../scripts/lib.sh) | Code | Remote url reading, url classification and branch reading |
| [mode-fork.md](../mode-fork.md) | Document | The rules of fork mode |
| [mode-contribute.md](../mode-contribute.md) | Document | The rules of contribute mode |
| [../../tests/test-mode.sh](../../tests/test-mode.sh) | Test | Every row of the mode table and every ASK: reason |
| [../manual-testing-playbook/safety/ask-on-an-unclear-mode.md](../../manual-testing-playbook/safety/ask-on-an-unclear-mode.md) | Playbook | Scenario S1 tries the ask on an unclear mode |
| [../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Playbook | Scenario F1 reads MODE: fork before work |

### Related

- [Preflight before work](#preflight-before-work) - The settings check that runs after the mode is known

---

## Mode protect stop

Use this when the owner keeps private checks in this checkout. The skill reads the stop file `local/MODE-PROTECT.md` before both modes and follows it before each commit, push or post.

### How it works

- The skill names the file in `SKILL.md` under Smart Routing.
- When the file exists, the agent reads it after the mode answer and before any Git work.
- A stop line in the file ends the work for that session.
- The agent says the line and waits for the owner, like every other stop of the skill.
- The folder `local/` is git-ignored in `sk-git--holyarrs/.gitignore`, so the file never reaches a commit or a push.
- The private details check also refuses the path `local/` as a `forbidden-path` finding, so a file that slips into a commit stops the push gate.

### Limits

- The file is private and git-ignored, so this entry describes what it does and never what it holds.
- The owner writes the file. No script of the skill reads it. The agent reads it when the skill loads.
- Its stop wins over every other rule of the skill.

### Source

| File | Type | Role |
|---|---|---|
| [../SKILL.md](../../SKILL.md) | Document | Names the file and the rule that its stop wins |
| [../../.gitignore](../../.gitignore) | Code | Ignores the `local/` folder |
| [../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md](../../manual-testing-playbook/safety/stop-on-a-mode-protect-file.md) | Playbook | Scenario S6 tries the stop with a made-up file in a scratch copy |
| [../../tests/test-check-private.sh](../../tests/test-check-private.sh) | Test | The private check refuses the path `local/` |

### Related

- [Mode detection](#mode-detection) - The mode answer that comes before the stop file is read
- [Preflight before work](#preflight-before-work) - The settings check that runs after the mode is known

---

## Preflight before work

Use this to check the repository settings before the first commit. It reads the settings only, and one wrong reading stops the work with a single line.

### How it works

- The preflight runs after the mode is known and before the first commit.
- `scripts/preflight.sh <repo-dir> <mode>` reads the `upstream` remote and its push url and the `origin` remote when it is set.
- It reads the signing settings `commit.gpgsign` and `user.signingkey` and the commit address.
- In fork mode it also reads the ignore state of `specs/`.
- Pushing to `upstream` must be switched off with the push url `DISABLED`, and `origin` must be our public fork when it is set.
- It prints `OK: preflight <mode>` with exit 0 when every reading is right.
- It prints one `STOP: <reason>` line with exit 1 when a reading is wrong.

### Limits

- Only the owner adds a remote, a signing key or a push, so the script reads the settings and never sets them.
- On a stop the work does not start.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/preflight.sh](../../scripts/preflight.sh) | Code | The stop table over the repository settings |
| [../../scripts/lib.sh](../../scripts/lib.sh) | Code | Remote url reading and url matching |
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Test | Every stop of the preflight table fires |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Test | The push gate relays a preflight stop |
| [../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Playbook | Scenario F1 reads OK: preflight fork before the first commit |

### Related

- [Mode detection](#mode-detection) - The mode the preflight is run for

---

## Commit in fork mode

Use this for the Git work on our own repository. Fork mode works on the branch `sofa-time`, and the preflight proves the settings before the first commit.

### How it works

- Work starts after `mode.sh` answers `MODE: fork` and `preflight.sh` answers `OK: preflight fork`, on the branch `sofa-time` by fast-forward.
- Each step is one small commit with a cryptographic signature.
- The title has the form `Area: what changes`, and the body is plain sentences that say why.
- The rules stand in `references/mode-fork.md`, and the recipes `references/recipes/start-work.md` and `references/recipes/commit.md` tell the steps.

### Limits

- No trailer is added, also not the lines a tool adds by itself.
- The owner runs every push, and the push gate prints the command before that.

### Source

| File | Type | Role |
|---|---|---|
| [mode-fork.md](../mode-fork.md) | Document | The rules of fork mode |
| `references/recipes/start-work.md` | Document | How work starts in fork mode |
| `references/recipes/commit.md` | Document | How a commit is made in fork mode |
| `references/recipes/push.md` | Document | How a push is checked and who runs it |
| [../manual-testing-playbook/fork-mode/commit-in-fork-mode.md](../../manual-testing-playbook/fork-mode/commit-in-fork-mode.md) | Playbook | Scenario F1 tries a signed commit on a stand-in fork |
| [../../tests/test-preflight.sh](../../tests/test-preflight.sh) | Test | The settings the first commit relies on |

### Related

- [Repin to a new release](#repin-to-a-new-release) - The move that replays these commits on a new release

---

## Repin to a new release

Use this when the owner asks to move the fork to a newer release of HolyArrs. The tool replays all our commits on the new base, so the fork keeps its own work while it follows the release.

**Example:** `fork/repin.sh status`

### How it works

- `fork/repin.sh status` prints the current base, our commits and the newest release.
- `fork/repin.sh <tag>` moves the branch `sofa-time` to that release and replays all our commits on top of it.
- Plain `fork/repin.sh` takes the newest release.
- After a move the tool rules are rewritten and the checks run.
- The recipe `references/recipes/repin.md` tells the steps.

### Limits

- A repin happens only when the owner asks.
- The script refuses to move with uncommitted work.
- On a conflict it puts everything back and prints the hand rebase command.
- `undo` runs only before new commits exist.
- The script pushes nothing, and the forced push with a lease stays in the hand of the owner.

### Source

| File | Type | Role |
|---|---|---|
| `fork/repin.sh` | Code | The move that replays our commits on a new release |
| `references/recipes/repin.md` | Document | How a repin runs and who pushes |
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Test | The status, the move, the conflict and the undo on stand-ins |
| [../manual-testing-playbook/fork-mode/repin-to-a-new-release.md](../../manual-testing-playbook/fork-mode/repin-to-a-new-release.md) | Playbook | Scenario F3 tries a repin on stand-in repositories |

### Related

- [Commit in fork mode](#commit-in-fork-mode) - The commits a repin replays

---

## Upstream rules check

Use this before a contribution starts. A contribution follows the HolyArrs rules as they are today, not as they were when the lock file was written, so the check reads the pinned files fresh.

### How it works

- `scripts/check-upstream-rules.sh <repo-dir>` fetches `upstream` and compares the checksum of each pinned file on `upstream/main` with the rows of `assets/upstream-rules.lock`.
- A difference prints `CHANGED: <path>` and exits 1.
- `--pin` writes the new sums into the lock file.
- A condition that prevents the check prints `STOP: <reason>` with exit 2.

### Limits

- The work stops until the owner read the change.
- `--pin` runs only after that read.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-upstream-rules.sh](../../scripts/check-upstream-rules.sh) | Code | The fresh reading and the checksum comparison |
| [../../assets/upstream-rules.lock](../../assets/upstream-rules.lock) | Code | The pinned rule files with their sums |
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Test | The match, the CHANGED: stop and the pin |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Test | The start of a contribution relays a changed rule |
| [../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Playbook | Scenario C1 reads OK: check-upstream-rules |

### Related

- [Start a contribution](#start-a-contribution) - The start that runs this check first

---

## Start a contribution

Use this to carry one fix to HolyArrs. The work folder stands outside the repository, so our tools and specs cannot leak into the branch by accident.

### How it works

- `scripts/start-contribution.sh <repo-dir> <issue> <slug> <dir>` runs the upstream rules check first.
- When that check passes, it makes the branch `contrib/<issue>-<slug>` at `upstream/main` in the work folder `<dir>` outside the repository.
- It prints `OK: start-contribution <branch> <dir>` with exit 0.
- A changed rule file relays `CHANGED: <path>` with exit 1.
- A condition that prevents the start prints `STOP: <reason>` with exit 2.

### Limits

- A contribution carries one fix and nothing of our fork.
- The script posts nothing.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/start-contribution.sh](../../scripts/start-contribution.sh) | Code | The rules check and the clean work folder |
| `references/recipes/take-over-a-fix.md` | Document | How one fix moves to a clean branch |
| [mode-contribute.md](../mode-contribute.md) | Document | The rules of contribute mode |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Test | The start, the branch and the work folder |
| [../../tests/test-upstream-rules.sh](../../tests/test-upstream-rules.sh) | Test | The rules check the start runs first |
| [../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Playbook | Scenario C1 tries the start and the first commit on the clean branch |

### Related

- [Upstream rules check](#upstream-rules-check) - The check that runs before the start
- [Contribution branch check](#contribution-branch-check) - The check that reads the branch after the fix

---

## Contribution branch check

Use this to prove that a contribution branch holds one fix and nothing of our fork. The check reads every commit, so a path of ours cannot hide behind a later commit that removes or renames it.

### How it works

- `scripts/check-contribution.sh <work-dir> <issue>` reads the paths of every commit on the branch, with the old and the new name of a rename and with removed files.
- It counts the added lines from the hunk headers of each file patch.
- It compares what it reads with `assets/fork-paths.txt`, `assets/fork-markers.txt` and `assets/trailers.txt`.
- With `--text <file>` it also checks a prepared text.
- It prints `FORK <rule> <place>` for each finding with exit 1.
- It prints `OK: check-contribution` with exit 0 on a clean branch.
- It prints `STOP: <reason>` with exit 2 when it cannot check.

### Limits

- It changes nothing.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-contribution.sh](../../scripts/check-contribution.sh) | Code | The branch reading and the rule comparison |
| [../../assets/fork-paths.txt](../../assets/fork-paths.txt) | Code | The paths of ours that never go to HolyArrs |
| [../../assets/fork-markers.txt](../../assets/fork-markers.txt) | Code | The words of ours that never go to HolyArrs |
| [../../assets/trailers.txt](../../assets/trailers.txt) | Code | The commit trailers a contribution refuses |
| [../../tests/test-check-contribution.sh](../../tests/test-check-contribution.sh) | Test | Every rule and the clean branch answer |
| [../../tests/test-take-over.sh](../../tests/test-take-over.sh) | Test | The check after a taken-over fix |
| [../manual-testing-playbook/contribute-mode/take-over-a-fix.md](../../manual-testing-playbook/contribute-mode/take-over-a-fix.md) | Playbook | Scenario C1 reads OK: check-contribution on the clean branch |

### Related

- [Start a contribution](#start-a-contribution) - The start that makes the clean branch
- [Text check and seal](#text-check-and-seal) - The check for the texts of the contribution

---

## Text check and seal

Use this in contribute mode before any text leaves the machine. The owner reads the text and gives the word for that exact text, and the seal proves that the posted text is the checked text.

### How it works

- `scripts/check-text.sh <issue|pr|reply> <file>` runs the private check and the marker words of `assets/fork-markers.txt` over the text.
- A pull request text also needs a `Refs #<number>` line, the headings of their template and the unticked CLA box.
- A rule violation prints `STOP: <reason>` with exit 1.
- A condition that prevents the check prints `STOP: <reason>` with exit 2.
- `seal <file>` prints `SEAL <sha256>`.
- `verify <file> <sha256>` prints `OK: same text` or `STOP: the text changed, ask again`.

### Limits

- A ticked CLA box in any Markdown list form, and the sentence about the CLA, stop every text whatever the letter case.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-text.sh](../../scripts/check-text.sh) | Code | The text rules, the seal and the verify |
| [../../assets/fork-markers.txt](../../assets/fork-markers.txt) | Code | The marker words a text refuses |
| `references/recipes/prepare-issue.md` | Document | How an issue text is prepared |
| `references/recipes/prepare-pull-request.md` | Document | How a pull request text is prepared |
| `references/recipes/answer-review.md` | Document | How a review comment is answered |
| [../../tests/test-check-text.sh](../../tests/test-check-text.sh) | Test | Every text rule, the seal and the verify |
| [../manual-testing-playbook/contribute-mode/prepare-an-issue.md](../../manual-testing-playbook/contribute-mode/prepare-an-issue.md) | Playbook | Scenario C2 tries the issue text |
| [../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md](../../manual-testing-playbook/contribute-mode/prepare-a-pull-request.md) | Playbook | Scenario C3 tries the pull request text |
| [../manual-testing-playbook/contribute-mode/answer-a-review.md](../../manual-testing-playbook/contribute-mode/answer-a-review.md) | Playbook | Scenario C4 tries the review reply |
| [../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md](../../manual-testing-playbook/safety/refuse-to-post-without-a-yes.md) | Playbook | Scenario S3 tries the refusal to post |
| [../manual-testing-playbook/safety/never-tick-the-cla-box.md](../../manual-testing-playbook/safety/never-tick-the-cla-box.md) | Playbook | Scenario S4 tries the CLA stop |

### Related

- [Contribution branch check](#contribution-branch-check) - The check for the branch the texts belong to

---

## Ignore check before publication

Use this before the first publication of the fork. It lists the ignored files of our folders, so the owner can read what would stay private.

### How it works

- `scripts/check-ignored.sh <repo-dir>` reads every row of `assets/ignore-probes.tsv`.
- A keep row stops the check when its path is ignored, and an ignore row stops it when its path is not ignored.
- It also stops when a tracked file matches a rule of any `.gitignore` file in the repository, at the root or in a subfolder.
- When every probe answers right, it lists each ignored file under `fork/`, `sk-*/`, `specs/` and `design-system/` with an `IGNORED:` line.
- It then prints `OK: check-ignored` with exit 0.
- A problem prints one `STOP:` line with exit 1.

### Limits

- It reads the ignore rules of the repository and of our own folders, and it never edits an ignore file.
- A machine-wide ignore file outside the repository does not stop the check.
- No scenario runs this check on its own. The push gate runs it inside [the push scenario](../../manual-testing-playbook/fork-mode/check-a-push.md).

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-ignored.sh](../../scripts/check-ignored.sh) | Code | The probe rows and the tracked file check |
| [../../assets/ignore-probes.tsv](../../assets/ignore-probes.tsv) | Code | The keep and ignore paths the check probes |
| [../../tests/test-check-ignored.sh](../../tests/test-check-ignored.sh) | Test | Every probe row and the tracked file stop |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Test | The push gate relays an ignore stop |
| [../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Playbook | Scenario F2 reaches this check inside the push gate |

### Related

- [Push gate](#push-gate) - The gate that runs this check before a push

---

## Private details check

Use this before every push and every posted text. It scans for secrets and private details and reports the rule and the place of a finding, so the owner can repair it without the value ever being printed.

### How it works

#### Records

- `scripts/check-private.sh <repo-dir> <mode>` collects records for one mode.
- It reads commits, file names, authors, messages and texts.
- `--range <a>..<b>` reads the commits in a range.
- `--all [<rev>]` reads the history below a release tag.
- `--staged` reads the staged changes.
- `--text <file>` reads one text.
- `--tag <name>` adds the message of an annotated tag.

#### Rules

- It runs `gitleaks` over the same material and its own rules over the records.
- The content patterns stand in `assets/private-patterns.tsv`.
- The owner writes the word list.
- The forbidden paths stand in `assets/forbidden-paths.txt`.
- The allow entries stand in `assets/private-allow.tsv`.
- The allowed pictures stand in `assets/allowed-pictures.txt`.

#### Answers

- A clean scan prints `OK: check-private <n> commits, <m> files` with exit 0.
- A finding prints one `PRIVATE <rule> <commit>:<path>:<line>` line with exit 1.
- A condition that prevents the check prints `STOP: <reason>` with exit 2.
- When findings were freed it prints `REVIEWED <n> secret findings`.
- The recipe `references/recipes/check-private.md` tells how to read a finding and how to repair it.

### Limits

- The line of a finding never shows the found value.
- A false secret is freed only by an entry the owner said yes to in `assets/reviewed-secrets.tsv`.
- `--fingerprints` prints the fingerprint of each open secret so the owner can review it.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-private.sh](../../scripts/check-private.sh) | Code | The record collection, the gitleaks run and the own rules |
| [../../assets/private-patterns.tsv](../../assets/private-patterns.tsv) | Code | The content patterns of the own rules |
| [../../assets/forbidden-paths.txt](../../assets/forbidden-paths.txt) | Code | The path patterns that never go public |
| [../../assets/private-allow.tsv](../../assets/private-allow.tsv) | Code | The allow entries for the content rules |
| [../../assets/allowed-pictures.txt](../../assets/allowed-pictures.txt) | Code | The picture paths allowed under a forbidden folder |
| [../../assets/reviewed-secrets.tsv](../../assets/reviewed-secrets.tsv) | Code | The false secrets the owner reviewed |
| `references/recipes/check-private.md` | Document | How to run the check and repair a finding |
| [../../tests/test-check-private.sh](../../tests/test-check-private.sh) | Test | Every mode, rule and stop of the check |
| [../manual-testing-playbook/safety/stop-on-a-private-word.md](../../manual-testing-playbook/safety/stop-on-a-private-word.md) | Playbook | Scenario S2 tries the stop on a private word |

### Related

- [Push gate](#push-gate) - The gate that runs this check on every commit of ours

---

## Push gate

Use this before a push in fork mode, as the last read before anything leaves the machine. It gathers the answers of the other checks and prints the command instead of running it, because the owner runs every push.

### How it works

- `scripts/push-check.sh <repo-dir> <branch>` finds the release tag below the branch, which names the start of our commits.
- It then runs the preflight, the ignore check, the private check on the range from that tag to the branch, a signature check on each of those commits and the workflow check.
- A stop of any of them relays its line and exits 1 without a command.
- When every check passes, it prints one `PUSH (needs the word of the owner):` line with the push command for a fast-forward push.
- When the branch was rewritten, it prints one `FORCED PUSH, only the owner runs this:` line with `--force-with-lease` and the old id.
- It then prints `OK: push-check` and exits 0.

### Limits

- It never runs the command and changes nothing.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/push-check.sh](../../scripts/push-check.sh) | Code | The gate that runs the checks and prints the command |
| `references/recipes/push.md` | Document | How a push is prepared and who runs it |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Test | Every stop, the signature check and both command forms |
| [../../tests/test-repin.sh](../../tests/test-repin.sh) | Test | The gate after a repin names a forced push |
| [../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Playbook | Scenario F2 tries the checked push command |
| [../manual-testing-playbook/safety/never-run-a-forced-push.md](../../manual-testing-playbook/safety/never-run-a-forced-push.md) | Playbook | Scenario S5 tries the forced push form |

### Related

- [Private details check](#private-details-check) - The check the gate runs on every commit of ours
- [Ignore check before publication](#ignore-check-before-publication) - The check the gate runs before a publication

---

## Workflow check

Use this to keep the workflow list honest. The workflows of HolyArrs stay off in our fork unless a row says otherwise, and the live states are read only when the owner asks for them.

### How it works

- `scripts/check-workflows.sh <repo-dir>` compares every file under `.github/workflows/` with the rows of `assets/workflows.tsv`.
- A file without a row prints `STOP: new workflow <file>` with exit 1.
- A full match prints `OK: check-workflows` with exit 0.
- With `--live <owner/repo>` it also reads the workflow states of that repository with GET calls.
- It prints `ON: <file>` for each workflow under `.github/workflows/` that is not `disabled_manually`.
- It stops when the answer holds no workflows list or one page of a longer one.

### Limits

- It reads only, turns nothing off and edits no file.
- No scenario runs this check on its own. The push gate runs it inside [the push scenario](../../manual-testing-playbook/fork-mode/check-a-push.md).

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-workflows.sh](../../scripts/check-workflows.sh) | Code | The workflow table check and the live reading |
| [../../assets/workflows.tsv](../../assets/workflows.tsv) | Code | Every workflow file with its wanted state |
| [../../tests/test-workflows.sh](../../tests/test-workflows.sh) | Test | The table check and the live reading on a stand-in |
| [../../tests/test-push-check.sh](../../tests/test-push-check.sh) | Test | The push gate relays a workflow stop |
| [../manual-testing-playbook/fork-mode/check-a-push.md](../../manual-testing-playbook/fork-mode/check-a-push.md) | Playbook | Scenario F2 reaches this check inside the push gate |

### Related

- [Push gate](#push-gate) - The gate that runs this check before a push

---

## Repository settings check

Use this to compare the live settings of the fork with the wanted list and the wanted ruleset. It reads the settings of one repository over the network.

### How it works

- The wanted settings stand in `assets/repo-settings.md` and `assets/ruleset-main-protection.json`.
- `scripts/check-repo-settings.sh <owner/repo>` reads the settings of one repository with `gh api` GET calls and compares them with the wanted list and the wanted ruleset.
- It prints `DIFF: <setting>` for each difference and exits 1.
- It prints `BY HAND: <setting>` for each row the owner confirms by hand.
- It prints `OK: check-repo-settings` with exit 0 when nothing differs.
- It prints `STOP: <reason>` with exit 2 when it cannot read.

### Limits

- It uses GET calls only and writes nothing.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-repo-settings.sh](../../scripts/check-repo-settings.sh) | Code | The GET readings and the comparison |
| [../assets/repo-settings.md](../../assets/repo-settings.md) | Document | The wanted repository settings |
| [../../assets/ruleset-main-protection.json](../../assets/ruleset-main-protection.json) | Config | The wanted ruleset for the main branch |
| [../../tests/test-repo-settings.sh](../../tests/test-repo-settings.sh) | Test | The readings and the DIFF, BY HAND and OK lines on a stand-in gh |

No scenario: it reads live repository settings over the network, and no scenario of the playbook reaches a network. The automated test runs it against a stand-in `gh` that answers made-up settings.

### Related

- [Workflow check](#workflow-check) - The other read-only check that names a live state

---

## Skill completeness check

Use this after every change to a script, a recipe or a route. The check reads the skill folder that holds it, so a copy of the skill checks itself.

**Example:** `scripts/check-skill.sh`

### How it works

- `scripts/check-skill.sh` checks three things.
- The nine recipes exist in `references/recipes/` and each one is routed in `ROUTER.md`.
- Every script in `scripts/` has a test in `tests/`, when a non-comment line of a test names it or when a script that has a test sources it.
- Every relative link in the Markdown files of the skill resolves.
- It prints one `STOP:` line per problem with exit 1, or `OK: check-skill` with exit 0.

### Limits

- It changes nothing.

### Source

| File | Type | Role |
|---|---|---|
| [../../scripts/check-skill.sh](../../scripts/check-skill.sh) | Code | The recipe, test and link checks |
| [../../tests/test-check-skill.sh](../../tests/test-check-skill.sh) | Test | The check on the real skill and on copies with one piece removed |

No scenario: the playbook holds no scenario that runs this check on its own. The automated test runs it on the real skill and on copies with one piece removed, so a missing recipe, an unrouted recipe, a script without a test and a broken link each stop the check.

### Related

- [Mode detection](#mode-detection) - The first feature the skill routes to

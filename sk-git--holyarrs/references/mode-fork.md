---
title: "Fork mode"
description: "The rules of fork mode: one repository, one branch sofa-time, signed commits, one checked push command, a repin with a forced push that only the owner runs, and the workflows of HolyArrs that stay off."
trigger_phrases:
  - "fork mode rules"
  - "sofa-time branch rules"
  - "fork mode push repin"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Fork mode

Fork mode is the Git work on our own repository. These rules come from the decisions of the skill and from its research. Changing one of them is an amendment.

---

## 1. OVERVIEW

### Purpose

This reference holds the rules of fork mode, so all Git work on our own fork follows one set of decisions about the branch, the commits, the push and the repin.

### When to Use

- Working on our own fork on the branch `sofa-time`
- Deciding how a commit, a push, a tag or a repin is made in fork mode

---

## 2. THE REPOSITORY AND THE BRANCH

- One repository holds everything: code, tools and specs. Its public name is `skilled_app_holyarrs-x-sofatime`. It exists on GitHub, and the first publication is done.
- One branch: `sofa-time`. It is the default branch. The repository keeps no `main`.
- History is linear. Fast-forward only. Nothing is merged on GitHub, and no pull request is merged there.
- `upstream` points at HolyArrs and is for fetching only. Pushing to it is switched off.

---

## 3. COMMITS

- One small commit per step of a phase. The title is `Area: what changes`, also for tools and specs (`Fork:`, `Specs:`). The body is plain sentences without any trailer.
- Every commit of ours is signed. The preflight stops when signing is not set up.
- Code and the skill or design system that describe it may stand in one commit.

---

## 4. TAGS AND RELEASES

- Our own tags are `sofa-time-<base>-<n>`, for example `sofa-time-1.4.26-1`. They are annotated and signed, and the owner asks for each one.
- Never push a tag of the form `X.Y.Z`: it starts `release.yml`. Never use `git push --tags`.
- No GitHub release by default.

---

## 5. THE PUSH

- A push takes all of it together: code, tools and specs.
- `scripts/push-check.sh <repo-dir> <branch>` runs the preflight, the ignore check, the private check on every commit of ours, a signature check on each of them and the workflow check. Only when all of them pass does it print the command.
- A fast-forward push prints `PUSH (needs the word of the owner): <command>`. The owner runs it or says the word for that one command. The skill never runs a push.
- A rewritten branch prints `FORCED PUSH, only the owner runs this:` with `--force-with-lease=<branch>:<old id>`. Only the owner runs it. The old id is the rollback after the push.

---

## 6. THE REPIN

- `bash fork/repin.sh <tag>` moves `sofa-time` to a new release and replays all our commits, the specs included. It pushes nothing.
- After a repin the branch is rewritten, so the push is a forced push with a lease on the old id.
- Rollback before the push: `bash fork/repin.sh undo`. After the push: the old id, pushed back the same way.

---

## 7. THE WORKFLOWS OF HOLYARRS

- All eleven workflow files stay, unedited, and each one is off. The owner turned them off one by one with `gh workflow disable <file>`, and that is the way to do it again.
- `assets/workflows.tsv` holds one row per file. A file without a row stops the push with `STOP: new workflow <file>`.
- `scripts/check-workflows.sh <repo-dir> --live <owner/repo>` prints `ON: <file>` for each workflow under `.github/workflows/` that is not `disabled_manually`. The workflows GitHub itself runs stand under `dynamic/` and are meant to be on, so the read looks only at `.github/workflows/`.
- The CodeQL default setup is not a file and stays on. Actions stay allowed, because it needs them.

---

## 8. DEPENDABOT AND THE SETTINGS

- Dependabot security updates stay on. A Dependabot pull request is never merged on GitHub. The same change is made as our own commit, or it arrives with the next release.
- `scripts/check-repo-settings.sh <owner/repo>` reads the settings with GET calls only and prints `DIFF: <setting>` for each difference. GitHub is only read.
- The owner created the repository, applied the ruleset and the settings, and turned the workflows off. The skill does none of these, and it changes nothing on GitHub.

---

## 9. FIRST PUBLICATION

The repository exists and the first publication is done. The steps stand in `references/recipes/push.md` as the way to do it again.

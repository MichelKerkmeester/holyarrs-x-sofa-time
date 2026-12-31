---
title: "Recipe: push in fork mode"
description: "How a push is prepared in fork mode: push-check.sh prints one checked command, the owner runs it, and the first publication is done, with its steps kept as the way to do it again."
trigger_phrases:
  - "fork mode push"
  - "first publication fork"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: push in fork mode

The skill never runs a push. It prints one checked command, and the owner runs it or says the word for that one command.

---

## 1. OVERVIEW

### Purpose

This recipe gives the steps around a push in fork mode, so every push goes through the gate and stays in the hand of the owner.

### When to Use

- Preparing a push of `sofa-time` after one or more commits
- Repeating the first publication steps on a new clone

---

## 2. EVERY PUSH

1. Commit everything first. The checks read commits, not the work tree.
2. Run `bash sk-git--holyarrs/scripts/push-check.sh . sofa-time`.
3. Read the answer. On `STOP:` or `PRIVATE` say the lines and wait. Nothing is pushed.
4. On `PUSH (needs the word of the owner): <command>` the owner runs that command, or says the word for it. The machine hook asks for `SPECKIT_ALLOW_REMOTE_PUSH`, set for that one command only: the branch name to create a branch, `1` for an update.
5. On `FORCED PUSH, only the owner runs this:` the branch was rewritten. Only the owner runs it. The old id in the lease is the rollback.

---

## 3. THE FIRST PUBLICATION, DONE

The repository exists and the first push is done. The steps below are the way to do it again, for example on a new clone. The owner does them in this order.

1. Fork HolyArrs on GitHub as `skilled_app_holyarrs-x-sofatime` and clone it. Add `upstream` for fetching only and switch pushing to it off.
2. Put `fork/`, `design-system/` and `specs/` there, with `specs/.gitignore`, `fork/.gitignore` and `.git/info/exclude` in place before the first `git add`.
3. Run `bash sk-git--holyarrs/scripts/check-ignored.sh .` and read its `IGNORED:` lines. Then commit.
4. Run `bash sk-git--holyarrs/scripts/push-check.sh . sofa-time`, then push `sofa-time` before any ruleset exists.
5. Make `sofa-time` the default branch and delete `main` in our repository.
6. Turn off each workflow of `assets/workflows.tsv` with `gh workflow disable <file>`.
7. Apply the settings of `assets/repo-settings.md` and the ruleset of `assets/ruleset-main-protection.json`.
8. Run `bash sk-git--holyarrs/scripts/check-repo-settings.sh <owner/repo>` and `bash sk-git--holyarrs/scripts/check-workflows.sh . --live <owner/repo>`.

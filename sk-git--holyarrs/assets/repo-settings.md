---
title: "Settings of the public fork repository"
description: "The settings of our public repository that check-repo-settings.sh reads back with GET calls, and the ruleset the owner applied."
trigger_phrases:
  - "fork repository settings"
  - "repo-settings"
  - "ruleset main-protection"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Settings of the public fork repository

Read this file when the repository settings check prints a `DIFF:` line and you need the wanted value.

## 1. OVERVIEW

### Purpose

This asset holds the wanted settings of the public fork repository, so `scripts/check-repo-settings.sh` can read them back with GET calls and print `DIFF: <setting>` for each difference.

### Usage

The script reads this file and `ruleset-main-protection.json` and compares each row with the live answers from `gh api` GET calls. The owner applied these settings after the first push. The saved copy of the GitHub settings stays on one machine and is never published.

---

## 2. READ BACK WITH GET CALLS

The script reads four answers and compares each row below with them. The first word of a row names the answer, and the rest is the path inside it. It also reads `repos/<owner>/<repo>/rulesets`, takes the id of the ruleset that carries the name of `ruleset-main-protection.json`, reads that one ruleset and compares it whole: its conditions, its bypass actors and the parameters of each rule. Fields the answer adds and this file does not name are ignored.

```tsv
repo.default_branch	sofa-time
repo.security_and_analysis.dependabot_security_updates.status	enabled
repo.security_and_analysis.secret_scanning.status	enabled
repo.security_and_analysis.secret_scanning_push_protection.status	enabled
actions.enabled	true
actions.allowed_actions	all
fork_approval.approval_policy	first_time_contributors
workflow.default_workflow_permissions	read
workflow.can_approve_pull_request_reviews	false
```

- `repo` is `repos/<owner>/<repo>`. `default_branch` is `sofa-time`. The repository keeps no `main`. Dependabot security updates, secret scanning and push protection stay on.
- `actions` is `repos/<owner>/<repo>/actions/permissions`. Actions stay enabled with all actions allowed, because the CodeQL default setup needs them. Each workflow file stays off one by one.
- `fork_approval` is `repos/<owner>/<repo>/actions/permissions/fork-pr-contributor-approval`. Pull requests of first time contributors need approval.
- `workflow` is `repos/<owner>/<repo>/actions/permissions/workflow`. The default workflow permissions are read, and workflows cannot approve pull request reviews.

The three merge methods stay on in the repository. The owner never turned them off. No merge on GitHub is a working rule of fork mode. The owner keeps that rule, and no setting enforces it. A push arrives as it is, with its signatures.

---

## 3. THE RULESET

`ruleset-main-protection.json` holds the ruleset the owner applied. It guards `~DEFAULT_BRANCH`, so it guards `sofa-time`. It has six rules: no deletion, no forced push, a pull request with one approval, linear history, signed commits, and CodeQL with security alerts at medium or higher and alerts at errors. The pull request rule allows the merge methods merge, squash and rebase, which matches the settings above. One repository role bypasses all of the rules with `bypass_mode` `always`. A repin push lives on that bypass, and so does an ordinary push of the owner.

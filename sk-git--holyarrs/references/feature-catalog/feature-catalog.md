---
title: "sk-git-holyarrs: Feature Catalog"
description: "Current-state inventory of the sk-git-holyarrs skill: mode detection, the preflight, the publication gates, the contribute mode tools, the fork mode workflows and the completeness check."
importance_tier: "normal"
contextType: "general"
last_updated: "2026-12-30"
version: 1.0.0.0
trigger_phrases:
  - "sk-git-holyarrs feature catalog"
  - "holyarrs git skill capabilities"
  - "git skill feature inventory"
---

# sk-git-holyarrs: Feature Catalog

## Overview

The `sk-git--holyarrs` skill holds the rules and the scripts for the Git work on the HolyArrs project and on our own fork. An agent uses it whenever it commits, pushes or posts in this checkout or carries one fix to HolyArrs.

| Category | Features | Details |
|---|---|---|
| [Mode and preflight](#mode-and-preflight) | 3 | [features.md](features.md) |
| [Publication gates](#publication-gates) | 5 | [features.md](features.md) |
| [Contribute mode](#contribute-mode) | 4 | [features.md](features.md) |
| [Fork mode](#fork-mode) | 2 | [features.md](features.md) |
| [Skill maintenance](#skill-maintenance) | 1 | [features.md](features.md) |

---

## Mode and preflight

| Feature | What it does |
|---|---|
| [Mode detection](features.md#mode-detection) | Picks the fork or contribute mode from the remotes, the branch and the goal, and asks with an ASK: line when the answer is unclear. |
| [Mode protect stop](features.md#mode-protect-stop) | Reads the owner's stop file local/MODE-PROTECT.md before both modes, and its stop wins over every other rule of the skill. |
| [Preflight before work](features.md#preflight-before-work) | Checks the settings of the repository before work starts, reads them only, and stops with one STOP: line when a setting is wrong. |

---

## Publication gates

| Feature | What it does |
|---|---|
| [Ignore check before publication](features.md#ignore-check-before-publication) | Probes the ignore rules before a first publication, lists the ignored files of our folders, and stops on a probe that answers wrong. |
| [Private details check](features.md#private-details-check) | Scans commits, a history, staged changes or a text for secrets and private details before a push or a post, and never prints the value. |
| [Push gate](features.md#push-gate) | Runs every check before a push in fork mode, prints the one push command for the owner, and never runs a push itself. |
| [Workflow check](features.md#workflow-check) | Stops on a workflow file that has no row in the workflow list, and with --live reads the workflow states with GET calls only. |
| [Repository settings check](features.md#repository-settings-check) | Reads the settings of the fork with GET calls only and prints DIFF: for each setting that differs from the wanted list. |

---

## Contribute mode

| Feature | What it does |
|---|---|
| [Upstream rules check](features.md#upstream-rules-check) | Compares the pinned rule files of HolyArrs, read fresh from upstream/main, with the lock file, and stops the work on a changed file. |
| [Start a contribution](features.md#start-a-contribution) | Makes the clean work folder for one fix on a contrib branch that starts at upstream/main, outside the repository. |
| [Contribution branch check](features.md#contribution-branch-check) | Checks a contribution branch against the rules of contribute mode and prints one FORK line per finding. |
| [Text check and seal](features.md#text-check-and-seal) | Checks an issue, pull request or reply text for contribute mode, seals it with a checksum, and verifies that a text still matches its seal. |

---

## Fork mode

| Feature | What it does |
|---|---|
| [Commit in fork mode](features.md#commit-in-fork-mode) | Makes one small signed commit per step on the branch sofa-time, titled Area: what changes, with a plain body and no trailer. |
| [Repin to a new release](features.md#repin-to-a-new-release) | Moves the branch sofa-time to a new release of HolyArrs and replays all our commits on top of it, and pushes nothing. |

---

## Skill maintenance

| Feature | What it does |
|---|---|
| [Skill completeness check](features.md#skill-completeness-check) | Checks that no recipe, route, test or link of the skill is missing, and prints OK: check-skill when the skill is complete. |

---
title: "sk-git-holyarrs Benchmark"
description: "The layout of the run reports a playbook run saves, and how to run and read them."
trigger_phrases:
  - "sk-git-holyarrs benchmark"
  - "playbook run reports"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# sk-git-holyarrs Benchmark

This folder holds what a run of the skill's playbook wrote. The scenarios themselves live in `manual-testing-playbook/`.

---

## 1. OVERVIEW

### At a Glance

| Aspect | What you get |
|---|---|
| **Use it for** | Reading the verdicts of a past playbook run |
| **Invoke with** | Run a scenario from `manual-testing-playbook/`, then save the verdicts |
| **Works on** | Stand-in repositories with made-up data |
| **Produces** | One run folder per run, with its row in `reports/README.md` |

### What It Does

Keeping the run reports apart from the scenarios lets a run be repeated against the same scenarios later and compared. The recorder of the sk-doc playbook standard is the one writer for a run folder.

---

## 2. LAYOUT

```text
z_benchmark/
├── README.md               # this file, the layout and how to run
└── reports/
    ├── README.md           # the run index, one row per run folder
    └── <YYYY-MM-DD>--<subject>--<variant>/
```

A run folder is named with the date, the subject and the variant, joined by double hyphens. One folder holds one run. A run never overwrites another.

---

## 3. HOW TO RUN

A run follows each scenario file in `manual-testing-playbook/` on a stand-in repository and saves the verdicts. The recorder of the sk-doc playbook packet is the one writer for a run folder. It writes the run folder and puts the run's row first in `reports/README.md`. A run folder is never written by hand. The recorder ships with the standards, not with this repository.

---

## 4. READING A RUN

Start with the report file in the run folder. It states the verdict for each scenario. The index in `reports/README.md` lists every run with its date and subject.

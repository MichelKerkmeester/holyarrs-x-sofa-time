---
title: "sk-cli-holyarrs Benchmark Artifacts"
description: "Benchmark inputs and run reports for sk-cli-holyarrs, kept beside the skill they measure."
trigger_phrases:
  - "sk-cli-holyarrs benchmark"
  - "sk-cli-holyarrs benchmark artifacts"
importance_tier: "important"
contextType: "general"
version: 1.0.0.0
---

# sk-cli-holyarrs Benchmark Artifacts

> Inputs and reports for benchmarking `sk-cli-holyarrs`, kept beside the skill they measure.

---

## 1. OVERVIEW

This skill is measured against its manual testing playbook in [`../manual-testing-playbook/`](../manual-testing-playbook/): nine operator scenarios across connect, library, activity and safety. A run is recorded with `record-playbook-run.cjs`, which writes one dated folder under `reports/`. No run has been recorded yet. The scenarios that need a fresh AI session wait for the reviewer, and the program steps of the phase that built this playbook stand as evidence in that phase's own packet.

---

## 2. LAYOUT

| Path | Contents |
|---|---|
| [`reports/`](./reports/) | One folder per run, indexed by `reports/README.md` |

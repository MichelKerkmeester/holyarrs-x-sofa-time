---
title: "Reference Index"
description: "Index of the seven references of the sk-cli-holyarrs skill, with the job each one answers."
trigger_phrases:
  - "sk-cli-holyarrs references"
  - "holyarrs cli reference index"
importance_tier: normal
contextType: general
version: 0.1.0.0
---

# Reference Index

Open this file first on every run. It names the seven references and the job each one answers.

---

## 1. OVERVIEW

### Purpose

One index keeps the reader from opening all seven files when one answers the request.

### When to Use

- Every run of the skill loads this file first.
- A request that matches no single reference starts here.

### The Seven References

| File | Answers |
|------|---------|
| `commands.md` | Every short command with its route and group |
| `general-command.md` | `api`, `routes` and `route`, with worked calls |
| `care-and-yes.md` | Groups, reads that run at once, plan, yes, dry run, and the care a rename carries |
| `errors-and-exit-codes.md` | Exit codes, server texts and what to do |
| `servers-and-keys.md` | Making a key, scopes, keychain and file, more than one server |
| `release-and-features.md` | After `fork/repin.sh`, and how a fork feature gets a command |
| `add-feature-commands.md` | The steps a fork feature follows to bring its routes and commands to the CLI and the skill |

### Boundaries

- In scope: the program `holyarrs-cli` and its safe use.
- Out of scope: server, container and VPN work, which belongs to the NAS skill.

---
title: "Implementation Plan: Private details check"
description: "A Bash script over git output and gitleaks, with list files and tests on stand-in repositories."
trigger_phrases:
  - "private details check plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 3: private-details-check

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|---|---|
| **Language/Stack** | Bash, awk, grep, gitleaks and a SHA-256 tool |
| **Framework** | None |
| **Storage** | None |
| **Testing** | Shell test with planted made-up details |

### Overview
Collect the text of a commit set into records of place and line, run the rules on each and print only rule and place.

No mockup needed: this phase changes no screen of the app.

<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] Problem statement clear and scope documented
- [ ] Success criteria measurable
- [ ] Dependencies identified

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `bash sk-git--holyarrs/tests/test-check-private.sh` prints `PASS`
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Fail closed text scan

### Key Components
- **`check-private.sh`**: collects, scans, reviews, reports.
- **The list files**: patterns, forbidden paths, allow entries, allowed pictures and reviewed secrets.
- **The word list**: outside the repositories.

### Data Flow
`git rev-list` gives the commits. `git show` gives added lines and names. `gitleaks git --log-opts` reads the same set. Each `secret` finding is hashed over its rule, path and line text, and freed only by an entry that equals all three. Findings are printed without values.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run `bash sk-git--holyarrs/tests/test-check-private.sh`. Every planted value is made up and built from parts inside the test, so the test file itself passes the check.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

`bash`, `git`, `awk`, `grep`, `gitleaks` 8, and `shasum` or `sha256sum` for the fingerprints. No package.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Verify command fails and cannot be repaired inside the phase. Run `git revert <sha>` for the phase commit. The check is read-only, so no repository state needs repair.
<!-- /ANCHOR:rollback -->

---


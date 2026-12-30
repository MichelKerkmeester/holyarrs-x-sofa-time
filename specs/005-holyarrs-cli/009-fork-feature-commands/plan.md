---
title: "Implementation Plan: Phase 9: fork-feature-commands"
description: "Write the recipe, the missing route answer and one worked example for the commands a feature brings."
trigger_phrases:
  - "fork feature commands plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: fork-feature-commands

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go 1.27.5 standard library only, `CGO_ENABLED=0` |
| **Framework** | None. Own module `holyarrs-cli` in `fork/holyarrs-cli/` |
| **Storage** | The settings folder of section Servers and keys |
| **Testing** | go test with `net/http/httptest` as the stand-in server |

### Overview
A feature command names its routes in `commandroutes.go` and is marked with its feature. The program looks the routes up in the server's route list before it sends.

### Upstream Edits and Newer Release Conflicts

No file of HolyArrs is changed. All new files stand in `fork/`, a folder that HolyArrs does not have (shared decision 139). A move to a newer release with `fork/repin.sh` cannot conflict with them.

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
- [ ] `bash fork/holyarrs-cli/check-release.sh` exits 0
- [ ] `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0
- [ ] Docs updated (spec/plan/tasks)
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One shared answer and one written recipe.

### Key Components
- **`commandroutes.go`**: A row of a fork route carries the name of its feature.
- **`example_feature_test.go`**: One command on `GET /api/v1/my/example`, built by the tests only. It shows the row, the command and the test.
- **`references/add-feature-commands.md`**: The steps a feature phase follows.

### Data Flow
Command, check the route list, gate of phase 003, client, table. A read runs at once in every group (shared decision 129).

### Screens, Kid and Rights

This is a terminal program. It has no screens, so there is no phone or desktop layout, no light or dark and no right to left work. Kid and rights: the server applies the age limit, hidden parts, permission and key scope to every call. The program adds no filter of its own and never hides a refusal.

### English texts and states

| State | Text |
|---|---|
| Missing | This server does not have <feature>. It comes with our fork. |
| Refused | The server's own text, for example for a Kid: not found. |

### Kid and rights

The server answers 404 to a Kid for a title above the limit. The program shows it as not found and never says more.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. Setup builds the earlier phases. Implementation adds the mark and the answer, then the worked example, then the recipe. Verification runs both checks.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these from the root of the repository:
- `bash fork/holyarrs-cli/check-release.sh` exits 0.
- `bash fork/sk-cli--holyarrs/scripts/check_names.sh` exits 0.
- `(cd fork/holyarrs-cli && go test ./... -run 'TestFeatureMissing|TestExampleFeature' -count=1)` prints `ok`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Phases `005` to `008` of this topic. No phase of this topic waits for a feature.
- Go 1.27.5 and git. No module outside the standard library.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a marked command fails on a released server. Revert the commit of this phase with `git revert --no-edit <commit>`. The routes still work through `api`.
<!-- /ANCHOR:rollback -->

---

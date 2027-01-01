---
title: "Checklist: new feature"
description: "Short tick list for a new feature on the HolyArrs fork: the shared decisions, the fork migration series, one owner per table, the route and screen rules, the design system sync rule and the skill contract check."
trigger_phrases:
  - "holyarrs new feature checklist"
  - "holyarrs feature planning checklist"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Checklist: new feature

Tick every box when you plan and build a new feature. The shared decisions own the rules below. This list names them and points to them. It defines no table of its own.

---

## 1. OVERVIEW

### Purpose

One list collects the rules a new feature must answer before its code starts. It points at the decision file that owns each rule.

### Usage

Read the shared decisions first, then tick each box as the feature plan answers it. All paths are from the root of the repository.

---

## 2. SHARED DECISIONS

- [ ] `specs/context/decisions/shared-decisions.md` is read first. A spec that finds one of its decisions wrong says so with file and line [SOURCE: specs/context/decisions/shared-decisions.md:3].
- [ ] Our migration files stand in `migrations/fork/`, never in `migrations/main`. That series has its own bookkeeping table and runs after the main series [SOURCE: specs/context/decisions/shared-decisions.md:14]. At release 1.4.26 the folder does not exist yet. A new fork table depends on that one series and never creates a second one.
- [ ] One feature defines each table [SOURCE: specs/context/decisions/shared-decisions.md:16].
- [ ] Tracking never starts a download [SOURCE: specs/context/decisions/shared-decisions.md:34].
- [ ] Every table with a person in it is cleared in `accounts/store_delete_person.go` [SOURCE: specs/context/decisions/shared-decisions.md:35].
- [ ] Every route has one permission, one scope, one part owner and one Kid account rule [SOURCE: specs/context/decisions/shared-decisions.md:36].
- [ ] Every screen works in light and dark, on desktop and phone, and right to left [SOURCE: specs/context/decisions/shared-decisions.md:37].
- [ ] New files are preferred over edits in upstream files [SOURCE: specs/context/decisions/shared-decisions.md:38].
- [ ] Our words avoid the words HolyArrs bans. The list stands in `app/backend/cmd/holyarrs/words_test.go`. Never copy it into a spec or a doc [SOURCE: specs/context/decisions/shared-decisions.md:39].

---

## 3. FEATURE PLAN

- [ ] The feature folder and its files follow the topic layout that `specs/README.md` describes.
- [ ] Each build phase carries its own goal, spec, plan and tasks, as `specs/README.md` describes. Every task carries a Verify command.
- [ ] The backend steps follow `assets/checklists/backend-change-checklist.md` and the frontend steps follow `assets/checklists/frontend-change-checklist.md`.

---

## 4. SYNC AND CONTRACT

- [ ] When a screen or a rule changes, `design-system/` and this skill are updated in the same piece of work. Run `node design-system/scripts/check.mjs` from the repository root [SOURCE: specs/context/decisions/shared-decisions.md:70].
- [ ] The skill contract check runs: `rg -q '^name: sk-code-holyarrs$' sk-code--holyarrs/SKILL.md`.
- [ ] The surface probes in `sk-code--holyarrs/scripts/` still print `HOLYARRS`.

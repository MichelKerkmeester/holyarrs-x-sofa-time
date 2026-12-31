---
title: "Recipe: commit in fork mode"
description: "How commits are made in fork mode: one small signed commit per step, titled Area: what changes, with a plain body and no trailer."
trigger_phrases:
  - "fork mode commit"
  - "signed commit title"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Recipe: commit in fork mode

Make one small signed commit per step on the branch sofa-time.

---

## 1. OVERVIEW

### Purpose

This recipe states the commit rules of fork mode, so every commit on `sofa-time` stays small, signed and easy to review.

### When to Use

- Making a commit in fork mode on the branch `sofa-time`
- Checking a commit title or body against the rules before the commit

---

## 2. THE COMMIT RULES

1. One small commit per step of a phase.
2. The title is `Area: what changes`. Tools and specs use their own areas, like `Fork:` and `Specs:`.
3. The body is plain sentences. No trailer and no footer added by a tool.
4. Code and the skill or design system that describe it may stand in one commit.
5. Every commit is signed. `commit.gpgsign` and `user.signingkey` are set, and the preflight checks them.
6. Run the tests of what you changed before the commit.

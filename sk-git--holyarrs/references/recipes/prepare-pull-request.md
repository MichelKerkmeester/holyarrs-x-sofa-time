---
title: "Recipe: prepare a pull request"
description: "Write the pull request text from their template, check it, seal it and hand every posting step to the owner."
trigger_phrases:
  - "prepare a pull request"
  - "open a pull request"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Prepare a pull request

Write a pull request text for HolyArrs that the owner reads and posts after giving the word.

---

## 1. OVERVIEW

### Purpose

This recipe gives the steps that prepare a pull request text, so the text follows their template, passes the checks and stays unposted until the owner gives the word.

### When to Use

- Preparing a pull request text for a contribution branch
- Checking and sealing the text before the owner posts it

---

## 2. READ THE TEMPLATE

Read `.github/PULL_REQUEST_TEMPLATE.md` from `upstream/main`. The rules check has already proven that this file is unchanged.

---

## 3. WRITE THE TEXT

The text holds:

- A `Refs #<issue>` line with the number of the issue.
- The headings of the template: What changed, Why, How you tested it, Checklist.
- Only the commands that really ran, under How you tested it.
- Before and after pictures at desktop and phone width for a visual change. The pictures come from a made-up test library.
- The CLA box left empty: `- [ ] I agreed to the CLA`.

An AI never ticks the CLA box and never writes the sentence `I have read the CLA`. Only the person agrees to the CLA.

---

## 4. CHECK AND SEAL THE TEXT

```bash
bash sk-git--holyarrs/scripts/check-text.sh pr <file>
bash sk-git--holyarrs/scripts/check-text.sh seal <file>
```

A `STOP:` line means the text is not ready. A ticked CLA box stops the text.

---

## 5. HAND IT TO THE OWNER

The owner reads the text. Before posting, the owner verifies the seal:

```bash
bash sk-git--holyarrs/scripts/check-text.sh verify <file> <sha256>
```

A changed text prints `STOP: the text changed, ask again`. Write the text again and ask again.

---

## 6. AFTER THE YES

Only after the word of the owner:

1. The owner pushes the branch to `origin`.
2. The owner opens the pull request:

```bash
gh pr create -R HolyArrs/HolyArrs --base main --head <owner>:contrib/<issue>-<slug> --title <title> --body-file <file>
```

The title is exactly the title of the one commit, which `check-contribution.sh` has already checked against the `Area: what changes` rule. Print it and copy it exactly, so no word changes between the check and the posting:

```bash
git -C <dir> log -1 --format=%s
```

No script of the skill runs the `gh` command. It stands here so the owner can copy it.

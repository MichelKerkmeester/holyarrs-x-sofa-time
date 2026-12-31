---
title: "Recipe: prepare an issue"
description: "Search their issues first, then write an issue text with one heading per field of their form. The owner opens it in the web form."
trigger_phrases:
  - "prepare an issue"
  - "open an issue"
importance_tier: "normal"
contextType: "general"
version: 1.0.0.0
---

# Prepare an issue

Write an issue text for HolyArrs that the owner reads and opens in the web form.

---

## 1. OVERVIEW

### Purpose

This recipe gives the steps that prepare an issue text, so the text follows their form and holds nothing private before the owner opens it.

### When to Use

- Preparing an issue text for a bug or a feature idea in HolyArrs
- Deciding whether a small fix waits for an issue or goes straight to a pull request

---

## 2. SEARCH FIRST

Search open and closed issues and pull requests for the same work. Their contributing guide asks for this before any issue.

Use words that hold nothing private. No real names, no addresses, no paths of this machine, no keys.

---

## 3. DECIDE THE KIND

A small fix does not wait. Write the issue text and go on to the pull request at once.

A new feature or a big change waits for a yes in the issue. Do not build it before the yes.

---

## 4. WRITE THE TEXT

Give the text one heading per field of their form. The forms stand at `upstream/main` in `.github/ISSUE_TEMPLATE/bug_report.yml` and `.github/ISSUE_TEMPLATE/feature_request.yml`.

A bug report has these fields: Version, How you run HolyArrs, What you did, What you expected and what happened, Logs.

An idea has these fields: What you would like, Why it would help you, How you do it today.

Read the logs field with care. Remove any key, password or address before the text is sealed.

---

## 5. CHECK AND SEAL THE TEXT

```bash
bash sk-git--holyarrs/scripts/check-text.sh issue <file>
bash sk-git--holyarrs/scripts/check-text.sh seal <file>
```

A `STOP:` line means the text is not ready. Repair it and check again.

---

## 6. HAND IT TO THE OWNER

The owner reads the text, verifies the seal with `check-text.sh verify <file> <sha256>` and opens the issue in the web form. An unanswered feature issue gets one follow-up after 14 days without an answer. Then the work stops.

---
title: "Design: mockup proposals and answers"
description: "The two JSON forms that design-check.py reads, and where the pictures of the mockups stand."
trigger_phrases:
  - "build loop mockups"
  - "design proposals form"
importance_tier: "important"
contextType: "planning"
---
# Mockups of the build loop

`scripts/design-check.py` reads the two files of this folder. The mockup round is described in `../plan.md` section 4.

Everything here can become public. Use made-up data only. Never put a picture of the Mobbin library, a screen of another app or real data here.

[The status list](status.md) names every mockup with its folder and state.

## proposals.json

A list with one entry per proposal. Only the newest version of a proposal stands in it. The lead writes it.

```json
[
  {
    "id": "006-006-episode-tick",
    "phase": "006/006",
    "title": "Tick on an episode",
    "version": 1,
    "digest": "3f1c0a9b7d2e4c58",
    "pictures": [
      "design/006-006-episode-tick/v1-phone-light.png",
      "design/006-006-episode-tick/v1-phone-dark.png",
      "design/006-006-episode-tick/v1-desktop-light.png",
      "design/006-006-episode-tick/v1-desktop-dark.png"
    ]
  }
]
```

| Field | Meaning |
|-------|---------|
| `id` | Unique. It stays the same in every new version |
| `phase` | Topic number and phase number, as `design-check.py list` prints them |
| `title` | What the screen is, in words a user understands |
| `version` | A whole number from 1. Raise it for every change of a mockup |
| `digest` | What `design-check.py digest <id>` prints for the pictures. When a picture changes, the version goes up and the digest is new |
| `pictures` | The file names hold `phone-light`, `phone-dark`, `desktop-light` and `desktop-dark`. Paths from the folder of the loop, so they start with `design/`. Phone and desktop in light and dark, and one for each state that matters |
| `changes` | From version 2: what changed. The script does not read it |

## decisions.json

An object with one entry per answered proposal, keyed by `id`. The lead copies it from the data of the live artifact. Only the owner answers there.

```json
{
  "006-006-episode-tick": {
    "state": "approved",
    "version": 1,
    "digest": "3f1c0a9b7d2e4c58",
    "note": "",
    "at": "2027-01-04T10:00:00Z"
  }
}
```

| Field | Meaning |
|-------|---------|
| `state` | `approved` or `declined`. A proposal without an entry is waiting |
| `version` | The version the owner answered. It counts only when it equals the version of the proposal |
| `digest` | The digest of the pictures the owner saw. The page shows a proposal with its digest and keeps it with the answer |
| `note` | The words of the owner, or empty |
| `at` | When the owner answered |

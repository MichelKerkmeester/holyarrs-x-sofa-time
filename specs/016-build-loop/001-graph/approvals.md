---
title: "Approvals: the eleven stops of the build loop"
description: "The yes of the owner for each stop. The loop reads this file and only the owner writes a yes."
trigger_phrases:
  - "build loop approvals"
  - "owner stops"
importance_tier: "important"
contextType: "planning"
---
# Approvals of the owner

The loop needs a yes of the owner here. It waits for the one after the groundwork. The features go on while the owner looks at a finished one. Only the owner writes it. No AI and no worker changes a line of this file.

To approve a stop, replace `not yet` on its line with the word `approved`, a space, the date as year-month-day, a comma, a space and your own words.

A yes counts for one stop only. Keep one line per stop. To take a yes back, set the line to `not yet` again and tell the builder.

The check reads the last line of a stop. A line inside an HTML comment does not count. The date must be a real day and not in the future.

## Mockups

Mockups are not approved here. The owner answers in the live artifact, and the answers are copied to `design/decisions.json`. No AI answers for the owner. See `design/README.md`.

## Stops

- owner-groundwork: not yet
- owner-feature-01: not yet
- owner-feature-02: not yet
- owner-feature-03: not yet
- owner-feature-04: not yet
- owner-feature-05: not yet
- owner-feature-06: not yet
- owner-feature-07: not yet
- owner-feature-08: not yet
- owner-feature-09: not yet
- owner-feature-10: not yet

## What each stop covers

| Stop | Covers | Screens to approve first |
|------|--------|--------------------------|
| owner-groundwork | Topics 001 to 005: code skill, design system, rule file, Git skill, CLI | none |
| owner-feature-01 | Topic 006: watched history | 4 phases, row `approved-feature-01` |
| owner-feature-02 | Topic 007: title page buttons | 17 phases, row `approved-feature-02` |
| owner-feature-03 | Topic 008: Up next | 4 phases, row `approved-feature-03` |
| owner-feature-04 | Topic 009: watchlist and lists | 1 phases, row `approved-feature-04` |
| owner-feature-05 | Topic 010: import history | 5 phases, row `approved-feature-05` |
| owner-feature-06 | Topic 011: download status in the Calendar | 4 phases, row `approved-feature-06` |
| owner-feature-07 | Topic 012: personal ratings | 3 phases, row `approved-feature-07` |
| owner-feature-08 | Topic 013: personal profile | 9 phases, row `approved-feature-08` |
| owner-feature-09 | Topic 014: activity and Wrapped | 5 phases, row `approved-feature-09` |
| owner-feature-10 | Topic 015: public profiles, without the phases that wait for the online service | 8 phases, row `approved-feature-10` |

---
title: "Health settings"
description: "Health settings page of the HolyArrs design system."
route: "/settings/health"
---

# Health settings

Maintenance. The health check results, when to warn you, and the timed jobs embedded under their own heading.

![Health settings screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/health` |
| Opens from | The System group page and the Settings search. |
| Group | System |
| Requires | The settings permission |
| Page folder | `pages/settings/health` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Read the health check results and their worst state.
- Run the checks again with the "Check again" button in the header.
- Set when to check for updates, when to warn about low space and full disks.
- Reach the timed jobs embedded below, under their own heading.

## Layout

The header reads "Maintenance" and carries the "Check again" button. The results card follows, headed "Results" with a chip for the worst state.

Each check is a row with its name, its message, a state chip and a time. Download tracking rows come first when they exist. A fine check shows no chip of its own.

Under the results the "Health check settings" form card holds the warning fields, with more under Advanced. A save bar appears when something changed. The jobs part is embedded last.

## Window width

A check row is a grid of name, state and time columns. Under 600 pixels the state and the time move under the name.

The form's field pairs collapse to one column under 600 pixels. Below 768 pixels the frame narrows the card padding.

## States

- Loading: three skeleton rows show until the checks answer.
- Empty: with no checks the card shows the line "No results. Check again to run them."
- Load failed: the error box shows with "Try again". With older data still on screen it becomes a quiet inline banner above the results.
- Offline: the same boxes as a failed load. A 30-second timer keeps trying, and the frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- The checks only check. They never install anything.
- The settings form shows only for people who may change settings. Everyone else sees the results alone.
- Saving refreshes the update information and answers with a toast.
- The results reload every 30 seconds and on live health news.

## Keyboard and screen reader

- The "Check again" button sits in the header and disables while a run is under way.
- The save bar appears when the form is dirty and can discard the changes.
- Each field keeps its label, and the error line is an alert region.

## Change this page

The words come from `settings-health.json` and `health.json`. The embedded jobs part is the Schedules page's code. The page source is `app/frontend/src/routes/settings/health/+page.svelte`.

## More about this page

- [SaveBar](../../../components/organisms/save-bar/README.md) draws the save bar under the form.
- [Schedules](../schedules/README.md) documents the embedded jobs part.

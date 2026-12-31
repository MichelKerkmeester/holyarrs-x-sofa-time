---
title: "Move"
description: "Move page of the HolyArrs design system."
route: "/settings/move"
---

# Move

Import from old apps, step by step. Read them, choose what comes over, watch the import run, and undo it if needed.

![Move screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/move` |
| Opens from | The Connected Apps group page, the Settings search and the first-run wizard. |
| Group | Connected Apps |
| Requires | The users permission |
| Page folder | `pages/settings/move` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Read your old Sonarr, Radarr and other apps, one address at a time.
- Choose what to import, folder by folder, after a quiet test.
- Watch the import run, then undo it or download its report.
- Forget a read you no longer need.

## Layout

The header reads "Import from Old Apps" and says your media files stay where they are.

A rail of four steps sits under the header: Read, Choose, Import and Done.

The step and the reads in use live in the address, so Back and a reload land on the same step.

Each step draws its own panel. Read lists the reads and earlier imports. Choose shows the plan with folder picks. Import shows progress. Done sums up what moved.

Sheets carry the side tasks. One reads an app and one lists items. Others forget a read, ask for a password, or confirm a move.

## Window width

The step rail shows four equal columns on a wide window. Under 600 pixels only the current step keeps its word, and the others show their numbers.

On touch screens the step buttons grow to 44 pixels tall.

## States

- Loading: a move skeleton stands in for the panels until the reads answer.
- Empty: with no reads yet, the Read step offers "Add an app", or the "Bring your old apps over" empty state.
- Load failed: the error box shows with "Try again", and no step panel draws.
- Offline: a failed load looks the same here. The frame shows its reconnecting pill while it tries.
- No permission: the page needs the users permission. Without it the settings layout shows its blocked card.
- Kid account: a Kid has no users permission, so the same card answers.
- Part off: this page is part of core, so a switched-off part never replaces it.

## Rules

- Your media files are never moved. Only titles and settings are copied.
- An owner without a password sees a "Set a password first" card before moving.
- A quiet test runs before the move. Only problems open the "Before you import" sheet.
- Undo removes what the import added. Your later changes stay.
- In safe mode the undo button stays disabled.

## Keyboard and screen reader

- The step rail is a labelled nav, and each step button reads out its number and word.
- A polite live region announces the current step.
- Steps ahead of the current one are disabled, so Tab skips them.
- The confirm and undo sheets name the item count or import id in their titles.

## Change this page

The words come from `settings-move.json` and `migrate.json`. The step parts come from `app/frontend/src/lib/migrate/`. The page source is `app/frontend/src/routes/settings/move/+page.svelte`.

## More about this page

- [Segmented control](../../../components/molecules/segmented-control/README.md) shares the step rail's look.
- [Sheet](../../../components/organisms/sheet/README.md) draws the side tasks.
- [Load error](../../../components/molecules/load-error/README.md) draws the failed load box.

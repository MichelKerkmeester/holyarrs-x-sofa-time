---
title: "Approve"
description: "The waiting actions an AI app asked to do as you, each with Approve and Deny."
route: "/ai/approve"
---

# Approve

An AI app you connected asked to do something as you. Its open questions wait at `/ai/approve` until you approve or deny them.

![Approve screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/ai/approve` |
| Opens from | An AI app's open question waits at this address. It is not a row of the side menu. |
| Module | Route `ai/approve`, one list against `/ai/approvals` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `Button`, `EmptyState` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `arrapi.json` |

## What you can do

- Read each waiting action: what it asks, from which app, and how many minutes it still waits.
- Approve or deny each one, and see the decision stand on its card.
- Read a plugin tool's arguments before you decide.

## Layout

The page header carries the title "Approve AI actions" (`arrapi.aiApprove.title`).

Under it a column, 560 pixels wide at most, holds an intro line and one card per waiting item.

Each card heads with the action in words, then choice, folder and argument lines, the app, the wait and the buttons.

## Window width

The column keeps 560 pixels at most and follows the frame widths at 768 and 1120 pixels. Phones give the column the full width of the main area. A long argument block scrolls inside its own 240 pixel height.

## States

- Loading: A muted "Loading…" line (`arrapi.aiApprove.loading`) stands until the list answer arrives.
- Empty: An `EmptyState` with a check icon says "Nothing is waiting". Its text says "When an AI app asks to do something for you, it shows up here" (`arrapi.aiApprove.none`, `arrapi.aiApprove.noneBody`).
- Load failed: The error shows in a warning notice above the list. A failed decision shows its message and reads the list again.
- Offline: A failed read puts its message in the notice. A Reconnecting… pill in the shell covers the app server while it is away.
- No permission: Every signed-in person may open the page and reads their own waiting items. Sign-in comes first for a signed-out visitor, with this address kept as next.
- Kid account: No Kid rule of its own in the page. The list answers with the person's own waiting items.
- Part off: No part switch reaches this screen, because the core part owns it.

## Rules

- Each item waits a limited time. The card shows it as "Waits {min} more min" (`arrapi.aiApprove.waits`).
- A decided item keeps its notice: "Approved. Tell the AI app to go ahead." or "Denied. The AI app can't do this." (`arrapi.aiApprove.approved`, `arrapi.aiApprove.denied`).
- An item already approved on the server shows its approved notice without buttons.
- A plugin tool item shows its arguments in a pre block when they are not empty.

## Keyboard and screen reader

- Each card heads with an `h2` that names the action, such as "Ask for the movie {name}" (`arrapi.aiApprove.askMovie`).
- Approve and Deny are shared buttons, so Tab, Enter and Space work there. The decided notices are plain text on the card.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It reads `/ai/approvals` and posts each decision to `/ai/approvals/<token>`.

## More about this page

- Picture states: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

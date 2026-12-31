---
title: "Connect an AI app"
description: "The card an AI app sends you to, saying what asks and what it can do, with Allow and Cancel."
route: "/ai"
---

# Connect an AI app

An AI app sends you to `/ai` to connect. The card says what is asking, what it can do, and waits for Allow or Cancel.

![Connect an AI app screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/ai` |
| Opens from | An AI app sends you here to connect. It is not a row of the side menu. |
| Module | Route `ai`, one card against `/auth/ai-connect` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `Button`, `Confirm` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `arrapi.json` |

## What you can do

- Read which address asks, under which name, and what the app says it can do.
- Allow the connection, which gives the app a key, or cancel and return to the app.
- See the result: connected, or not connected, with the way back.

## Layout

The page header carries the title "Connect an AI app" (`arrapi.ai.title`).

Under it one card, 560 pixels wide at most, holds the asking heading, the return address in bold and the claimed name.

A list names three things the app can do, notes follow, and the Allow and Cancel buttons sit inside a `Confirm`.

## Window width

The card keeps 560 pixels at most and follows the frame widths at 768 and 1120 pixels. On a phone it takes the full width of the main area.

## States

- Loading: A muted "Loading…" line (`arrapi.ai.loading`) stands until the request's info answer arrives.
- Empty: Does not happen. The card always shows the request, its answer or its error.
- Load failed: The error shows in a warning notice. A missing or old link answers "This link has expired or is incomplete." (`arrapi.ai.linkGone`) with "Start again from your AI app." (`arrapi.ai.startAgain`).
- Offline: A failed read shows its message in the notice. The shell's Reconnecting… pill covers the app server while it is away.
- No permission: Every signed-in person may open the page. Allow needs the settings permission. Without it, a warning names the owner (`arrapi.ai.cannot`).
- Kid account: a Kid may only ask for titles, so the Allow button stays away and the same warning names the owner.
- Part off: The frame never hides this screen, as the core part owns it. When AI apps are switched off, the card says so, and only the owner turns them on by allowing.

## Rules

- The return address leads the heading, because any app can send any name. The claimed name carries a "not verified" mark unless it comes back to this computer.
- Allowing gives the app a key, so the `Confirm` asks for a fresh password first, like making a key does.
- When AI apps are off, allowing turns them on first. The owner reads "AI apps are off. Allowing turns them on." Others read the ask-the-owner line.
- Allow sends you to the app's redirect address. Cancel sends you to its deny address.

## Keyboard and screen reader

- The asking heading names the return address in a bold span, so screen readers read host and person in one line.
- The password step is the shared `Confirm` part, and Allow and Cancel are shared buttons, so Tab, Enter and Space work there.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It reads `/auth/ai-connect` and posts the same address back to allow.

## More about this page

- The screen also appears as [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

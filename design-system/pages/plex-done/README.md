---
title: "Plex sign-in"
description: "Plex sign-in page of the HolyArrs design system."
route: "/plex-done"
---

# Plex sign-in

The page Plex returns to when its sign-in window closes. It tries to close the tab and shows a short note when it cannot.

![Plex sign-in screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/plex-done` |
| Opens from | Plex itself, as the forward address after its sign-in window. No link inside the app points here. |
| Module | `accounts`, the Plex sign-in |
| Main code | [code/README.md](code/README.md) |
| Parts | none, the page is 32 lines |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `accounts.json` |

## What you can do

There is nothing to press. The page exists so Plex has an address to return to.

On mount it calls `window.close()`. A browser that refuses gets a note after 300 ms.

The note reads "Signed in. You can close this tab." (`accounts.plexDone.closeTab`).

## Layout

One centred line on a full-viewport dark main. No shell, no menu, no card.

The browser title reads "Plex sign-in" (`accounts.plexDone.title`).

## Window width

The note centres at every width, with 16 pixels of padding on every side. The page has no breakpoints of its own.

## States

- Loading: there is nothing to load. The note waits 300 ms so a closing tab never flashes it.
- Empty: the main is empty until the note appears, and stays empty when the tab closes.
- Load failed: no request runs here, so nothing can fail to load.
- Offline: the page is local. It shows the same note with no server answer.
- No permission: anyone may open this address. It holds no data.
- Kid account: no branch reads Kid status. The page shows the same note to everyone.
- Part off: the Core part owns this screen and is never off.

## Rules

The address is bare, like Sign in. The layout draws no shell around it.

The forward address keeps only a plain path on this server. Anything else falls back to `/plex-done` (`lib/accounts/plex-window.ts`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `accounts.plexDone.*` in `accounts.json`.

The forward address is built in `app/frontend/src/lib/accounts/plex-window.ts`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

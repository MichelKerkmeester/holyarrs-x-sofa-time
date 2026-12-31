---
title: "Turned down downloads"
description: "A short-lived route that sends old turned-down links to the Library list."
route: "/downloads/turned-down"
---

# Turned down downloads

This route holds no screen of its own. Open it and you land on the Turned down list in the Library.

![Turned down downloads screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/downloads/turned-down` |
| Opens from | Nowhere in the app. Old links and bookmarks land here. |
| Module | Route `downloads/turned-down`, one small page |
| Main code | [code/README.md](code/README.md) |
| Parts | None. The page renders only its document title. |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `downloads.json` |

## What you can do

- Follow an old turned-down link and land on the list in the Library.
- No history entry is left behind, because the redirect replaces this address.

## Layout

The page draws no content. It sets the document title "Turned down · HolyArrs" and, on mount, replaces this address with `/library/turned-down`.

The target list holds the releases you turned down and the wrong downloads. Its page shows one heading with a switch between Held and Turned down.

## Window width

Nothing here answers to width. The Library list keeps its own widths.

## States

- Loading: Does not happen. No data is read here. The send-on happens on mount, with no read in between.
- Empty: Does not happen here. The target list has its own empty state.
- Load failed: Does not happen. Nothing is read here, so no read can fail.
- Offline: No network is needed for the send-on, so offline changes nothing here. The shell's Reconnecting… pill shows as it does everywhere.
- No permission: The route needs `manage_library`. Without it the layout sends you Home before the send-on runs. Signed-out visitors go to sign-in before anything else.
- Kid account: No Kid rule exists here. The layout's `manage_library` guard decides, Kid or not.
- Part off: Does not apply here. The route answers to the core part, never to a media switch.

## Rules

- The send-on replaces this address, so the back button skips it.
- The target lives under the Library, not under Downloads, since the list moved there.

## Keyboard and screen reader

- Nothing here takes focus. After the send-on, focus rests on the target page's main area.

## Change this page

- One file holds everything: [+page.svelte](code/+page.svelte), thirteen lines with a single send-on.

## More about this page

- The pictures show the Library list you land on, not this route: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

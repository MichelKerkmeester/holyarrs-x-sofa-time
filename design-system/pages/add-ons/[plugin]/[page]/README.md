---
title: "Add-on page"
description: "A plugin's own page in a sandboxed frame, with the app's player over it when the page asks to play."
route: "/add-ons/[plugin]/[page]"
---

# Add-on page

An add-on page is a plugin's own screen. It runs in a sandboxed frame and reaches HolyArrs only through messages the app answers.

![Add-on page screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/add-ons/[plugin]/[page]` |
| Opens from | A running plugin's card on Add-ons, a pinned row in the side menu, or the account menu's plugin pages. |
| Module | Route `add-ons/[plugin]/[page]`, with the bridge helpers from `#lib/ui/plugin-cards.ts` |
| Main code | [code/README.md](code/README.md) |
| Parts | `EmptyState`, `IconButton`, the frame and the app's own video player |
| Pictures | [screenshots/README.md](screenshots/README.md). The sample is the stub player plugin's player page. |
| Words | `plugins.json`, `accounts.json` |

## What you can do

- Use the plugin's own page, drawn by the plugin inside the frame.
- Let the page ask HolyArrs for data through the bridge, which answers as the plugin with your own permissions.
- Watch a file the page asks to play, in the app's own player over the page.

## Layout

The frame fills all the room under the top bar, edge to edge, with no rounded corners.

It stays see-through until its page has loaded, so the app's background shows behind it.

When the page asks to play, a dialog with the app's video player covers the window.

## Window width

The frame keeps the full height under the top bar. Under 767 pixels there is no top bar, so the height subtracts the phone tab bar instead.

The player box is 960 pixels wide at most, and the video never taller than the window minus 96 pixels.

## States

- Loading: The frame stays transparent until its load event, or until 4 seconds pass and the page shows as it comes in.
- Empty: Does not happen here. The plugin's own page draws its content inside the frame.
- Load failed: A failed open call shows the muted line "This page has closed" (`plugins.pageEnded`). A frame that never loads shows an `EmptyState` saying "This page didn't load" with Try again (`plugins.pageFailed`, `plugins.pageRetry`).
- Offline: A bridge call that cannot reach the server answers 403. A refused play request answers 403 and sends an error event. The shell's Reconnecting… pill covers the app server.
- No permission: Each call runs as the plugin and needs both its scope and your own permission. Pages the owner has not opened to you do not appear in your menus.
- Kid account: No Kid rule of its own. The owner opens pages to each person, and the server decides every call.
- Part off: The screen belongs to the core, so the frame never hides it.

## Rules

- The frame runs with `sandbox="allow-scripts allow-forms"` and `referrerpolicy="no-referrer"`, on an opaque origin. It never gets a stream address.
- The page learns the theme from `?theme=` in its address and from messages on every change. A theme you made yourself reads as Custom.
- An open request needs a recent click or key press. Without one, the page stays where it is.
- The frame's address is renewed for as long as the page stays open.
- Escape closes the player. Play, pause, resume, seek, time and ended events go back to the page as messages.

## Keyboard and screen reader

- The player is a modal dialog labelled with the page title. Its close button takes focus when the player opens, and closing returns focus to the frame.
- The frame carries the page title as its `title`, so screen readers name it.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The bridge, player and theme helpers live in `app/frontend/src/lib/ui/plugin-cards.ts`.

## More about this page

- Captured alongside: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

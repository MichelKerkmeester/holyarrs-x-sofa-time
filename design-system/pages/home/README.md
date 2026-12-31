---
title: "Home"
description: "The first screen after sign-in: a greeting, picture tiles and shelves of what is new."
route: "/"
---

# Home

Home is the first screen after sign-in. It greets you by name and time of day, then shows tiles and shelves of what is new.

![Home screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/` |
| Opens from | The first row of the side menu and the logo. The phone tab bar starts here too. |
| Module | Route group `(home)`, with parts from `#lib/discover`, `#lib/downloads` and `#lib/health` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `SegmentedControl`, `Shelf`, `WideCard`, `PageLoader`, `LoadError`, `PluginCards` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `home.json`, `frame.json`, `ui.json` |

## What you can do

- Read a greeting that follows the time of day and what happened in the household.
- See picture tiles for new seasons, arrivals and coming titles, beside count tiles for asks and disk room.
- Open the System board as a manager, which shows downloads, indexers and downloaders instead.
- Follow the setup steps as the owner, or start asking as a member who just joined.

## Layout

A greeting line stands at the top, with the page heading kept for screen readers. Under it one row holds the Home and System switch, a short note, and the Search and Explore buttons.

The main area is a bento grid of tiles. Shelves of wide cards follow in the order the server sends.

## Window width

The frame switches at 768 and 1120 pixels: phone, tablet and desktop. Inside the page, container queries at 900, 760, 560 and 340 pixels shrink the tiles.

Under 768 pixels the grid takes two columns, and Search and Explore become round icon buttons.

## States

- Loading: The `PageLoader` shows with the words "Loading Home" (`home.loadingHome`). The first visit waits up to 1.5 seconds for the tile pictures.
- Empty: Rows hide when they hold nothing. A joined member sees "Nothing here yet." and a Start asking button (`home.nothingHereYetAsk`, `home.startAsking`). The owner sees setup steps.
- Load failed: A full `LoadError` block says "Could not load Home." with Try again. Older data stays under an inline banner that says "Could not refresh Home."
- Offline: The frame shows a Reconnecting… pill while the live stream is away. Home reads again on each live event, so the page fills in when the server returns.
- No permission: Every signed-in person may open Home. A signed-out visitor is sent to the sign-in page with this address as the next stop.
- Kid account: A Kid never sees the System board or music rows. The greeting uses a gentle late line, and waiting counts stay out of the news line.
- Part off: Does not happen. The screen belongs to the core, which is always on.

## Rules

- The server sends the row order per person from `GET /home`. Every row hides when it has nothing to show.
- While `GET /home` fails, the page uses its own row order, with attention and approval first for the owner.
- A tile whose read failed says so instead of showing zeros (`home.homeCouldNotCheck`).
- The big picture tile slides through the newest arrivals every seven seconds. Arrows, the bar under it and a swipe move it by hand. Keyboard focus pauses the slide.
- Managers read downloads, health and Library folders. Members read only their own asks.
- The Home and System switch is local state. The address keeps nothing of it.

## Keyboard and screen reader

- The greeting is a paragraph. The page heading "Home" stays in the page for screen readers and for the small title bar phones show.
- The big tile is a group described as a carousel (`home.carousel`). Its arrows carry the labels "Previous" and "Next" (`music.previous`, `music.next`).
- The switch announces "Showing {name}" (`home.showing`) when it changes.
- After a page change, focus lands on the main area, so screen readers start at the new page.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The tile grid is [HomeOverview.svelte](code/HomeOverview.svelte).
- Row order and fallbacks sit in [home.ts](code/home.ts). The greeting lines sit in [home-line.ts](code/home-line.ts).

## More about this page

- [Desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png) show the other picture states.

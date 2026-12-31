---
title: "Explore"
description: "Browse rows of movies, shows and music, with a hero, genre banners and endless tail rows."
route: "/explore"
---

# Explore

Explore is the browsing screen. It shows a featured hero, banners picked from your Library, and rows of titles that keep loading as you scroll.

![Explore screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/explore` |
| Opens from | The Explore row of the side menu, the second phone tab, and the Explore button on Home. |
| Module | Route `explore`, with row builders from `#lib/discover` and cards from `#lib/ui` |
| Main code | [code/README.md](code/README.md) |
| Parts | `SegmentedControl`, `Shelf`, `WideCard`, `PosterCard`, `PageLoader`, `LoadError`, `EmptyState`, `QuickAsk` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `discover.json`, `ui.json`, `frame.json` |

## What you can do

- Switch between All, Movies, TV shows and Music with the pill row under the top bar.
- Open the featured hero, a genre banner picked from your Library, or any card in a row.
- Ask for or add a title with the plus button on a card, and filter the catalog with the Filters pill.
- Scroll on: more tail rows load when you near the end of the page.

## Layout

A screen-reader heading opens the page. A sticky pill row holds the type switch and the Filters button, and floats as a glass pill once scrolled.

Under it come the hero with its why-featured badges, an optional genre banner and a category strip. Shelves of wide and poster cards follow. A sentinel at the end loads the next tail page.

## Window width

The frame switches at 768 and 1120 pixels. Under 768 pixels the pills take the full width, card sizes follow the window, and the row gap tightens.

Between 360 and 479 pixels the pill icons step aside. Under 360 pixels only the words remain for screen readers.

## States

- Loading: The `PageLoader` shows with the words "Loading Explore" (`discover.explore.loadingExplore`). A genre view shows skeleton rails, and the hero keeps a same-size placeholder while its pictures are fetched.
- Empty: When no row has cards yet, an `EmptyState` says "Explore is getting ready". It adds "Rows fill in within a few minutes" and a Search action.
- Load failed: A first failed read shows a full `LoadError` saying "Could not load Explore". Later failures show an inline banner saying "Could not refresh Explore". A failed genre says "Could not load this genre".
- Offline: The frame shows the Reconnecting… pill. While the server still builds its rows, the page asks again every 5 seconds, for two minutes at most.
- No permission: Every signed-in person may open Explore. Signed-out visitors land on sign-in and return to this address after.
- Kid account: The server answers within the Kid's age rating limit, so rows hold only titles the Kid may see. Music never passes a limit, so a Kid's rows hold no music.
- Part off: The core part owns the screen, so the frame never hides it. The tabs answer instead: a part that is off loses its tab, and a picked tab falls back to All.

## Rules

- The type stays in the address as `?type=` (none means All) and is remembered on the device. A genre stays as `?genre=<id>`.
- The server builds the head rows in one answer. Tail pages load when the sentinel comes within 1.5 screens, and a row holds at most 20 cards.
- A title shows once in the first 8 rows, counting the hero and the streaming row.
- Coming back from a title page restores the scroll spot and each row's sideways offset, loading more tail pages first when needed.
- Ask is one tap unless the person may pick a quality. Add always opens its sheet.

## Keyboard and screen reader

- The type switch announces "Showing {label}" (`discover.explore.showing`) when it changes. The hero badges list carries the label "Why it is featured" (`discover.explore.whyItIsFeatured`).
- The page heading "Explore" stays for screen readers only. Escape closes a full-screen trailer without leaving the page.
- Focus moves to the main area after a page change, so screen readers start at the new page.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The row, hero, banner and catalog builders live in `app/frontend/src/lib/discover/`, and the cards in `app/frontend/src/lib/ui/`.

## More about this page

- The same screen appears as [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

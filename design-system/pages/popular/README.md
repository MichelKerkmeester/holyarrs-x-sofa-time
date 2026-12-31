---
title: "Popular"
description: "Popular page of the HolyArrs design system."
route: "/popular"
---

# Popular

New and popular titles, ranked per streaming service. The menu row reads "New & Popular" (`frame.nav.newPopular`).

![Popular screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/popular` |
| Opens from | The "New & Popular" row in the side menu, in the top section. Any signed-in person may open it. |
| Module | `discover`, the New & Popular lists |
| Main code | [code/README.md](code/README.md) |
| Parts | `SegmentedControl`, `CatalogButton`, `ExploreHero`, `NewRail`, `Shelf`, `PageLoader`, `LoadError`, `EmptyState` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `discover.json`, `frame.json` |

## What you can do

A sticky pill box switches the type: All, Movies, TV shows and Music. Music shows only when that part is on.

The choice lives in the address as `?type=`. A Filters button opens the catalog grid.

Below the pills a hero features one title, with the reasons it is featured. A rail shows new this week.

Ranked rows follow, one per streaming service, each loading its own list. Scrolling loads more rows.

A plus button on a card adds or asks for the title, when the person may (`discover.popular.add`, `discover.popular.askFor`).

## Layout

The sr-only heading reads "New & Popular" (`discover.popular.newPopular`). The pill box sticks to the top while scrolling.

The music type opens its own tab. The catalog button opens a filterable grid. Otherwise hero, rail and rows stack.

Each row carries the service's logo and name, and its cards carry rank numbers.

## Window width

Below 768 pixels the pills take the full width at the top of the page, and cards grow to 54vw.

Below 480 pixels the pill icons hide and the type buttons shrink.

## States

- Loading: `PageLoader` shows "Loading New & Popular" (`discover.popular.loadingNewPopular`). While the server builds the lists it polls every 3 seconds, up to 20 tries.
- Empty: with no rows yet, a compass `EmptyState` says the rows are getting ready (`discover.popular.newPopularIsGetting`). It adds "Rows fill in within a few minutes." (`discover.popular.rowsFillInWithin`) and an Explore button.
- Load failed: with no rows read, a full `LoadError` says "Could not load New & Popular." (`discover.popular.couldNotLoadNew`) with a Try again button.
- Offline: the "Reconnecting…" pill shows at the top. The rows already read stay on screen.
- No permission: any signed-in person may open this page. The layout sends signed-out visitors to Sign in.
- Kid account: no branch here reads Kid status. The plus button follows the add and ask permissions.
- Part off: the Media part owns this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

The type choice replaces the address instead of adding a history entry.

The hero rotates per visit, kept in session storage.

While the lists build, the page asks again every 3 seconds and shows the try count.

Rows load more when the sentinel nears, with a 150% margin.

## Keyboard and screen reader

The type switch announces the showing label, like "Showing Movies" (`discover.popular.showing`).

Rank numbers have spoken names, like "Number 3" (`discover.popular.number`).

The why list names why the hero is featured (`discover.popular.whyItIsFeatured`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `discover.popular.*` in `discover.json`.

The music tab is `MusicNewTab` in `app/frontend/src/lib/music/`, and the catalog grid is `CatalogGrid` in `app/frontend/src/lib/discover/`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

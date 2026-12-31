---
title: "Search"
description: "Search page of the HolyArrs design system."
route: "/search"
---

# Search

One field searches titles, people and the Library. The words and the scope live in the address.

![Search screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/search` |
| Opens from | The top bar field on every page, the keys Ctrl+K and `/`, and the ask buttons on Requests. |
| Module | `discover`, the search page |
| Main code | [code/README.md](code/README.md) |
| Parts | `SearchField`, `SearchTypes`, `SearchRecent`, `SegmentedControl`, `Shelf`, `WideCard`, `QuickAsk` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `discover.json` |

## What you can do

The scope tabs choose All, Movies, TV shows, Music or People. Tabs for parts that are off stay hidden.

Before typing, recent searches and a Browse grid of genres and moods fill the page. A mood tile opens its own view.

Results come in as you type, grouped by kind, with an "In your Library" row (`discover.search.inYourLibrary`) first.

Plain words work too. A description like a space movie with a robot answers "Matches for your description" (`discover.search.matchesForYourDescription`).

An Everywhere / In your Library switch narrows the results, and the choice is remembered on this device.

## Layout

The page's one field is the top bar's. On phones a copy sits sticky at the page top, with a Close button.

A sr-only heading reads "Search" (`discover.search.search`). The type tabs sit under it.

Results stack as shelves per kind on All, or one grid on a single scope. Skeleton rows hold the shape while searching.

## Window width

Cards size from `--title-item`: about five across on wide screens and two on phones.

The Browse tiles take six across, then five, four, three and two as the window narrows.

Below 768 pixels the top bar hides, so the page keeps its own field and Close button.

## States

- Loading: while a search runs, result-shaped skeleton rows show with `aria-busy`. Before typing, ghost tiles pulse in the Browse grid.
- Empty: no words shows recent searches and Browse. No matches shows "Nothing found for" the words (`discover.search.nothingFoundFor`) with four tips.
- Load failed: when every lookup fails and nothing shows, a `role="alert"` notice carries the reason. A 503 answers "The metadata server is down" (`discover.search.theMetadataServerIs`).
- Offline: the "Reconnecting…" pill shows at the top. Old answers stay up to 2.5 seconds, then the skeleton.
- No permission: any signed-in person may search. The layout sends signed-out visitors to Sign in first.
- Kid account: no branch here reads Kid status. The server applies the kid limits on every lookup.
- Part off: the Media part owns this screen. The scope tabs hide the kinds whose part is off.

## Rules

The words and scope live in the address as `?q=` and `?kind=`, so a reload repeats the search.

Typing pauses 250 ms before it searches. Music waits for Enter while live search is on.

Results land together. A slow group stops holding the rest after 2.5 seconds.

Back restores the page exactly, with its scroll spot and loaded rows, without a new search.

## Keyboard and screen reader

Ctrl+K, Cmd+K and `/` open Search from any page and focus the field.

The results area is a polite live region and sets `aria-busy` while a search runs.

Each card's plus button names its action, like "Ask for {name}" (`discover.search.askFor`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `discover.search.*` in `discover.json`.

The recent searches and type tabs are [code/SearchRecent.svelte](code/SearchRecent.svelte) and [code/SearchTypes.svelte](code/SearchTypes.svelte).

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

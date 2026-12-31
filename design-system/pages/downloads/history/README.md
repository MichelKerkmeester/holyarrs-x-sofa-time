---
title: "History"
description: "Every step from the ask to the media server, newest first, with search, one filter and a feed tab."
route: "/downloads/history"
---

# History

History lists every step from the ask to the media server, newest first. Routine work stays out, and a search bar with one Filter narrows the list.

![History screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/downloads/history` |
| Opens from | The History row in the side menu, next to Downloads, for people with `manage_library`. |
| Module | Route `downloads/history`, with parts from `#lib/downloads` and `#lib/sources` |
| Main code | [code/README.md](code/README.md) |
| Parts | `SegmentedControl`, `DlFind`, `HistoryList`, `HistoryFilterWin`, `HistoryActions`, `FollowedGroups` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `downloads.json`, `sources.json`, `frame.json` |

## What you can do

- Read every step from the ask to the media server, newest first.
- Search titles, people and indexers, and narrow the list with the one Filter.
- Follow a title or episode link and keep the list to it.
- Pause the live updates, and start them again.
- Open the second tab for new releases from the groups you follow.

## Layout

One heading "History" stays in the page for screen readers in both tabs. The frame's top bar is hidden on this route too.

When at least one release group is followed, a switch with two tabs shows under it: History and From groups you follow.

The History tab holds a pinned toolbar. It carries the search field, the Filter button with its count, and the live updates toggle. On wide screens a details toggle joins them.

Active filters show as chips under the toolbar, each with its own remove button, beside Clear filters.

The list of steps fills the rest. A row opens a details panel that pins 16 pixels under the top of the window.

The second tab shows the feed of followed groups instead of the list.

## Window width

The shell keeps its 768 and 1120 pixel switches. The top bar stays hidden at every width here.

Under 640 pixels the toolbar becomes one row: search first, then square icon buttons.

The details panel and its toggle belong to wide screens. Phones get the list alone.

## States

- Loading: The heading, the tabs and the toolbar draw at once. The page reads titles, people and followed groups on mount, each without a loader of its own.
- Empty: With no events, the list says "No events yet". With filters on, it says "Nothing matches". A wrong date range says "Start date is after end date".
- Load failed: The reads for titles, people and followed groups fail silently. A missing name never blocks the list.
- Offline: A Reconnecting… pill shows in the shell. The toolbar's live button reads Reconnecting and its dot greys out while the stream is away.
- No permission: The route needs `manage_library`. Without it the layout turns you away to Home. Signed-out visitors go to sign-in first.
- Kid account: Nothing in the page mentions Kids. The layout guard decides, and it turns away anyone without `manage_library`.
- Part off: Does not apply. History sits in the core part, which stays on at all times.

## Rules

- The tabs live in the address as `?tab=groups`. With no tab, or with no followed group, the History tab shows.
- The second tab shows only while at least one release group is followed. The list of groups lives in Settings under Searching.
- Search, filter and chips live in the address too, so a narrowed list can be shared.
- Feed checks stay out of the list. Owners and admins can narrow to one Indexer with `?source=`.
- Links from a title or episode page keep the list to that title with `?title=` and `?episode=`.
- The live toggle pauses the updates without leaving the page.

## Keyboard and screen reader

- One h1 "History" stays in the page in both tabs, so a screen reader says which page this is.
- The filter button carries `aria-haspopup` and `aria-expanded`, and its count shows beside it.
- The live toggle is a pressed button, and its dot is hidden from screen readers.
- Each chip names its remove action for screen readers.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The toolbar, chips and list live in `#lib/downloads`.
- The followed-groups feed comes from `#lib/sources`.

## More about this page

- The feed and the search keep their own pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

---
title: "Downloads"
description: "Every download in tabs by state, with row actions, a remove sheet and speed limits."
route: "/downloads"
---

# Downloads

Downloads lists every download the server knows, in tabs by state. Managers act on the rows. Other members watch only what they asked for.

![Downloads screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/downloads` |
| Opens from | The Downloads row in the side menu, under Your stuff for members and beside History for managers. |
| Module | Route `downloads`, with parts from `#lib/downloads` |
| Main code | [code/README.md](code/README.md) |
| Parts | `DlSections`, `Sheet`, `Button`, `EmptyState`, `LoadError`, `SpaceWaits`, `ConfirmMatch`, `SteerSheet`, `AddTorrents` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `downloads.json`, `frame.json`, `ui.json` |

## What you can do

- See every download in five tabs: All, Waiting, In progress, Problems and Done.
- Narrow a tab with its sub-tabs, such as Queued and Paused under Waiting, or Failed and Review under Problems.
- Open a row to read its details and the actions it allows.
- Pause, resume, retry or remove a row, and mark a failed one.
- Remove one or many rows in a sheet that asks about files and the release.
- Set a speed limit per Downloader, and add torrents by hand.

## Layout

One heading "Downloads" stays in the page for screen readers in every state. The frame's top bar is hidden on this route, and the main area runs full width.

A bar with the tabs stands at the top, with a count on each tab that has rows. The picked tab and sub-tab live in the address as `show=`.

The rows of the picked tab fill the list under it. A row opens its details pane when picked.

Managers see a Confirm match banner above the list. Calm notes name side reads that failed. On wide screens the notes hide behind a dot in the status popover and on narrower screens they show as a list.

Four sheets hang off the page: Remove, Speed limit, the steering sheet for seeding rules, and Add torrents.

## Window width

Widths follow the shell: 768 and 1120 pixels. The top bar stays hidden at every width on this route.

Under 768 pixels the calm notes show as a list under the bar. From 768 pixels up they move into the status popover behind a dot.

Under 480 pixels the buttons of the empty state stack in one column.

## States

- Loading: The bar, tabs and column heads stay drawn while the first read is away. The list area shows the page loader until it lands.
- Empty: With no rows at all, an EmptyState shows. A manager sees "No downloads yet" with buttons for Add media, Downloaders and Check again. A watching member sees "Nothing on its way".
- Load failed: A full LoadError says "Downloads could not be loaded" with Try again while no rows have loaded. Rows already shown keep an inline banner.
- Offline: The shell shows its Reconnecting… pill while the live stream is away. Without a healthy push the page reads again every 10 seconds while visible.
- No permission: Every signed-in person may open `/downloads`. A member without `manage_library` watches only the downloads for what they asked for.
- Kid account: No Kid check lives in this page. Watch mode follows the `manage_library` permission, nothing else.
- Part off: Not possible on this route. The core part owns Downloads, and the frame never turns the core off.

## Rules

- The first read takes 100 own finished rows and 2,000 outside torrents. Scrolling near the end asks for more, up to 5,000 of each.
- Live patches on `/live` update the rows between reads. Managers also re-read on download, slot and import events, at most once every 400 ms.
- The Downloads search field filters this page while it is open. The tab counts follow the search.
- `?open=<id>` or `?slot=<id>` opens that row's details once per navigation.
- A decision with no download in the list gets a row of its own, held for a minute while a search runs.
- Removing asks about files, the release and the Downloader. Finished outside items start with delete files off, and cross-seeds keep their files.
- Torrents the server did not add can be removed only with the `settings` permission.

## Keyboard and screen reader

- One h1 "Downloads" stays in the page in every state, for screen readers and the menu check.
- The tabs and the picked tab's steps are two groups. The arrow keys stay in their group, and Tab moves between them.
- The calm notes list is a polite live region.
- The remove sheet's error line carries `role="alert"`, so a failure is announced.

## Change this page

- The page source is [+page.svelte](code/+page.svelte) and [+layout.svelte](code/+layout.svelte). The layout lets each Downloads page show its own header.
- The tabs, rows and row actions live in `#lib/downloads`, next to the route.

## More about this page

- More pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

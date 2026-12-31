---
title: "Copies"
description: "Copies page of the HolyArrs design system."
route: "/library/copies"
---

# Copies

Every movie file in the Library, with its video codec, audio tracks and file name. From here you can search for better copies.

![Copies screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/copies` |
| Opens from | The address bar. No menu row or button links to this page. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `PageLoader`, `EmptyState`, `Poster`, `Badge`, `DlFind` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `frame.json` |

## What you can do

The heading reads "Video codecs" (`library.copies.title`), with the number of files beside it.

You can search titles as you type, choose a codec and a sort order, and page through the list.

Tick one or more copies and press Review. A sheet lists the searches your Pick rules would run. Start queues them, and nothing downloads on its own.

## Layout

The `LibraryToolPage` frame gives a title bar and a row of control capsules. The bar holds the search field, the codec pick, the sort pick, the ticked count and the Review button.

Below it a table lists one file per row: a tick box, the movie with its poster and version, the codec, the audio languages and the file name.

The Review sheet opens above the table. A pager with Previous and Next sits under the table when more rows wait.

## Window width

Below 700 pixels the audio and file columns hide, so the table keeps the movie and codec columns.

Below 640 pixels the title takes its own row and the capsules stretch across the width.

On touch phones the tick box label and the title link get a 44 pixel tap target.

## States

- Loading: `PageLoader` shows the label "Loading copies" (`library.copies.loading`) with the Orbit mark after a short wait.
- Empty: a compact `EmptyState` with a film icon says "Nothing matches." (`library.copies.nothingMatches`).
- Load failed: an alert line with the reason shows above the list, and the rows already loaded stay. Paging asks again.
- Offline: the frame shows a "Reconnecting…" pill at the top. The list on screen stays readable.
- No permission: the layout sends anyone without `manage_library` to Home. The page itself shows a shield note "You do not have permission to manage the Library." (`library.copies.noPermission`).
- Kid account: no branch in this page looks at Kid status. The layout guard reads the `manage_library` permission only.
- Part off: the Movies part owns this screen. When it is off, the layout shows "This part is off" instead of the page.

## Rules

The list loads fifty rows at a time. Previous and Next move by one page, and the range line names the rows on screen.

The search words wait 250 ms after the last key before they ask. A newer ask drops an older answer that arrives late.

Protected copies cannot be ticked. Their row carries a "Protected" badge (`mediafiles.copy.protectedBadge`).

The address keeps none of the words, codec or sort. They reset each time the page opens.

Review asks the server for a preview first. Start sends the search with the token that preview returned.

## Keyboard and screen reader

The table has a screen reader caption, "Movie files and their video codecs" (`library.copies.caption`), and scoped column headers.

Each tick box names its title and version (`library.copies.selectCopy`). The ticked count is a polite live region.

The error line is an alert. The result line after Start is a status message.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `library.copies.*` in `library.json` and under `mediafiles.*` in `mediafiles.json`.

The shared frame is `LibraryToolPage` in `app/frontend/src/lib/mediafiles/LibraryToolPage.svelte`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

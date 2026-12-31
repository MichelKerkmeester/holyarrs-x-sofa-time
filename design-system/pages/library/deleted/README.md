---
title: "Deleted"
description: "Deleted page of the HolyArrs design system."
route: "/library/deleted"
---

# Deleted

Files deleted by hand and copies an upgrade replaced wait here in the holding folder. Tick them and Restore puts them back.

![Deleted screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/deleted` |
| Opens from | The Library toolbar trash button, the Sort and filter panel, a title's held copies, and Download history. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `PageLoader`, `LoadError`, `EmptyState`, `SegmentedControl`, `Sheet`, `Chip`, `Poster` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `frame.json` |

## What you can do

The heading reads "Recently deleted" (`library.deleted.title`), with the number of waiting files beside it.

A note line says how many days files stay before they are erased for good, and links to the holding days setting.

Tick files and press Restore. When another file sits in a copy's place, a sheet asks one question at a time: swap back, keep both, or cancel. Nothing is ever overwritten.

The owner also gets Delete now, which erases the ticked files for good after a confirm sheet.

## Layout

The `LibraryToolPage` frame holds the title bar and the action capsules. A reason switch (All, Deleted, Replaced) appears when both kinds are present.

Under the bar a note line carries the keeping days and its Change link. A `?title=` address adds a removable chip that names the one title.

The list is a sheet of rows. Each row has a tick box, a poster, the title link and a Deleted or Replaced tag. Under them sit the file name, its size and date, and the days left.

Two sheets sit above the page: the delete question and the taken-place question.

## Window width

Below 640 pixels the rows wrap, and the days-left line moves to its own line under the file name.

The action capsules wrap instead of pushing the page wider than the phone.

On touch phones the title link and the tick box keep a 44 pixel tap target.

## States

- Loading: `PageLoader` shows the label "Loading deleted files" (`library.deleted.loading`).
- Empty: an `EmptyState` with a trash icon says "Nothing deleted." (`library.deleted.nothing`).
- Load failed: a full `LoadError` block shows the reason with a Try again button that loads the list again.
- Offline: a "Reconnecting…" pill shows at the top of the window. The rows already read stay on screen.
- No permission: the layout does not guard this address, so any signed-in person can open it. Delete now shows only for the owner.
- Kid account: nothing in this page reads Kid status. The keeping note and the restore flow look the same for every account.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

The keeping days come from the files setting. The note reads different words for zero days, one day, many days, or no answer yet.

A `?title=<id>` address shows only that title's files, with a chip that clears the filter.

Restore sends the ticked ids to the server. Files whose place was taken wait in a queue, one question per sheet.

Delete now asks first in a sheet, because it cannot be undone. Its results arrive as toasts.

## Keyboard and screen reader

Each tick box names its file (`mediafiles.list.select`). The select-all row is one label around its box.

The two question sheets are the shared `Sheet` part, so Escape closes them and focus returns to the page.

Toasts announce what was restored, swapped or deleted, and what failed.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `library.deleted.*` in `library.json`.

The holding days setting lives in `app/frontend/src/routes/settings/naming`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

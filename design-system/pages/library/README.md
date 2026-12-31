---
title: "Library"
description: "Movies, TV shows and music in one list or poster grid, with search, filters and bulk actions."
route: "/library"
---

# Library

Library holds the titles of the server: movies, TV shows and music. One kind shows at a time, as a list or as posters.

![Library screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library?kind=movie`, `?kind=show` or `?kind=artist` |
| Opens from | The Movies, TV shows and Music rows in the Library group of the side menu. A plain `/library` link opens the kind used last. |
| Module | Route `library`, with parts from `#lib/mediafiles` |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolbar`, `LibraryList`, `LibrarySortFilter`, `LibrarySelectBar`, `DlFind`, `Chip`, `Sheet` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `music.json` |

## What you can do

- See one kind at a time: Movies, TV shows or Music, as a list or as a poster grid.
- Search with the field in the toolbar, and narrow with Sort and filter.
- Save a filter set and bring it back later.
- Pick titles and act on many at once: keep, search, rename, tag or move them.
- Group movies by their series and see what is missing there.

## Layout

One heading with the kind's name stays in the page for screen readers. The frame's top bar is hidden here, and the page's own toolbar carries the search.

The toolbar holds the kind switch, the search field with its count, the view switch and the Sort and filter button.

Active filters show as chips under the toolbar, each removable, beside a Clear button. Managers also see a row of library folders there.

The titles fill the rest, as rows with banners or as a poster grid. A selection bar rises when you pick titles.

On phones, Sort and filter opens as a bottom sheet instead of a panel.

## Window width

The shell around the page switches at 768 and 1120 pixels. Inside the page, the phone layout starts under 640 pixels of list width.

Under 768 pixels the top row stays the phone one, so the toolbar keeps one row.

Columns that do not fit wait until the window is wider. The header says how many wait.

Under 640 pixels the search buttons in the chips row take the full width.

## States

- Loading: The toolbar draws at once, with blank counts so a zero only means zero. The list shows a PageLoader with the words "Loading the Library".
- Empty: An EmptyState names the kind, like "No movies yet", with an add button. Filters that hide everything offer Clear instead.
- Load failed: A full LoadError covers the list while nothing has loaded. A search that fails shows an inline alert above the list.
- Offline: The shell shows a Reconnecting… pill while the stream is away. The list reads again on live title, slot and resync events when the server returns.
- No permission: Every signed-in person may open the Library. Signed-out visitors go to sign-in first and come back here after.
- Kid account: A Kid never sees the Music row. The manager tools stay hidden too, because they need `manage_library` and no Kid account.
- Part off: The Media part owns this screen. With all three media kinds off, the frame shows "This part is off" instead.

## Rules

- A link without a kind redirects to the kind used last, keeping the other search words.
- The address keeps kind, search, filter, sort, group and missing mode, so a narrowed list can be shared.
- The view, poster size and row density are kept per member and per kind.
- Leaving for a title and coming back restores the scroll place, kept in this browser's session storage.
- The kind switch shows only the kinds whose part is on.
- Live title, slot and resync events read the list again.

## Keyboard and screen reader

- One h1 with the kind's name stays in the page for screen readers.
- Ctrl K or / focuses the search field. On phones it opens the search sheet first.
- The chips row is a group labelled "Active filters".
- Escape leaves the selection mode.

## Change this page

- The page source is [+page.svelte](code/+page.svelte) and [+page.ts](code/+page.ts). The redirect for a missing kind sits in the load function.
- The toolbar, list and dialogs live in `#lib/mediafiles`.

## More about this page

- The list and the poster grid keep their own pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

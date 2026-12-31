---
title: "Held"
description: "Held page of the HolyArrs design system."
route: "/library/held"
---

# Held

Releases that wait out a Pick rule delay. Each row names the release, its title and the reasons it is held.

![Held screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/held` |
| Opens from | The Downloads page and its all menu, and the switch links on this page and on Turned down. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `ReleaseList`, `Skeleton`, `LoadError`, `EmptyState`, `Poster`, `ReleaseTags` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `frame.json` |

## What you can do

The heading reads "Held" (`library.held.title`), with the number of waiting releases beside it.

Stop holding takes one release off the list, so its movie or episode goes back to looking.

Clear all asks first, because it stops holding every row, not only the page on screen.

## Layout

The page is the shared `ReleaseList` part with `list="held"` inside the `LibraryToolPage` frame.

The bar holds two tab-style links, Held and Turned down, that switch between the two release lists. The current one carries `aria-current`.

Each row shows the poster, the title link, the release name, its tags and a verdict chip. An undo button sits at the right edge.

Under the name a facts line gives size, dates and seeds. A reasons list names why the release waits, one line per reason.

A pager with Back and More sits under the list when more rows wait.

## Window width

Below 600 pixels the row stacks: the undo button moves under the release name, and the two switch links share the width.

Below 640 pixels the `LibraryToolPage` title takes its own row.

On touch phones the title link keeps a 44 pixel tap target.

## States

- Loading: three skeleton rows draw inside a sheet while the first read runs. The stand-in is hidden from screen readers.
- Empty: an `EmptyState` with a clock icon says "Nothing held." and the hint "Waiting out a Pick rule delay." (`mediafiles.releaseList.nothingHeld`, `mediafiles.releaseList.heldHint`).
- Load failed: a full `LoadError` block shows the reason with a Try again button.
- Offline: the "Reconnecting…" pill shows, and the list loads again when the live stream reports releases changed or the server returns.
- No permission: the layout sends anyone without `manage_library` to Home before this page draws.
- Kid account: no branch in the page or its part reads Kid status. The guard reads the permission only.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

The list loads 25 rows at a time. Removing the last row of a page steps back one page instead of showing an empty page.

The list reloads when the live stream says releases or slots changed, and after a reconnect.

Clear all asks with the total count in the question, because it reaches every row.

## Keyboard and screen reader

The switch links are real links, and the current list carries `aria-current="page"`.

The undo button names the release in its label (`mediafiles.releaseList.undoOf`), so its short word still says what it acts on.

The pager is a nav landmark labelled "Pages" (`mediafiles.releaseList.pages`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). It only picks the list and the title word.

The rows, the pager and the states live in `ReleaseList` at `app/frontend/src/lib/mediafiles/ReleaseList.svelte`, shared with Turned down.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

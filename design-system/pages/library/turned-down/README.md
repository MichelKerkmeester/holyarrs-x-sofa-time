---
title: "Turned down"
description: "Turned down page of the HolyArrs design system."
route: "/library/turned-down"
---

# Turned down

Releases you turned down and downloads that went wrong. Taking one off lets HolyArrs pick it again.

![Turned down screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/turned-down` |
| Opens from | The switch links on Held, a replaced row on Downloads, and `/downloads/turned-down`, which redirects here. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `ReleaseList`, `Skeleton`, `LoadError`, `EmptyState`, `Poster`, `ReleaseTags` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `frame.json` |

## What you can do

The heading reads "Turned down" (`library.turnedDown.title`), with the number of listed releases beside it.

Take off removes one release from the list. HolyArrs may pick that release again later.

Clear all asks first with the total count, because it empties the whole list.

## Layout

The page is the shared `ReleaseList` part with `list="turned-down"` inside the `LibraryToolPage` frame, the same part that draws Held.

The bar holds the two switch links, Held and Turned down, and the Clear all button once rows exist.

Each row shows the poster, the title link, the release name, its tags and a verdict chip. The Take off button sits at the right edge.

A facts line gives the size and the date the release landed on the list. The reasons list names why it was turned down.

## Window width

Below 600 pixels the row stacks and the Take off button moves under the release name.

The switch links share the capsule width on a phone, and the `LibraryToolPage` title takes its own row below 640 pixels.

## States

- Loading: three skeleton rows draw inside a sheet while the first read runs, hidden from screen readers.
- Empty: an `EmptyState` with a shield icon says "Nothing turned down." The hint names releases you turn down and wrong downloads (`mediafiles.releaseList.nothingTurned`).
- Load failed: a full `LoadError` block shows the reason with a Try again button.
- Offline: the "Reconnecting…" pill shows, and the list loads again when the live stream reports a change or the server returns.
- No permission: the layout sends anyone without `manage_library` to Home before this page draws.
- Kid account: no branch in the page or its part reads Kid status. The guard reads the permission only.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

The list loads 25 rows at a time, and the pager steps back a page when a removal empties the current one.

The list reloads on live release and slot events and after a reconnect, so a row removed elsewhere disappears here too.

The redirect from `/downloads/turned-down` replaces the history entry, so Back does not return to it.

## Keyboard and screen reader

The switch links are real links, and the current list carries `aria-current="page"`.

The Take off button names the release in its label (`mediafiles.releaseList.undoOf`).

The pager is a nav landmark labelled "Pages" (`mediafiles.releaseList.pages`), and failed removals arrive as toasts.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). It only picks the list and the title word.

The rows, the pager and the states live in `ReleaseList` at `app/frontend/src/lib/mediafiles/ReleaseList.svelte`, shared with Held.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

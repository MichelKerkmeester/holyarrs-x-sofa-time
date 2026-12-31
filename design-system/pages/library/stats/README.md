---
title: "Stats"
description: "Stats page of the HolyArrs design system."
route: "/library/stats"
---

# Stats

What the Library files are, and who watched what on the media servers. Two tabs answer the two questions.

![Stats screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/stats` |
| Opens from | The Stats row in the side menu under Library, and the Sort and filter panel on the Library page. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `PageLoader`, `LoadError`, `EmptyState`, `SegmentedControl`, `Sheet`, `Popover`, `Avatar`, `WatchedCleanup` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `health.json`, `home.json` |

## What you can do

The heading reads "Library stats" (`library.stats.title`). A mode switch chooses the two tabs.

Your files shows four total tiles and a card per fact: container, video codec, resolution, HDR and the audio facts. Each bar names its count and size.

Who watched what lists the people behind Plex, Jellyfin and Emby play history, with their movies, episodes and plays.

A list button on any bucket opens the files behind it in a sheet. Its Check now button reads every file again.

## Layout

The `LibraryToolPage` frame holds the title bar, the kind switch and the mode switch.

The files tab draws the four tiles in a row, then the fact cards in a two-column grid. Each card lists its buckets with a bar, a count and a list button.

The watched tab draws a help line, then one row per person with an avatar, their server and their counts. Owners and admins also get the watched clean-up part.

The files sheet lists the files of one bucket, grouped by what the check found.

## Window width

Below 640 pixels the tiles take two columns and the fact cards one column, and a person's counts move under their name.

Below 520 pixels the mode switch uses its short labels, with the full words kept as each button's name.

A fact card narrower than 440 pixels stacks its bar under the bucket name.

## States

- Loading: `PageLoader` shows the label "Loading Library stats" (`library.stats.loading`) on both tabs.
- Empty: with no files, the files tab shows a gauge `EmptyState` saying "Nothing in the Library yet" (`library.stats.empty`). The watched tab has three empty answers: history off, first read pending, and no matching people.
- Load failed: each tab shows its own full `LoadError` with a Try again button. The files sheet shows an inline error when its list was partly read.
- Offline: the "Reconnecting…" pill shows at the top. Both tabs keep the numbers they already read.
- No permission: the layout sends anyone without `manage_library` to Home before this page draws.
- Kid account: no branch in this page reads Kid status. The guard reads the permission only.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

A `?tab=watched` address opens the watched tab, and switching tabs replaces the address instead of adding a history entry.

The kind switch appears only when more than one kind has files.

Fact cards hide buckets whose only value is unreadable or not checked, but keep one way into each problem list.

The files sheet pages with a cursor, and Check now reads the files in batches of ten, problems first.

When watch history is off, the owner gets an action to the media servers setting. Everyone else gets a note that the owner can turn it on.

## Keyboard and screen reader

Both switches are radio groups, and the short-label buttons keep their full words as labels and tips.

The bars are hidden from screen readers. The counts beside them carry the numbers as text.

Each list button names its bucket, and the info buttons open a popover with the hint for unreadable and unsupported files.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `library.stats.*` in `library.json`.

The watched clean-up part is `WatchedCleanup` in `app/frontend/src/lib/mediafiles/WatchedCleanup.svelte`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

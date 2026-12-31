---
title: "Library album"
description: "One album of an artist: tracks with their state, pressings, history and the staff tools."
route: "/library/[id]/albums/[album]"
---

# Library album

Library album is the page for one album of an artist. It shows the tracks with their state, the pressings, the history and the staff tools.

![Library album screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/[id]/albums/[album]` |
| Opens from | Album rows on the artist's page, and the shelf of more albums at the bottom. |
| Module | Route `library/[id]/albums/[album]`, with parts from `#lib/music` |
| Main code | [code/README.md](code/README.md) |
| Parts | `TitleHero`, `TitleTabs`, `StatusCard`, `TitleSection`, `Shelf`, `WideCard`, `Sheet`, `PageLoader` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `music.json`, `mediafiles.json` |

## What you can do

- See the album's tracks with their state, and the total length.
- Pick which pressing the album follows, or keep both editions.
- Read the album's history, and more albums by the same artist.
- As staff: include the album, search, keep it up to date, rename files or delete.

## Layout

A hero stands at the top with the cover, the breadcrumb back to the artist, the meta line and the status. The artist's name links back under it.

Staff see three tabs under the hero: Library, History and Settings. Members see the Library tab alone.

The Library tab holds a status card for staff, then the track list. Each track row shows its number, name and length, and staff see a state label per file.

The History tab shows the album's events as a timeline. The Settings tab holds the keep switch, the pressing choice, refresh and delete.

A shelf of more albums by the artist closes the page.

## Window width

The shell keeps its usual 768 and 1120 pixel switches.

Under 600 pixels the track rows drop the length column, so the name keeps its room.

## States

- Loading: A PageLoader with the words "Loading the album" covers the page. While tracks are still asked for, eight skeleton rows show in the track list.
- Empty: With no tracks, the list says so. An album left out by the album kinds shows the line "Left out by album kinds" instead.
- Load failed: A failed read shows one alert line with `role="alert"` instead of the page. An album that no longer exists shows an EmptyState with a Back to the artist button.
- Offline: The frame's Reconnecting… pill covers the stream gap. A failed side read, like the history or the sibling albums, leaves the page working.
- No permission: Every signed-in person may open an album. Signed-out visitors land on sign-in first.
- Kid account: Nothing in the page answers to Kid accounts as such. The menu hides the Music row from a Kid, and the staff tools need `manage_library`.
- Part off: The screen belongs to the music part. When music is off, the frame shows "This part is off" instead.

## Rules

- The page reads the album, its tracks and the artist on mount. The history and the sibling albums are side reads that fail silently.
- With no tracks yet, the page asks again with growing pauses for about a minute, then shows a neutral line.
- Tracks the edition no longer lists still show last for staff, so their files can be deleted.
- The pressing menu asks before it changes. Keep both makes the picked edition its own album and opens it.
- Deleting the last files of a kept edition sends you back to the artist.

## Keyboard and screen reader

- The keep switch in Settings is a switch with `aria-checked`.
- Skeleton track rows carry `aria-busy` and the label "Loading the tracks".
- The tabs are the same title tabs as the artist, movie and show pages.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The track, pressing and cover helpers live in `#lib/music`.

## More about this page

- The track list and the tabs keep their own pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

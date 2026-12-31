---
title: "Album"
description: "Album page of the HolyArrs design system."
route: "/music/album/[mbid]"
---

# Album

One album's page: its cover, its tracks and what the Library has of them. The mbid comes from the address.

![Album screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/music/album/[mbid]` |
| Opens from | Album cards on an artist page, the more-by and fans-also-like shelves, and music rows. The address takes `?artist=` too. |
| Module | `music`, the album page |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageLoader`, `LoadError`, `Shelf`, `PosterCard`, `PersonCircle`, `ActionButton`, `GapNotice` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `music.json` |

## What you can do

The hero shows the cover beside the name, the artist link and the kind and year.

The main button opens the album in the Library, adds the artist or asks for this album (`music.openInLibrary`, `music.addArtist`, `music.askForThisAlbum`).

The tracklist marks each song as in your Library, downloading or missing, with its length.

An editions link lists the other editions, and a member who picks one asks for that edition (`music.askingNowAsksFor`).

## Layout

The page sits on its cover's colour, edge to edge, and the whole window takes the colour while it shows.

Under the hero the tracklist groups by disc, then a footer with the release date, the song count and the label.

A darker band holds more by the artist, fans also like and similar artists.

## Window width

The hero takes a 270 pixel cover beside the words, up to 1180 pixels wide.

Below 768 pixels the hero stacks and centres, and the cover shrinks to 72vw.

Cards size from `--music-item`, about seven across on wide screens and two on phones.

## States

- Loading: `PageLoader` shows "Loading this album" (`music.loadingThisAlbum`), and ten skeleton track rows hold the list (`music.loadingTheTracks`).
- Empty: no tracks with a gap shows the gap notice. A tracklist that never filled says so with its own line.
- Load failed: with nothing read yet, a full `LoadError` shows with Try again.
- Offline: the "Reconnecting…" pill shows at the top. The page keeps what it read.
- No permission: any signed-in person may open the page. The main button follows the add and ask permissions.
- Kid account: no branch in this page reads Kid status. The server decides what a kid may see.
- Part off: the layout shows its part-off note here when the Music part is off, because Music owns the screen.

## Rules

The cover retries at 20, 70 and 150 seconds while the page is open, and a placeholder holds its place.

An incomplete answer is shown first, then asked again quietly and merged in.

A bare album link learns its artist from the full answer, and the address is mended to the real artist.

Going on to another album keeps the colour until that album's own is known.

## Keyboard and screen reader

Each track's state icon carries a screen-reader word: in your Library, downloading or missing (`music.inYourLibrary`, `music.downloading`, `music.missing`).

The explicit badge has the label "Explicit" (`music.explicit`).

Each track's more menu is named for the song (`music.moreFor2`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `music.*` in `music.json`.

The track and edition helpers live in `app/frontend/src/lib/music/music-pages.ts`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

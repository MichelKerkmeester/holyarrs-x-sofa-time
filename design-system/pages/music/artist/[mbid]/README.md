---
title: "Artist"
description: "Artist page of the HolyArrs design system."
route: "/music/artist/[mbid]"
---

# Artist

One page for any MusicBrainz artist, in the Library or not. The mbid comes from the address.

![Artist screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/music/artist/[mbid]` |
| Opens from | Artist cards in the music rows and Search, the artist link on an album page, and similar-artist circles. |
| Module | `music`, the artist page |
| Main code | [code/README.md](code/README.md) |
| Parts | `ArtistOverview`, `ArtistHeroBanner`, `ArtistTopSongs`, `ArtistStats`, `ArtistAbout`, `PageLoader`, `LoadError` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `music.json` |

## What you can do

The hero draws first from the core answer: the name, the photo and the bio. The shelves fill in after.

The main button adds the artist or asks for the discography: "Add artist" (`music.addArtist`) or "Ask for discography" (`music.askForDiscography`).

An About button opens the bio sheet, and a Follow button appears once the artist is in the Library.

## Layout

A banner of wide photos fades into a page tinted with the artist's colour. The whole window takes the colour.

A round photo, the name and the actions sit over the banner's lower edge. A slim bar appears once the name scrolls away.

Sections follow: top songs, essential albums, the discography by kind, coming soon, videos, stats, appears on, collaborators and similar artists.

## Window width

Cards size from `--music-item`: about seven across on wide screens, two on phones.

Below 768 pixels the photo line centres, the photo shrinks to 112 pixels and the grid takes two columns.

Similar-artist circles are 200 pixels, and 136 on phones.

## States

- Loading: `PageLoader` shows "Loading this artist" (`music.loadingThisArtist`), with skeleton songs and a rail under the hero.
- Empty: an artist with no albums shows a gap notice, or the store's own discography when MusicBrainz lists nothing.
- Load failed: with no hero yet, a full `LoadError` shows with Try again. A shelves-only failure keeps the hero and shows the error under it.
- Offline: the "Reconnecting…" pill shows at the top. The page keeps what it read.
- No permission: any signed-in person may open the page. The add and ask buttons follow their permissions.
- Kid account: the answer's kid flag hides the follow bells on coming-soon rows.
- Part off: with the Music part off, the layout replaces this page with its part-off note.

## Rules

An incomplete answer is shown, then asked again quietly and merged in, keeping what is on screen.

A photo the server has not stored yet is asked again at 20, 70 and 150 seconds and swaps in.

The artist's colour is kept per browser, so a return visit opens in it at once.

In the Library, four tabs appear: Overview, Library, History and Settings (`music.overview`, `music.library`, `music.history`, `music.settings`).

## Keyboard and screen reader

The slim bar is hidden and inert until the name scrolls away.

The loading block carries the label "Loading albums and songs" (`music.loadingAlbumsAndSongs`).

Coming-soon cover links are skipped by Tab, because the name link beside them repeats them.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). It renders `ArtistOverview` from `app/frontend/src/lib/music/ArtistOverview.svelte`.

Its words sit under `music.*` in `music.json`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

---
title: "Genre"
description: "Genre page of the HolyArrs design system."
route: "/music/genre/[slug]"
---

# Genre

One music genre's page: its band, its Spotlight and its rows of albums and artists.

![Genre screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/music/genre/[slug]` |
| Opens from | Genre tiles on Explore > Music and in Search, and genre cards in the music rows. |
| Module | `music`, the genre rows |
| Main code | [code/README.md](code/README.md) |
| Parts | `MusicTrendingRows`, `Shelf`, `PosterCard`, `MusicGenreTiles`, `EmptyState` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `music.json` |

## What you can do

The band names the genre over a gradient from its hue, with a tilted collage of its top covers.

Under it a Spotlight shelf features one album or artist, with the reason it is there.

Rows follow: new and top albums in the genre, your artists in it, what is missing, popular artists and what is coming.

A plus button on a card adds the artist or asks for them, when the person may (`music.add`, `music.askFor`).

## Layout

The page wrapper sets the card size and renders `MusicTrendingRows` with the slug.

A region select sits on the chart row when more than one region answers (`music.chartRegion`).

Genre tiles link onward to every genre, with an all link to music search.

## Window width

Cards are 168 pixels, 200 from 768 pixels and 54vw below 768 pixels.

Below 601 pixels the band grows taller and its collage moves to the top right.

Song rows take three columns, then two below 1024 pixels and one below 641 pixels.

## States

- Loading: skeleton Spotlight cards and two skeleton shelves hold the shape while the rows read.
- Empty: with no rows and no Spotlight, a music `EmptyState` says nothing is charting in this genre yet (`music.nothingChartingInYet`). It adds that charts fill in within a few minutes (`music.chartsAndSuggestionsFill`).
- Load failed: a music `EmptyState` says "Could not load Music" (`music.couldNotLoadMusic`) and that the rows did not answer (`music.theMusicRowsDid`).
- Offline: the "Reconnecting…" pill shows at the top. Rows already read stay put.
- No permission: any signed-in person may open this page. The layout sends signed-out visitors to Sign in.
- Kid account: the answer carries a kid flag, and the page shows "Music is not shown on this account" (`music.musicIsNotShown`) with the reason (`music.musicHasNoAge`).
- Part off: the Music part owns this screen. When it is off, the layout shows the part-off note instead.

## Rules

A partial answer is asked again quietly, and the rows on screen never move.

The next batch of six rows loads one viewport before the end.

The chart region choice is remembered on this device.

Too little music shows "Not enough music here yet" (`music.notEnoughMusicHere`) with similar pages to try (`music.tryOneOfThese`).

## Keyboard and screen reader

The band's collage is hidden from screen readers. The heading carries the genre's name.

Skeleton blocks are hidden, and the section sets `aria-busy` until the answer lands.

Each plus button names the artist it adds or asks for.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `music.*` in `music.json`.

The rows are `MusicTrendingRows` in `app/frontend/src/lib/music/MusicTrendingRows.svelte`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

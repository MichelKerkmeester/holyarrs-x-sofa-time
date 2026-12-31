---
title: "Music"
description: "Music page of the HolyArrs design system."
route: "/music/[kind=musicpage]/[slug]"
---

# Music

One music browse page for a mood, season, decade or activity. The kind and the slug come from the address.

![Music screen](screenshots/desktop-light.png)

The pictures show "Could not load Music". The test servers have no answer for this page, so every capture shows its load failed state.

This is a limit of the pictures, not of the page. The sections below describe the page from its code.

| Fact | Value |
| --- | --- |
| Route | `/music/[kind=musicpage]/[slug]` |
| Opens from | Music browse tiles and rows that name a mood, season, decade or activity. No menu row points here. |
| Module | `music`, the browse pages |
| Main code | [code/README.md](code/README.md) |
| Parts | `MusicTrendingRows`, `Shelf`, `PosterCard`, `MusicVideoRow`, `SongLine`, `EmptyState` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `music.json` |

## What you can do

The address carries the kind: mood, season, decade or activity. Each kind reads its own rows from the server.

The band names the page over a gradient from its hue, with the kind word above the name.

A Spotlight shelf and the rows follow, the same shapes as a genre page.

Rows can be video rows, song lines or card shelves, each with its own reason line.

## Layout

The wrapper renders `MusicTrendingRows` with the kind and the slug, keyed so a new address redraws.

The band holds the kind word, the name, a line of leading artists and a stat line.

## Window width

The wrapper sets the card size: 168 pixels, growing to 200 on wide screens and 54vw on phones.

Under 601 pixels the band stands taller and the collage sits at its top right.

Song lines take three columns, two under 1024 pixels and one under 641 pixels.

## States

- Loading: skeleton cards and shelves hold the shape while the first answer reads.
- Empty: with no rows, a music `EmptyState` says nothing is charting in this page yet (`music.nothingChartingInYet`, `music.nothingChartingInThis`).
- Load failed: the same music `EmptyState` answers "Could not load Music" (`music.couldNotLoadMusic`).
- Offline: the "Reconnecting…" pill shows at the top. The rows already read stay.
- No permission: any signed-in person may open the page. Sign-in comes first.
- Kid account: a kid answer replaces the rows with the note that music is not shown on the account (`music.musicIsNotShown`).
- Part off: Music owns this screen, and the layout answers with its part-off note when the part is off.

## Rules

The kind word above the name reads Genre, Mood, Season, Decade or Made for (`music.genre`, `music.mood`, `music.season`, `music.decade`, `music.madeFor`).

Rows keep the order they first showed in, so a later answer never moves them.

The browser title reads "Music · HolyArrs" (`music.music`).

## Keyboard and screen reader

The stat line counts the rows and names the top pick (`music.rowsUpdatedToday`, `music.topPick`).

Video rows and song lines carry the server's own titles as headings.

The plus buttons name the artist they act on.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). The kinds are `MusicPageKind` in `app/frontend/src/lib/music/music-trending.ts`.

Its words sit under `music.*` in `music.json`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

---
title: "Music settings"
description: "Music settings page of the HolyArrs design system."
route: "/settings/music"
---

# Music settings

What new artists get by default, and how to apply those defaults to artists already in the Library.

![Music settings screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/music` |
| Opens from | The Settings search or a direct address. The page hides from the Settings home and the group page. |
| Group | Libraries |
| Requires | The settings permission, and the music part turned on. |
| Page folder | `pages/settings/music` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Set what a new artist gets: which albums to keep up to date, new albums, album kinds and Pressings.
- Give the saved defaults to the artists already in the Library.
- Point MusicBrainz lookups at another address, and set how long answers are cached.

## Layout

The header reads "New Music". Three cards follow in one form: "A new artist", "Artists already in the Library" and "MusicBrainz".

The first card holds the album choices and the album kind boxes. Extra kinds, Pressings and the Pressing rule hide under Advanced.

The second card has one checkbox and the "Apply to existing artists" button. The third hides its address and cache fields under Advanced.

A save bar appears under the form when something changed. It saves or discards, and stays disabled while a kind group is empty.

## Window width

The kind boxes fill the row with columns of at least 150 pixels, so they wrap as the window narrows.

The form's field pairs sit side by side above 760 pixels and stack below it. Each checkbox row keeps a minimum tappable height.

The cache hours field stays narrow, at most 160 pixels wide.

## States

- Loading: three skeleton rows show until the settings answer.
- Empty: no empty state exists here. Once loaded, the form shows whatever the server answered.
- Load failed: the error box replaces the form, with a "Try again" button.
- Offline: the load fails the same way, and the frame shows its reconnecting pill.
- No permission: the settings layout answers with its blocked card, because the page needs the settings permission.
- Kid account: a Kid is sent away by the same guard, since the page needs the settings permission.
- Part off: the music part owns this address. When it is off, the frame replaces the page with its part-off screen.

## Rules

- Save waits until each kind group has at least one ticked box.
- Applying to existing artists needs a saved form first. The button stays disabled while the form is dirty.
- Albums and Pressings picked by hand keep their own choices when you apply.
- An empty MusicBrainz address uses musicbrainz.org. Mirrors work too.
- Lookups run at most one a second.

## Keyboard and screen reader

- The form carries the label "Music defaults".
- Each kind group is a fieldset with a legend, so a screen reader reads the group name first.
- The empty kind warning is a status region, and a save error is an alert.
- The save bar can discard the changes and restore the last saved values.

## Change this page

The words come from `settings-music.json`. The choices come from `app/frontend/src/lib/music/`. The page source is `app/frontend/src/routes/settings/music/+page.svelte`.

## More about this page

- [SaveBar](../../../components/organisms/save-bar/README.md) draws the bar that saves or discards.
- [Settings card](../../../components/organisms/settings-card/README.md) draws the three cards and their Advanced folds.
- [Skeleton](../../../components/atoms/skeleton/README.md) draws the three loading rows.

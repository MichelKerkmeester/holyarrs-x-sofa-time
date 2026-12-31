---
title: "Media servers"
description: "Media servers page of the HolyArrs design system."
route: "/settings/media-servers"
---

# Media servers

The media servers HolyArrs talks to. Add them, test them, and as the owner tune playback, watch history, Plex labels and artwork.

![Media servers screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/media-servers` |
| Opens from | The Connected Apps group page and the Settings search. |
| Group | Connected Apps |
| Requires | The settings permission. Some cards below need the owner. |
| Page folder | `pages/settings/media-servers` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Add a media server such as Plex, Jellyfin, Emby, Navidrome or Subsonic, Kodi, Silo, or one from a plugin.
- Test a server, change it or remove it, and see its last check.
- Map the folders the server sees under other paths.
- As the owner, watch playback, read watch history, set Plex labels and artwork, and pick default audio and subtitle languages.

## Layout

The header reads "Media Servers" and holds the "Add a media server" button once the list is not empty.

Each server is a card with its name, a kind chip, its address and a line about the updates it gets. Path pairs and the last check sit under it.

A disabled server wears an extra "Off" chip next to its kind.

The card's buttons are Test, Change and Remove, plus Playback for a server the owner monitors. A failed test shows its reason with a help link.

Below the list the owner gets more cards. They cover playback monitoring, watch history, Plex labels, Plex posters and artwork, and default audio and subtitles.

The add and change form opens in a large centered sheet. A new server starts with kind tiles, then fields that follow the kind chosen.

## Window width

The server cards keep one column at every width. The path pair fields sit side by side above 600 pixels and stack below it.

The language rows keep one column, and each select stops at 320 pixels wide.

## States

- Loading: two skeleton rows stand in for the list until it answers.
- Empty: the empty state says "No media servers". Its text names Plex, Jellyfin, Emby and Navidrome, with an "Add a media server" button.
- Load failed: the error box shows with "Try again". If an older list is still on screen, the box becomes a quiet inline banner above it.
- Offline: the same boxes as a failed load. The frame shows its reconnecting pill.
- No permission: without the settings permission the settings layout replaces the page with its "You can't change this" card.
- Kid account: a Kid has no settings permission, so the same blocked card answers.
- Part off: core owns this address, so no part switch hides it.

## Rules

- Tokens and passwords stay encrypted and are never shown again. Leaving the field empty keeps the stored one.
- A new address needs the key typed again.
- Only the owner sees the playback, watch history, Plex label, artwork and language cards.
- Turning watch history off deletes everything read so far.
- A path pair only matters when the server sees the files under another path. The most specific match wins.

## Keyboard and screen reader

- The form sheet focuses its first field when it opens.
- Each path pair is a group labelled with its number.
- The language lists are ordered lists, and each row's buttons say what they move.
- A test result shows as a tag on the server's card.

## Change this page

The words come from `settings-media-servers.json`. The server parts come from `app/frontend/src/lib/mediaservers/`. The page source is `app/frontend/src/routes/settings/media-servers/+page.svelte`.

## More about this page

- [Sheet](../../../components/organisms/sheet/README.md) draws the add and change form.
- [Settings card](../../../components/organisms/settings-card/README.md) wraps the form inside the sheet.
- [Empty state](../../../components/molecules/empty-state/README.md) draws the no-servers message.

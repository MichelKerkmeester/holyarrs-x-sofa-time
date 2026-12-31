---
title: "Download apps"
description: "Download apps page of the HolyArrs design system."
route: "/settings/download-apps"
---

# Download apps

Download and indexer apps are set up once, in Downloads. This page only points at the two pages that hold them.

![Download apps screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/download-apps` |
| Opens from | The Connected Apps group page and the Settings search. |
| Group | Connected Apps |
| Requires | The settings permission |
| Page folder | `pages/settings/download-apps` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Follow the Downloaders row to the torrent and Usenet apps.
- Follow the Indexers row to Prowlarr, Jackett and the sites HolyArrs searches.

## Layout

The header reads "Download Apps". An intro line says download and indexer apps are set up once, in Downloads.

One card list holds two rows. Each row carries a tile, a name, a note and a chevron.

The rows read "Downloaders" and "Indexers". Their notes name qBittorrent, SABnzbd, Prowlarr, Jackett and the sites HolyArrs searches.

## Window width

The rows keep one column at every width. Below 768 pixels the frame narrows the row padding from 18 to 14 pixels.

## States

- Loading: there is no load. The two rows render at once from the page's own map.
- Empty: there is no empty state. The two rows always show.
- Load failed: there is no load, so no error box exists on this page.
- Offline: the rows are static and keep working. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- The page holds no settings of its own. It exists so the Connected Apps group can point at the two setup pages.
- The Downloaders row leads to `/settings/downloaders`. The Indexers row leads to `/settings/sources`.

## Keyboard and screen reader

- Each row is one link, so Tab reaches both pages in turn.
- Escape on this page goes back to the parent page, as on every Settings page.

## Change this page

The words come from `settings-connected-apps.json` under the `settings.downloadApps` keys. The page source is `app/frontend/src/routes/settings/download-apps/+page.svelte`.

## More about this page

- [Downloaders](../downloaders/README.md) is the first row's target.
- [SettingsTile](../../../components/atoms/settings-tile/README.md) draws the tile on each row.

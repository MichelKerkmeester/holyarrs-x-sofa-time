---
title: "Settings group"
description: "Settings group page of the HolyArrs design system."
route: "/settings/[group]"
---

# Settings group

One landing page per Settings group. It lists the pages of that group as rows and is drawn for eight group names.

![Settings group screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/[group]` |
| Opens from | The cards on the Settings home, its phone list, and the headings of the sidebar's Settings menu. |
| Group | This page is one per group: libraries, downloads, quality, access, apps, notifications, system, profile. |
| Requires | Any signed-in person may open it. Each row follows its own page's permission. |
| Page folder | `pages/settings/[group]` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- See the pages of one group as rows with their icons and one-line notes.
- Follow a row to its page.
- See a small dot on a row whose page needs attention.
- On Libraries, see the library cards above the rows when you may change settings.

## Layout

The layout above the page draws the back link and the group's name with its line.

The page itself is one card list. Each row holds the page's tile, its name, its note and a chevron.

A waiting or broken dot sits before the chevron when the page needs attention. A group with no rows shows the line "You can't change this".

## Window width

The rows keep one column at every width.

Below 768 pixels the row padding narrows from 18 to 14 pixels and the back link above the name shows.

From 768 pixels up the sidebar carries the same links and the back link hides.

## States

- Loading: the rows come from the static section map, so they show at once. The attention dots wait for the settings status answer.
- Empty: a group with no page this person may open shows the line "You can't change this".
- Load failed: the page loads no data of its own, so no error box exists here.
- Offline: the rows keep working from what is loaded. The frame shows its reconnecting pill while live updates retry.
- No permission: the group page itself opens for anyone signed in. Rows the person may not open are left out of the list.
- Kid account: a Kid may open only the Profile pages. The other groups list no rows for them and show "You can't change this".
- Part off: rows whose page belongs to a switched-off part are left out. A group left with no rows shows "You can't change this".

## Rules

- Only the eight group names are valid here. Any other name answers 404.
- Hidden pages never list here, even when the person may open them.
- The Libraries group shows the library cards above its rows for people who may change settings.

## Keyboard and screen reader

- Every row is one link, so Tab reaches each page in turn.
- The attention dot carries the screen-reader words ", needs attention".
- The back link is labelled "Back to {name}" with the parent page's name.

## Change this page

The rows come from `sections` in `app/frontend/src/lib/core/settings.ts`. The valid names come from `groups` in the same file. The words come from `settings-layout.json` and `core.json`.

## More about this page

- [Settings home](../README.md) links to each group's landing page.
- [SettingsTile](../../../components/atoms/settings-tile/README.md) draws the icon tile on each row.

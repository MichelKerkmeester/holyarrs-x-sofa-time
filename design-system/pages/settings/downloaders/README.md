---
title: "Downloaders"
description: "Downloaders page of the HolyArrs design system."
route: "/settings/downloaders"
---

# Downloaders

Your torrent and Usenet apps. Add them, test them, pause them, and watch their health and their active downloads.

![Downloaders screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/downloaders` |
| Opens from | The Downloads group page, the Download Apps page and the Settings search. |
| Group | Downloads |
| Requires | The settings permission |
| Page folder | `pages/settings/downloaders` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Add a downloader such as qBittorrent, SABnzbd, Transmission, Deluge, rTorrent, NZBGet or aria2, or one from a plugin.
- Test a downloader, pause or resume it, change it or remove it.
- See its health state, its active count and its last note.
- Review sends the app could not confirm and give up on them.

## Layout

The header reads "Downloaders" and holds the "Add a downloader" button once the list is not empty. A lead line explains priority.

Each downloader is a row in one glass sheet: its mark, name, kind and protocol, a health dot with a word, and its active count. A note sits under the row when the app has one.

The row's buttons are Test, Pause or Resume, Change and Remove. Uncertain sends get a review block with a Give up button each. The add and change form opens in a large sheet, starting with the app tiles.

## Window width

The rows keep one column at every width. Up to 760 pixels a long name wraps instead of truncating.

The path map table in the form turns into stacked blocks under 600 pixels. Below 768 pixels the frame narrows the row padding.

## States

- Loading: one skeleton row shows until the list answers. The settings read runs beside it.
- Empty: the empty state says "No downloaders" and "Add a torrent or Usenet app." with an "Add a downloader" button.
- Load failed: the error box shows with "Try again", and one retry reads the list and the settings together.
- Offline: the same box as a failed load. The frame shows its reconnecting pill, and live downloader news reloads the list.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- Priority 1 goes first. Equal priorities take turns. An app that stops answering is skipped for up to 30 minutes.
- A working test clears the row's warning and its menu dot at once.
- qBittorrent signs in with an API key or a user name and password. SABnzbd can fetch its key from its own settings page.
- An env setting can keep a downloader read only. Its switch then shows as locked.

## Keyboard and screen reader

- The form sheet focuses its first field when it opens.
- Each test result shows as a tag on the row.
- Remove and Give up ask first, with the names in the question.

## Change this page

The words come from `settings-downloaders.json`. The form parts come from `app/frontend/src/lib/downloads/`. The page source is `app/frontend/src/routes/settings/downloaders/+page.svelte`.

## More about this page

- [Download handling](../download-handling/README.md) reuses this page's code for the finish and fail settings.
- [Sheet](../../../components/organisms/sheet/README.md) draws the add and change form.

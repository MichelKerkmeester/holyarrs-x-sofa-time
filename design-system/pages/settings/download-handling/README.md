---
title: "Download handling"
description: "Download handling page of the HolyArrs design system."
route: "/settings/download-handling"
---

# Download handling

What HolyArrs does when a download finishes, stalls or fails, for every downloader. This page shares its code with Downloaders.

![Download handling screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/download-handling` |
| Opens from | The Downloads group page and the Settings search. |
| Group | Downloads |
| Requires | The settings permission |
| Page folder | `pages/settings/download-handling` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Turn automatic downloads on or off for every downloader.
- Choose what happens to failed and stalled downloads.
- Set the wait rule between Usenet and torrent, and the dead torrent rule.
- Save everything with one save bar.

## Layout

The header reads "Download Handling". A lead line says what the page covers.

Two cards sit in the card grid. "Automatic downloads" holds the auto grab switch and the pack episodes switch.

"When downloads go wrong" holds the removal switches and the wait rule. Its Advanced fold holds the stall fields and the dead torrent rule.

A save bar appears at the bottom once something changed.

## Window width

The card grid holds two columns above 760 pixels and one column below it. Below 768 pixels the frame narrows the card padding from 18 to 14 pixels.

## States

- Loading: two skeleton rows show until the settings and the downloader list answer.
- Empty: there is no empty state. The cards show their switches either way.
- Load failed: the error box shows with "Try again" for the settings read.
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- Settings for a downloader kind nobody added are left out. Their saved values stay.
- The save refuses when the act hours are under the stalled hours. Its line reads "Act on a stalled download no sooner than it counts as stalled."
- The dead torrent rule saves zeros while it is off and keeps its boxes open while it is on.
- Discard on the save bar puts the saved values back.

## Keyboard and screen reader

- The save bar appears when the form is dirty and names its form.
- Every switch is a native checkbox with its label.
- Escape on this page goes back to the parent page, as on every Settings page.

## Change this page

The page file is six lines. It renders the Downloaders page with the `handling` prop. The words come from `settings-downloaders.json` and `core.json`.

## More about this page

- [Downloaders](../downloaders/README.md) describes the shared page this one reuses.
- [SaveBar](../../../components/organisms/save-bar/README.md) draws the save bar.

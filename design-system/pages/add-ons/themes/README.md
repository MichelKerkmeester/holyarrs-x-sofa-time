---
title: "Themes"
description: "The theme list, drawn like the Plugins page, as a tab of Add-ons."
route: "/add-ons/themes"
---

# Themes

Themes is the Add-ons tab for the looks the app can wear. It lists built-in themes, packs and your own, drawn like the Plugins page.

![Themes screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/add-ons/themes` |
| Opens from | The Themes tab of Add-ons. It is not a row of the side menu. |
| Module | Route `add-ons/themes`, with `ThemeHub` from `#lib/plugins` |
| Main code | [code/README.md](code/README.md) |
| Parts | `AddOnsTabs`, `ThemeHub`, `SegBar`, `ListRow`, `TileCard`, `LargeCard`, `NoMatchRow`, `Sheet` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `accounts.json`, `plugins.json` |

## What you can do

- Browse every theme with its maker, version, modes and downloads, in the List, Cards or Large view.
- Search, sort and narrow the list by category tab or by Show (all, installed, updates).
- Install or update a pack, and remove one, as the owner or an admin.
- Switch light, dark or system mode with the mode button, the same one the Plugins page carries.

## Layout

The Add-ons tabs come first. Under them a toolbar holds the search field and the tool buttons, then a category chip bar.

The list area draws rows, cards or large tiles, with sections for your themes and more themes.

A details sheet opens from a tile.

## Window width

The frame widths at 768 and 1120 pixels apply here too. From 768 pixels the tools join the top bar next to its search box.

Cards sit as many per row as fit at 270 pixels each. Large tiles use 320 pixels each and take one per row under a 640 pixel container.

## States

- Loading: The last answer is kept on this device, so cards draw at once. Until anything is there, a muted ellipsis line stands in the list area.
- Empty: A search without a match shows a no-match row with a clear action. An empty section says so in a muted line (`accounts.theme.hub.noneHere`).
- Load failed: A refresh that cannot reach the list records a fail toast (`accounts.theme.hub.listUnreachable`). The kept cards stay on screen.
- Offline: Offline mode shows a muted note under the toolbar saying "Offline mode is on" (`plugins.offline`), and install buttons stay disabled.
- No permission: Every signed-in person may open the page and pick a theme for themselves. Install, update and remove need the owner or an admin, and those buttons stay disabled for others.
- Kid account: Nothing here checks for a Kid. A Kid browses and picks themes like any member, and cannot install packs.
- Part off: This screen answers to the core part, which no switch turns off.

## Rules

- The view stays in this browser. The sort and Show choice follow the same habits as the Plugins page.
- A theme reads as built-in, signed, from a plugin, from the list, or made by you, and a customized one says so.
- The search text sits in the top bar's search box from 768 pixels, and in the page's own box below that.

## Keyboard and screen reader

- Arrow keys walk through the rows and tiles. The list area is a region labelled with the themes word (`accounts.theme.hub.themes`).
- A tile in use carries a status label with the theme's name and the in-use word.
- A page change puts focus on the main area, so screen readers begin at the new page.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It draws `ThemeHub` from `app/frontend/src/lib/plugins/ThemeHub.svelte`.

## More about this page

- In the other states: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

---
title: "Add-ons"
description: "The plugin directory: search, sort and three views, with install, start, stop and remove per plugin."
route: "/add-ons"
---

# Add-ons

Add-ons is the plugin directory. The owner searches and sorts signed plugins, opens their details, and installs, starts, stops or removes them.

![Add-ons screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/add-ons` |
| Opens from | The Add-ons row of the side menu's System section, for the owner. The tabs lead to Themes, Languages and Indexers. |
| Module | Route `add-ons`, with the directory parts from `#lib/plugins` |
| Main code | [code/README.md](code/README.md) |
| Parts | `AddOnsTabs`, `SegBar`, `ListRow`, `TileCard`, `LargeCard`, `Sheet`, `EmptyState`, `LoadError`, `AddSheet` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `plugins.json`, `frame.json`, `ui.json` |

## What you can do

- Search plugins by name, sort them, and narrow the list by category tab or by Show (all, installed, updates).
- Switch between the List, Cards and Large views, kept in this browser.
- Open a plugin's details in a sheet, with its abilities, and install, update, start, stop or remove it.
- Open a running plugin's own page from its card, and add a plugin by hand with the plus button.

## Layout

A tab row links the four Add-ons pages. Under it a toolbar holds the search field and the tool buttons, then a category chip bar.

The list area draws rows, cards or large tiles, with Your plugins and More plugins sections on the plain All view.

Sheets carry the details, the extra-access question and the remove question.

## Window width

Tiles sit three across on a wide page, two under a 900 pixel container and one under 560 pixels.

Large tiles take two per row, one under 640 pixels. From 768 pixels the tools move into the top bar beside its search box.

On a phone the details sheet opens full screen.

## States

- Loading: A settings skeleton with two rows (`SkSettings`) stands while the directory loads.
- Empty: No plugins says "No plugins yet" and "Plugins will show up here once they're available." (`plugins.none`, `plugins.noneText`). A search with no match shows a no-match row with a clear action.
- Load failed: A failed read shows a full `LoadError` with its message and a retry. A 404 answer says "Plugins aren't available on this server." (`plugins.missing`).
- Offline: Offline mode records one bell note saying "Offline mode is on" (`plugins.offline`). Install and update buttons stay disabled and carry that word as their title.
- No permission: Anyone but the owner sees an `EmptyState` with a shield, the Add-ons title and "Only the owner can manage plugins." (`plugins.ownerOnly`). The menu row is hidden from them too.
- Kid account: A Kid is a member, so a Kid sees the same owner-only note as other members.
- Part off: This page lives in the core part, which stays on. The Indexers tab disappears when the sources part is off.

## Rules

- The view is kept in this browser. The sort is kept on the account. The category tab and Show choice last one visit.
- The search text lives in the top bar's search box from 768 pixels, and in the page's own box below that. Ctrl K or / reaches it.
- A `/add-ons#<id>` address opens that plugin's dialog once. Closing it drops the hash.
- An update that asks for more access than the installed version shows a confirm sheet first. Remove always deletes the plugin with its settings.
- Page notes such as a bad list or dev mode go to the bell once per visit.

## Keyboard and screen reader

- Arrow keys move through the rows and tiles. Each tile opens its details with a button labelled "Open details {name}" (`plugins.openDetails`).
- Closing the details sheet returns focus to the tile that opened it. After a removal, focus returns to the tile or the list heading.
- The list area is a region labelled "Available plugins" (`plugins.listLabel`), and the toolbar is labelled "Plugin tools" (`plugins.toolsLabel`).

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The tab row is [AddOnsTabs.svelte](code/AddOnsTabs.svelte). The directory parts live in `app/frontend/src/lib/plugins/`.

## More about this page

- Other captures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

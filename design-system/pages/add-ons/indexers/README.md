---
title: "Indexers"
description: "The sites HolyArrs can search by itself, each added with one press, as a tab of Add-ons."
route: "/add-ons/indexers"
---

# Indexers

Indexers is the Add-ons tab that lists the sites HolyArrs can search by itself. The owner adds a site with one press.

![Indexers screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/add-ons/indexers` |
| Opens from | The Indexers tab of Add-ons, for the owner. It is not a row of the side menu. |
| Module | Route `add-ons/indexers`, with `SitesSection` from `#lib/sources` and the hub from `#lib/plugins` |
| Main code | [code/README.md](code/README.md) |
| Parts | `AddOnsTabs`, `SitesSection`, `AddOnHub`, `AddSheet`, `EmptyState`, `LoadError` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `plugins.json`, `sources.json`, `core.json` |

## What you can do

- Read every site the app knows, with its kinds, languages, protocol and whether it needs a key.
- Open a site's details, and add one with the add button and its sheet.
- Search and sort the list, and refresh it from the toolbar.

## Layout

The Add-ons tab row sits on top. Under it the sites list draws one row per site.

Each row holds the name and about line, kind icons and language flags. A protocol mark, a key or globe mark, a status square and the action button follow.

The shared hub supplies the search field, sort menu and toolbar.

## Window width

The page follows the frame widths at 768 and 1120 pixels and the shared settings card look.

Under a 760 pixel container the row columns tighten. Under 560 pixels the side columns step away, so the name and action keep the row.

## States

- Loading: A settings skeleton with two rows (`SkSettings`) stands while the site list loads.
- Empty: When the server has no site list, a warning notice says so and offers a refresh button (`sources.sites.noList`).
- Load failed: A failed read shows a full `LoadError` that carries the message and a retry.
- Offline: A failed read shows the same `LoadError` with retry. The frame's Reconnecting… pill covers the app server while it is away.
- No permission: Non-owners see an `EmptyState` with a shield, the Add-ons title and "Only the owner can manage plugins." (`plugins.ownerOnly`).
- Kid account: A Kid counts as a member here, so the same owner-only note shows.
- Part off: The frame never hides this screen, because the core part owns it. The Indexers tab itself disappears from Add-ons when the sources part is off.

## Rules

- Each row opens its details with a button labelled "Open details {name}" (`plugins.openDetails`). The row itself also opens them on click.
- The kind icons name themselves for screen readers only when the site has that kind. The status square carries its word the same way.
- The add button opens a sheet that asks for the site's address and key.

## Keyboard and screen reader

- The tab row is a nav labelled "Add-ons" (`plugins.title`), and the current tab carries `aria-current="page"`.
- Sort buttons carry `aria-pressed` and show an arrow on the active sort.
- After a page change the main area takes focus, and screen readers start at the new page.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). It draws `SitesSection` from `app/frontend/src/lib/sources/SitesSection.svelte` inside the shared hub.

## More about this page

- Also available: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

---
title: "API"
description: "API page of the HolyArrs design system."
route: "/settings/api"
---

# API

Keys and routes for other apps. The base address, example calls and every route of the API, with a search field.

![API screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/api` |
| Opens from | The Connected Apps group page and the Settings search. |
| Group | Connected Apps |
| Requires | The settings permission |
| Page folder | `pages/settings/api` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- See the base address every call starts from, and copy it.
- Make and revoke keys. The owner sees everyone's keys here, others read a note that points to My account.
- Open the OpenAPI file.
- Read the scopes, the example calls and every route, and find a route by word.

## Layout

The header reads "API Keys". Two cards sit side by side in the card grid: the keys card with the base address row, and the "Requests from Seerr and Overseerr" card.

Under them one fold, "Reference", holds the rest: the OpenAPI file row, the scopes card, the example calls card and the routes card with its find field.

## Window width

The card grid holds two columns above 760 pixels and one column below it.

Under 600 pixels the base address row stacks, so the long address wraps under its words instead of squeezing them.

## States

- Loading: the routes card shows two skeleton rows until the OpenAPI spec answers. The cards above render at once.
- Empty: there is no empty state. A find word that matches nothing leaves the count line at zero of the total.
- Load failed: a failed spec read shows the error box with "Try again" inside the routes card.
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: no media part owns this page, so a switched-off part changes nothing here.

## Rules

- A key is shown once, when you make it. Calls send it in the X-Api-Key header, never in the address.
- Each route row opens to show its description, its scope and the permission it needs.
- The example calls are ready-made curl commands with a copy button each.

## Keyboard and screen reader

- Each route row is a button with aria-expanded, so Enter opens its details.
- The find field filters the list as you type.
- The count line is a status region, so a screen reader hears the new count.

## Change this page

The words come from `settings-api.json`. The routes come from the OpenAPI spec the server answers. The page source is `app/frontend/src/routes/settings/api/+page.svelte`.

## More about this page

- [MoreOptions](../../../components/molecules/more-options/README.md) draws the Reference fold.
- [Field](../../../components/atoms/field/README.md) draws the find field.

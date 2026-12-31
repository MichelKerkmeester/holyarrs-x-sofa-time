---
title: "Request Apps"
description: "How outside request apps hand their requests to HolyArrs."
route: "/settings/request-apps"
---

# Request Apps

A short page that explains how request apps connect. It holds no switches of its own.

![Request Apps screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/request-apps` |
| Opens from | The Settings home, the Connected Apps group page, and the sidebar while in Settings |
| Group | Connected Apps |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/request-apps/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-connected-apps.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

This page explains how outside request apps hand their requests to HolyArrs. Who may request stays elsewhere.

- The intro names apps like Jellyseerr or Ombi and links to Users & Access › Requests for who may request.
- The card How to connect one explains the steps. It says to add HolyArrs as a Sonarr or Radarr server with this server's address and an API key.
- A second link opens Settings › API at the card that holds request app keys.

## Layout

The group name Connected Apps stands above the page heading Request Apps. An intro paragraph follows, then one card.

- The card carries a wish icon next to its title.
- Its body holds one muted paragraph and one link row under it.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Connected Apps pages. From 1120px it stays fixed and can fold to icons.
- The page is one column of text at every width. Its links wrap instead of cutting off.

## States

- Loading: there is no stand-in. The page is fixed text and shows at once.
- Empty: does not happen. The page holds no list that could be empty.
- Load failed: does not happen. The page loads nothing.
- Offline: the frame shows a "Reconnecting…" pill at the top. The text stays readable.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- The page keeps no choice in the address. Its two links carry their targets: `/settings/requests` and `/settings/api#seerr-card`.
- Who may request and how approvals work are set on the Requests page, not here.

## Keyboard and screen reader

- The page heading is a real h1 from PageHeader, so screen readers land on it first.
- Both links are plain anchors. Tab reaches the intro link first, then the key link inside the card.

## Change this page

The page file holds the whole screen. Its words live in `settings-connected-apps.json` under `settings.requestApps`.

## More about this page

- Request limits and approvals sit on [Requests](../requests/README.md).
- The keys a request app needs are made on [API Keys](../api/README.md).
- Download and indexer apps are pointed to from [Download Apps](../download-apps/README.md).

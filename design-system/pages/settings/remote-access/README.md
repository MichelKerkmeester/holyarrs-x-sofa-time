---
title: "Remote Access"
description: "Reach HolyArrs away from home through a forwarding plugin."
route: "/settings/remote-access"
---

# Remote Access

One card per forwarding plugin, for the owner who reaches HolyArrs away from home.

![Remote Access screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/remote-access` |
| Opens from | The Settings home and sidebar for the owner, and a forwarding plugin's card in Add-ons |
| Group | Users & Access |
| Requires | The owner role. The section needs `owner` |
| Main code | `app/frontend/src/routes/settings/remote-access/+page.svelte` and `app/frontend/src/lib/plugins/RemoteAccess.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Button](../../../components/atoms/button/README.md), [Sheet](../../../components/organisms/sheet/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `plugins.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

A forwarding plugin such as Tailscale carries HolyArrs onto your tailnet. This page runs that connection.

- Connect opens the Tailscale sign-in in a new tab, with a QR code a phone can scan.
- A facts list shows the address, the Tailscale version, the last update, the login expiry and the connection kind.
- Disconnect stops the plugin. Sign out leaves the tailnet and wipes its login, after a confirmation.
- Change address renames the first part of the address in a small form.
- On Tailscale only, a switch lets cloud AI apps connect from the internet through Funnel.

## Layout

The group name Users & Access stands above the page heading Remote Access. One card follows per forwarding plugin.

- Each card is titled Remote access and describes reaching HolyArrs through Tailscale.
- A badge shows the state, such as Connected or Waiting for sign-in.
- While the plugin is starting or fetching its sign-in link, an Orbit spinner shows with a line of words.
- With no forwarding plugin installed, one plain card points to Add-ons instead.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Users & Access pages. From 1120px it stays fixed and can fold to icons.
- Below 560px the facts list becomes one column, and the QR picture never grows past the screen width.

## States

- Loading: two skeleton rows stand in while the plugin list loads.
- Empty: with no forwarding plugin installed, a card reads "Remote access uses the Tailscale plugin." next to a Go to Add-ons button. A 404 answer shows the same card.
- Load failed: a LoadError with a retry button replaces the cards. When the list loaded but a status failed, the error shows above the cards.
- Offline: the frame shows a "Reconnecting…" pill at the top. The status load fails into the LoadError.
- No permission: the section needs the owner role. Anyone else gets the note "You can't change this" with a Back to Settings button.
- Kid account: nothing on this page reads the Kid flag. The page needs the owner role either way.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- The address may carry `?plugin=` to pick one forwarding plugin. Add-ons links there from a plugin's card.
- The status refreshes every five seconds while the tab is visible.
- Sign out and the Funnel switch ask first in a small Sheet. Turning Funnel on warns that anyone on the internet could reach the AI connection.
- Connect opens the sign-in address in a new tab only when it starts with `https`.

## Keyboard and screen reader

- Every action is a native button. The confirmations are Sheet dialogs with a Cancel button next to the action.
- The QR code carries the label "QR code for the Tailscale sign-in link".
- Toasts confirm each action, and failures name their reason.

## Change this page

The page file loads the plugin list and renders one RemoteAccess part per forwarder. That part lives in `app/frontend/src/lib/plugins/RemoteAccess.svelte`. The words live in `plugins.json`.

## More about this page

- The forwarding plugins themselves are installed on [Add-ons](../../add-ons/README.md).
- Sign-in ways for everyone sit on [Sign-in](../sign-in/README.md).
- The [Sheet](../../../components/organisms/sheet/README.md) part page explains the confirmation pop-ups.

---
title: "Security & Devices"
description: "Two-factor sign-in, linked sign-ins, devices and your own API keys."
route: "/settings/security"
---

# Security & Devices

A hidden page for two-factor sign-in, linked sign-ins, your devices and your own API keys.

![Security & Devices screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/security` |
| Opens from | Its direct address only. The page is hidden, so no menu row or tile links to it |
| Group | Profile |
| Requires | Any signed-in person. The section needs `self`, so everyone may open it |
| Main code | `app/frontend/src/routes/settings/security/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Confirm](../../../components/organisms/confirm/README.md), [Button](../../../components/atoms/button/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `accounts.json`, `arrapi.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You guard how you sign in. The page turns two-factor on or off and shows the sign-in ways linked to you.

- Backup codes appear once when two-factor turns on, and new ones replace old ones.
- Linked sign-ins lists Plex, single sign-on and trusted proxy identities, each with an Unlink button.
- The Devices card signs out single devices, all other devices, and phone or TV apps.
- The API keys card makes and revokes your own keys. A new key shows once.

## Layout

The group name Profile stands above the page heading Security & Devices. Three cards follow.

- The Security card holds the Two-factor row with an On or Off chip, and the Linked sign-ins row. A media server row shows when servers exist.
- The owner also sees a Locked out? row with the reset command and a Copy button.
- The Devices card lists sessions with a This device pill on the current one, then phone and TV apps.
- The API keys card folds its whole body under Advanced for everyone.
- Members who are not owner or admin get the Devices body under Advanced too.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the Profile pages move into a pill row under the group name.
- From 768px the sidebar lists the Profile pages. From 1120px it stays fixed and can fold to icons.
- Below a 600px wide window the six-digit code box takes the full row width. Session rows keep their buttons beside the text.

## States

- Loading: the Devices card shows a grey stand-in block while sessions load. The other cards show at once.
- Empty: Devices reads "No signed-in devices". A second line says there are no active sessions to manage. The Linked sign-ins row hides when nothing is linked.
- Load failed: Devices shows its error in a red paragraph. The links load fails quietly and shows an empty list.
- Offline: the frame shows a "Reconnecting…" pill at the top. Actions that fail answer with a toast.
- No permission: every signed-in person may open this page. A signed-out visitor is sent to the sign-in page first.
- Kid account: nothing on this page reads the Kid flag. A Kid sees the same cards.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- Two-factor setup asks for your password first when the proof is stale. Backup codes show once in a red-edged box.
- Unlinking a sign-in also signs out the sessions it made.
- Setting or changing a password revokes all keys, including one still shown for copying.
- The address keeps `?sso=finish` after single sign-on linking, and the page then finishes the link and returns to Account.
- Long device lists show the first five. A Show all button reveals the rest.

## Keyboard and screen reader

- The two-factor code box uses `autocomplete="one-time-code"`, so a phone offers the code.
- Each Sign out button names its device and last use for screen readers.
- Errors show in paragraphs with `role="alert"`, and toasts confirm each action.

## Change this page

The page file renders the Account part with `part="security"` and adds the API keys card. The cards live in `app/frontend/src/lib/accounts/Account.svelte` and `AccountSecurity.svelte`.

## More about this page

- Your password and display name sit on [Account](../account/README.md).
- Sign-in ways for everyone are set on [Sign-in](../sign-in/README.md).
- The [SettingsCard](../../../components/organisms/settings-card/README.md) part page explains the Advanced fold this page uses.

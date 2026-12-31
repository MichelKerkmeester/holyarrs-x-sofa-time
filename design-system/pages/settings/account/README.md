---
title: "Account settings"
description: "Account settings page of the HolyArrs design system."
route: "/settings/account"
---

# Account settings

Your own account inside Settings. Picture, display name, password, two-factor, linked sign-ins, devices and your own API keys.

![Account settings screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/account` |
| Opens from | The sidebar's account card, row "My account". The old address `/account` redirects here and keeps its query. |
| Group | Profile |
| Requires | None beyond sign-in. Everyone may open their own account. |
| Page folder | `pages/settings/account` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Change your profile picture and display name in the "Profile" card.
- Set up or manage two-factor, and see your linked sign-ins, in the "Security" card.
- Make and revoke your own API keys in the "API keys" card, folded under Advanced.

## Layout

The page header reads "Account". Below it the shared account view draws its cards.

The profile card holds your picture. The security card follows, with the API keys card folded inside it.

The same account view serves the Security and Alerts pages with other parts switched on.

## Window width

The cards keep one column at every width. Below 768 pixels the frame narrows the row padding inside each card from 18 to 14 pixels. On touch screens the text fields grow to 44 pixels tall, like the buttons.

## States

- Loading: the cards render at once from the session. The profile and alert reads fill their boxes when they answer.
- Empty: there is no empty state. A person always has their own account cards.
- Load failed: a failed read leaves its box quiet. The page shows no error box of its own.
- Offline: the cards stay on screen with what the session already holds. The frame shows its reconnecting pill.
- No permission: this page needs no special permission. Anyone signed in may open their own account.
- Kid account: a Kid may open this page. It is one of the few Settings pages their ask-only permission allows.
- Part off: no part owns this page, so a switched-off part changes nothing here.

## Rules

- The address `/account` answers with a redirect to this page and keeps its query, such as after linking a sign-in.
- Setting or changing a password revokes all keys, including any still shown for copying.
- Risky changes here ask for the password inline, next to the control that needs it, not in the Settings pop-up.

## Keyboard and screen reader

- The picture picker is a file input with the label "Choose a profile picture".
- The API keys card folds under a native Advanced details block.
- Escape on this page goes back to the parent page, as on every Settings page.

## Change this page

The page file is small. It wraps `Account` from `app/frontend/src/lib/accounts/Account.svelte` with the part `account` and adds the keys card from `app/frontend/src/lib/arrapi/ApiKeysCard.svelte`. The words come from `accounts.json`, `core.json` and `arrapi.json`.

## More about this page

- [SettingsCard](../../../components/organisms/settings-card/README.md) draws each card and its Advanced fold.
- [Home & Explore](../home-explore/README.md) shows the same account view with the look part.

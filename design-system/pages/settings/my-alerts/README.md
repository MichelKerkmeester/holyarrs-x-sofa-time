---
title: "My alerts"
description: "Choose where alerts reach you and which titles you follow."
route: "/settings/my-alerts"
---

# My alerts

One card where you choose where alerts reach you and which titles you follow.

![My alerts screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/my-alerts` |
| Opens from | The Settings home, the Profile group page, and the sidebar while in Settings |
| Group | Profile |
| Requires | Any signed-in person. The section needs `self`, so everyone may open it |
| Main code | `app/frontend/src/routes/settings/my-alerts/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [Button](../../../components/atoms/button/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `accounts.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You choose where alerts reach you. The card takes an email address, a Discord user ID and a Pushover user key.

- A switch turns new-episode alerts for the shows you requested on or off.
- The Following list shows each title you follow, with an Unfollow button on its row.
- Owners and admins see one more row. It points to the places where staff alerts go.

## Layout

The group name Profile stands above the page heading Alerts. One card follows with no title of its own.

- Its first line asks for email or Discord too, because requests always show on Requests.
- Rows hold Email, Pushover user key, the New episodes switch and the Following list.
- The Discord row shows only when a Discord place exists, an ID is saved, or the reader is not staff.
- A save bar appears under the card while the form holds unsaved changes.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the Profile pages move into a pill row under the group name.
- From 768px the sidebar lists the Profile pages. From 1120px it stays fixed and can fold to icons.
- Rows with a text box stack the box under its label at every width. The New episodes switch stays on the right of its row.
- Controls are 36px tall, and 44px on touch screens.

## States

- Loading: there is no stand-in. The card shows at once with empty fields that fill when the answers arrive.
- Empty: the Following chip reads "None" when you follow nothing. The email hint reads "Email Alerts aren’t set up" until the owner sets up email.
- Load failed: the loads swallow their errors. The page keeps its empty fields and shows no message.
- Offline: the frame shows a "Reconnecting…" pill at the top. The page stays usable, and a failed save shows an inline error under the form.
- No permission: every signed-in person may open this page. A signed-out visitor is sent to the sign-in page first.
- Kid account: nothing on this page reads the Kid flag. A Kid sees the same card.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- The save bar sends the form to the server. The email goes only when it changed on this page.
- Discard puts the last saved values back. Leaving with unsaved changes asks first.
- Following shows the first ten titles. A filter box appears above eight rows, and a Show all button reveals the rest.
- The address keeps no choice of this page. Search links may carry a field anchor such as `#follows-me`.

## Keyboard and screen reader

- The New episodes switch is a native checkbox with the screen-reader label "New episodes of shows I requested".
- A failed save shows its error in a paragraph with `role="alert"`.
- Each row names its title as a link before the Unfollow button. A toast confirms the removal.

## Change this page

The page file renders the Account part with `part="alerts"`. The card and its rows live in `app/frontend/src/lib/accounts/Account.svelte`. The words live in `accounts.json`.

## More about this page

- The staff alert places are set on [Alerts](../alerts/README.md) and [Email](../email/README.md).
- Your sign-in devices and keys sit on [Security & Devices](../security/README.md).
- The [SettingsCard](../../../components/organisms/settings-card/README.md) part page explains the card and its Advanced fold.

---
title: "Sign-in"
description: "The Sign-in page: passwords, two-factor, and signing in with Plex, Jellyfin, Emby or Silo."
route: "/settings/sign-in"
---

# Sign-in

How people sign in: the password rules, two-factor, and the media servers that can vouch for them.

![Sign-in screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/sign-in` |
| Opens from | The Settings home, the Users & Access group page, the sidebar, and the settings search |
| Group | Users & Access, under the name Sign-in |
| Requires | The settings permission. Most switches answer only to the owner |
| Main code | `app/frontend/src/routes/settings/sign-in/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [Sheet](../../../components/organisms/sheet/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-sign-in.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You choose every way a person may sign in, and how strict the password rules are.

- Passwords sets the shortest allowed password, with a four-bar meter that rates it Weak, Fair, Good or Strong.
- Two-factor sign-in can require admins to use it. Forgot password? shows or hides the reset link.
- Four cards turn sign-in with Plex, Jellyfin, Emby and Silo on, with the server address and a Test button.
- Who may join the first time chooses nobody, a name list, or everyone on that server.
- Import members reads the people of a server and makes them members here.
- The owner also gets single sign-on, the local network card, allowed host names and trusted proxies.

## Layout

The group name Users & Access stands above the back link Sign-in. Cards follow in one column.

- Passwords holds one row: the label and hint on the left, the number box and its meter on the right, then a Save button.
- The meter draws four bars under the box and a line like "Fair · 8 characters".
- Two-factor sign-in and Forgot password? are one switch row each, with a hint under them.
- Each Sign in with card opens with an intro line, a show-button switch, the server fields and the join select.
- An untested address shows a warning line. A tested one shows a result tag with the server name and version.
- A More options fold at the end holds Allowed host names and Trusted proxies.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Users & Access pages. From 1120px it stays fixed and can fold to icons.
- The password row keeps label left and control right, and stacks under 600px.
- Switch rows on this page lead with the toggle and put the label text beside it. Other Settings pages put the text first.
- The meter stays at most 240px wide and starts on the field's start edge.

## States

- Loading: three skeleton rows stand in while the sign-in settings load.
- Empty: the page names no empty state. Each card shows its saved values.
- Load failed: a LoadError with a retry button replaces the cards.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: this page reads the Kid flag. The local network card warns when a Kid account limits who may open HolyArrs at home. The import sheet offers a Kid box per person.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- Most switches answer only to the owner. Anyone else sees disabled fields and the hint "Only the owner can change this."
- Each switch saves at once and answers with a toast, like "Two-factor required for admins" or "Host names saved".
- Opening a way to everyone asks first in a small sheet titled "Let everyone join?".
- Saving an untested address tests it right away. A failure toast reads "{app} address unreachable" with the note "Saved, sign-in won't work yet".
- Linking Plex opens the Plex page and waits up to 10 minutes for the PIN confirm.
- A 403 answer tells the person to sign in again with their own way before changing this.
- The import sheet keeps neither the admin name nor the password, and ends that session right after.

## Keyboard and screen reader

- The strength meter draws its bars with `aria-hidden`. Its line "Fair · 8 characters" carries the meaning.
- The link note under the Plex card is a status region, so a screen reader hears the result.
- Test buttons show `aria-busy` while they run, and the result tag names the server.
- Both sheets keep focus inside and label their forms.

## Change this page

The page file holds the cards and the two sheets. The single sign-on and local network cards come from `app/frontend/src/lib/accounts/`. Words live in `settings-sign-in.json` under `settings.signIn`.

## More about this page

- The people who may sign in are managed on [People](../users/README.md).
- A person's own devices and keys are on [Security & Devices](../security/README.md).
- API keys are made on [API](../api/README.md), or in My account for your own.

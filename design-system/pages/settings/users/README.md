---
title: "Users"
description: "The People page: who may sign in, what they may do, invites and devices."
route: "/settings/users"
---

# Users

The people who may sign in: their role, their permissions, their devices, and the invite links.

![Users screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/users` |
| Opens from | The Settings home, the Users & Access group page, the sidebar, the settings search, and the weekly limits note on Requests |
| Group | Users & Access, under the name People |
| Requires | The users permission. An admin has it, a member does not |
| Main code | `app/frontend/src/routes/settings/users/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Sheet](../../../components/organisms/sheet/README.md), [Field](../../../components/atoms/field/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-users.json` and `accounts.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You manage the people of the app. Each person is a row with their role, permissions and buttons.

- Invite someone opens a sheet that makes an invite link. The fresh link shows once, with a Copy button.
- Each row offers Devices, Change, Set password, Reset two-factor, Turn off or on, and Delete, when you may use them.
- The Change sheet holds role, preset, the May switches, library access, email, weekly limit, folders and qualities.
- The New people card sets what new members start with. Invite links lists the links still open.
- The owner also unlinks single sign-on and manages server accounts.

## Layout

The group name Users & Access stands above the back link People, with the Invite someone button at the right.

- A fresh invite link shows in a red-framed banner with the link in a code box, Copy and Close.
- The People card lists one row per person: avatar, name with chips, a muted line, then the buttons.
- Chips name the role, Off, Two-factor and the age rating. The muted line names linked providers, permissions and last seen.
- A weekly line shows this week's requests when limits exist. Single sign-on links list under it with an Unlink button.
- The New people card, the hidden titles card and the Invite links card follow.
- Four sheets sit above the page: devices, new password, change person and invite.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Users & Access pages. From 1120px it stays fixed and can fold to icons.
- A person row is a grid: a 40px avatar column and a content column. Under 600px the buttons span the full width.
- The three weekly limit boxes sit in one row and stack under 600px.
- Under 768px the Custom hint is hidden from sight but still read out.

## States

- Loading: three skeleton rows stand in while the people, the invites and the limits load.
- Empty: the page names no empty state. The owner is always at least one row.
- Load failed: a LoadError with a retry button replaces the cards. With data already shown, it stands above them.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: the section needs the users permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: this page reads the Kid flag. A person with an age rating shows a "Kid · up to {max}" chip. The invite and change sheets offer Age rating choices.
- Part off: the server names this page as core, so the frame never hides it. The page reads the wishlist part itself: with requests off, the request switches and weekly limits hide.

## Rules

- Admins hand out only the permissions they hold themselves. Only the owner may invite another admin.
- Only the owner may make a link with no end date or no join limit. An admin's links are counted and end.
- Turning a person off asks first. Delete asks inline in the row, and their requests stay.
- Unlinking a sign-in asks first, and asks again when the person would be locked out.
- A wrong email in the Change sheet is refused before anything saves, and the field takes focus.
- The address `#inv-note` opens the invite sheet with the note field focused.
- Save answers with toasts like "{name} saved". Errors show as fail toasts with the reason.

## Keyboard and screen reader

- Every row button carries an aria-label that names the person, like "Turn off {name}".
- The preset control announces Custom through a polite live region when a switch changes the mix.
- The delete question sits inline in the row and returns focus to the row's Delete button.
- Sheets keep focus inside and label their forms.

## Change this page

The page file holds the rows and the four sheets. The account parts come from `app/frontend/src/lib/accounts/` and the request parts from `app/frontend/src/lib/requests/`. Words live in `settings-users.json` under `settings.users`.

## More about this page

- The request defaults are set on [Requests](../requests/README.md).
- A person's own devices and keys are in My account, on [Security & Devices](../security/README.md).
- The part switches are on [Features](../parts/README.md).

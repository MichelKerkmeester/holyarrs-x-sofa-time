---
title: "Email"
description: "Email page of the HolyArrs design system."
route: "/settings/email"
---

# Email

The mail servers HolyArrs uses to send Alerts by email. This page shares its code with Where to Send.

![Email screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/email` |
| Opens from | The Notifications group page and the Settings search. |
| Group | Notifications |
| Requires | The settings permission |
| Page folder | `pages/settings/email` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Add a mail server with its host, port, security, from address, user name and password.
- Add the staff addresses that hear about new requests.
- Pick the moments each mail server covers.
- Send a test, change a server or remove it.

## Layout

The header reads "Email". A lead line says these are the mail servers HolyArrs uses to send Alerts by email.

Each server is a card like on Where to Send, with its name, an Email chip, its moments and its last result.

The add and change form opens in a sheet and starts straight at the mail fields, because the kind is already email.

The Season packs card of Where to Send is not shown here.

## Window width

The cards stack in one column at every width. The Port and Security pair in the form collapses to one column under 600 pixels.

Below 768 pixels the frame narrows the card padding from 18 to 14 pixels.

## States

- Loading: four skeleton rows show until the list answers, as on Where to Send.
- Empty: the same bell empty state as Where to Send, with its "Add an Alert" button.
- Load failed: the error box shows with "Try again".
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- Only email places list here. The other kinds stay on Where to Send.
- A new server starts as email, so the kind tiles of the shared form are skipped.
- The mail password is kept encrypted and never shown again.
- Security offers STARTTLS on port 587, TLS on port 465, or none for a local mail server.

## Keyboard and screen reader

- The form sheet focuses its first field when it opens.
- Each test result shows as a tag on the server's card.
- Remove asks first, with the server's name in the question.

## Change this page

The page file is six lines. It renders the Where to Send page with the `emailOnly` prop. The words come from `settings-alerts.json` and `core.json`.

## More about this page

- [Alerts](../alerts/README.md) describes the shared page this one reuses.
- [Field](../../../components/atoms/field/README.md) draws the mail server fields.

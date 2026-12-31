---
title: "Alerts"
description: "Alerts page of the HolyArrs design system."
route: "/settings/alerts"
---

# Alerts

Where to Send. The places HolyArrs sends messages to, such as Discord, Telegram, email and webhooks, with the moments each one covers.

![Alerts screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/alerts` |
| Opens from | The Notifications group page and the Settings search. |
| Group | Notifications |
| Requires | The settings permission |
| Page folder | `pages/settings/alerts` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Add an Alert for Discord, Telegram, ntfy, Gotify, Pushover, Email or a Webhook.
- Pick the moments each Alert covers, in the Requests and Library groups.
- Send a test, change an Alert or remove it.
- Choose one Alert per season pack or one per episode.

## Layout

The header reads "Where to Send" and holds the "Add an Alert" button once the list is not empty.

A lead paragraph explains that everyone also gets these messages inside HolyArrs. Below it each Alert is a card with its name, a kind chip, its moments and its last result.

The card's buttons are "Send a test", "Change" and "Remove". Under the list the "For every place" heading introduces the Season packs card with its two radio rows.

## Window width

The Alert cards stack in one column at every width. Their buttons wrap under the words on narrow screens.

The form's field pairs, such as Port beside Security, collapse to one column under 600 pixels. Below 768 pixels the frame narrows the card padding.

## States

- Loading: four skeleton rows show until the Alert list answers.
- Empty: the bell empty state says "No Alerts" and "Send messages to Discord, Telegram, email and more." with an "Add an Alert" button.
- Load failed: the error box shows with "Try again", and one retry reads the list and the pack choice together.
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same card.
- Part off: this page belongs to core, so a switched-off part never covers it. The frame's part-off screen does not apply here.

## Rules

- A new Alert starts with every moment except cover art changes and the daily summary.
- Tokens are kept encrypted and never shown again. Leave the field empty to keep the stored one.
- A test on an Alert still missing its token answers "Type the token first" instead of a server error.
- Library moments go to the staff addresses by email. Requesters get their own email.

## Keyboard and screen reader

- The add and change form opens in a sheet and focuses its first field.
- Each test result shows as a tag on the Alert's card.
- Remove asks first, with the Alert's name in the question.

## Change this page

The words come from `settings-alerts.json`. The moments come from `app/frontend/src/lib/requests/` and `app/frontend/src/lib/alerts/`. The page source is `app/frontend/src/routes/settings/alerts/+page.svelte`.

## More about this page

- [Email](../email/README.md) reuses this page's code for mail servers only.
- [Sheet](../../../components/organisms/sheet/README.md) draws the add and change form.

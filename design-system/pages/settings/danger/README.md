---
title: "Danger"
description: "Danger page of the HolyArrs design system."
route: "/settings/danger"
---

# Danger

Restart & Shut Down. Three controls that stop the whole app, each asking first before it runs.

![Danger screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/danger` |
| Opens from | The System group page and the Settings search. |
| Group | System |
| Requires | The users permission |
| Page folder | `pages/settings/danger` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Restart HolyArrs.
- Restart in safe mode, with only sign-in, Settings and Library.
- Shut the app down.

## Layout

The header reads "Restart & Shut Down". One red-ringed card, "The whole app", holds the intro and the three buttons.

The buttons read "Restart HolyArrs", "Restart in safe mode" and "Shut down". A note under them explains safe mode.

When a control asks first, a confirm card appears above with the server's question, a destructive Yes button and Cancel.

## Window width

The three buttons wrap onto further lines when the card grows narrow. Below 768 pixels the frame narrows the card padding from 18 to 14 pixels.

## States

- Loading: there is no load. The controls render at once.
- Empty: there is no empty state. The card always shows its three controls.
- Load failed: there is no load, so no error box exists. A failed command answers with a toast that names the action and the reason.
- Offline: commands fail as toasts. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card. The page also keeps its own note "Owner and admins only" for the same case.
- Kid account: a Kid may not open this page. The layout shows the blocked card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- Every control asks first. The server's question shows with its repeat-request tail cut to a period.
- The second step waits on this page and expires in 60 seconds.
- When the app stops, the page shows the server's stopping text as a status notice. Nothing more can be done from here.
- A Docker restart policy starts the app again, unless the policy is no.

## Keyboard and screen reader

- The confirm card is an alert dialog labelled by its heading and described by the question.
- The Yes button takes focus when the confirm card shows.
- Every button disables while its command runs.

## Change this page

The words come from `settings-danger.json`. The page source is `app/frontend/src/routes/settings/danger/+page.svelte`.

## More about this page

- [SettingsCard](../../../components/organisms/settings-card/README.md) draws the red-ringed card with its danger tone.
- [Button](../../../components/atoms/button/README.md) draws the destructive Yes button.

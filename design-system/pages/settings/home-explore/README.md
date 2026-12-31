---
title: "Home & Explore"
description: "Home & Explore page of the HolyArrs design system."
route: "/settings/home-explore"
---

# Home & Explore

What you see first and how title pages open. Trailers and hover previews follow your own picks here.

![Home & Explore screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/home-explore` |
| Opens from | The Profile group in the sidebar's Settings menu, or the Settings search. |
| Group | Profile |
| Requires | None beyond sign-in. Everyone may open their own look. |
| Page folder | `pages/settings/home-explore` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Pick the page the app opens on: Home, Explore, Popular or Library.
- Choose where titles open from, from the Library and from every other page.
- Choose when trailers play and when hover previews show.
- Reset your recommendations.

## Layout

The page header reads "Home & Explore". Below it one card, "Preferences", holds the rows.

The rows are "Opens on", "Library titles open at", "Other titles open at", "Trailers", "Hover previews" and "Recommendations".

Each row pairs its label with a small segmented control, except Recommendations, which holds a "Reset" button. The language row stays on the Look & Language page, not here.

## Window width

The card keeps one column at every width. The segmented controls wrap their options when a row grows narrow.

Below 768 pixels the frame narrows the row padding from 18 to 14 pixels. On touch screens the controls grow to 44 pixels tall.

## States

- Loading: the card renders at once from the session and the saved views. The reads fill in when they answer.
- Empty: there is no empty state. Every row has a current choice to show.
- Load failed: a failed read leaves its row quiet. The page shows no error box of its own.
- Offline: the rows keep the choices already loaded. The frame shows its reconnecting pill.
- No permission: this page needs no special permission. Anyone signed in may open their own look.
- Kid account: a Kid may open this page and pick their own opening page and trailer choices.
- Part off: no part owns this page, so a switched-off part changes nothing here.

## Rules

- The opening page and the title opening choices are saved per person, in the views the session keeps.
- A trailer choice reloads the page, so the player picks it up at once.
- The minimal look turns trailers off and says so in the row's hint.

## Keyboard and screen reader

- Each segmented control is one labelled group of buttons, reached with Tab.
- The reset button is a plain button with the word "Reset".
- Escape on this page goes back to the parent page, as on every Settings page.

## Change this page

The page file wraps `Account` from `app/frontend/src/lib/accounts/Account.svelte` with the part `look` and adds its own header. The rows live in that component. The words come from `accounts.json` and `core.json`.

## More about this page

- [SegmentedControl](../../../components/molecules/segmented-control/README.md) draws the choice rows.
- [Account settings](../account/README.md) shows the same account view with the account part.

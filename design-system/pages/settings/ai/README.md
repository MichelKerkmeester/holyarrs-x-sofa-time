---
title: "AI Apps"
description: "AI Apps page of the HolyArrs design system."
route: "/settings/ai"
---

# AI Apps

Let AI assistants use HolyArrs. One switch, one address to connect with, and the keys that say what each app may do.

![AI Apps screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/ai` |
| Opens from | The Connected Apps group page and the Settings search. |
| Group | Connected Apps |
| Requires | The settings permission. The held-back ai_apps switch hides the section while it is held. |
| Page folder | `pages/settings/ai` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Turn "Let AI apps connect" on or off. Only the owner may flip it.
- Copy the AI address that an app connects to.
- See the linked AI apps and the keys they use.
- Make a key by hand and tick what it may do.
- Change what a key may do, or revoke it.

## Layout

The header reads "AI Apps". Three cards stack below it.

The first card holds the intro, the switch and three facts about limits.

The second, "Connect an AI app", shows the address with a copy button. The third, "Linked AI apps", lists the keys and folds "Make a key by hand" under a details block.

Two sheets serve the list: one changes what a key may do, one asks before a revoke.

## Window width

The cards stack in one column at every width. The address row wraps its copy button under a long address.

Below 768 pixels the frame narrows the card padding from 18 to 14 pixels.

## States

- Loading: three skeleton rows show until the switch and the keys have both answered.
- Empty: the linked card shows the line "No AI apps linked" when no key exists.
- Load failed: a failed switch read shows the error box with "Try again". A failed keys read shows a warning note inside the linked card instead.
- Offline: the same boxes as a failed load. The frame shows its reconnecting pill while live updates retry.
- No permission: the layout shows the "You can't change this" card with a "Back to Settings" button.
- Kid account: a Kid may not open this page. The layout shows the same "You can't change this" card.
- Part off: no media part owns this page. The held-back ai_apps switch is what hides the section from the menus.

## Rules

- The switch is disabled for anyone but the owner, with the hint "Only the owner can turn this on or off."
- A new key is shown once. The box says "Copy this key now" and offers Copy and Close.
- Each key carries groups of what the AI may do, from See to Admin.
- While the switch is off, the connect card warns that AI apps get "not found".

## Keyboard and screen reader

- The fresh key box is a status region, so a screen reader reads it when it appears.
- Closing the fresh key box returns focus to the "Make a key by hand" summary.
- The revoke sheet asks first and keeps the key when cancelled.

## Change this page

The words come from `settings-ai.json`. The key groups come from `app/frontend/src/lib/ai/`. The page source is `app/frontend/src/routes/settings/ai/+page.svelte`.

## More about this page

- [SettingsCard](../../../components/organisms/settings-card/README.md) draws the three cards.
- [Sheet](../../../components/organisms/sheet/README.md) draws the change and revoke pop-ups.

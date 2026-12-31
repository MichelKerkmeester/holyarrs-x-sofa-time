---
title: "Appearance"
description: "Appearance page of the HolyArrs design system."
route: "/settings/appearance"
---

# Appearance

Your own look: theme, language, background, ratings and motion. Owners and admins also see the switches that apply to everyone.

![Appearance screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/appearance` |
| Opens from | The Profile group in the sidebar's Settings menu. The account card's "All themes" row links here with the #theme anchor. |
| Group | Profile |
| Requires | None beyond sign-in. The cards for everyone need more. |
| Page folder | `pages/settings/appearance` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Pick a theme and a language.
- Choose the Full or Minimal look and a Plain or Poster wall background.
- Pick up to three rating sources and the About lines on title pages.
- Choose Auto or Reduced motion, and turn particles on with an amount.
- Owners and admins also set the default theme, custom CSS and the switches for everyone.

## Layout

The header reads "Look & Language". Cards stack below it, each with an appearance icon.

The order is Themes, then the theme admin card for owner and admins. Then Look, Language, Background, Ratings and About on title pages.

The cards for everyone and the two Explore stats tables follow. Motion comes last.

## Window width

The cards stack in one column at every width. The picks lists keep one switch per row.

Below 768 pixels the frame narrows the card padding from 18 to 14 pixels. On touch screens the fields grow to 44 pixels tall.

## States

- Loading: the cards render at once. The card for everyone appears only when its read answers.
- Empty: a stats table with nothing counted shows "No Explore rows counted yet."
- Load failed: the reads for everyone and the stats fail quietly. Their cards stay hidden and no error box shows.
- Offline: the same quiet behavior. The frame shows its reconnecting pill.
- No permission: this page needs only sign-in. Anyone may open their own look.
- Kid account: a Kid may open this page. The cards for everyone and the stats stay hidden from them.
- Part off: no media part owns this page, so a switched-off part changes nothing here.

## Rules

- A theme pick follows you to every device. The look and the background are saved in this browser.
- Ratings hold up to three sources. A Reset button appears when your picks differ from the default.
- The switches for everyone load only for people who may change settings.
- The stats tables count on this server only, over the last 30 days.

## Keyboard and screen reader

- Each choice row is a labelled segmented control or a native switch.
- The theme card carries the #theme anchor, so the account card's link lands on it.
- The particle slider names its value as a percent for screen readers.

## Change this page

The words come from `settings-appearance.json` and `accounts.json`. The theme parts come from `app/frontend/src/lib/accounts/`. The page source is `app/frontend/src/routes/settings/appearance/+page.svelte`.

## More about this page

- [SegmentedControl](../../../components/molecules/segmented-control/README.md) draws the Look, Background and Motion rows.
- [SettingsCard](../../../components/organisms/settings-card/README.md) draws every card on this page.

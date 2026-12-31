---
title: "Settings"
description: "Settings page of the HolyArrs design system."
route: "/settings"
---

# Settings

The home of Settings. One card per group over a blurred wall of this Library's posters, with a search field above them.

![Settings screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings` |
| Opens from | The sidebar's System section, row "Settings". On phones the Manage tab leads here too. |
| Group | None. This page holds the eight groups. |
| Requires | Staff: the settings or the users permission |
| Page folder | `pages/settings` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Search every settings page and field with the field "Search settings".
- Open a group card to reach its pages.
- See a status chip on a card whose group needs attention.
- Press Enter in the field to open the first match.

## Layout

The home draws one card per group in a Bento grid. Libraries is tall and first.

Each card shows the group's name, its line and a drawing. A chip appears when the group needs attention.

Phones get a plain list instead of the cards. Profile is not here. It hangs on the sidebar's own account card.

## Window width

On wide screens the grid fills the window height without scrolling.

From 768 to 1100 pixels it turns two columns, with Libraries across the top.

Below 768 pixels the cards hide and a plain list of the groups shows. The search field lives on the page because the top bar hides its own search here.

## States

- Loading: the cards show at once from the section map. The status chips wait for the settings status answer.
- Empty: a search with no match shows "No matching settings". The note reads "Try another word, like folder, key or password." A "Clear the search" button sits with it.
- Load failed: this page loads no list of its own, so it has no error box. A failed status read just leaves the chips off.
- Offline: the cards and the search keep working from what is loaded. The frame shows its "Reconnecting…" pill at the top.
- No permission: the frame sends anyone without the settings or users permission to the page they open on.
- Kid account: a Kid has only the ask permission, so the frame sends them away from this home. Their Profile pages stay reachable.
- Part off: a group whose pages all belong to a switched-off part leaves the home.

## Rules

- The search index holds the groups, the pages and their fields. Results stop at 30.
- A result for Logs points at Status › Logs, outside Settings.
- A result for a page in maintenance points at Maintenance with its anchor.

## Keyboard and screen reader

- The slash key focuses the search field from anywhere on this page.
- Enter opens the first match. Escape clears the field.
- Escape while a card is still growing turns the card back.
- The page title is for screen readers only. The results list is labelled "Matching settings".

## Change this page

The groups and pages come from `app/frontend/src/lib/core/settings.ts`. The words come from `settings-home.json` and `core.json`. The drawings come from `GroupArt.svelte` in `app/frontend/src/routes/settings/(home)/`.

## More about this page

- [Settings group page]([group]/README.md) describes one group's landing page.
- [SettingsTile](../../components/atoms/settings-tile/README.md) draws the small icon tile on a card.
- [EmptyState](../../components/molecules/empty-state/README.md) shows the no-match note.

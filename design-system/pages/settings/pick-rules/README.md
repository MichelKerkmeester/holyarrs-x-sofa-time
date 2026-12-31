---
title: "Pick rules"
description: "The Quality Rules list: quality sets per media type, with copy and remove."
route: "/settings/pick-rules"
---

# Pick rules

The list of quality sets, with a tab per media type, plus the cards that explain where quality is chosen.

![Pick rules screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/pick-rules` |
| Opens from | The Settings home, the Media Quality group page, the sidebar, the settings search, and links from New Titles, Requests, Outside lists and Folders |
| Group | Media Quality, under the name Quality Rules |
| Requires | The settings or the manage library permission. Editing needs the settings permission alone |
| Main code | `app/frontend/src/routes/settings/pick-rules/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [EmptyState](../../../components/molecules/empty-state/README.md), [LoadError](../../../components/molecules/load-error/README.md), [Sheet](../../../components/organisms/sheet/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-pick-rules.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You see every quality set and open the one you want to change. Tabs filter the list by media type.

- Add a quality set opens the editor for a new set. Make a copy starts from an existing set.
- Each row opens its set with Change, or with Open when you may only look.
- The row menu holds Make a copy and Remove. Ready-made sets offer no Remove.
- The own traits card holds the traits you made yourself.
- The name check card reads a release name and shows how your sets judge it.
- The where card links to the pages that also choose quality. The default sizes card is not saved yet.

## Layout

The group name Media Quality stands above the back link Quality Rules, with the Add a quality set button at the right.

- The first card is Your quality sets, with the note that each Library folder has its own.
- Segmented tabs read All, Movies, TV shows and Music.
- Each row shows the set name in bold, then a meta line with its kinds and where it is used.
- A Ready-made chip marks the sets HolyArrs made. Change and a more button sit at the right.
- A hint under the list reads "Copy a ready-made set to start your own".
- Four more cards follow: own traits, name check, where quality is chosen, and default sizes.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Media Quality pages. From 1120px it stays fixed and can fold to icons.
- Under 520px a row becomes a grid: the Ready-made chip moves under the name and the buttons span both lines.
- Card bodies place two fields side by side once the pane is 700px wide. Below that they stack.

## States

- Loading: three skeleton rows stand in while the quality sets load.
- Empty: a "No quality sets" note explains that HolyArrs makes its ready-made sets at start, with an Add a quality set button.
- Load failed: a LoadError with a retry button replaces the list. With data already shown, it stands above the cards.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: without either permission the Settings layout shows the note "You can't change this" and a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as media. When Movies, TV shows and Music are all off, the frame hides the page behind the part-off screen.

## Rules

- A person with only the manage library permission sees the sets read only. Rows offer Open, and a hint reads "View only. Changing needs the Settings permission."
- Remove opens a small sheet titled "Remove this quality set?" with a danger Remove button.
- The server refuses a set that is still in use. The sheet then names the places that use it.
- Ready-made sets keep their name and kind. Make a copy is the way to rename one.
- A set that covers every kind shows on each tab. The tabs only filter the list.
- The default sizes card shows a disabled switch with the note "Coming in a later version. Not saved yet."

## Keyboard and screen reader

- The more button is labelled "More for {name}" and opens a menu with Make a copy and Remove.
- The tabs are one labelled segmented control, "Media types".
- The remove sheet keeps focus in its form and names the set in its description.

## Change this page

The page file holds the list, the tabs and the remove sheet. The trait and name check cards come from `app/frontend/src/lib/downloads/` and `app/frontend/src/lib/mediafiles/`. Words live in `settings-pick-rules.json` under `settings.pickRules`.

## More about this page

- One set is edited on [its own page](./[id]/README.md).
- The folders that carry a quality set are on [Folders](../library-folders/README.md).
- Defaults for new titles sit on [New Titles](../title-defaults/README.md).

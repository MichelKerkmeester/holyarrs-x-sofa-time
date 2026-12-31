---
title: "Title defaults"
description: "Default folder, quality and search choices for every new movie and show."
route: "/settings/title-defaults"
---

# Title defaults

The starting choices for each new movie and show: its folder, its quality and whether HolyArrs searches for it.

![Title defaults screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/title-defaults` |
| Opens from | The welcome wizard, the library import page, Quality Rules, and the settings search. It has no menu row |
| Group | Libraries, under the name New Titles |
| Requires | The settings or the manage library permission. Editing needs the settings permission alone |
| Main code | `app/frontend/src/routes/settings/title-defaults/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-title-defaults.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You set what happens when a new movie or show arrives. Two cards hold the choices, one for Movies and one for Shows.

- Library folder picks the folder new titles land in. The first option leaves it to the first folder.
- Quality picks a quality rule set. The first option keeps the folder's own quality.
- Keep up to date searches now and later for better copies. Search when added waits for the next feed check when off.
- Also keep a 4K copy adds a second version, with its own folder and quality fields when on.
- The Movies card hides a Release gate fold with a gate choice and extra days to wait.
- The Shows card hides a fold for seasons, new seasons, episode order and the details source.

## Layout

The group name Libraries stands above the back link New Titles. Two cards follow in one column, then a hint paragraph.

- Each card opens with two selects side by side, Library folder and Quality.
- Three switch rows follow: Keep up to date, Search when added and Also keep a 4K copy.
- The 4K switch reveals a 4K folder select and a 4K quality select under it.
- Each card ends with an Advanced fold. Movies names it Advanced: Release gate. Shows names its seasons, episode order and details.
- The hint paragraph under the cards links to Library folders, Request rules and Outside lists.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Libraries pages. From 1120px it stays fixed and can fold to icons.
- Card bodies place two fields side by side once the pane is 700px wide. Below that they stack in one column.
- Controls are 36px tall, and 44px on touch screens.

## States

- Loading: four skeleton rows stand in while five settings routes load at the same time.
- Empty: the page names no empty state. The folder select still offers its first option when no folder exists.
- Load failed: a LoadError with a retry button replaces the whole form.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError.
- No permission: without either permission the Settings layout shows the note "You can't change this" and a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as media. When Movies, TV shows and Music are all off, the frame hides the page behind the part-off screen.

## Rules

- A person with only the manage library permission sees the page read only. The fields are disabled and the hint reads "Changing these needs the settings permission."
- The save bar appears only for someone with the settings permission, when a value differs from the load.
- Save sends only the parts that changed, one after another. A part that saved stays saved when a later part fails.
- Extra days to wait accepts 0 to 365. The gate opens after the Release gate choice.
- TheTVDB stays disabled in the details source until a key is added. Its hint links to the TMDB page.
- The address keeps no choice. Search links carry anchors such as `#td-movie-folder`.

## Keyboard and screen reader

- The read-only form sits in a disabled fieldset, so no control takes focus.
- Each switch row is a labelled checkbox that shows as a switch.
- A failed save shows its error in an inline alert under the cards.

## Change this page

The page file holds the two cards and the changed-parts save. Its words live in `settings-title-defaults.json` under `settings.titleDefaults`.

## More about this page

- The folders the defaults point at are set on [Folders](../library-folders/README.md).
- The quality rule sets come from [Quality Rules](../pick-rules/README.md).
- Request choices sit on [Requests](../requests/README.md), and list choices on [Lists & Tracking](../outside-lists/README.md).

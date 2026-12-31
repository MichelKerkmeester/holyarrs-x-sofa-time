---
title: "Naming"
description: "File and folder name patterns for movies, shows and music."
route: "/settings/naming"
---

# Naming

Patterns that name every file and folder, with a live example under each pattern box.

![Naming screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/naming` |
| Opens from | The Settings home, the Libraries group page, the sidebar, and the settings search |
| Group | Libraries |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/naming/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-naming.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You decide how HolyArrs names files and folders. Each pattern box shows what it would name a sample title.

- The Where files go card sets the holding time for deleted files and what a rescan does when a file is gone.
- Movie names, Show names and Music names hold the patterns, each with a word list that adds words to a pattern.
- Media server style buttons fill the movie and show patterns the way Plex, Jellyfin or Emby read them.
- Importing files chooses which kinds rename on import. The Holding folder card clears old files now.

## Layout

The group name Libraries stands above the page heading Naming. Six cards follow in one column.

- Where files go ends with the fold Advanced: free space and special characters.
- Show names and Music names keep their rarer patterns under their own Advanced folds.
- Every pattern box carries a ? button at its end and a live example line under it.
- The word lists open as small folds titled Words you can use, Words for episodes and Words for music.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Libraries pages. From 1120px it stays fixed and can fold to icons.
- Card bodies place two fields side by side once the pane is 700px wide. Below that they stack in one column.
- Controls are 36px tall, and 44px on touch screens.

## States

- Loading: four skeleton rows stand in while the naming and file rules load.
- Empty: the page names no empty state. Its word lists show whatever words the server sends.
- Load failed: a LoadError with a retry button replaces the whole form.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError, and a failed example shows an inline error under its pattern.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as media. When Movies, TV shows and Music are all off, the frame hides the page behind the part-off screen.

## Rules

- The save bar appears when any value differs from the load. Save checks the days, the free space and the scan limits first.
- A wrong value shows its error above the save bar, and Save stays disabled while the live example failed.
- Every pattern change asks the server for a new example after 250ms. The example saves nothing.
- Shows and music follow the movie colon and character rules. A note names the old values the next save replaces.
- Picking Look for them again on a deleted kind shows a hint that links to Library folders for files already marked missing.
- The address keeps no choice. Search links carry anchors such as `#file-pattern`.

## Keyboard and screen reader

- Each example line has `aria-live="polite"`, so a screen reader hears the new example after a change.
- The ? button is labelled "Words you can use" and opens the word list, focusing its summary.
- Each word in a list is a button whose label names the pattern it adds to.

## Change this page

The page file holds the form and the example loop. Its words live in `settings-naming.json` under `settings.naming`.

## More about this page

- The folders the names land in are set on [Folders](../library-folders/README.md).
- What happens to deleted files is also touched by [Free up space](../cleanup/README.md).
- Defaults for new titles sit on [New Titles](../title-defaults/README.md).

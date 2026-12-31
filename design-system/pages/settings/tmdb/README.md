---
title: "Posters & Info"
description: "Where title details come from, your own keys, and what is sent."
route: "/settings/tmdb"
---

# Posters & Info

One choice of where details come from, your own keys, and a plain list of what leaves this server.

![Posters & Info screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/tmdb` |
| Opens from | The Settings home, the Libraries group page, the sidebar, and the settings search |
| Group | Libraries |
| Requires | The settings permission. The section has no own need, so the default rule applies |
| Main code | `app/frontend/src/routes/settings/tmdb/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [SaveBar](../../../components/organisms/save-bar/README.md), [LoadError](../../../components/molecules/load-error/README.md), [Button](../../../components/atoms/button/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-tmdb.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You pick where title details come from: the HolyArrs server, your own keys, or off. The choice saves at once.

- Your own keys mode shows a key box per source, each with a Test button that answers under the row.
- The HolyArrs server mode shows the server's health with a Check again button.
- Two cards state what is sent and what is never sent. When the server names outside addresses, a firewall card lists them.

## Layout

The group name Libraries stands above the page heading Posters & Info. A status pill can sit at the right of that row.

- The first card, Where details come from, holds three choice cards in a row: HolyArrs server, Your own keys and Off.
- The picked choice keeps a red edge. A Docker setting can lock the choice and say so under the cards.
- Your keys holds one row per key: a password box, a Test button, and a Get a key link where a key is optional.
- TheTVDB waits behind its own card with a Use my own TheTVDB key button until you open it.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the Libraries pages. From 1120px it stays fixed and can fold to icons.
- Below a 700px wide window the three choice cards stack, and each key box takes the full row under its label.

## States

- Loading: three skeleton rows stand in while the metadata answer loads.
- Empty: with your own keys and no key saved, the boxes stand empty and the off card lists the sources that need one.
- Load failed: a LoadError with a retry button replaces the cards.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError, and a key test answers with its own error line.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- The mode and the extras save the moment you pick them. A failed save puts the old choice back and toasts the reason.
- Key edits wait for the save bar. Changing the mode keeps unsaved key edits in the form.
- Keys are password boxes and are kept encrypted. A key from Docker settings is read only and says so.
- The address keeps no choice. Search links carry anchors such as `#metadata-mode`.

## Keyboard and screen reader

- The three choices are real radio buttons in a radiogroup labelled Where details come from.
- A key test answers in a line with `role="status"`, green when it works and red when it fails.
- The lock note is linked to the choice group with `aria-describedby`.

## Change this page

The page file holds the mode cards and the key form. Its words live in `settings-tmdb.json` under `settings.tmdb`.

## More about this page

- The install count the country line links to sits on [General](../this-app/README.md).
- Image and detail defaults for new titles sit on [New Titles](../title-defaults/README.md).
- Naming of the files these details describe sits on [Naming](../naming/README.md).

---
title: "This app"
description: "The General page: history keep times, picture storage, folder paths, URL base and proxy."
route: "/settings/this-app"
---

# This app

App-wide settings: how long History is kept, the picture cache, the folder paths, the URL base and the proxy.

![This app screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/this-app` |
| Opens from | The Settings home, the System group page, the sidebar, and the settings search |
| Group | System, under the name General |
| Requires | The settings permission. The section has no own need, so the default rule applies. The proxy card answers only to the owner |
| Main code | `app/frontend/src/routes/settings/this-app/+page.svelte` |
| Parts | [PageHeader](../../../components/molecules/page-header/README.md), [SettingsCard](../../../components/organisms/settings-card/README.md), [Field](../../../components/atoms/field/README.md), [LoadError](../../../components/molecules/load-error/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `settings-this-app.json` and `core.json` in `app/frontend/src/lib/core/i18n/messages/en/` |

## What you can do

You set the few choices that hold for the whole app, not for one part of it.

- History sets how long routine events and other events are kept, from 7 days to forever.
- This server, under More options, sets the picture storage size and whether this install is counted.
- Folder paths lists the paths inside the container and the free space on each disk.
- URL base sets the path HolyArrs lives under behind a reverse proxy.
- Proxy, for the owner, sends outside calls through a proxy.
- A licence line at the bottom names the AGPL-3.0.

## Layout

The group name System stands above the back link General. Cards follow in one column.

- The History card holds two rows: the label and hint on the left, a keep select on the right.
- The selects read like "30 days" and "Forever".
- A More options fold holds This server, Folder paths, URL base and, for the owner, Proxy.
- Folder paths lists each path in a code style, with its size and the free space at the right.
- The URL base card holds one mono input with an in-use hint and a Save button.
- The licence line sits under everything in small muted text.

## Window width

- Below 768px the sidebar hides. A bottom tab bar shows, and the group's pages move into a pill row under the group name.
- From 768px the sidebar lists the System pages. From 1120px it stays fixed and can fold to icons.
- The keep selects stay beside their labels and keep at least 112px of width.
- Under 600px a path row stacks: the name and path on top, the free space under them.

## States

- Loading: three skeleton rows stand in while the health answer loads.
- Empty: the page names no empty state. A card that has nothing to show says so in its own words.
- Load failed: a LoadError with a retry button replaces the cards. With data already shown, it stands above them.
- Offline: the frame shows a "Reconnecting…" pill. The load fails into the LoadError, and the page polls again every 30 seconds.
- No permission: the section needs the settings permission. Without it the Settings layout shows the note "You can't change this" with a Back to Settings button.
- Kid account: a Kid may only ask for titles, so a Kid never has this permission. The Settings layout shows the blocked note.
- Part off: the server names this page as core. No part switch can hide it.

## Rules

- Each select and switch saves at once and answers with a toast, like "History keep time saved" or "Picture cache saved".
- A failed save puts the control back to its old value and reloads.
- Folder paths needs a recent password check. Without one it asks you to confirm your password in My account, with an Open My account button.
- URL base saves only when the text changed. A restart warning shows when the new base is not in use yet.
- An older server without the URL base setting shows no card rather than an error.
- Count this install adds this install to a per-country total and sends nothing else.

## Keyboard and screen reader

- Each keep select carries an aria-label with its row's name, so the label text is not read twice.
- The restart warning is a status region, so a screen reader hears it.
- A failed folder paths load shows its error in an alert region.
- The licence line is plain text at the end of the page.

## Change this page

The page file holds the cards and the save-at-once loop. The proxy card comes from `app/frontend/src/lib/health/`. Words live in `settings-this-app.json` under `settings.thisApp`.

## More about this page

- What each folder holds is charted on [Storage](../storage/README.md).
- The sign-in art and trailer settings live on [Appearance](../appearance/README.md).
- The Trakt keys live on [Lists & Tracking](../outside-lists/README.md).

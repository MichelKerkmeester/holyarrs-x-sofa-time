---
title: "Library folders"
description: "Library folders page of the HolyArrs design system."
route: "/settings/library-folders"
---

# Library folders

Where each library keeps its files. Add folders, watch their health, and open one folder's own settings sheet.

![Library folders screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/settings/library-folders` |
| Opens from | The Libraries group page, the Cleanup page's empty state and the Settings search. A `?add` query opens the add form. |
| Group | Libraries |
| Requires | The settings permission. Hands-off mode needs the owner. |
| Page folder | `pages/settings/library-folders` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

- Add a folder for movies, shows or music, with an optional name, quality and tags.
- See each folder's health and open its settings sheet.
- Check files against disk, check the folder again, rename it, change its path or remove it.
- Turn hands-off mode on as the owner, and set extra import folders, watched folders and subtitle side files.

## Layout

The header reads "Folders". A top bar holds the hands-off switch for the owner and the "Add a folder" button.

The folders list below groups the folders under Movies, Shows and Music. Each folder is a card with its health word, and the whole card opens its settings. Two sheets serve the page: the add form and one folder's settings.

Under the list come more cards. They hold the saved trailers, the storage groups, the extra import folders and the subtitle files. Some wait for their own read.

## Window width

In the folder's sheet a container query under 560 pixels puts each label above its field and gives quality the whole line.

Below 768 pixels the frame narrows the row padding from 18 to 14 pixels. On touch screens the fields grow to 44 pixels tall.

## States

- Loading: two skeleton rows show until the folders answer.
- Empty: the empty state says "No Library folders". Its text asks for a movies folder and a shows folder, with an "Add a folder" button.
- Load failed: the error box shows with "Try again".
- Offline: the same box as a failed load. The frame shows its reconnecting pill.
- No permission: the layout shows the "You can't change this" card. Inside the page, several controls stay read-only without the settings or users permission.
- Kid account: a Kid may not open this page. The layout shows the blocked card.
- Part off: this page belongs to core, so a switched-off part never covers it.

## Rules

- Each change saves at once. There is no save bar on this page.
- Change path checks each file and moves nothing. Move the files there first.
- Removing a folder keeps the files on disk.
- A link with a #folder-ID anchor opens that folder's settings sheet.
- A look-only folder is listed but never written, renamed or deleted in.

## Keyboard and screen reader

- Closing the add sheet returns focus to the "Add a folder" button.
- Closing a folder's sheet returns focus to that folder's card.
- The path box keeps focus while the files are checked, so no key is lost.

## Change this page

The words come from `settings-library-folders.json` and `mediafiles.json`. The folder parts come from `app/frontend/src/lib/mediafiles/`. The page source is `app/frontend/src/routes/settings/library-folders/+page.svelte`.

## More about this page

- [Cleanup](../cleanup/README.md) reads the same folders for its rules.
- [Sheet](../../../components/organisms/sheet/README.md) draws the add form and the folder settings.

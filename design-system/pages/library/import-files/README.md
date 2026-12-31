---
title: "Import files"
description: "Import files page of the HolyArrs design system."
route: "/library/import-files"
---

# Import files

Type a folder or file path on the server, scan it, fix the matches and import the ticked files by hand.

![Import files screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/import-files` |
| Opens from | A download row menu and the decision panel on Downloads, both with a path already filled in, and the note on the Import page. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `EmptyState`, `SegmentedControl`, `FolderPicker`, `Badge`, `Button` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `shows.json`, `music.json` |

## What you can do

The heading reads "Import files by hand" (`library.byHand.title`). Step 1 takes a folder or file path and scans it.

Step 2 lists the video and music files inside. Sure matches are ticked for you, and Change fixes one match at a time.

The mode switch chooses Copy or link, which keeps the original, or Move, which removes it once the Library file is checked.

Tick files and press Import. A shield line says "Nothing moves until you press Import." (`library.byHand.nothingMoves`).

## Layout

The `LibraryToolPage` frame holds two sheets: the path step and the files step.

The path step holds the path field, a Browse button for people who may pick folders, and the Scan button. A note under it names the places import may read.

The files step lists one row per file: a tick box with the file name, its size and quality, the matched title, and a Change button.

The match editor opens inline under its file, with a lookup form and picks for version, season, episode, album, pressing and track.

The mode switch and the Import button sit at the bottom of the step.

## Window width

Below 600 pixels the buttons take the full width, and the file rows stack their name over their meta line.

On touch phones the link in the places note keeps a 44 pixel tap target.

Below 640 pixels the `LibraryToolPage` title takes its own row.

## States

- Loading: the Scan button shows its busy state while the scan runs. No list draws until the answer arrives.
- Empty: a scan that finds no files shows a compact `EmptyState` saying "No video or music files here" (`library.byHand.noFiles`) with its hint.
- Load failed: a failed scan or import shows a red alert line under the path field, with the reason the server gave.
- Offline: the frame shows the "Reconnecting…" pill, and a failed scan shows the API message in the alert line.
- No permission: the layout sends anyone without `manage_library` to Home. Without the settings permission the page shows a shield `EmptyState` saying "Owner only." (`library.byHand.owner`).
- Kid account: no branch in this page reads Kid status. Both guards read permissions only.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

A `?path=` address scans that folder straight away when the page opens.

A large folder lists only its first files, with a note that names the count (`library.byHand.onlyFirst`).

Music files get one tick per track, so two files cannot claim the same track.

Replacing a file that already has one asks first. The question says whether the old file goes to Recently deleted or is deleted for good.

Many files go in parts, so no request nears the server's size limit.

## Keyboard and screen reader

Each tick box names its file (`library.byHand.importName`), and the result line under a file is a status message.

The match editor is a form: Enter in its field looks the name up, and its buttons are ordinary buttons.

The mode switch is a radio group with the label "How files go into the Library" (`library.byHand.modeLabel`).

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `library.byHand.*` in `library.json` and `mediafiles.byHand.*` in `mediafiles.json`.

The folder picker is `FolderPicker` in `app/frontend/src/lib/mediafiles/FolderPicker.svelte`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

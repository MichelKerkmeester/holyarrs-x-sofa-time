---
title: "Rename"
description: "Rename page of the HolyArrs design system."
route: "/library/rename"
---

# Rename

Preview the new names the naming settings would give every file in the Library, then apply them in one job.

![Rename screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/rename` |
| Opens from | The migrate Done step card. No menu row links to this page. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `RenamePreview`, `Skeleton`, `ProgressBar`, `Poster`, `Button` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `shows.json` |

## What you can do

The heading reads "Rename files" (`library.rename.title`), with the number of changing files beside it.

Each row pairs the current name with the new one, and notes the subtitle and sound files that follow.

A note says "Nothing changes until you press Rename." (`shows.page.renameNote`).

The Rename button starts the job, and a progress bar follows it to the end.

## Layout

The `LibraryToolPage` frame holds the title bar and the `RenamePreview` part in its page mode.

The bar carries a Naming settings button for people with the settings permission, linking to the naming page.

Under the bar sit the note line, an optional show-folders checkbox, a name-language note, and any error line.

The plan sheet lists the changing rows with their posters. A details block holds the skipped files, and a note counts the files already named right.

The Rename button sits in the sheet footer.

## Window width

Below 640 pixels the skipped summary keeps its 44 pixel row and the sheet padding shrinks.

The `LibraryToolPage` title takes its own row below 640 pixels, and the capsules stretch.

## States

- Loading: four skeleton lines draw inside a sheet while the plan loads.
- Empty: when no file changes, the sheet says "Nothing to rename." (`mediafiles.rename.nothing`).
- Load failed: a red alert line shows the reason. When files changed since the preview, it says nothing was renamed and asks for a new look (`mediafiles.rename.changed`).
- Offline: the "Reconnecting…" pill shows, and the running job is followed through live job events until it ends.
- No permission: the layout sends anyone without `manage_library` to Home before this page draws.
- Kid account: no branch in this page or its preview part reads Kid status. The guard reads the permission only.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

Rows draw in steps of 200 with a Show more button, while the rename itself covers every file in the plan.

The plan hash lets the server refuse when files changed since the preview, so a stale plan never renames the wrong file.

Skipped files sit in a details block that opens by itself when nothing changes.

The show-folders checkbox plans folder moves too, and reloads the preview when toggled.

## Keyboard and screen reader

The changing list carries a screen reader heading that names the count (`mediafiles.rename.getsOne`, `mediafiles.rename.getsMany`).

The progress sheet is a polite live region while the job runs.

The skipped block is a details element, so Enter and Space open it from the keyboard.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). It only frames the preview and the settings button.

The preview part is `RenamePreview` in `app/frontend/src/lib/mediafiles/RenamePreview.svelte`, shared with the title pages.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

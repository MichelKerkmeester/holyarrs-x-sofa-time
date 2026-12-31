---
title: "Import"
description: "Import page of the HolyArrs design system."
route: "/library/import"
---

# Import

Scan a Library folder to see the movies, shows or artists inside it, match them and adopt the ticked ones. Files stay where they are.

![Import screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/import` |
| Opens from | The Home page button, the Home overview tile for admins, and the migrate Done step. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `PageLoader`, `LoadError`, `EmptyState`, `ImportToolbar`, `ImportList`, `ImportProgress`, `TidyFolders`, `Sheet`, `ProgressBar` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `shows.json`, `frame.json` |

## What you can do

The heading reads "Import a library" (`library.import.title`). A shield line under it says "Files stay where they are." (`library.import.stay`).

Step 1 picks a Library folder and scans it. The scan matches each folder inside to a title.

Step 2 lists the matches. Tick the ones to adopt and press Adopt. The Follow box, ticked by default, puts them on your calendar.

The Done step lists what came of each folder, with Scan again, Scan the rest and Go to the Library.

## Layout

The `LibraryToolPage` frame holds three sheets one under the other: the pick step, the check step and the done step.

The pick step holds the folder select, the Scan button and a progress bar while a scan runs. A note under it links to Import files by hand.

The check step holds a count line and warnings. The toolbar with search and filters, a tick bar and the folder list from `ImportList` follow under it.

A lookup sheet matches one folder by hand. A lightbox shows a poster large when you zoom it.

## Window width

The toolbar switches to its phone layout when the check step is narrower than 640 pixels, and the art size menu hides.

Below 600 pixels the buttons in the pick row, the lookup form and the action row take the full width.

Below 640 pixels the `LibraryToolPage` title takes its own row.

## States

- Loading: `PageLoader` shows the label "Loading folders" (`library.import.loadingFolders`) while the folder list loads. A running scan shows a progress bar with its read count.
- Empty: with no Library folders, an `EmptyState` says "No Library folder yet" (`library.import.noFolder`) and offers the folders setting. A filter that matches nothing shows "No folders match." (`library.import.noneMatch`).
- Load failed: a failed folder list shows a full `LoadError` with Try again. Scan and adopt errors show as red alert lines inside their step.
- Offline: during a scan or adopt, a status line says HolyArrs is not answering and still trying (`library.import.stillTrying`) after a few silent seconds. The frame pill shows too.
- No permission: the layout sends anyone without `manage_library` to Home before this page draws.
- Kid account: no branch in this page reads Kid status. The guard reads the permission only.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

Leaving mid-import asks first with a confirm. The stop is noted in this browser per tab, and a return asks the server how far the parts got.

An import whose parts are all with the server keeps running with the page closed, and the page says so.

Large selections go in parts, and a large folder scans in parts with Scan the rest. Scanning the rest clears the ticks, asked first.

The view, poster size and density are remembered per person for this page.

For shows, a seasons choice adds "Episodes I have, plus future ones" (`library.import.seasonsHave`). A defaults note appears when Keep up to date is off.

## Keyboard and screen reader

After Adopt, the page scrolls to the Done heading and moves focus there when focus sat on the body.

ลงThe lookup sheet autofocuses its search field, so typed words land ready.

Progress regions are polite live regions, and error lines are alerts. The browser warns before unload while an import runs.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `library.import.*` and `library.byHand.*` in `library.json`.

The list, toolbar and progress parts live in `app/frontend/src/lib/mediafiles/`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

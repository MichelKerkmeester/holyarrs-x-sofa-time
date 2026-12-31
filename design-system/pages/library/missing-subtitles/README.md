---
title: "Missing subtitles"
description: "Missing subtitles page of the HolyArrs design system."
route: "/library/missing-subtitles"
---

# Missing subtitles

Every movie and episode that misses a wished subtitle, with the language and the status of each row.

![Missing subtitles screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/missing-subtitles` |
| Opens from | The subtitle panel on a title page, with that title already picked. |
| Module | `subtitles`, with the `mediafiles` page frame |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `PageLoader`, `LoadError`, `EmptyState`, `ProgressBar`, `TitleFilter`, `Poster` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `subtitles.json`, `shows.json` |

## What you can do

The heading reads "Missing subtitles" (`library.missingSubs.title`), with the number of rows beside it.

Three filters narrow the list: a language, a kind (movies or episodes) and one title.

Search all queues a subtitle search for every row that matches. The Search button on a row queues one file.

While jobs run, a progress sheet shows how many are done.

## Layout

The `LibraryToolPage` frame holds the title bar and a row of capsules: the language pick, the kind pick, the title filter and the Search all button.

The progress sheet appears under the bar while searches run, with a bar and a done line.

The list is a table with four columns: the title with its poster, the wanted language, the status and the row's Search button.

A pager with Back and More sits under the table when more rows wait.

## Window width

Below 640 pixels the status column hides, so the table keeps the title, language and search columns.

The language pick keeps a set width, so long language names never widen the bar.

On touch phones the title link keeps a 44 pixel tap target.

## States

- Loading: `PageLoader` shows the label "Loading missing subtitles" (`library.missingSubs.loading`).
- Empty: with no rows, a compact `EmptyState` with a subtitle icon says "Nothing matches." when a filter is set, else "Nothing missing." (`mediafiles.list.nothingMissing`).
- Load failed: a full `LoadError` block shows the reason with a Try again button.
- Offline: the "Reconnecting…" pill shows. While searches run, the page polls the jobs every three seconds and follows live job events.
- No permission: the layout sends anyone without `manage_library` to Home before this page draws.
- Kid account: no branch in this page reads Kid status. The guard reads the permission only.
- Part off: the Subtitles part owns this screen. When it is off, the layout shows the part-off note instead of the page.

## Rules

The list loads 100 rows at a time, and the pager moves by one page.

The filters live in the address as `language`, `kind` and `title`, and a change replaces the history entry instead of adding one.

Search all is disabled while the total is zero. Its jobs are followed until they finish, and the rows reload shortly after subtitle events.

## Keyboard and screen reader

The table has a screen reader caption (`library.missingSubs.caption`) and scoped column headers.

Each row's Search button names the language and the title in its label (`library.missingSubs.searchFor`).

The progress sheet is a polite live region, and the pager is a nav landmark.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `library.missingSubs.*` in `library.json`.

The row words come from the subtitles module in `app/frontend/src/lib/subtitles/`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

---
title: "Library title"
description: "One title in the Library: the route picks the shared title page, a show page, an artist page or its own movie page."
route: "/library/[id]"
---

# Library title

Library title is the page for one title in the Library. The route reads the title and then picks which page shows it.

![Library title screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/[id]` |
| Opens from | Any title row or poster that names this title. A `?returnTo=` parameter keeps the way back. |
| Module | Route `library/[id]`, with parts from `#lib/mediafiles`, `#lib/discover`, `#lib/shows` and `#lib/music` |
| Main code | [code/README.md](code/README.md) |
| Parts | `TitleHero`, `PageLoader`, `LoadError`, `TitleSection`, `ActionMenu`, `FollowButton`, `TitlePage`, `ShowPage`, `ArtistPage` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `library.json`, `mediafiles.json`, `shows.json`, `music.json` |

## What you can do

- Open one title and see its art, facts, status and the people who asked for it.
- Follow the title, and report a problem once it has a file.
- Read the manager tools: versions and files, releases, subtitles, dates and history.
- Land on the shared title page when a movie or show carries a metadata id.

## Layout

The route reads the title, then hands it to one of four pages. A movie or show with a metadata id opens the shared title page. A show without one opens the show page, and an artist the artist page.

The remaining case is a movie without a metadata id. It gets this route's own page: a hero with art, facts and status, then sections for about, asks and the manager tools.

The hero carries a breadcrumb back to the Library, the meta line and badges from the kept files. Its actions are Follow, watch links for managers, and a More menu.

Managers see sections for versions and files, releases, subtitles, dates and history. Downloads in progress show a pill and a progress bar under the hero.

## Window width

The frame switches at 768 and 1120 pixels, as everywhere in the shell.

The dialogs hold 480 pixels, or 640 for the wide ones, and never more than the window minus 32 pixels.

Under 768 pixels the phone tab bar appears at the bottom, as on every shell page.

## States

- Loading: A PageLoader with the words "Loading the title" covers the page until the title read lands.
- Empty: Does not happen as such. A missing title shows an EmptyState that says "This title is not in your Library" with a Back to the Library button.
- Load failed: A full LoadError shows while no title has loaded. A later failure keeps the page and shows an inline banner.
- Offline: The shell's Reconnecting… pill shows while the stream is away. Live events read the title again, at most once every 250 ms.
- No permission: Every signed-in person may open a title. A signed-out visitor reaches sign-in first.
- Kid account: A Kid who opens a title above their rating gets a 404. The page then shows "This title is not available on this account" with a way back.
- Part off: Does not happen. This screen answers to the title itself, and the frame never hides it.

## Rules

- `?returnTo=` keeps the way back when it points at the Library. With none, the back link goes to the Library of the title's kind.
- Live events re-read the title, debounced to one read every 250 ms.
- Managers read the last 8 history events and 25 releases at a time, with a pager.
- The More menu holds the manager actions. Members see only Report a problem, once the title has a file.
- A show or artist page reads its own parts. This route only hands them the title.

## Keyboard and screen reader

- The breadcrumb in the hero links back to the Library of the title's kind.
- Each dialog names itself with `aria-labelledby`, and its error line carries `role="alert"`.
- The releases search line is a polite live region.

## Change this page

- The page source is [+page.svelte](code/+page.svelte) and [AskedByLine.svelte](code/AskedByLine.svelte).
- The shared title page comes from `#lib/discover`, the show page from `#lib/shows` and the artist page from `#lib/music`.

## More about this page

- The hero and the manager sections keep their own pictures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

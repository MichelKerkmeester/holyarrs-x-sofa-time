---
title: "Person"
description: "Person page of the HolyArrs design system."
route: "/people/[id]"
---

# Person

A person's page: their known-for films, their filmography and their bio. The id is their TMDB person id.

![Person screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/people/[id]` |
| Opens from | Cast circles on a title page, people cards in Search, and the often-works-with circles here. |
| Module | `discover`, the person page |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageLoader`, `LoadError`, `Shelf`, `WideCard`, `SegmentedControl`, `Sheet`, `HeroMotion` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `discover.json` |

## What you can do

The banner reels the known-for stills and plays their trailers muted, one after another.

The photo line names the person, their roles and since when, with a button to the filmography and one to About.

Known for lists the top ten films as a numbered row. Shelves follow for coming soon, in your Library and you asked for.

The filmography switches role (All, Actor, Director) and sort (Oldest first, Newest first, Popular), and groups by decade.

A plus button on a film card adds it or asks for it (`discover.people.add`, `discover.people.askFor`).

## Layout

The page follows the music artist page: a short banner fading into a tinted page, a photo line, a slim bar and numbered lists.

The page takes its colour from the person's photo, and the top bar joins the slim bar as one band.

An About card opens a sheet with the bio, the facts, the awards and a Wikipedia link.

## Window width

Cards size from `--title-item`: about five across on wide screens, two on phones.

Below 768 pixels the banner shrinks to 200 pixels tall, the photo to 112 pixels and the known-for list to one column.

The About sheet's tiles take two columns on phones.

## States

- Loading: `PageLoader` shows "Loading this person" (`discover.people.loadingThisPerson`) and waits up to 600 ms for the wiki facts.
- Empty: a role with no films shows a compact `EmptyState` saying "No movies match this role." (`discover.people.noMoviesMatchThis`).
- Load failed: with nothing read, a full `LoadError` shows. A later failure keeps the page and adds an alert line.
- Offline: the "Reconnecting…" pill shows at the top. The page keeps what it read.
- No permission: any signed-in person may open the page. The plus button follows the add and ask permissions.
- Kid account: no branch in this page reads Kid status. The film cards and their buttons look the same for every account.
- Part off: Movies owns this screen, so the layout shows its part-off note when that part is off.

## Rules

The sort choice is remembered on this device (`holyarrs.people.sort`).

Every credit page is read at once, a hundred at a time.

A member who can ask sees their rolling week's movie asks (`discover.people.movieAsksThisRolling`).

A decade shelf with more than twelve films opens its whole list in a sheet.

## Keyboard and screen reader

The slim bar is hidden and inert until the name scrolls away.

The known-for numbers are hidden from screen readers. The cards carry the names.

The About card is a button that names the person and opens the sheet as a dialog.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `discover.people.*` in `discover.json`.

The filmography helpers are `app/frontend/src/lib/ui/people.ts`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

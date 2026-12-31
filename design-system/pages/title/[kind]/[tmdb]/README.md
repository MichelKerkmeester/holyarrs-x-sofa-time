---
title: "Title"
description: "Title page of the HolyArrs design system."
route: "/title/[kind]/[tmdb]"
---

# Title

The one page for a movie or a show, in the Library or not. The kind and the TMDB id come from the address.

![Title screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/title/[kind]/[tmdb]` |
| Opens from | Title cards everywhere, cast and similar rows, and search results. `/library/[id]` renders the same page. |
| Module | `discover`, the title page |
| Main code | [code/README.md](code/README.md) |
| Parts | `TitleHero`, `TitleTabs`, `TitleLibrary`, `TitleRows`, `Shelf`, `PageLoader`, `LoadError`, `EmptyState` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `discover.json` |

## What you can do

Not in the Library, the hero offers "Add {name} to the library" (`discover.titlePage.addToTheLibrary`) for managers and "Ask for {name}" (`discover.titlePage.askFor`) for members.

In the Library, the same page gains its tabs and its Library tab with the file facts.

A show can still be asked for the seasons it lacks, and a movie for a copy or 4K it lacks.

Follow watches the title, and the more menu holds check releases, hide and the library actions.

## Layout

The hero carries the breadcrumb, the poster and backdrop, the facts line, the age rating and the score.

Under it: the story, the credits, trailers, seasons for a show, cast, similar rows and the About band with scores and facts.

Out links point to TMDB, Trakt, Letterboxd and IMDb.

## Window width

The story and credits sit side by side, and stack below 900 pixels.

The About band's cards take three columns, then one below 900 pixels, and its facts grid drops to two.

Out-link chips grow to 44 pixels tall on touch phones.

## States

- Loading: `PageLoader` shows "Loading the title" (`discover.titlePage.loadingTheTitle`) while the details read.
- Empty: an unknown kind or id shows "We could not find this title" (`discover.titlePage.weCouldNotFind`) with a Search button.
- Load failed: with no details yet, a full `LoadError` carries the reason and a Try again button (`discover.titlePage.couldNotLoadThis`).
- Offline: the "Reconnecting…" pill shows at the top. A partial answer says the metadata server is down and refills when it returns.
- No permission: any signed-in person may open the page. The add and ask buttons follow their permissions.
- Kid account: a 403 answer shows a shield `EmptyState` saying "This title is not available on this account." (`discover.titlePage.thisTitleIsNot`).
- Part off: Media owns this screen, so with all three media parts off the layout shows its part-off note.

## Rules

Old kind words like tv or film are redirected to the one address this page uses.

A live update for the same title keeps the open sheets and the scroll spot.

Back from a person lands where the page was, and the scroll returns as the late rows arrive.

When the poster accent setting is on, the poster colours the buttons and links while the page is open.

## Keyboard and screen reader

The cast shelf's See all opens the whole cast in a sheet.

Separators in the facts line are hidden, so a wrapped line never starts with a lone dot.

Out links open in a new tab, marked with an arrow.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). It renders `TitlePage` from `app/frontend/src/lib/discover/TitlePage.svelte`.

Its words sit under `discover.titlePage.*` in `discover.json`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

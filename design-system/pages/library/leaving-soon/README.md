---
title: "Leaving soon"
description: "Leaving soon page of the HolyArrs design system."
route: "/library/leaving-soon"
---

# Leaving soon

Titles the clean-up rules picked to leave the Library, soonest first. Watch them before they go, or Keep one.

![Leaving soon screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/library/leaving-soon` |
| Opens from | The clock button in the Library toolbar, with the leaving count, and the Clean-up rules page. |
| Module | `mediafiles`, the Library tools |
| Main code | [code/README.md](code/README.md) |
| Parts | `LibraryToolPage`, `PageLoader`, `LoadError`, `EmptyState`, `Poster`, `Button` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `mediafiles.json`, `library.json`, `frame.json` |

## What you can do

The heading reads "Leaving soon" (`mediafiles.cleanup.leavingSoon`), with the number of titles beside it.

Each row names the title, the date it leaves and its size, with the days left at the right edge.

People who may manage users get a Keep button. It takes the title off the list for good, so no rule picks it again.

Everyone else sees the same list without the button, and a note that says what to watch before it goes.

## Layout

The `LibraryToolPage` frame holds the title bar and one sheet of rows.

A note line under the bar reads different words for staff and for everyone else.

Each row has a poster, the title link with its year, the leaving date and size, and the days left. Staff also see why a rule picked the title, and the Keep button.

## Window width

The rows wrap when the width runs out, so the days-left line and the Keep button move under the name.

Below 640 pixels the `LibraryToolPage` title takes its own row and the sheet padding shrinks.

## States

- Loading: `PageLoader` shows the label "Loading…" (`mediafiles.cleanup.loading`).
- Empty: an `EmptyState` with a clock icon says "Nothing is leaving soon" (`mediafiles.cleanup.leavingNone`).
- Load failed: a full `LoadError` block shows the reason with a Try again button that loads the list again.
- Offline: the "Reconnecting…" pill shows at the top. This page has no live reload, so the rows stay as they were read.
- No permission: the layout does not guard this address, so any signed-in person can open it. The Keep button shows only with the users permission.
- Kid account: nothing in this page reads Kid status. The note line and the rows look the same for every account.
- Part off: the media parts own this screen. When Movies, TV shows and Music are all off, the layout shows the part-off note instead.

## Rules

The list comes soonest first, and the days-left line turns to the warn colour at one day or less.

Keep sends the title's id to the server and removes the row at once. A toast says no rule will pick it again.

Each title links to its page in the Library, so you can look at it before it goes.

## Keyboard and screen reader

The title links are ordinary links, and the Keep button is an ordinary button with the word "Keep" (`mediafiles.cleanup.keep`).

The result of a Keep arrives as a toast, and a failed Keep arrives as a fail toast with the reason.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `mediafiles.cleanup.*` in `mediafiles.json`.

The rules that pick these titles are edited on the Clean-up rules page under Settings.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

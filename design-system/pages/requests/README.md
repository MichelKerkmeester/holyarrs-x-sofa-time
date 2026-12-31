---
title: "Requests"
description: "Requests page of the HolyArrs design system."
route: "/requests"
---

# Requests

Where people ask for titles and approvers answer them. The menu row reads "Requests" (`frame.nav.requests`).

![Requests screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/requests` |
| Opens from | The Requests row in the side menu, with a badge for waiting or unread asks. |
| Module | `requests`, the ask board |
| Main code | [code/README.md](code/README.md) |
| Parts | `RequestsBoard`, `PageLoader`, `LoadError`, `EmptyState`, `Sheet`, `Menu`, `QuickAsk` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `requests.json` |

## What you can do

Members see their own asks as cards and can take one back. Approvers see every ask and answer them.

A member's top row holds ask buttons: "Request a movie" (`requests.page.askMovie`), "Request a show" and "Ask for music". Each opens Search.

Approvers get three tabs and members five, each with its count. Kind chips appear when more than one kind is listed.

An approver ticks cards and approves or declines them in bulk. Declining opens a sheet with an optional reason and quick reason chips.

## Layout

The sr-only heading reads "Requests" (`requests.board.requests`). A reports link sits above the list for people who manage the Library.

Members get glass cards over the title's wide art, with a status chip, the asked-for line and who asked.

Approvers get the `RequestsBoard` cards with their own toolbar, tabs and bulk bar.

Sheets hold the decline, take-back, approve-all and remove confirmations.

## Window width

Below 768 pixels one Ask button replaces the three kind buttons, and the cards take one per row.

Between 560 and 768 pixels the cards take two columns. The tabs swipe sideways.

## States

- Loading: `PageLoader` shows "Loading your requests…" (`requests.page.loading`) over the list area.
- Empty: a wish `EmptyState` says "No requests yet" (`requests.page.emptyTitle`). Its text depends on the ask permission, and approvers see their own line (`requests.page.emptyOwner`).
- Load failed: with no asks read, a full `LoadError` carries "Couldn't load your requests." (`requests.page.loadFailed`) and a Try again button. A failed background refresh keeps the list and toasts once (`requests.page.refreshFailed`).
- Offline: the "Reconnecting…" pill shows at the top. The list keeps what it read and re-reads on live events.
- No permission: the layout sends anyone without the wishlist permission to Home before this page draws.
- Kid account: a kid account holds the ask permission, so it gets the member view with its own cards.
- Part off: the wishlist part owns this screen. When it is off, the layout shows the part-off note instead.

## Rules

A decision waits 6 seconds before it sends. The toast's Undo cancels it, and leaving the page sends what still waits.

`?ask=<id>` opens a member's card ringed and scrolled to the centre.

With no filter on, the tab counts come from the server totals.

Asks of one title are decided together, in order, under one Undo.

## Keyboard and screen reader

The tabs are buttons with `aria-pressed`, and each count sits inside its tab.

The card list carries the label "Requests" (`requests.board.requests`).

A new ask wears a "New" mark (`requests.board.new`) until its alerts are read.

The whole card art opens the title page once the title is in the Library.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). Its words sit under `requests.page.*` and `requests.board.*` in `requests.json`.

The approver cards are `RequestsBoard` in `app/frontend/src/lib/requests/`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

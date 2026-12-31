---
title: "Reports"
description: "Reports page of the HolyArrs design system."
route: "/requests/reports"
---

# Reports

Problems people report with titles, and the answers to them. Managers see every report. Everyone else sees their own.

![Reports screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/requests/reports` |
| Opens from | The Reports link on the Requests page for managers, and the Your reports button for members who sent one. |
| Module | `requests`, the report list |
| Main code | [code/README.md](code/README.md) |
| Parts | `ReportsList`, `Sheet`, `LoadError`, `Avatar`, `Button` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `requests.json` |

## What you can do

A report names a title and a problem kind, with an optional note. People file one from the title page.

Managers answer with "Mark fixed" (`requests.reports.markFixed`) and an optional reply, or start a "Better copy" search (`requests.reports.betterCopy`).

The heading reads "Reports" (`requests.reports.title`) for managers and "Your reports" (`requests.reports.titleMine`) for everyone else.

## Layout

One toolbar holds the heading, the filter tabs with counts and a way back to Requests for managers.

Cards show the title's wide art, the problem tag, the title and its facts. A glass panel holds who reported and the note.

The whole card opens a window that reads like a short conversation, with the reply inside.

## Window width

Below 768 pixels the toolbar stacks, the tabs take the full width and the cards take two columns.

The card buttons show icons only on phones, with their full names kept for screen readers.

## States

- Loading: three ghost cards pulse while the list reads.
- Empty: a calm block answers per filter. Managers see "No open reports" (`requests.reports.calm.noOpen`), members "No reports yet" (`requests.reports.calm.none`).
- Load failed: a `LoadError` with a Try again button shows. Cards already read stay when some loaded.
- Offline: the "Reconnecting…" pill shows at the top. The list keeps what it read.
- No permission: the layout sends anyone without the wishlist permission to Home before this page draws.
- Kid account: no branch reads Kid status. The server answers each person with their own reports only.
- Part off: the Core part owns this screen and is never off.

## Rules

Managers start on the Open filter. Everyone else starts on All, so a fixed report stays in sight.

`?show=` keeps the filter in the address and replaces it, so Back does not walk the filters.

A report marked fixed holds its Fixed beat for about a second before it leaves the Open tab.

Better copy starts a search for the title. The card says "Searching" (`requests.reports.searching`) and a toast gives the outcome.

## Keyboard and screen reader

The whole card is a button that opens the report window, named with the title (`requests.reports.openReport`).

The window is a `Sheet` dialog. The reply box takes focus when answering.

Quick replies are toggle buttons with `aria-pressed`.

## Change this page

The page source is [code/+page.svelte](code/+page.svelte). It renders `ReportsList` from `app/frontend/src/lib/requests/ReportsList.svelte`.

Its words sit under `requests.reports.*` in `requests.json`.

## More about this page

- [Desktop light](screenshots/desktop-light.png) and [desktop dark](screenshots/desktop-dark.png)
- [Phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png)
- [All pictures of this page](screenshots/README.md)

---
title: "Calendar"
description: "Dates of movies, shows and music day by day, with follows, filters and a small month."
route: "/calendar"
---

# Calendar

Calendar lists the dates of movies, TV shows and music, day by day. It reaches a year back and a year ahead.

![Calendar screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | `/calendar` |
| Opens from | The Calendar row in the Your stuff group of the side menu. A `?month=YYYY-MM` link opens one shared month. |
| Module | Route `calendar`, with parts from `#lib/discover` |
| Main code | [code/README.md](code/README.md) |
| Parts | `PageHeader`, `SegmentedControl`, `Popover`, `Sheet`, `MiniMonth`, `ComingSoon`, `CalListRows`, `EmptyState`, `LoadError` |
| Pictures | [screenshots/README.md](screenshots/README.md) |
| Words | `discover.json`, `frame.json`, `ui.json` |

## What you can do

- See the dates of movies, TV shows and music day by day, a year back and a year ahead.
- Switch between Cards, with big pictures, and List, with compact rows.
- Choose which dates show: My follows, Everyone's follows, the Whole Library, or dates kept up to date.
- Filter by kind: All, Movies, TV shows and Music. Music shows only while that part is on.
- Pick which date of a movie shows: in cinemas, digital or physical.
- Follow or unfollow a title from its row, with a toast that names it.
- Search every missing date of the week in view, as a manager.

## Layout

The page heading "Calendar" stands at the top. On wide screens it stays only for screen readers, and the week in view becomes the visible heading.

A controls row holds the week arrows, the kind switch, the Which dates menu and the Cards or List switch.

Once the controls scroll away, a slim bar sticks under the top bar and repeats them. A red Today button appears once today has left the screen.

The days fill the main area. A small month panel sticks to the side on wide screens. Reaching the end loads six more weeks, up to a year ahead.

On phones, Pick a day and Which dates open as bottom sheets.

## Window width

The shell works in three widths: phone under 768, tablet to 1119, desktop from 1120 pixels.

Under 1024 pixels the small month leaves the side and opens as a sheet. The phone controls show and the wide ones hide.

Between 768 and 1440 pixels the Which dates menu keeps only its icon. Between 768 and 1200 the Cards or List switch becomes an icon button too.

Under 640 pixels the week arrows take a full row and the kind switch stretches wide. Under 420 pixels Today keeps only its icon.

In the slim bar the view switch leaves up to 1320 pixels, and the kind picker leaves up to 1140.

## States

- Loading: Three placeholder day rows show at the real row size. The block is busy and labelled "Loading the calendar" (`discover.calendar.loadingTheCalendar`).
- Empty: With no dates in the Library, an EmptyState says "Nothing coming up" with an Add media button. Filters that hide every date offer "Show the Whole Library".
- Load failed: A full LoadError block appears while no dates have loaded. It says "Calendar could not be loaded" and offers Try again. Dates already shown keep an inline banner.
- Offline: The shell shows a Reconnecting… pill while the live stream is away. The page reads again on live title and resync events, so it fills in when the server returns.
- No permission: Every signed-in person may open the calendar. A signed-out visitor goes to sign-in first and comes back here after.
- Kid account: A Kid sees the Calendar row and may open the page. The search-missing button stays hidden for a Kid, even with `manage_library`.
- Part off: The screen belongs to the Media part, named "Movies, TV shows and Music". When movies, shows and music are all off, the frame shows "This part is off" instead.

## Rules

- The first read covers a year back to six weeks ahead. Scrolling near the end loads six more weeks, and both ends stop a year from today.
- The address keeps the view (`?view=cards` or `?view=list`), the month (`?month=YYYY-MM`), the kind (`?titles=`) and the movie date (`?date=`). Old layout parameters are removed.
- A filter change keeps the day in view. The page never jumps back to today.
- Following a title from its row updates that row in place and shows a toast. In My follows the row then leaves the list.
- The search-missing button shows only to a manager who is not a Kid. It appears only when the week in view has missing dates that already aired.
- Picking Music while the music part is off falls back to All.
- The small month can be hidden on wide screens. The choice is kept in this browser.

## Keyboard and screen reader

- The week heading is an h2 with a polite live region, so a change of week is announced.
- The Which dates list is a radiogroup. Each choice is a radio that carries its count of dates in view.
- The slim bar is inert while hidden, and so is the side month when it is hidden.
- The Today button carries the label "Back to today". The month toggle says "Hide month" or "Show month".
- The frame keys work here too. Ctrl K or / opens Search.

## Change this page

- The page source is [+page.svelte](code/+page.svelte). The code folder links to the real route file.
- Scroll placement, the small month and the day rows live in `#lib/discover`, next to the route.

## More about this page

- Three more captures: [desktop dark](screenshots/desktop-dark.png), [phone light](screenshots/phone-light.png) and [phone dark](screenshots/phone-dark.png).

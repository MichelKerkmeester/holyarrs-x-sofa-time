## 6. Calendar with download status
Month, Cards and List views where every date says whether it downloads by itself or waits for you to press Download.

### Month
Five dates download by themselves and one waits for you.

[screen shots/calendar-d.jpg: Desktop. Month. Five dates download by themselves and one waits for you.]

[screen shots/cal-month-p.jpg: Phone. Month. Five dates download by themselves and one waits for you.]

### List
Each row says what will happen, or offers Download.

[screen shots/cal-list-d.jpg: Desktop. List. Each row says what will happen, or offers Download.]

[screen shots/calendar-p1.jpg: Phone. List. Each row says what will happen, or offers Download.]

### Cards
The same dates as posters.

[screen shots/cal-cards-d.jpg: Desktop. Cards. The same dates as posters.]

[screen shots/calendar-p2.jpg: Phone. Cards. The same dates as posters.]

### Feature idea
Every date says in words what HolyArrs will do. It downloads the episode by itself, or it waits for you to press Download. Month, Cards and List show the same dates on desktop and phone.

### Rationale

#### What I use in Sofa Time
The calendar shows me what is coming, as a list or as posters. It tells me when something airs, and there it stops.

#### What HolyArrs 1.4.12 has
The calendar is already good. It has Cards and List views, follow filters and a status dot on every entry. But the meaning of the dot is only in a tooltip and in screen reader text, so an episode that downloads by itself looks almost the same as one that never will. Words and a Download button would remove the guessing.

### Implementation suggestion Medium build
Smallest useful version. Replace the dot tooltip on List rows with a short visible line of words from the itemDot values that already exist, and add Download to rows marked missing or not kept.

#### What to build
Show the itemDot value as a visible line of words on every entry: coming up and kept reads Downloads by itself when it airs, not kept reads Not kept up to date next to a Download button, missing reads Missing next to Download, getting shows progress.

Add 'month' to CalendarView beside 'cards' and 'list', built on MiniMonth's day math, with the existing list rows as an agenda next to it on wide screens.

Download on an entry reuses POST /api/v1/titles/{id}/search with searchBody(). A quieter Keep up to date button could call PUT /api/v1/titles/{id} with keep_up_to_date.

For movies, put the release gate (titles.release_gate) into words, for example Downloads by itself when out at home.

A small count above the agenda of dates that download by themselves and dates that wait for a press, from the same itemDot values.

Update docs/discover/calendar.md for the new words and the Month view.

#### What to watch out for
Search and keep up to date need Manage library. Members should see Ask or only the words, never a Download that fails.

Personal view members see only their follows and shows watched in the past year. With watch history off, only follows remain.

Kid limits already filter the dates. The month grid must use the same filtered list, and so must the calendar feed.

Downloads by itself promises a search, not a file: results depend on indexers and the search schedule in sources. How soon after air time a search runs was not checked.

Followed shows not in the Library (tmdb_follows) have no Slot, so they cannot download by themselves and need an Add or Ask action instead.

On a page in another language, episode names wait up to 2 seconds for translations. A month grid that loads more dates should not wait longer.

Existing code to reuse (10 files)
Calendar handler, follows, personal view and kid filteringapp/backend/internal/discover/calendar.go

CalendarEntry with State and KeepUpToDate per dateapp/backend/internal/library/calendar.go

itemDot, canSearch, missingToSearch, searchBodyapp/frontend/src/lib/discover/calendar.ts

List rows that already name each dot for screen readersapp/frontend/src/lib/discover/CalListRows.svelte

Small month picker with the day math a Month view needsapp/frontend/src/lib/discover/MiniMonth.svelte

Calendar page with the Cards and List switchapp/frontend/src/routes/calendar/+page.svelte

Dates of followed shows not in the Library yetapp/backend/internal/discover/calendar_waiting.go

Scheduled show search over kept episodes once airedapp/backend/internal/sources/search_shows.go

Title edit with keep_up_to_date (PUT /api/v1/titles/{id})app/backend/internal/library/edit.go

User docs for the Calendardocs/discover/calendar.md

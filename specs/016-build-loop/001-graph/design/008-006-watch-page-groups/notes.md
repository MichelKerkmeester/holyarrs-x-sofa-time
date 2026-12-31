# 008-006 Watch page groups

Screens: watch-grid (the hero and the two groups on desktop, the flat grid with View all on a phone), watch-list (the hero over the flat list), up-next (the full page), filter-open (the popover on desktop, the sheet on a phone), days-saved (the owner saves 7 days and the groups regroup), member-days (the read-only line), search-none (no match).

Parts: the real /watch page of phases 003 and 004, PageHeader, Menu, SegmentedControl, Popover, Sheet, FilterChips, SettingPick, Field, Button, IconButton, Poster, ProgressBar, PosterCell, EmptyState, LoadError, Skeleton. New: UpNextHero, UpNextFilter, SplitDaysControl, the /watch/up-next page and the splitWatch, parseSplitDays and filterShows helpers.

- The data is phase 003's own, unchanged. With 30 days the recent group holds Only Murders, Squid Game, Below Deck and It's Florida, Man; the away group holds Home Town, Expedition Unknown and P-Valley.
- The hero is the newest last watched (Only Murders) and stays in its group. It stands from 768 px up in both views; the groups show only in the desktop grid. The list and the phone page stay flat.
- The hero stands directly under the page title and above the Up next heading. The spec does not name its place, so this follows the concept shot.
- The poster cards follow the Library grid: the poster fills the card with no frame and all words stand below it.
- On a phone the Up next page keeps the normal header. The title stands on one line and the sort button sits in its own row under it.
- The hero's "+n left" counts episodes after the next one, as the rows do, so every picture agrees.
- The heading links to /watch/up-next. Below 768 px a View all (n) link stands beside it.
- The search field stands in the desktop controls row and fixed above the tab bar on a phone. The spec names the field for phones; the plan's search sentence is not phone-scoped, so desktop gets it too.
- Phone groups stand open with a fold button on each heading. A search or filter opens every group, so no match hides in a folded one.
- The split days control stands in the Filter popover on desktop and in the phone "…" sheet. The owner gets the input and Save; others get the read-only line. Save sends PUT /api/v1/settings/up-next and regroups at once.
- In the filter popover and sheet the choices start at the left under their label, as the genre pick does.
- The hero's backdrop fallback (a metadata read when a show has no backdrop) is not drawn: every show in this data carries a backdrop.
- Not drawn: the invalid input message, the failed save and the one-day read-only wording. No honest state of this data reaches them.

All 28 pictures reviewed at full size. Nothing wrong left in them.

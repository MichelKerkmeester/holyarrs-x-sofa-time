# 013/012 My TV shows page

/profile/shows lists every show in four groups with filter chips and a sort menu.
The choice stays in the address. The page builds on 003, 005, 006 and 011.

- filled: the whole page. Chips with counts, the sort button on the title line, every section.
- sortmenu: the sort menu open, the chosen sort marked.
- viewall: the My TV shows section of /profile with its View all (7) link.
- loading: first load, poster skeletons, no counts and no chips.
- error: the read failed, LoadError with retry.
- empty: no show, no sort button, the empty state with a link to the Library.
- emptygroup: a chosen chip with no show says so.
- ask: a member who may only ask, Download on Dark opens the ask sheet.
- kid: a Kid sees one waiting show with no air date.

New parts: ProfileShowsPage, the tile layout of ProfileShowCard, profile-shows-view.ts, the View all link of ProfileShows. Reused: PageHeader, FilterChips, Menu, PosterCard, ProgressBar, ProfileDownload, QuickAsk, EmptyState, LoadError, Skeleton.

Choices the spec leaves open:
- The sort button stays on the title line in every state and leaves out when no show exists.
- The /profile page of viewall draws as 011 repairs it: cover, equal cards, share icon, shelves on one line.
- On a phone the chips scroll sideways in their own row, as the plan says.
- Air dates read in the app's own order, Dec 29, not the spec example's 25 Dec.
- The Download pill keeps the look of 006, secondary and small.
- The Kid reuses Maya's profile with the rating limit, as in 011.

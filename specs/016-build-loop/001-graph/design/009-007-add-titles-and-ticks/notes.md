# 009-007 Add titles and ticks

What the person can do:
- List page: see the hero, sort rows, tick or untick a title, open the "..." menu, add titles.
- Add page: search titles, add one, see Added, leave with Done.
- Overlays: the menu, the untick question, tick toasts, the gone list toast.

Parts: real Button, IconButton, Icon, Badge, ProgressBar, Menu, Sheet, EmptyState, LoadError, toasts, ask.
New parts built from them: ListHero, ListRow, PlayTick, ListSummaryRow, AddTitlesView, TitleSearchField, NewListSheet, the /lists pages.

Choices the spec leaves open:
- The count row sits under the hero on desktop. The concept put it inside the hero.
- Crumbs show two levels, so the add page reads "Rainy Sundays › Add titles".
- The untick body rides in the same ask message after a line break.
- Rename and Delete list do nothing yet. 008 gives them sheets.
- Kid ratings are made up. Only The King stays under the limit.
- "In cinemas" and "Not out yet" are not drawn here. 010 owns those words.
- The phone tab bar is the real current one. Watch and Lists tabs come in 013 and 011.
- Tick toasts use the long form on desktop and the short form on phone, per spec.
- The 007 dropdown becomes a sheet in 008, per spec.
- A mockup tick writes one answered call. The real build routes through feature 1 helpers.

All 56 pictures were looked at full size. Nothing was cut, overlapping or unreadable.

# Year and past cards (014/007)

The month page keeps its grid and panel. Earlier lines stand in the panel, the Wrapped row and six tiles below. The phase 004 Open button is gone. A row card opens its Wrapped view.
Parts: MonthGrid, panel, WrappedCard, WrappedActions, Skeleton, LoadError, Icon, status chip.
New: wrapped.svelte.ts, WrappedRow, EarlierMonths, ProfileTiles, icons question, trophy.

Screens: filled (month, lines, row top), row (New mark, locked year, tiles), loading (skeletons, tiles keep counts), error (retry in the row's place), none (first Wrapped line, 0 h watch time), january (December New, ended year open with New, no locked new year), year-view (five pages, Share and Save wrapped-2026.png), kid (own row, no stored month, year locked).

Choices the spec leaves open:
- No finished month and no year reads as no plays at all. The other reading shows the locked year alone.
- Lines draw only once the wrapped read answered, so loading and error have none.
- The year line totals the shown month's year, running month included.
- Cards use the app's grounds, not the concept's dark art cards.
- The Wrapped views copy the one form of phase 004: the whole height and the stronger fade under the small words. The red card words (Monthly, New) sit on a fade of the card colour, so they read on the art.
- Card art loads eager so the picture tool settles. The plan asks lazy in the app.
- Desktop shows two months and the year card whole, as the spec writes.
- The Rating history sheet (012/005) and phone profile block (013) do not exist, so those plan states are not drawn. The tile waits for its handler.

All 32 pictures viewed full size again after the repair. The translucent top bar ghosts scrolled content on phone pictures. That is the app's own bar.

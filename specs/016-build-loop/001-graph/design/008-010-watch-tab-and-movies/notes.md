# Watch tab and movies (008/010)
One Watch page for the whole feature on the approved 008-011 base. Margins, rows and header stay as there.

## Screens
- header-buttons. Desktop hero: Download seasons 4 to 6, Check releases, tick, 1 list, heart. Phone shows both section headings.
- movies-panel. Movies to watch panel on desktop, Movies row on phone. Six Watchlist movies with year, state word or Download, and See all 6.
- phone-folded and movies-folded. A phone heading folds its block. The other section and the Downloading panel stay.
- movies-request. Member demo.member sees Request instead of Download and no header download buttons.
- movies-empty. A Watchlist with shows only hides the panel and the Movies heading.
- no-shows. No show is up next. The empty state shows and Movies still shows.
- list-search. Up next search typed Rainy Sundays leaves only the shows on that list.

## Parts
New: MoviesToWatch.svelte (panel and phone row), watch-movies.ts, UpNextHeroActions.svelte, title-download-words.ts. Drawn small from phases not in this clone: DownloadingPanel (007) and the list filter in UpNextFilter (006). Existing: UpNextHero, UpNextRow, PosterCell, Button, Poster, PageHeader, EmptyState, TitleListButton, TitleFavouriteButton.

## Choices the spec leaves open
- Hero buttons wrap to two rows at the base 560px width. One row put the dots menu over bright artwork where it lost contrast.
- The lists button keeps feature 2's pill with the caption "1 list". The concept draws a round bookmark. The year line comes from the item's release_date because briefs carry no year.
- On server is a plain muted word, not the concept's green check. It matches the real Up next row.
- The phone row shows exactly two posters and scrolls sideways. A peeking third cell cut the word Download.
- The sheet after a movie Download is not drawn. Feature 2 phase 003 owns it. A press marks the row sent locally. Kid is not drawn either. It reads like the member. Loading and error are not drawn.
- A dropped movie is filtered out (REQ-012) but not drawn. Folds are not saved. The Downloading panel stays when TV shows folds.
- Header buttons are desktop only because the hero shows from 768px up. The member state reuses the same Up next answer so the pictures tell one story.
- UpNextFilter gained an onopen prop so the list read stays lazy. The phone page ends with a space the height of the tab bar so the last row never hides behind it.

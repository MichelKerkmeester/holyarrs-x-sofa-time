# 008-007 Download ask and panel

Screens: watch-list (Download on every row, the panel beside the list on desktop and below it on a phone), watch-grid (Download on the hero and under every card), up-next (the bulk banner, Download under the desktop cards, words only on a phone), downloading (the moment after a press), member-list and member-grid (Ask instead of Download, no panel), member-asked (the pressed button reads Asked with a tick), member-up-next (Ask under the desktop cards, no banner).

Parts: the real /watch and /watch/up-next pages of phases 003 to 006, UpNextHero, UpNextRow, PosterCell, Button, Poster, ProgressBar, Icon, PageHeader. New: DownloadingPanel, the action props on UpNextRow, PosterCell and UpNextHero, the bulk banner, and the askBody, inProgressDownloads and missingNextEpisodes helpers.

- Download shows for manage_library and not a Kid and sends POST /api/v1/titles/{id}/search with {item_id}. Ask shows for ask without manage_library, only when the next episode is not kept up to date. It reads GET /api/v1/titles/{id} and sends POST /api/v1/asks with the playTarget id rule, so Only Murders asks as tmdb:800004.
- Every next episode here is wanted and not kept, so both actions show on their own side and the banner counts all seven, with "and" before the last name on desktop and commas on a phone.
- The panel reads the demo server's own downloads answer, one moving row (Squid Game season 1), and hides when no row matches, as the member pictures show. The list then takes the full width on desktop, with no empty column beside it.
- The downloading state adds one invented row, Only Murders S6E4 at 25%, the direct result of its Download press. The header then reads "Season 6 downloading 25%" under the server line "S6 E4: Downloading". The spec asks for the line through the status snippet, so both lines stand.
- The helper is named missingNextEpisodes because lib/mediafiles/library.ts already exports missingEpisodes.
- Not drawn: "Downloads by itself" (no next episode here is kept up to date), the Searching word (the page reloads right after a press), the failed and needs a decision words (no next episode carries them), and the one-episode banner wording (no honest state has one missing episode).
- The panel carries one Open Downloads link at its foot, not one per row.
- A Kid account is not drawn separately. The Kid filter runs on the server, and a Kid sees Ask like the member and never Download.
- On a phone the grid card buttons drop their icon so the word fits the narrow column.
- The poster cards follow the Library grid, as in phase 006: the poster fills the card with no frame and all words stand below it.
- The hero stands directly under the page title and above the Up next heading, as in phase 006.
- The Up next page keeps the phase 006 phone header: the title on one line and the sort button in its own row under it.

All 32 pictures reviewed at full size. Nothing wrong left in them.

# Lists page shelves (009/011)

The page is /lists. It shows the own Watchlist as a TV shows shelf and a Movies shelf, then the personal lists as one featured card and side cards.
The person can sort a shelf, download or request what is missing, open a title or a list, switch Rows and Covers, fold a section on the phone and start a new list.
States: filled. personal, the page scrolled to the lists. covers, two wide tiles for the Watchlist kinds and one tile per list.
kind-empty, the Watchlist holds shows only. A kind without items has no shelf. watchlist-empty, "Nothing on your Watchlist yet".
loading, a placeholder per part. error, the Watchlist read failed with its own Try again while the rest of the page draws.
sort-menu, the menu open on the page. folded, both sections folded. The fold is phone only, so the desktop pictures show the open page.
history-off, the note under the Watchlist header. kid, demo.member with a PG limit, own lists only, no shared lists, Request instead of Download. The kid Watchlist holds movies only because the catalog has no show ratings.
Parts in use: PageHeader, SegmentedControl, Button, IconButton, Shelf, PosterCard, Menu, Badge, ProgressBar, EmptyState, Skeleton, LoadError, Sheet.
New parts: ListSection, ListCover, ListCard, WatchlistShelves, FeaturedList, NewListSheet and the /lists page itself.

Choices the spec leaves open:
- Shelf tools sit on their own row under the title. The concept draws them on one row.
- A tile shows the name and a caption line. The concept draws the caption only.
- No lock icon exists, so Private uses eyeOff and Shared uses people.
- The watched mark reuses the owned mark of PosterCard with the label Watched.
- Posters resolve through the metadata answer of each title. The brief artwork answer is empty on the demo server.
- The featured card is always an own list and opens on List order so a watched check mark shows. Not watched first is one press away.
- Shows sort by last watched then list order. Movies sort by release date, newest first.
- The history-off note sits under the Watchlist header. A covers tile names the next title of the shelf sort.
- 4 lists counts every card, the shared Watchlist included. loadFailed carries a period so the inline banner reads as two sentences.
- The kind chip belongs to the list page, which is not in the mockup list of this plan. NewListSheet and ListDownload stand in the src but no picture draws them.

All 44 pictures were looked at full size. Nothing is cut, nothing overlaps, every poster is there, both themes read well and phone targets are at least 44 px. No fault is left open.

# 008-004 Poster grid view

Screens: grid (seven shows as poster cards, the switch on Posters), list (the same page with the switch on List), grid-picked (the switch pressed in the page, the grid appears and the pick saves), grid-loading (skeleton cards), grid-empty, grid-error.

Parts: the real /watch page of phase 003 with its rows, PageHeader, Menu, SegmentedControl, IconButton, Poster, ProgressBar, Button, EmptyState, LoadError, Skeleton. New: PosterCell, the view switch and the watch-view view helpers. The switch is a SegmentedControl beside the sort pill from 768 px up and one IconButton on a phone.

- The data is phase 003's own, unchanged: the same seven shows, the same counts, the same real posters as protocol-relative addresses. Every picture of the feature tells one story.
- The grid card follows the Library poster grid: the poster fills the card with no frame and every word stands below the poster. It carries a progress line on the poster's bottom edge, the name, the next episode code with "+n left", the aired count with a bar and the server state word. Below 768 px it keeps only the poster, its line and the short code, so a phone row of three stays readable.
- The card is one link and one tab stop. Its aria label carries the name, code and left count that the phone card hides.
- The pick saves to the account as watch.view through views.set (PUT /api/v1/my/views). The address wins (?view=grid), then the saved pick, then the list. The list stays the default.
- The loading skeletons follow the view: poster cards in the grid, rows in the list.
- No Download or Ask on the cards yet. Phase 007 owns those actions. The rows keep phase 003's Download button.
- The empty and error states are phase 003's own parts, so they read the same in both views.

All 24 pictures reviewed at full size. Nothing wrong left in them.

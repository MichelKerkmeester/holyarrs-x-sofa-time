# Sharing, order and covers of lists

What the person can do:
- Lists page: switch Rows and Covers (saved per person), open a list, start a New list with Who can see it.
- List page: open the "..." sheet, share with picked adults, change the cover, edit the order.
- Edit order page: drag rows by the handle, remove a title with Undo, leave with Done.
- A Kid sees no Sharing entry and no Who can see it.

Parts: real Sheet, Button, IconButton, Icon, Badge, Avatar, ProgressBar, SegmentedControl, Field, PageHeader, PageLoader, EmptyState, LoadError, toasts. New parts built from them: ListCard, ListCover, ListSection, ListMenu, ShareSheet, CoverSheet, EditOrder, the sharing group in NewListSheet, the order page.

Choices the spec leaves open:
- The Covers grid is 3 across on desktop and 2 on phone. The Watchlist card takes one cell.
- An empty list tile shows its title count instead of a watched line and no bar.
- lists-cover-missing draws the page after the own cover of Sci-fi night was removed. Its tile keeps the plain placeholder. The real build falls back to the first item's backdrop, which this mockup does not answer.
- The switches of New list and Sharing are red when on, as every switch of the app is.
- The Private and Shared badges are text only. The real Badge has no icon and the icon set has no lock.
- lists-new draws Shared chosen with the picker open. The concept draws Private chosen. Private stays the default.
- The By line shows on the own shared list too, as the concept draws it.
- A removed title keeps its place for Undo during this page visit.
- Rename and Delete list still do nothing here.
- Posters are plain img tags. The real Poster part refuses the demo server's http addresses.
- The 007 dropdown menu became the sheet this phase asks for.
- One mockup save sends one answered call. The real build uses the real routes.

Picture check: all 68 pictures looked at full size after the repair round. Nothing unrepairable is left.

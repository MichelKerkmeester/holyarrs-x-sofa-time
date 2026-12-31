# Dropped and rewatched shows (phase 008/011)

Screens: the Watch page and the Up next page, with the drops and rewatches on top of the tick mockup of this feature.

What the person can do:
- Open the dots menu on a row, a card or the header and choose Drop show. The row leaves at once and a toast offers Undo.
- Follow the Dropped (1) link below the list on /watch to the Dropped section on /watch/up-next.
- Bring a dropped show back. It returns to Up next and a toast offers Undo.
- See a finished show they watch again, labelled Watching again on the row, the card and the header.

Parts: Menu, Button, Poster, ArtPlaceholder, Skeleton, LoadError, PageHeader, IconButton, SegmentedControl, ProgressBar, toasts. New parts: DropMenu.svelte, DroppedShows.svelte, dropped.ts. Changed: UpNextRow, PosterCell, UpNextHero, both pages, watch-view.ts, watch.json.

Choices the spec leaves open:
- Drop show carries the app's eyeOff icon, so the label keeps the icon column of the menu.
- The menu stands after the tick on a row, at the end of the name line on a card (never inside the link), and after the tick in the header.
- A phone card shows its name line once more, so the menu has its place. Phase 004 drew phone cards without names, and the plan says the phone card keeps the menu. The name and episode lines sit together and the menu centers on them. Its touch area stays 44 px.
- Watching again is its own muted line under the episode code on rows. On a card it wraps below the name and episode lines, at the full card width. In the header it replaces the Up next for you label.
- The phone has no header (phase 006 shows it from 768 px up), so the phone picture of hero-menu opens the same menu on the show's row.
- The /watch/up-next page is drawn small: no filter, search field or days control of phase 006, and its cards carry no tick. The Dropped section is what this phase adds there.
- The plan asks for the Dropped section empty too. The spec shows no section when nothing is dropped, so no empty section is drawn.
- A Kid sees the same menus. The server leaves out titles they may not see, so no picture differs.
- A dropped title outside the Library would read its name and poster from metadata. The drawn drop is in the Library.

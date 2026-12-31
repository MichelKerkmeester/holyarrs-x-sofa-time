Screens, named as the pictures:
- movie: Blade Runner 2049 opens with 2 lists, a filled bookmark, On your Watchlist and the open heart.
- picker: the person opens Your lists. Desktop has a popover. The phone has a sheet with poster, X and Done.
- picker-tick: the person ticks Weekend films. The row reads 10, just added, the pill reads 3 lists and Undo shows.
- watched: Dune opens the picker with a play. Watchlist is unticked and disabled. Sci-fi night still counts. The heart is red.
- mark-toast: the person marks Blade Runner watched. The toast names the Watchlist and offers Undo. The pill drops to 1 list.
- heart: the person presses the heart. It fills red and exposes aria-pressed. No toast shows.
- show: Only Murders shows 13 of 55 watched and 22 of 55 on the server. Drop show is quiet and last after More.
- show-dropped: Dropped Dec 20, 2026 and Bring back stand above the main action. The progress panel keeps the show width.

Parts: TitleListButton, TitleFavouriteButton and TitleDropped are new. They use ActionButton, Popover, Sheet, Button, Icon and app tokens.
TitlePage wires them into the real hero. The watched button shares its fully-watched rule. TitleMovieFacts fills Your lists from the same names.
The title-marks, favourites and dropped stores stand in for the features that own those routes. Icon gains bookmark and a filled prop.

Choices the spec leaves open:
- A row is one button, so its tick box is a span built like KeepTick.
- A watched title keeps its stored Watchlist item. Only the count, the row and the words change.
- The review puts Drop show after More as a frameless quiet button. This overrides the spec's older place.
- The Dropped date line keeps its place above the main action.
- The desktop row uses the full art width. A wrapped divider hides. The order is bell, then More everywhere.
- List sizes load when the picker opens. A tick updates the row and the pill at once.
- Loading skeletons and the retry line are not drawn. They are P1.

All 32 pictures were checked at full size. Nothing is cut, nothing overlaps, text reads in both themes.

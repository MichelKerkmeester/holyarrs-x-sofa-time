# Watched progress and episode ticks

The show page carries a progress card on the hero art: top right of the art on desktop, as phase 009 draws it, above the
buttons on a phone. It reads Watched 13 of 55 with Next S2 E4, then On your server 22 of 55 with Season 3 62%.

- show: both parts of the card. show-seasons: the heading reads Next up S2 E4 at both widths, and the Season 2 card
  adds next up E4 to its date line.
- show-open-2: a row reads its air date, then On server with the watched day after it. The next row carries a Next up
  chip by its name.
- show-full: all 55 aired watched, a full bar with its check, no next line. show-none: nothing watched, the server
  part alone. show-unowned: Andor, not in the Library, no card.

Parts: the card is new (TitleProgress, TitleWatchedProgress, TitleServerProgress) with the app's own ProgressBar. The
circles stay the phase 004 stand-in. SeasonCard, SeasonFolds and EpisodeList take the new words, chip and day. The card
mounts inside the billboard through a new overlay slot that TitleHero forwards as artOverlay, a change to the shared
Billboard and TitleHero, so it rises with the hero while a popover is open and stays under the panels. A changed
ToastList copy moves desktop toasts to the top centre on card pages, though no state here shows one.

Choices: a segment is full only when every aired episode of its season is on the server, so Season 6 stays empty with 2
of 5. Downloading stays amber, a still cannot move. The aired line of the heading shows only when no next is left. Phone
rows give the meta the full width, the chip behind the name or at the left edge when it wraps. One instance per width,
both reading one stand-in store. Feature 1 is not here: a stand-in over GET /api/v1/my/watched/show/800004, a failed
read looking like nothing watched.


# Tick moves row (phase 008/009)

The Watch page with a round tick on each row, on desktop cards and in the header.
A tick marks the next episode, moves the row to the top and toasts with Undo.

Screens: list and grid show the page before any tick. after-row ticks Below Deck on
its row (it moves to the top, next is S13 E11). after-card ticks P-Valley on a
desktop card. after-hero ticks Only Murders in the header (it then shows S6 E5).
question asks about the skipped Andor episodes 2 and 3, naming "Andor, S2". failed
puts a rejected mark's row back at its old place, count included. last-episode drops
Home Town, which has no next episode. kid shows the same rows and ticks for a Kid,
with no Download action.

Parts: real PageHeader, Menu, SegmentedControl, IconButton, Button, Poster,
ProgressBar, Sheet, Skeleton, EmptyState, LoadError and the toast list. New parts:
PlayTick (feature 1's tick, drawn small), MarkPlayedSheet, PosterCell, UpNextHero.
Changed: UpNextRow, the page, watch-view.ts, watch-tick.ts and plays.ts.

Choices: Andor joins the seven shows, because own marks make a show appear that no
server knows and its skipped episodes feed the question. The toast reads the same on
both widths, the spec's quoted form "Below Deck S13 E10 watched". The plan's longer
desktop form is left out. The phone has no header (phase 006 shows it from 768 px up),
so the phone pictures of after-card and after-hero tick the same show's row. Phone
cards show no tick (phase 004). The header show does not change after a tick. Phase
007's panel and Ask button are not drawn.

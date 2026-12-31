# Mark watched button and sheet

The title page gains a Mark watched button after Trailer. A phone opens a bottom sheet, desktop a popover. The phase 005 card
stays: top right on desktop, above the buttons on a phone.

- show-mark: What did you watch (S2 E4 Next up, Season 2, Whole show), then When with Just now, On release date, Pick a
  date.
- show-marked: toast with Undo, card Watched 14 of 55 Next S2 E5, desktop toast top centre. show-ask: ticking S2 E6 asks
  about Episodes 4 and 5, Only this one or Mark 4, 5 and 6. show-dots: the menu adds Mark season watched, same sheet.
- movie-mark: the when rows name the cinema day Dec 15, 2026. movie-marked: green Watched with its date, a facts row, toast
  with Undo. Phone: button and date on one line, bell and More on the next.
- show-unowned: Andor keeps button and season list. show-unowned-kid: a Kid sees neither, the read answering 404.
- show-saving: one request per air day, Saving 1 of 7. show-failed: a failed first request keeps the sheet open, toast Could
  not save.

Parts: TitleWatchedButton and TitleWatchedSheet are new, from the app's Button, IconButton, Sheet, Popover and tokens.
SeasonCard, SeasonFolds, TickCircle, EpisodeList and TitleMovieFacts take new entries. The card mounts through the billboard
overlay slot, a change to the shared Billboard and TitleHero. A changed ToastList copy moves desktop toasts to the top centre
on card pages. The alternatives were a lower card or toasts over the card. TargetPlays, the play store and the DateSheet are
feature 1 stand-ins.

Choices: the button stands first in the after-row, which wraps as one unit and hides its divider at a line start. The desktop
panel omits poster, name and X. Season controls open a Sheet, centered on desktop and bottom on a phone. Pick a date opens the
feature 1 DateSheet, not drawn. The Next up chip stays red, the concept shows amber. Dates read Dec 28, 2026, not 22 Dec 2026.
The main button uses the app's red primary.

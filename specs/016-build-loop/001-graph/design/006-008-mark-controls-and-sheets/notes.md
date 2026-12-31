# Mark controls and sheets, phase 006/008

Only Murders in the Building, season 6 open. Episodes 1 and 2 watched, 3 to 5 aired and not, 6 to 10 air later. Season 5 fully watched, season 4 none.

- filled, none, all: the season tick and every episode tick show a green arc for some watched, a quiet ring for none, a green fill for all.
- question: the tick of episode 5 asks "Mark Episodes 3 and 4 as watched too?", Only this one or Mark 3, 4 and 5. Closing writes nothing.
- date, picker, months: the season 6 tick opens the date sheet. In date day 22 is chosen, today ringed, future off. In picker and months no day is chosen yet, so Pick a date shows nothing at its right and Save date waits. The heading opens years, a year opens months.
- rewatch, remove: the green season 5 tick offers Watched again and Remove marks. Remove asks in the same sheet, "This removes 10 plays."
- saving, marked, failed: Save date spins, then lands with 3 to 5 marked and a toast with Undo. A failed save keeps the sheet open.

Parts: the real title page, SeasonFolds, Sheet, Button, IconButton, Icon and toast. New: SeasonTick, DateSheet, DayGrid, MonthPicker, MarkPlayedSheet.

Choices the spec leaves open:
- The sheet line reads "Season 6, 3 episodes" and the head art is the show backdrop, the only art SeasonFolds gets.
- The question saves with now. A date step after the answer is the other reading. On release date is the air day of the first episode saved.
- No-release-date and undated sheets are pictured in 009, ShowPage in 010.

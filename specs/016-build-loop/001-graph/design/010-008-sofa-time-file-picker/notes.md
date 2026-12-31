# 010/008 Sofa Time file picker

Shows only the screens that are new or changed here. The earlier screens stay in 010/003 and 010/006, whose notes name their choices. This adds the Sofa Time card and the file sheet.

## What the person can do

- source: pick Sofa Time, Simkl or Trakt. The hint names all three. off shows Sofa Time stays usable when sign-in is off.
- file: drop or choose the export file in the sheet. file-over lights the zone, file-busy reads it, and four errors say what went wrong.
- file-check: read what the file holds under Found in your file, with About your file listing what is not read, then Bring in history.
- file-choose-again: a reload on the check step lost the file, so step 1 asks for it again and Continue opens the sheet.

## Parts

Real parts: SettingsCard, Button, Sheet, the radio cards and every part of 010/006. New: FilePick, FileNotes and the file words.

## Choices the spec leaves open

- The concept draws the three source cards in a row on desktop. The mockup keeps the stacked cards of 010/003.
- file-badfile covers the 400 and 415 answers with the same words, so one picture stands for both. file-offline stands for a dropped network and a server error, which show the same words too.
- The one made-up file has long name lists. file-check shows the first five names and a line that says how many more there are, so no long-list state is drawn.
- In file-check, Favourites shows no second line. Only Dropped shows says they leave Up next.
- The 410 answer is drawn as the reload variant (file-choose-again), not with the sheet open.
- The 403 notAllowed error is not drawn. blocked of 010/003 covers a refused account.
- File steps replace the address entry, so Back does not leave the page during the file flow. The Simkl steps keep pushed entries, and pictures load each address directly.
- Long pages are drawn taller on phone and desktop, so no row hides behind the fixed button.

# Rating question, phase 012/006

## What the person can do
- A title page asks once for a score at the next visit, after a finish watched elsewhere: a movie, a season, or a whole ended show.
- The question shows the poster, the finished line and the question, ten scores, an optional note, Skip and Save score.
- Save score stays off until a score is picked. Skip, close, Escape and a press outside close with no score written.
- A typed note asks Leave without saving first, with Stay and Leave without saving.
- A failed save keeps the sheet open with the error line.
- A saved score closes the sheet, shows a toast with Undo and fills the score tile behind.
- Settings, Home & Explore keeps a Score question switch in Preferences, on unless turned off.

## Parts
- New: RatingPrompt.svelte, the ask at the next visit.
- Changed: RatingSheet.svelte (question form), TitlePage.svelte (titleExtras place), both title route pages, Account.svelte (switch row), views.svelte.ts, ratings.ts, index.ts, requests.json, accounts.json.
- Reused: Sheet, Button, IconButton, Icon, Poster, the AskHost question.

## Choices the spec leaves open
- The titleExtras place stands in the TitlePage copy because the real TitlePage does not have it yet. Feature 2 phase 007/002 owns it. The copy adds the plain snippet place directly after the hero.
- The moment right after a watched tick is not drawn. Its signal (onFinishedPlay, reportFinished) is feature 1 phase 006 work and is not in this app copy. The form is the same sheet, only the opener differs.
- RatingPrompt wraps its sheet in a box-less div. The title page pulls the first block after its hero up with a negative margin, and that rule would otherwise push the dialog off the top.
- The leave question is drawn from Escape. Skip and the drawn close button close at once, as the sheet's Cancel does today.
- beforeSave stands in the sheet for the tick host, which is not drawn. Nothing drawn passes it.
- A Kid account gets the same question and note rule, so no Kid picture is drawn.
- Picture addresses are protocol-relative, because Poster draws only https or root-relative sources and the demo picture server is plain http.

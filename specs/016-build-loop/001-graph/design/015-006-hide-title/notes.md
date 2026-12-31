# Hide a title from others (phase 015/006)

On a title page the person hides a movie or show from the people who follow
them, or shows it again. The pill sits with the other title actions. A toast
confirms the change and offers Undo. A Kid and a switched-off feature see no
button, and the client sends no request.

Parts: the real title page (lib/discover TitlePage.svelte), ActionButton as a
pill, the eye and eyeOff icons, toasts. New: lib/profiles/HideTitleButton.svelte
and the titleActions place, passed from routes/title/[kind]/[tmdb]/+page.svelte.

Choices the spec leaves open:
- The plan names routes/library/[id]/LibraryTitlePage.svelte as the second
  title address. That file does not exist in the app yet, so the pictures show
  the /title/ address only, for a movie (Dune) and a show (Severance).
- The watched-history screen of the plan (banner, Only you chip, row menu)
  belongs to feature 1. That page does not exist in the app yet, so it is not
  drawn.
- TitlePage.svelte belongs to feature 2 and is not edited. The mockup copy adds
  the titleActions place the plan names, and titleExtras for later phases.
- saving draws the button busy while the request runs. pressed draws the toast
  with Undo after the change. fail draws the toast that nothing changed.

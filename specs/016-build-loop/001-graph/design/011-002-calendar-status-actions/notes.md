# Calendar status words and actions (011/002)

New parts: `CalStatus.svelte` and `calendar-status.ts` draw the status icon, words and
safe buttons on rows, tiles and the sheet. `calendar-progress.svelte.ts` holds the download rows.

- List: every row says its state in words. A manager gets Keep up to date and
  Download where they are allowed. The row of the clock day is tinted.
- Cards: day columns with poster tiles, the words and a Download as wide as the tile.
- Member and Kid: the same words, no button. Kid also loses titles its rating bars.
- Loading, empty, error: the real page states with the new row shape.
- Sheet: the details window with the same words, on the List behind it.
- Downloaded, busy, failed: Download pressed, running, refused. The notice
  carries the server's words and the row stays as it was.

Choices the spec leaves open:
- Dates follow the app locale, so "Dec 28, 2026", not the concept's day first.
- The small month panel starts closed, as the concept pictures show no panel.
- The phone header keeps the day picker next to the filter and view pill.
- A failed search stands on a coming date here. The demo has no such date.
- Keep is not drawn after it is pressed. The row would read its new state.
- The download rows are read once per load here, not every few seconds, and the old List layouts 2 and 3 are not drawn.
- On a phone the bell keeps 52px at the end of a row, so the words wrap or end before it.

Repairs after the third look: the air time keeps its number and AM or PM on one line, and
the sheet stacks its three buttons in one phone column, the main action last. Desktop unchanged.

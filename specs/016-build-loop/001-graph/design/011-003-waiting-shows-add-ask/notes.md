# Waiting shows get Add or Ask (011/003)

New: `waitingAction` in `calendar-status.ts` picks the one link, drawn by `CalStatus.svelte`
and `CalWindow.svelte`. `calendar.ts` guards `canSearch` and `missingToSearch`, so no search leaves for a waiting show.

- List and Cards as a manager: a waiting row says Not in the Library yet and
  offers one Add link to its show page, past and coming, two episodes on one
  row with one link. Phase 002 rows keep their words and buttons.
- Ask: a member who may ask sees one Ask link on waiting rows, words elsewhere.
- Words: a member who may not ask sees only words, waiting rows included.
- Kid: a Kid who may ask sees Ask, never Add or Download. Titles above its
  rating stay absent, as the server filters them.
- Sheet: the details window of a coming waiting episode on the List behind it,
  same words, one Add link, no search.

Choices the spec leaves open:
- The waiting show is Wednesday from the titles list, made up dates, no episode
  names, because no name is known for sure.
- Not in the Library yet carries no icon. The clock would read as Missing.
- The sheet drops Go to show on a waiting row. Add opens the same show page.
- The link is a secondary button that is really a link, so a new tab works.
- On a phone the bell keeps 52px at the end of a row, so the words wrap or end before it.
- A Kid without the ask right is not drawn. That Kid sees only the words.

Repairs after the third look: the air time keeps its number and AM or PM on one line. The sheet keeps its two buttons on one line. Changed pictures were looked at full size.

# Your month screen (014/003)

The person opens Profile > Viewing activity and sees their month as a grid.
Arrows move between months, a press on a day opens its plays in a sheet, and
the pill at the top right names who can see the page and opens the menu.
Parts: PageHeader, IconButton, Menu, Sheet, Poster, Skeleton, LoadError, Button.
New: MonthGrid, VisibleTo, DayPlays, month and visibility state files, the
/profile/viewing route, and a lock icon added to Icon.svelte.

Choices the spec leaves open:
- The panel title keeps the year ("December 2026 so far"), which the concept
  drops. On desktop the panel top lines up with the month card top.
- Days watched reads "Not known" for a stored month. Watch time reads 0 h
  when nothing was watched. It reads "Not known" when plays exist but the
  summary is missing.
- The day sheet keeps its foot lines in the footer. A long list scrolls under
  a clean edge. On desktop its last row waits below the fold.
- The compact block and the desktop link card are not drawn. Topic 013 does not exist yet.
- The Kid account is a made-up person (Milo, member, PG-13), not the owner.
- RTL pictures are not shot: this repo has no language packs to switch to.
- The phone page scrolls. The panel clears the tab bar on scroll.
- One dataset (src/data.mjs) feeds every picture. The concept's numbers did
  not add up and Slow Horses is not in the demo library, so other shows stand in.

All pictures were looked at full size again after the repair. Nothing is cut or overlapping.

# Month view and count (011/004)

New: `CalMonth.svelte` with `calendar-month.ts` for the grid, cells, legend and
counts. The page reuses `CalListRows` side mode, `CalStatus`, `CalWindow`, `Sheet`.

- Month, desktop: a chip per title, two then {n} more, the count card and the
  next 3 week agenda beside the grid. A chip opens the window, {n} more the sheet.
- Month, phone: poster cells with day number, count when several, one status
  mark, legend and agenda below. One title opens its window, several the sheet.
- List and Cards, desktop: count bar above the dates, never on phones.
- Loading, empty, failed and member months keep their states. A member sees no
  Download or Keep. The count reads waits for Download without your.
- A failed month with no dates shows only the message and its retry.

Choices the spec leaves open:
- Phone cells are rounded cards, day number white on the poster, count bottom
  left and status mark bottom right, both on a solid chip in the page colour.
- Marks keep the phase 002 colors, the circling arrow accent and the rest muted.
  The concept ring is accent too.
- The bar shows two numbers. The card adds getting and problem lines, and
  searching counts in the getting line, read as downloading now.
- Repairs after the first look: the phone bell keeps 52px so words end before it. The stacked
  month keeps room between blocks. The desktop column keeps 12px so cards keep their border.

Repairs after the third look: the air time keeps its number and AM or PM on one line, and the cards under the month take the width of the grid on a phone. Desktop unchanged. Changed pictures were looked at full size.

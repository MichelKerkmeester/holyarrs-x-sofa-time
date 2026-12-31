# Movie release gate words (011/005)

New: `gateWord` in `calendar-status.ts` maps the gate driver, the delay and the
date to six `discover.calendar.gate*` messages. `CalStatus.svelte`, `CalListRows.svelte`,
`CalTile.svelte`, `CalMonth.svelte` and `CalWindow.svelte` draw them, as in phases 002 to 004.

- Cinema: a List row gated on its cinema date reads when the search starts.
- Home: Cards tiles of home releases, and Month cells that keep At home with their icon. A phone tile keeps the short Will download.
- Delay: the details sheet of a movie 14 days after its cinema date, on the List behind it.
- No date: the Month agenda card and grid cell of a movie with no home date yet. The gate falls back to 90 days after the cinema date.
- Unknown: a List row whose gate driver is empty keeps the phase 2 words.
- Closed: a kept movie past its home date with its gate still closed reads the gate words with a Download, which skips the gate.

Choices the spec leaves open:
- The words come from the driver, the delay and the date, never from a server reason.
- A home row with driver digital or physical and no delay reads the phase 2 words.
- The concept example says "when out at home". The spec names "when out" for a home row, so the mockup follows the spec.
- The drivers physical and none are not drawn. Their words follow the same mapping.
- The opening day follows the driver and the delay, so the words never contradict the dates. Titles come from the titles list, dates are made up.

Repairs after the third look: the air time keeps its number and AM or PM on one line. On a
phone the closed row puts the gate words above the Download button over the full width, the
cards under the month take the width of the grid, and the sheet stacks its buttons in one column, the main action last. Desktop unchanged.

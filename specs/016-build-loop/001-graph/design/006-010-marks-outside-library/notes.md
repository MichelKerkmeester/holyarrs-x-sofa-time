# Marks outside the Library (006/010)

New part: TargetPlays under the hero of a show page outside the Library. It draws the season list with a SeasonTick each, beside the title page's own Mark watched button (shared decision 80). The movie form of the part is drawn with the title page buttons of feature 2, not on this page. Every other part is real: Button, Icon, Skeleton, Sheet, SeasonTick, MarkPlayedSheet, DateSheet, toast. Made-up data stands in src/data.mjs. All 24 pictures were viewed at full size, nothing is cut or overlapping.

- seasons: Andor outside the Library. Season 2 shows 4 of 12 episodes watched, Season 1 is fully watched. A press on a tick marks that season.
- season-date: the tick of Season 2 opens the date sheet for the 8 unwatched aired episodes. On release date shows their first air day, Apr 29, 2025. Pick a date shows nothing at its right until a day is chosen. The sheet title keeps the normal text colour.
- loading: skeleton rows while the watched state is read.
- failed: the Season 1 read fails. The row says Couldn't load the seasons with Try again, which reads the season once more.
- no-seasons: the answer has no seasons. The part says No seasons found.
- kid: demo.member with rating PG. The read answers 404 and the part draws nothing, where an adult sees the season list.

Choices the spec leaves open:
1. The title page mounts the part for shows only, in the seasonsOnly form. A movie page draws no part control.
2. The kid picture stands on the show page, where the season list stands for adults. On a movie page no control stands for anyone.
3. The sheet counts only the unwatched aired episodes, as the phase 8 sheet does. MarkPlayedSheet reads the answer rows outside the Library, where the shared helper answers null.
4. Seasons list newest first, specials last, as SeasonFolds does. SeasonTick gained an optional fraction prop. The shared helpers count Library titles only.
5. The ShowPage mount by ref key (REQ-003) is not pictured. No demo title lacks a TMDB id and the key is invisible. SeasonFolds episode cards keep no tick outside the Library. The list under the hero carries the ticks.

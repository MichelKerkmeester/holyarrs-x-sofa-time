# 007/004 Season cards and episode rows
Owner on the show page: every season is a card with its server state, watched circle and dots menu, opening to
one compact row per episode. A manager downloads a season or one episode and saves files. A member requests
episodes. Andor shows the same cards outside the Library, where a card Download opens the add dialog.
Parts: Button, Sheet, Menu, EpisodeList, ArtPlaceholder, the tokens. New: SeasonCard, SeasonFolds, TickCircle,
title-downloads. Changed: EpisodeList (compact rows, tick slot), Menu (accent item), TitlePage, title-info.
Choices the spec leaves open:
- Feature 1 is not in this app. PlayTick and SeasonTick do not exist here, so TickCircle stands in for them,
  and the plays read GET /titles/12/plays is invented. Feature 1 brings the real parts and the real read.
- The desktop aired line counts the aired episodes only, as season 6 still has episodes to air.
- A member sees Request on rows that need something, not on rows on the server. The Kid picture reads the
  same, as the show has no age rating.
- The specials season sorts last, out of the count and the hero label.
- Card art cycles the four real stills, so some seasons share one. Andor cards show the name placeholder.
- Not shot: the loading skeleton, an empty season (none in the data) and unowned manager rows.
- The card class is season, not card. The title page styles reset every .card box inside .tp.
- The opened rows sit inside the same card box, as the concept drawings show.
- Repair round: on a phone the status of an episode row stands on its own line under the date, so a long date
  never breaks beside the status word. The tick of a season card outside the Library stands at the right end,
  as on the cards of a show in the Library. The bell stands before More and the divider hides when the
  controls wrap, as in phases 002 and 003.
- The add dialog on a phone cuts the Episode order field at the sheet scroll fold. The sheet scrolls to it.
All 44 pictures looked at full size again after the repair. Nothing wrong that I could not repair.

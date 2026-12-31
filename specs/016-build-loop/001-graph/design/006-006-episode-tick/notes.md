# Episode tick, phase 006/006

The title page of a Library show, Only Murders in the Building, season 6
open. Episodes 1 and 2 are watched, 3 to 5 aired and are not, 6 to 10 air later.

- filled: every aired episode card carries a tick at the top inline end of
  its still. Green with a white check is watched, a ring with a check is
  not. Unaired episodes carry no tick.
- ticked: one press on the tick of episode 3 saves the play with today's
  date. The tick fills green and a notice says "S6 E3 marked watched"
  with Undo.
- outside: Andor is not in the Library. Its aired episodes carry no tick.

Parts: the real title page, SeasonFolds, Shelf, pills, glass IconButton and
toast. New: PlayTick, the plays store and the mediafiles.plays.* words.

Choices the spec leaves open:
- Ring with a check when unwatched, green fill when watched, as the concept
  shows. A drop shadow keeps the ring readable over a bright still.
- The demo server holds no episode stills, so cards show the show backdrop,
  the real fallback of SeasonFolds.
- The ShowPage fallback mounts the same part. No demo title lacks a TMDB id,
  so that mount is not pictured.
- The mockup store applies a write answer locally. The shoot tool answers
  each address once per state and runs the four views at once.

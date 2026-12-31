REPAIR

Synthesis: the main code facts I opened hold (no ratings store, WatchedBy returns Library ids and counts,
TitleScores has no user slot, 256-byte view cap, KidGate does not cover /my/ratings).
It is wrong that imported watched titles stay in Still to rate: titles outside the Library never appear.
Its season rule for the tile ("selected season") was lost in 004.

Specs: the table, store and API phases (002, 003) are close to buildable. The screen phases are not right:
004 to 006 save season scores that the title page never shows, and 005 and 006 do not build the concept screens.
005 as written gives movies no name and looks up the whole watched set on every call.
A season still airing counts as finished.

Biggest risk: a person rates a season, the score seems gone, and no screen lets them see or change it.

Findings: 11 in sonnet-010.json (7 major, 4 minor).

Not checked:
- Nothing was built or run (no Go, npm or design system command).
- iterations/, deltas/ and lineage notes of the research; review/ and logs/ as instructed.
- Other topics only by search and the named lines (feature 1 readers, 005/002 places, 008, 011, 013);
  I did not compare the 008 and 013 call forms line by line.
- Design system and code skill file claims (those folders come from earlier topics).
- Whether OpenAPI, plugin, part and structure tests pass with the planned edits.
- Screens in light theme and right to left.

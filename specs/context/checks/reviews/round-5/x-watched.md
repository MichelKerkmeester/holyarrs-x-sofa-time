# x-watched review

Result: 0 blocker, 1 major, 2 minor.

Checked
- AGENTS.md and shared decisions (all).
- phases.json dependencies and routes of topics 004 to 013, for users of the 004, 005, 006 and 012 parts.
- ProfilePlays, ProfilePlay, MergeListPlays: signature and main field use in 006, 007, 008, 010 to 013.
- POST, PUT, DELETE of plays, PlayTick, SeasonTick, TargetPlays, MarkPlayedSheet: main users in 004 to 007.
- Month and wrapped answers in 012, ratings and still answers, title page places and both title routes.

Not checked, or only sampled
- Searches by name, not a full read of the specs. tasks.md files were mostly read through search hits.
- Not every message key, table column and frontend export was traced one by one. Cross-topic keys of 004, 005, 006 and 012 got one search only.
- MonthPlays does not exist by design (004/007 forbids it). No user of it was found in the searches.
- Nothing was built or run. The line count in x-watched-01 is measured, the growth is an estimate.
- specs/context/checks/reviews/ and logs/ were not opened.

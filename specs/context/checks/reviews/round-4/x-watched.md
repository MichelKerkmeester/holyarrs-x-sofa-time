# x-watched: definitions of topics 004, 005, 006, 012 against their users

Result: 0 blocker, 6 major, 2 minor. See x-watched.json.

## Checked (rg over topics 004 to 013, then the plan sections of the main phases)
- ProfilePlays, MergeListPlays, MonthPlays, monthOwnPlays and their callers.
- POST, PUT, DELETE of plays, the title watched answer and the month list answer.
- PlayTick, SeasonTick, TargetPlays, MarkPlayedSheet, DateSheet, plays store exports.
- Up next route and answer, the month and wrapped routes, the stored month table.
- Title page places and feature 2 parts used by topics 006, 007, 010, 011, 013.
- phases.json: the users of plays readers and marking parts name the needed phase, directly or through another phase. No finding.

## Not checked fully
- Message keys: sampled only (frame.nav, the watch and plays keys). No full key by key comparison.
- Props of the smaller parts of features 5, 6 and 12: not compared one by one.
- tasks.md: read only where rg hit. spec.md mostly by rg hits.
- Favourites, ratings, lists and profile routes are outside this theme.
- No code was built or run. Source was read only to see that requests may import mediaservers.
- review/ findings of others and logs/ were not opened.

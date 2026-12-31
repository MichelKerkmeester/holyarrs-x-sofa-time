REPAIR

Synthesis: the main code facts I opened hold (playback rows, account matching, Kid view, UTC days).
It misses that plex_playbacks logs every session, also aborted ones, so a row is not a watched play (S012-01).
Its watch_ms request and UTC month reuse were rightly overridden by the shared decisions and the specs.

Specs: the route, scope and part registration and most named code exist and fit.
The Feature 1 read `MonthPlays` matches the form that 002 quotes.
The faults are in what gets counted, how months are stored, and what the screen leaves out.

Biggest risk: wrong numbers that are then frozen. Aborted and split plays are counted (S012-01),
top show splits by episode (S012-02), and the first visit writes a row that never changes (S012-04).
Months nobody opened are still lost (S012-03).

Decisions: decision 7 (full Library runtime) makes S012-01 worse unless rows are filtered by completion.

Not checked:
- No test, build or command was run.
- Design system and code skill tasks against topics 001 and 002, and their scripts.
- Jellyfin and Emby playback parsing, and the Tautulli import rows.
- Feature 1 phases other than the plans of 005 and 007. 002 and 003 table DDL was not opened.
- Playwright configs, the phone audit and canvas behaviour in browsers.
- Most research iteration files and the lineages (none found). Only research.md was read.
- Pictures other than activity-d, activity-p1, wrapped-d and activity-p2.

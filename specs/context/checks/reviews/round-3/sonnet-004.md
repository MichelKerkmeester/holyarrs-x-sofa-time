REPAIR
Synthesis: the main conclusions I opened hold (separate fork series, per-person tables, person delete by hand list,
WatchedBy early return, removed titles are a state). Two of its points got lost in the specs: link title_id when a
title is added (S004-03) and the owner's Kodi plays (S004-06).
Specs: phases 002 to 007 are detailed and mostly buildable. The errors sit in the join and in the screens:
a history action that hides real plays (S004-01), a date change that duplicates (S004-02), unaired episodes marked
(S004-04), a history page well short of the concept (S004-05), UTC days (S004-07).
Shared decisions: none found wrong for this topic.
Biggest risk: wrong personal history. Plays vanish, double or never link, and the first install on live data may
have no backup to go back to (S004-08).
Not checked:
- No build, test or command was run.
- Child 001 spec, plan and tasks (research phase) and research/iterations and lineages beyond the synthesis.
- Tasks and testing sections of 006 to 010 only in part; 007 tasks not read.
- Shots k-fix-p and k-date-d not opened.
- Table owner and structure check rules, the settings and nav registrations, phone audit, playwright config,
  design-system and code-skill steps, Toast and Sheet props, OpenAPI generator details.
- Other topics only where they call this one (005 title page, 006 Up next, 012 month), by search, not in full.

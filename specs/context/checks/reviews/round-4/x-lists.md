# Cross-topic review: lists, import, ratings

Result: 0 blocker, 9 major, 6 minor. Details in `x-lists.json`.

Checked:
- AGENTS.md and all of shared-decisions.md.
- spec.md of every phase 002 and later in topics 007, 008 and 010 (requirements, scope, questions).
- Name searches (rg) over topics 004 to 013 for routes, list and import tables, reader and import functions, rating exports.
- The matching plan.md passages on both sides of each finding, and dependencies in phases.json.
- Source: only the newest main migration number.

Not checked:
- specs/context/checks/reviews/ and logs/ (not opened, as asked).
- plan.md and tasks.md of the defining phases only where a search led there.
- Message keys were not compared one by one. Frontend props and exports were checked only where a later phase names them.
- Topics 004, 005, 006, 009, 011, 012 and 013 only where they use a name from 007, 008 or 010, or a related decision (74).
- phases.json dependencies were checked for the users found, not proven complete for every name.
- No build or test was run.

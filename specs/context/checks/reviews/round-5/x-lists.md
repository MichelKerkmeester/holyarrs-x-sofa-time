# Cross check: names of topics 007, 008 and 010

Result: 0 blocker, 1 major, 3 minor. See `x-lists.json`.

Checked:
- Read `AGENTS.md` and `shared-decisions.md` in full.
- All `phases.json` of 004 to 013: tables, routes, dependencies. A script looked for selected names used without their defining phase.
- Searched over topics: import and undo functions, `OwnsImportRun`, `import_run_id`, list and score readers, the Watchlist filter and name key, list frontend exports and the rating client, the still route, the Lists page editors, the five part switches.
- `007/lists-page-shelves` and `008/run-control-and-missing`: their users and order.

Not checked:
- Specs were read by targeted search, not in full. `tasks.md` mostly not.
- Not every message key, prop or test name was compared one by one.
- The source in `fork/holyarrs` was not used to verify signatures. Findings rest on the spec texts.
- Nothing was built or run. `context/checks/reviews/` and `logs/` were not opened.

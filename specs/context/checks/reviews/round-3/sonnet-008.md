REPAIR

Synthesis: the current-state facts I opened hold (mayUseTrakt, the watch switch, Library-only marks, the read calls).
It is thin where the build later fails: no Simkl rating read was looked up, nothing says how ambiguity arises,
and the 1 MiB body limit and the job pool rule are missed. It also names old forms (import_id, ratings); shared decisions fix these.

Specs: 002, 004 and most of 003 look buildable. 005 builds but loses data links (title_id), Trakt episodes and Simkl ratings.
007 cannot work in the running server, 009 has no source of candidates, 010 has no source of missing titles.
The pages also leave out parts of the concept.

Biggest risk: the import reports success while imported history does not reach Up next or is silently incomplete.

Counts: 3 blockers, 7 major, 2 minor. No shared decision found wrong.

Not checked: nothing was built or run. Phone pictures and i-code, i-file and import-d1 were not opened.
Live Trakt and Simkl API behaviour (paging of sync/watched, rating endpoints) was not looked up.
Task files of 003, 004 and 006 to 010 were read only in part or searched, not line by line.
Code-skill, design-system and Playwright file names and commands were not verified.
Features 1, 4 and 7 were opened only at the forms this topic uses. Job cancel and retry behaviour was not traced.

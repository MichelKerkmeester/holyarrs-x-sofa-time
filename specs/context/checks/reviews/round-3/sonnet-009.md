REPAIR

Synthesis: mostly right on what exists (six dot states, no gate fields, waiting shows posting to title 0, no Month view).
It missed that a show's title route leaves episode switches alone (S009-01).
It also did not trace how week arrows, endless loading and Today depend on day rows, which Month lacks.

Specs: phase 003 had no fault that I verified. Phases 002, 004, 005 and 006 need repair.
I found no conflict with a shared decision and no harmful shared decision for this topic.

Biggest risk: Keep up to date reports success for an episode that HolyArrs will never search (S009-01).
Next: Month view as written cannot page months and starts repeated calendar loads (S009-02, S009-03).

Not checked:
- Nothing was run: no build, tests, browser or check scripts. S009-03, 04 and 06 come from reading the code.
- The body of PUT /api/v1/albums/{id} and TickEpisode in keep_ticks.go (I relied on the handler comment).
- Phase files of topics 001 and 002 that this topic depends on, and the forms topic 006 takes from the Calendar.
- ICS feed parity and Kid feed behaviour, language pack tests, the phone audit.
- Research iteration files and lineages; the front matter of the child documents.

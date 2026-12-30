# x-ground review: topics 001 to 003, the features, release 1.4.23

Result: 2 blocker, 5 major, 4 minor. Details in `x-ground.json`.

## Checked
- AGENTS.md and shared decisions; phases.json of topics 001 to 003; dependency ids and cycles of all topics (none bad).
- Counted by command on 1.4.23. Match: 89 routes (42 Settings, 47 other), 91 parts (81 + 10), 42 helpers, 186 tokens, 53 local names in 29 files, 93 icons, 62 message files, 25 modules, 13 core packages, 4 event migrations, 80 header names, 919 route-table lines, 14 banned words.
- Do not match: see x-ground-06.
- By pattern search over child specs and phases.json: npm scripts (all exist), Go packages, scripts, Playwright projects (new ones have a maker in an earlier phase), `-run` names.
- fork/ repository (decision 64) against topic 003: ignore of holyarrs/, excluded tool files, repin.sh, rule file size.

## Not checked
- Most prose of the 001 and 002 children was searched, not read in full. 003 children were read in part.
- Line numbers cited inside the specs (token line ranges, allow.go ranges, repin.sh ranges); 25 palette keys, 8192 bytes, 356 and 404 pictures.
- Whether each new Go test is really written by its phase: only TestScopes was followed up. Spec file paths for new tests were not traced to a maker.
- No build, test or tool load was run. context/checks/reviews/ and logs/ were not opened.

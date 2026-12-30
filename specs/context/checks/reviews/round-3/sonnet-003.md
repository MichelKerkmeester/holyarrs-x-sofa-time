REPAIR
Synthesis: mostly sound on the upstream rules, commands and repin. It left tool discovery UNKNOWN; the specs turned that into a claim that is wrong for OpenCode here (S003-01).
Specs: the rule text phases are workable. The discovery phase (002) does not do its job, and its Verify lines cannot notice that. The check script (006) would fail on the real rule file. Commits and rollbacks assume a git that does not track fork/.
Biggest risk: workers in fork/holyarrs never load the fork rules (no push, privacy), and in Codex also lose the upstream rules.
Shared decisions: none found wrong for this topic.
Not checked:
- No tool was started. OpenCode and Codex behaviour comes from strings in the installed binaries; nested-repo project root in OpenCode is inferred from that code.
- Claude Code's loading of CLAUDE.md and parent folders was not verified.
- No Go or npm check was run; test timings and results in the research were not repeated.
- Upstream commit history and tag counts, and repin with the network, were not checked.
- Topics 001 and 002 were only searched for the parts this topic uses.
- Files under review/ and logs/ were not opened.

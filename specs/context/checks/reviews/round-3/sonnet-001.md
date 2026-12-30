REPAIR

Synthesis: the HolyArrs facts I checked hold (file caps, route scopes, 62 message files, 15,562 keys). It misses the plugin closed list and the two full files (S001-04). Its skill name is wrong, and decision 13 corrects it. Its plan assumes hub tooling that fails in this lab.

Specs: the content plan is detailed and the source paths I opened exist. The verification layer is broken:
- `--fix` would strip leaves from the manifests of other skills in .skilled, which git cannot restore (S001-01).
- Phase 010's hub guards already fail today (S001-02).
- The skill manifest comes out empty (S001-03) and the citation checker passes with no tags (S001-05).
- The route recipe breaks two tests (S001-04).

Biggest risk: running the `--fix` step in phase 002.

Shared decisions: I found none wrong for this topic.

Not checked:
- Most of the file:line citations in the plans of phases 003 to 009. I spot-checked only some.
- The research lineage research.md files, and most of the synthesis citations.
- The spec.md and plan.md of the 001 research child.
- Parts of the spec text of phases 003 to 010 outside scope, requirements, architecture, testing and tasks (rollback and dependency sections only in part).
- No Go, web or browser tests were run. `--fix` was not run; its effect is inferred from --check and the code.
- The compiled route's handling of private surfaces, and screens.json (none exists for this topic).

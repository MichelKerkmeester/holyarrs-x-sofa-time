# Iteration 1: Rule-by-rule review of upstream `fork/holyarrs/AGENTS.md` for a private fork

## Focus
Round 1 of 5: What does each rule in the upstream AGENTS.md say, and is it kept, changed or dropped for a private fork, with the reason?

Selected interpretation: classify every rule in `fork/holyarrs/AGENTS.md` (lines 1-55) as KEEP, CHANGE or DROP for a private fork that never pushes, never opens issues or pull requests, and moves between releases with `fork/repin.sh`. The truth of each fact and command is only spot-checked here; full one-by-one verification is the next round (KQ2).

## Actions Taken
1. Read state files: `research/deep-research-config.json`, `research/deep-research-strategy.md`, `research/findings-registry.json`, last 50 rows of `research/deep-research-state.jsonl`.
2. Read `fork/holyarrs/AGENTS.md` (55 lines), `fork/repin.sh` (50 lines), `fork/holyarrs/docs/dev/architecture.md` (131 lines), `fork/holyarrs/docs/dev/modules.md` (140 lines).
3. Ran one existence check over every path AGENTS.md mentions (README, .github files, docs, i18n, settings css, migrations, structurecheck, apidoc): all exist. `openapi.json` is not at the repo root; it is at `app/backend/cmd/holyarrs/openapi.json`.
4. Ran `git log --stat` and `git show` for `AGENTS.md` in `fork/holyarrs` to see how upstream changes the file.
5. Spot-checked the check commands against `docs/dev/testing.md`, `Makefile`, `app/frontend/package.json`, `app/backend/cmd/holyarrs/words_test.go`, `openapi_test.go`, `openapi.go`, and checked for a `structure` Go build tag.

## Findings

1. **Upstream AGENTS.md is an outside-contributor workflow, not a private-fork file.** Its first and last sections are about issues, pull requests, review and a CLA (`fork/holyarrs/AGENTS.md:7-9`, `fork/holyarrs/AGENTS.md:52-55`). Confirmed against `.github/CONTRIBUTING.md:5-15`, which opens with "Open an issue first" and "open your pull request". The technical middle sections (`:13-21`, `:25-26`, `:37-50`) apply to any checkout of the 1.4.22 code. [SOURCE: fork/holyarrs/AGENTS.md:7]

2. **KEEP: module boundaries and ownership rules.** "Use the architecture guide and module rules", cross-module calls through Go services or frontend `index.ts`, SQL only in store files, outside calls through `core/outbound` (`fork/holyarrs/AGENTS.md:13`). Backed by `architecture.md:65-71`: layer order, calling up, SQL stays home, shared tables in core, one way out, held-back features, no grab-bag packages. Still true in 1.4.22 and cheap to keep because upstream maintains these docs. [SOURCE: fork/holyarrs/docs/dev/architecture.md:65]

3. **KEEP: wording and user docs.** Keep user-facing wording unless wording is the task; update docs when behavior changes (`fork/holyarrs/AGENTS.md:14`). True and relevant to a fork that changes behavior. [SOURCE: fork/holyarrs/AGENTS.md:14]

4. **KEEP: app text in English message files.** New app text goes in `app/frontend/src/lib/core/i18n/messages/en/` (`fork/holyarrs/AGENTS.md:15`). Directory exists and holds `accounts.json`, `alerts.json`, `arrapi.json`, `core.json`, `discover.json` (listing). This survived upstream commit de0ae821d (translations moved out) unchanged because English stays in-repo. [SOURCE: fork/holyarrs/AGENTS.md:15]

5. **KEEP (with churn risk): settings card look.** `app/frontend/src/routes/(frame)/settings-content.css` exists (`fork/holyarrs/AGENTS.md:16`). This rule was added by upstream commit 154bc3402 on 2026-12-28, one day before this run, so rules tied to recent UI refactors change often across releases. KEEP but expect a conflict on a modified AGENTS.md at each repin. [SOURCE: fork/holyarrs/AGENTS.md:16]

6. **CHANGE: "Other languages live in HolyArrs/HolyArrs-Languages ... packs must be published before the release"** (`fork/holyarrs/AGENTS.md:17`). The private fork never cuts an upstream release and does not publish language packs, so the release gate is irrelevant; replace with "fork keeps English only; do not add languages" or keep as upstream reference only. Added by commit de0ae821d (2026-12-13). [SOURCE: fork/holyarrs/AGENTS.md:17]

7. **KEEP: stored and sent names never renamed** (`fork/holyarrs/AGENTS.md:18`). Enforced by structurecheck snapshots `TestRouteTableUnchanged` and `TestMigrationsUnchanged` (`docs/dev/modules.md:131`), and matches `modules.md:97`. [SOURCE: fork/holyarrs/docs/dev/modules.md:97]

8. **KEEP + CHANGE: new numbered migration file, take next free number, never edit a released one** (`fork/holyarrs/AGENTS.md:19`). Directories `app/backend/internal/core/database/migrations/main` and `events` exist; highest files seen are `0291_iptorrents_cookie_site.sql` (main) and `0004_events_via_plugin.sql` (events). The fork needs an added rule: upstream will take the same next numbers after a repin, so fork migrations must be renumbered on repin or moved into a reserved high range. Deferred to KQ4. [SOURCE: fork/holyarrs/AGENTS.md:19]

9. **KEEP: comment rules** — comments say why; no issue numbers, dates, names or em dashes (`fork/holyarrs/AGENTS.md:20`). Mirrored by `modules.md:98` and enforced by `TestCommentHygiene` (`modules.md:130`). [SOURCE: fork/holyarrs/docs/dev/modules.md:98]

10. **KEEP: held-back switches** (`fork/holyarrs/AGENTS.md:21`). Backed by `architecture.md:70` and `core/startup` (`architecture.md:106`). [SOURCE: fork/holyarrs/docs/dev/architecture.md:70]

11. **KEEP (clarify path): API route rules.** Routes in each module's `routes.go` with permission; update `openapi.json` and the route snapshot; regenerate `docs/dev/api-routes.md` with `go run ./app/backend/tools/apidoc` (`fork/holyarrs/AGENTS.md:25`). The file exists at `app/backend/cmd/holyarrs/openapi.json` (`openapi_test.go:195-196`), `go:generate` runs `go test -run TestOpenAPIGenerated -update .` (`openapi.go:15`), the drift test is at `openapi_test.go:124`, and `tools/apidoc` exists. The fork file should name the full relative path for `openapi.json` because the upstream text says only `openapi.json`. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:124]

12. **KEEP: docs and banned words.** `docs/<section>/` exists; `TestNoBannedWords` exists at `app/backend/cmd/holyarrs/words_test.go:69` and checks `app/frontend/src`, `docs/`, and `README.md` (`words_test.go:70-80`), matching the claim in `AGENTS.md:26`. Note: it does not scan `AGENTS.md` itself, so the fork file's own wording is unchecked. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:70]

13. **CHANGE: Plugins section** (`fork/holyarrs/AGENTS.md:30-33`). The upstream plugin repo, catalog, signing, and publish workflow are upstream governance; the fork never publishes plugins. Keep only the boundary rule (change plugin code only when the plugin system must change) and drop "Open an issue first" (`:33`). [SOURCE: fork/holyarrs/AGENTS.md:33]

14. **KEEP: Setup/Testing pointer and test harness discipline** (`fork/holyarrs/AGENTS.md:37`). Matches `docs/dev/testing.md:18-67` (build/vet, go test, frontend check/lint/test, structure tests, e2e by project) and `testing.md:110` (rebuild embedded web app on failure). [SOURCE: fork/holyarrs/docs/dev/testing.md:22]

15. **KEEP the commands, with one anomaly to verify next round.** All nine commands exist and match `testing.md:25-59`, `Makefile:13-15` and `app/frontend/package.json:9-14`. However, `go test -tags structure ./app/backend/tools/structurecheck` (`AGENTS.md:45`) passes a tag that no Go file in 1.4.22 constrains: `grep -rln "//go:build structure" . --include='*.go'` returned nothing, while `docs/dev/modules.md:118` still says "Most need `-tags structure`" (only comment mention is `modules_test.go:188`). The command still runs; the tag is currently a no-op. [SOURCE: fork/holyarrs/AGENTS.md:45]

16. **CHANGE: commit/PR title rule** (`fork/holyarrs/AGENTS.md:54`). Keep the `Area: what changes` commit form for fork commits because `repin.sh` rebases those commits onto each new release (`fork/repin.sh:41`) and readable titles help conflict triage. Drop "and pull requests"; keep "no tool footers or trailers". [SOURCE: fork/holyarrs/AGENTS.md:54]

17. **DROP: all issue/PR/forum/CLA rules.** Lines 7-9 (search issues, open issue, PR scope, forum, security report), 52 (PR template, link issue), 53 (screenshots in PR), 55 (contributor review, CLA bot, maintainer review) assume a public upstream workflow the fork never uses. For a private fork: replace with "nothing is pushed or published"; keep the local part only (record commands and manual checks actually run in the commit body or a local note; keep screenshots in the scratch folder). [SOURCE: fork/holyarrs/AGENTS.md:7]

18. **Repin mechanics constrain the file layout.** `repin.sh` requires branch `sofa-time`, a clean tree, then runs `git rebase --onto "$new" "$old" "$BRANCH"` (`fork/repin.sh:40-41`); on any conflict it aborts and restores everything, listing the conflicting files (`fork/repin.sh:42-45`), and tells the user to rerun "the HolyArrs checks from its AGENTS.md" (`fork/repin.sh:50`). Current state: `fork/holyarrs` is on tag 1.4.22 with zero commits on top and no local AGENTS.md diff. Upstream changed AGENTS.md four times in December 2026: 9376b7d02 (2026-12-07, created 20 lines), c44f4b6db (2026-12-07, +33 lines), de0ae821d (2026-12-13, +1 line), 154bc3402 (2026-12-28, +2 lines). Every upstream edit to a file the fork also edits causes a rebase conflict on repin, so the layout choice (replace vs overlay vs sibling file) matters and is deferred to KQ3. [SOURCE: fork/repin.sh:41]

19. **Missing fork-only rules (deferred to KQ4).** None of privacy (never push, never open upstream issue/PR), repin steps (`fork/repin.sh`, `sofa-time`, `git fetch upstream`), migration number clash after repin, spec folders under `specs/NNN-.../`, the code skill/design system pattern from `reference/transcriber/sk-code--skilled-transcriber/SKILL.md`, or paths with spaces appear in the upstream file. [INFERENCE: based on full read of fork/holyarrs/AGENTS.md:1-55]

20. **Drop/keep summary counts.** Of the upstream rules: KEEP unchanged (technical): 11 (items 2-5, 7-12, 14-15), KEEP with CHANGE (fork wording): 5 (items 6, 13, 16, 1-pointer, 11 path clarification), DROP: 6 contributor/PR rules (item 17). Full 55-line read backs the counts. [INFERENCE: classification of findings 2-17]

## Questions Answered
- What does each rule in the upstream AGENTS.md say, and is it kept, changed or dropped for a private fork, with the reason?

## Questions Remaining
- Which facts and commands in it are true in the 1.4.22 code (modules, migrations, i18n, OpenAPI, structure check, banned words), checked one by one?
- How did upstream change AGENTS.md over its history, and which file layout survives a repin best: replace, overlay file, or a fork file next to it, tested against how fork/repin.sh works?
- Which fork-only rules are missing: privacy, commit form, repin steps, migration numbers that must not clash with upstream, spec folders, code skill and design system, paths with spaces?
- Which earlier claims fail when each cited file is opened again, and what is the full outline of our AGENTS.md plus the ordered build phases?

## Ruled Out
- Classifying the upstream file as "keep whole and append a fork section" without checking the contributor sections: 6 rules directly contradict the private-fork premise (no issues, no PRs, no CLA, no push). Rejected.
- Treating every AGENTS.md path as correct because it exists somewhere: `openapi.json` is not at repo root; path needs the `app/backend/cmd/holyarrs/` prefix.

## Dead Ends
- Searching for a `//go:build structure` constraint to justify the `-tags structure` command: none found in 1.4.22; recorded as a command anomaly for KQ2 rather than a blocker.

## Edge Cases
- Ambiguous input: none. Scope read as rule-by-rule classification; full fact verification deferred to KQ2/next round.
- Contradictory evidence: `docs/dev/modules.md:118` says structure checks need `-tags structure`, but no Go file in 1.4.22 declares that build tag. Both cited; unresolved, carried to KQ2.
- Missing dependencies: none. `openapi.json` not at root handled by finding its actual path.
- Partial success: none; iteration complete.

## Sources Consulted
- `fork/holyarrs/AGENTS.md:1-55`
- `fork/holyarrs/docs/dev/architecture.md:1-131`
- `fork/holyarrs/docs/dev/modules.md:1-140`
- `fork/repin.sh:1-50`
- `fork/holyarrs/.github/CONTRIBUTING.md:1-40`
- `fork/holyarrs/docs/dev/testing.md:15-70`
- `fork/holyarrs/docs/dev/api.md:60,86`
- `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:60-90`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:118-140,195-200`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15`
- `fork/holyarrs/Makefile:1-35`
- `fork/holyarrs/app/frontend/package.json:9-14`
- `fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:188`
- `git log/stat/show -- AGENTS.md` in `fork/holyarrs` (commits 9376b7d02, c44f4b6db, de0ae821d, 154bc3402)
- Directory listings: i18n messages/en, migrations/main, migrations/events, reference/transcriber

## Assessment
- New information ratio: 1.0 (all findings new; first iteration)
- Questions addressed: 1
- Questions answered: 1

## Reflection
- What worked and why: reading the 55-line source file whole and running one existence check over every path gave a complete rule inventory with minimal calls; `git log --stat -- AGENTS.md` exposed the churn rate (4 edits in 3 weeks), which directly motivates the layout question.
- What did not work and why: assuming `openapi.json` sits at repo root failed; the file is under `app/backend/cmd/holyarrs/`. Grepping for the `structure` build tag found no gated files, contradicting the docs.
- What I would do differently: verify the remaining rule commands by actually running the cheap ones (`go vet`, frontend `check`/`lint`, a targeted structure test) in the next round, logging output and tailing failure lines only.

## Recommended Next Focus
Run Round 2: verify each factual claim and command in upstream AGENTS.md one by one against 1.4.22: module list and layer order in `modules.md` vs `tools/structurecheck/allow.go`, migration numbering and `TestMigrationsUnchanged`, i18n path and `pack-lang.mjs`, `openapi.json` location and `TestOpenAPIGenerated`, whether `-tags structure` is really needed, and `TestNoBannedWords` scope. Also inspect how `reference/transcriber/sk-code--skilled-transcriber/SKILL.md` is referenced by project files for the later structure comparison.

## SCOPE VIOLATIONS
None.

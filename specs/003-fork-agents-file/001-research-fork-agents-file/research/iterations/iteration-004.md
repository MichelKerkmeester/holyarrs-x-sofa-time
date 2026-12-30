# Iteration 4: Fork-only rules (privacy, commit form, repin, migrations, specs, skill/design system, spaced paths)

## Focus
Round 4 asks which fork-only rules are missing from the upstream `fork/holyarrs/AGENTS.md`: privacy, commit form, repin steps, migration numbers that must not clash with upstream, spec folders, the code skill and design system pattern, and paths with spaces. I read the fork README and repin script, the reference skill and design-system contracts, the structurecheck and migration code, the sibling code-skill and design-system research packets, the spec-folder layout, and the sk-doc path-handling files.

Selected interpretation for "paths with spaces": concrete in-tree hazards are shell metacharacters in route folders `(frame)` and `(home)`, and paths containing spaces such as `~/Library/Application Support/Skilled Transcriber` in the reference privacy rule. The workspace path here (`/Users/Shared/holyarrs-lab`) has no space. Deferred alternative: no separate workspace-path convention outside quoting and backticks was found.

## Actions Taken
- Read state files and verified the packet write boundary (`iteration-004.md` and `iter-004.jsonl` absent).
- Reopened fork sources: `fork/README.md`, `fork/repin.sh`, `fork/holyarrs/AGENTS.md`, `fork/holyarrs/.gitignore`, `fork/holyarrs/.gitattributes`, migration loader and snapshot test.
- Verified the current fork state read-only: branch `sofa-time`, 0 commits above 1.4.22, clean `git status`.
- Read reference project adoption files: `sk-code--skilled-transcriber/SKILL.md`, its privacy reference, and `design-system` README/START/scripts.
- Read sibling research packets for the planned code skill and design system, plus sk-doc path-handling changelog, checker, and test.
- Listed `.skilled/skills/` to check for an installed private skill and listed `specs/` to confirm spec numbering.

## Findings
1. **Privacy rule is missing and the source material already exists in the fork README.** Upstream has no privacy or no-publish rule beyond the public issue/PR/CLA flow (`fork/holyarrs/AGENTS.md:7-9`, `fork/holyarrs/AGENTS.md:55`). The fork README says the fork lives on this Mac only and pushing is off (`fork/README.md:3`), and nothing goes public without the owner's yes with an AGPL-3.0 network-use note (`fork/README.md:24`); `repin.sh` never pushes (`fork/repin.sh:7`). A fork `AGENTS.md` should state: never push, never open upstream issues/PRs/forum posts, never publish releases/language packs/plugins, ask the owner before anything becomes public, and never commit secrets or private library data (`.gitignore` hides `.env`, `config/`, `private-config/`, `exports/`, `captures/`, databases; `fork/holyarrs/.gitignore:7-14`). The reference uses synthetic fixtures only and forbids reading live data paths (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:92`). [SOURCE: fork/README.md:3] [SOURCE: fork/README.md:24] [SOURCE: fork/holyarrs/.gitignore:7-14]

2. **Commit form needs a fork-specific wording.** Keep the `Area: what changes` title and plain-sentence body with no tool footers or trailers (`fork/holyarrs/AGENTS.md:54`). Keep one feature per small commits (`fork/README.md:22`) but drop the phrase "and a later pull request", because the fork is private. Put the commands and manual checks actually run in the commit body instead of a PR template (`fork/holyarrs/AGENTS.md:52`). Commit everything before a repin because `repin.sh` refuses a dirty tree (`fork/repin.sh:17`). [SOURCE: fork/holyarrs/AGENTS.md:54] [SOURCE: fork/README.md:22]

3. **Repin steps must be spelled out as an ordered rule.** The fork README lists `status`, default move, version move, and `undo` (`fork/README.md:10-15`). The script requires branch `sofa-time` and a clean tree (`fork/repin.sh:15-18`), fetches upstream tags (`fork/repin.sh:20`), rebases fork commits with `git rebase --onto` (`fork/repin.sh:41`), aborts and restores the branch on conflict while naming files, and gives the manual rebase command (`fork/repin.sh:42-45`). `undo` refuses if new commits landed since the last move (`fork/repin.sh:27-32`). After a move, run the HolyArrs checks (`fork/repin.sh:50`) and re-check migration numbers (`fork/README.md:23`). Never push. [SOURCE: fork/repin.sh:41-45] [SOURCE: fork/repin.sh:50]

4. **Migration-number rule needs the collision and renumber details.** Upstream says take the next free number and never edit a released file (`fork/holyarrs/AGENTS.md:19`), but gaps exist (main jumps 0244 to 0275; listing) so "next free" must mean highest existing + 1 in `migrations/main/` or `migrations/events/`. Current highest names are `0291_iptorrents_cookie_site.sql` and `0004_events_via_plugin.sql`, so the next numbers today are 0292 and 0005. The loader rejects two files sharing a number (`fork/holyarrs/app/backend/internal/core/database/migrate.go:167-168`) and selects pending steps strictly by `version > max(schema_migrations.version)` (`fork/holyarrs/app/backend/internal/core/database/migrate.go:195-200`, `fork/holyarrs/app/backend/internal/core/database/migrate.go:243-248`). `TestMigrationsUnchanged` hashes every migration file against `testdata/baseline-migrations.txt` (`fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-104`), so adding a file requires the targeted `-update` run. Rule: after every repin check the highest number again; if upstream claimed a fork number, renumber the fork migration before any real database applies it, and never renumber an already applied migration in place without a data decision. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:167-168] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-71]

5. **Spec-folder rule is missing from upstream but already followed in this lab.** The lab root tells workers to write only in the folder their prompt names (`AGENTS.md:9`). Work is grouped as `specs/NNN-<slug>/` with one child phase `001-research-<slug>/` holding `research/` and `scratch/`; existing numbers are 001 code skill, 002 design system, 003 agents file, and 004-013 for the ten planned features, so the next free parent number is 014. Parent `spec.md` files in 001 and 002 are still scaffold templates with `[YOUR_VALUE_HERE: ...]` placeholders (`specs/001-holyarrs-code-skill/spec.md:63`) while the child research folders hold the real results. Specs sit outside `fork/holyarrs/`, so `repin.sh`, which runs git only in `REPO` (`fork/repin.sh:9-11`), never touches them. [SOURCE: AGENTS.md:9] [SOURCE: specs/001-holyarrs-code-skill/spec.md:63]

6. **Code-skill rule is missing and the private skill is not installed yet.** The reference pattern makes repository docs point at the skill (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:117`) and the skill declares a `surface_detection` block (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:56`). The hub docs specify private surfaces as `.skilled/skills/local-<name>/`, git-ignored, with `"family": "sk-code"` and a `surface_detection` block with `"role": "specific"`; hub files never name the private skill (`README.md` path `.skilled/skills/sk-code/README.md:172-177`). The sibling code-skill packet plans `.skilled/skills/local-sk-code--holyarrs/` and records the same discovery contract (`specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:22`). No `.skilled/skills/local-*` folder exists in this checkout today (directory listing), so the fork `AGENTS.md` rule must name the skill and its location, and say what to do when it is absent, rather than implying it already works. [SOURCE: .skilled/skills/sk-code/README.md:172-177] [SOURCE: reference/transcriber/sk-code--skilled-transcriber/SKILL.md:117]

7. **Design-system rule is missing and the fork folder is still planned.** The reference skill requires using design-system tokens and updating `app/design-system/` in the same commit for every visible change (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:74`, `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:91`), and the design-system README repeats that a change is done when the folder shows it in the same commit (`reference/transcriber/design-system/README.md:44`). `START.md` routes a designer by change type to a recipe and look command (`reference/transcriber/design-system/START.md:17-24`) and states what one designer may finish alone (`reference/transcriber/design-system/START.md:28-32`). The sibling design-system packet documents the folder shape and says planned parts stay on a separate list (`specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/transcriber-model/research.md:11`). That design system is not built in this workspace yet; the fork `AGENTS.md` should require opening its `START.md`, running its check, and updating it in the same commit once it exists. [SOURCE: reference/transcriber/sk-code--skilled-transcriber/SKILL.md:74] [SOURCE: reference/transcriber/design-system/README.md:44]

8. **Paths-with-spaces / shell-quoting rule is needed but has two concrete meanings.** Route folders use parentheses: `app/frontend/src/routes/(frame)/settings-content.css` is named in `fork/holyarrs/AGENTS.md:16`, and the routes directory contains `(frame)` and `(home)`. The reference privacy rule names a path with spaces in backticks, `~/Library/Application Support/Skilled Transcriber` (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:92`). The lab README checker now handles line citations, paths with spaces, and a foreign repo root (`.skilled/skills/sk-doc/changelog/v2.9.10.0.md:24`) and has regression tests for bracketed route folders and spaced paths (` .skilled/skills/sk-doc/sk-create-readme/scripts/tests/test_readme_references.py:5`; checker treats a code span of several words as one path, `.skilled/skills/sk-doc/sk-create-readme/scripts/check_readme_references.py:56-58`). `repin.sh` already quotes `REPO` and `dirname "$0"` (`fork/repin.sh:9`). Rule: quote every path in shell commands, wrap paths in backticks in docs, keep `path:line` citations whole; do not assume the workspace path has no spaces. [SOURCE: fork/holyarrs/AGENTS.md:16] [SOURCE: reference/transcriber/sk-code--skilled-transcriber/SKILL.md:92]

9. **Where the fork rule file lives and how workers find it (recommendation).** Default is an out-of-tree `fork/AGENTS.md` next to `fork/README.md` and `fork/repin.sh`: `repin.sh` runs git only in `REPO` (`fork/repin.sh:9-11`), so that file never enters a rebase. An untracked file inside `fork/holyarrs/` would fail the clean-worktree check (`fork/repin.sh:17`), so any in-repo sibling must be committed (fallback `fork/holyarrs/AGENTS.fork.md`, conflict risk only if upstream adds the same path). `fork/README.md:21` currently points only to `holyarrs/AGENTS.md`, so it must point to the fork file too; automatic parent walk-up from `fork/holyarrs/` is UNKNOWN and task prompts should name the fork file. Do not edit tracked `fork/holyarrs/AGENTS.md` (blocked in iteration 3). [SOURCE: fork/repin.sh:17] [SOURCE: fork/README.md:21]

10. **All seven missing families are absent from upstream and only partly present in fork README.** Upstream `AGENTS.md` has no privacy, repin, spec-folder, code-skill, design-system, or spaced-path rule; its only migration sentence is line 19 and its commit sentence is line 54 (`fork/holyarrs/AGENTS.md:19`, `fork/holyarrs/AGENTS.md:54`). `fork/README.md:19-24` overlaps privacy, small commits, migration re-check, but says nothing about spec folders, code skill, design system, spaced paths, or manual conflict resolution. Put these rules in the fork file under headings: Privacy; Commit form; Repin; Migrations (fork addendum); Spec folders; Code skill and design system; Paths and shell quoting. [INFERENCE: comparison of fork/holyarrs/AGENTS.md:1-55 and fork/README.md:1-24]

## Questions Answered
- Which fork-only rules are missing: privacy, commit form, repin steps, migration numbers that must not clash with upstream, spec folders, code skill and design system, paths with spaces?

## Questions Remaining
- Which earlier claims fail when each cited file is opened again, and what is the full outline of our AGENTS.md plus the ordered build phases?

## Ruled Out
- Locating the fork rule file as an untracked file inside `fork/holyarrs/`: `repin.sh` fails on any dirty or untracked worktree (`fork/repin.sh:17`).
- Treating any gap migration number as next-free: gaps exist in `migrations/main/`, and upstream can claim the number later.
- Assuming the private code skill or design system already exists: only scaffold specs and sibling research packets exist; no `.skilled/skills/local-*` folder is present.

## Dead Ends
- Searching for in-tree code-skill or design-system files under `fork/holyarrs/`: none exist there; both are separate planned packets 001 and 002.
- Searching for a workspace path that currently contains a space: this workspace is `/Users/Shared/holyarrs-lab`; the rule is about quoting and route-folder parentheses, not an existing space.

## Edge Cases
- Ambiguous input: "paths with spaces" had no single in-tree occurrence; selected interpretation covers both shell quoting of `(frame)`/`(home)` route folders and spaced macOS paths such as Application Support.
- Contradictory evidence: none blocking; fork README line 22 says "later pull request" while the fork premise says nothing is pushed. Resolve the fork rule in favour of the private premise and drop that phrase.
- Missing dependencies: private code skill and design system are not built yet; sibling research packets 001 and 002 define them. Recorded as planned pointers with fallback instructions.
- Partial success: none; all seven rule families have cited evidence.

## Sources Consulted
- `fork/README.md:1-24`
- `fork/repin.sh:1-50`
- `fork/holyarrs/AGENTS.md:1-55`
- `fork/holyarrs/.gitignore:1-20`
- `fork/holyarrs/.gitattributes:1-3`
- `fork/holyarrs/app/backend/internal/core/database/migrate.go:150-260`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:65-105`
- `specs/001-holyarrs-code-skill/spec.md:50-104`
- `specs/002-holyarrs-design-system/spec.md`
- `specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md:1-145`
- `specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/transcriber-model/research.md:1-30`
- `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:1-131`
- `reference/transcriber/sk-code--skilled-transcriber/references/privacy.md:1-60`
- `reference/transcriber/design-system/README.md:1-50`
- `reference/transcriber/design-system/START.md:1-32`
- `.skilled/skills/sk-code/README.md:166-182`
- `.skilled/skills/sk-doc/changelog/v2.9.10.0.md:18-30`
- `.skilled/skills/sk-doc/sk-create-readme/scripts/check_readme_references.py:52-78`
- `.skilled/skills/sk-doc/sk-create-readme/scripts/tests/test_readme_references.py:1-10`
- `AGENTS.md:1-12`
- Directory listings: `.skilled/skills/`, `specs/`, `fork/holyarrs/app/frontend/src/routes/`, migrations folders; read-only git log/status in `fork/holyarrs`.

## Assessment
- New information ratio: 0.85 (7 fully new findings, 3 partial extensions of iterations 1-3; 10 findings total)
- Questions addressed: KQ4 (all seven fork-only rule families)
- Questions answered: KQ4

## Reflection
- What worked and why: reading the fork README and repin script together exposed the rule sources and the clean-worktree trap; reading the reference skill/design-system contracts plus sibling packets gave concrete rule targets without guessing.
- What did not work and why: searching for a literal existing path with spaces found none; the hazard had to be read from route folder names and the reference privacy path.
- What I would do differently: count tool calls before broad cross-packet checks; this round reached the 60-call ceiling before writes.

## Recommended Next Focus
Round 5: reopen every cited file from iterations 1-4 to catch stale or misquoted claims, confirm the exact claims that fail on reread, then produce the complete outline of the fork `AGENTS.md` and the final ordered build phases (including setting up the code skill and design system as dependencies before rules that point at them).

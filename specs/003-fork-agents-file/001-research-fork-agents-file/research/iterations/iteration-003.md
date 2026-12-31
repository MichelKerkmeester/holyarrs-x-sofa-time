# Iteration 3: Upstream AGENTS.md history and file layout survival across repin

## Focus
Round 3 asked how upstream changed `fork/holyarrs/AGENTS.md` over its history and which file layout survives `fork/repin.sh` best: replace the upstream file, add an overlay file, or add a fork file next to it. I also finished the reference comparison on how `reference/transcriber/design-system` links to its sibling skill folder when folders move.

Selected interpretation: the three layouts are treated by path. Replace means editing tracked `fork/holyarrs/AGENTS.md`. Overlay or sibling means a new file inside the fork repo that upstream does not touch. I also checked a third path: a fork file kept outside `fork/holyarrs/` beside `fork/repin.sh` and `fork/README.md`.

## Actions Taken
- Read state files: config, last 50 state rows, strategy, and prior iteration files.
- Ran read-only git history over `fork/holyarrs/AGENTS.md`: `git log`, `git show` for each commit, tag containment, tag dates, current base and commit count, and `.gitattributes`.
- Read `fork/repin.sh` and `fork/README.md` to test each layout against the move mechanism.
- Reopened the reference project files and link-repair scripts, checked every relative Markdown link in the three key reference files, and inspected the token symlink target.
- No researched file was changed.

## Findings
1. **Upstream added `AGENTS.md` on 2026-12-07 and has edited it four times in 22 days.** Commit `9376b7d02` created it at 20 lines. Commit `c44f4b6db` on the same day expanded it by 33 lines and replaced 1 line, adding the i18n, migrations, comments, held-back, API, docs, plugins and checks sections. Commit `de0ae821d` on 2026-12-13 added one line about other languages. Commit `154bc3402` on 2026-12-28 added two lines, the Settings card CSS rule and the PR screenshot rule. The current file is 55 lines. [SOURCE: fork/holyarrs/AGENTS.md:1-55]

2. **The file spans 27 of the repo's 81 release tags and was still changing one day before 1.4.22.** The first two commits appear from tag 1.3.29 through 1.4.22 (27 tags), the 2026-12-13 commit from 1.4.0 through 1.4.22 (23 tags), and the 2026-12-28 commit from 1.4.20 through 1.4.22 (3 tags). Two separate commits inserted at the same spot, line 16, on Dec 13 and Dec 28. Upstream edits are frequent and cluster on a small set of lines. [SOURCE: fork/holyarrs/AGENTS.md:16] [SOURCE: fork/holyarrs/AGENTS.md:53]

3. **`repin.sh` replays every fork commit with `git rebase --onto` and aborts the whole move on any conflict.** The script operates on `BRANCH=sofa-time`, uses `git -C "$REPO"`, and on a failed rebase prints the conflicted files, runs `git rebase --abort`, and stops with "nothing moved, still on $old". The current branch is at 1.4.22 with 0 commits above the base, so our first rule-file commit will be the first commit tested by a future repin. The repo's `.gitattributes` sets only line endings, a generated dist path and a binary pattern, so no merge driver changes the default conflict result. [SOURCE: fork/repin.sh:9-11] [SOURCE: fork/repin.sh:41-45] [SOURCE: fork/holyarrs/.gitattributes:1-3]

4. **Replace is the worst layout for repin survival.** Editing `fork/holyarrs/AGENTS.md` creates a fork commit that changes the same file upstream changed four times, including twice at line 16. Any future upstream edit to the contributor rules (lines 7-9 and 52-55) or to the technical rules we copy conflicts with our commit and stops every repin until resolved by hand. If the fork resolves conflicts by keeping its own copy, it drops new upstream rules such as the Settings card CSS line added at 154bc3402 and the screenshot line added at 154bc3402. [SOURCE: fork/holyarrs/AGENTS.md:7-9] [SOURCE: fork/holyarrs/AGENTS.md:52-55]

5. **An in-repo sibling or overlay file avoids the rebase conflict unless upstream later adds the same path.** A new unique path inside `fork/holyarrs/`, such as `AGENTS.fork.md`, is an add commit that replays cleanly on top of upstream edits to `AGENTS.md`; the upstream file keeps receiving its four-times-a-year updates on its own. The cost is discovery: `fork/README.md:21` currently tells a worker to read `holyarrs/AGENTS.md`, and upstream `AGENTS.md` never mentions a fork file. A pointer must live in `fork/README.md`, which sits outside the HolyArrs git tree and is untouched by repin. [SOURCE: fork/README.md:21] [SOURCE: fork/README.md:23]

6. **A fork file kept outside `fork/holyarrs/` cannot conflict with repin at all.** `repin.sh` runs git only against `REPO`, which defaults to the `holyarrs/` folder, so a file at `fork/AGENTS.md` beside `fork/README.md` and `fork/repin.sh` never enters the rebase or the working tree of the fork repo. The trade-off is the same discovery question: a worker launched with `fork/holyarrs/` as its root must be told to read the parent file, because nothing in the upstream repo points to it. Out-of-tree is the safest for repin; the pointer must be tested in the chosen agent harness before relying on automatic discovery. [SOURCE: fork/repin.sh:9-11] [SOURCE: fork/README.md:3-6]

7. **The reference project shows that relative links across sibling folders break as soon as the folder depth changes.** Its design-system `START.md` and `README.md` link to the skill folder as `../../sk-code--skilled-transcriber/...`, while `SKILL.md` links back as `../app/design-system/START.md`; the token symlinks target `../../native/sources/native-app/design-system/...`. In the copied `reference/transcriber/` tree, those paths do not resolve: the actual sibling is one level away, and the `native` folder is absent. A direct check marked every such link missing, including `START.md` lines 19-24, `README.md` lines 30, 46, 51 and 70, and `SKILL.md` line 48. [SOURCE: reference/transcriber/design-system/START.md:20] [SOURCE: reference/transcriber/sk-code--skilled-transcriber/SKILL.md:48]

8. **The reference scripts repair relative links for their own folder but hard-code the original project roots.** `component-links.py` has `repointed()` to rewrite a moved document's links and calls it for every document after moving files, and `check-readme-shape.py` has `dead_links()` to fail links whose target does not exist. Both assume the original layout: `SWIFT = Path("app/native/sources/native-app")`, `DOCS = Path("app/design-system")`, and the manifest and pages paths under `app/design-system`. That repair logic does not carry into the moved reference copy, and we have no equivalent link repairer for `AGENTS.md`. [SOURCE: reference/transcriber/design-system/scripts/component-links.py:219-257] [SOURCE: reference/transcriber/design-system/scripts/check-readme-shape.py:29-30] [SOURCE: reference/transcriber/design-system/scripts/check-readme-shape.py:191-198]

**Layout verdict:** replace is ruled out as the default because it guarantees recurring rebase conflicts and stale upstream rules. The best survival choice is a fork file outside `fork/holyarrs/` or a uniquely named in-repo sibling file, with a pointer added in `fork/README.md`. Use fixed root-based Markdown links or no relative links across folders in that file, since the reference copy shows depth-sensitive links break when files move.

## Questions Answered
- How did upstream change AGENTS.md over its history, and which file layout survives a repin best: replace, overlay file, or a fork file next to it, tested against how fork/repin.sh works?

## Questions Remaining
- Which fork-only rules are missing: privacy, commit form, repin steps, migration numbers that must not clash with upstream, spec folders, code skill and design system, paths with spaces?
- Which earlier claims fail when each cited file is opened again, and what is the full outline of our AGENTS.md plus the ordered build phases?

## Ruled Out
- Editing tracked `fork/holyarrs/AGENTS.md` as the default layout: it overlaps upstream's recurring edits and aborts repin on conflict.
- Copying relative sibling-folder links from the reference design system without checking depth: the moved reference copy already has broken links.
- Expecting the reference link scripts to repair moved copies: they hard-code `app/design-system` and `app/native/sources/native-app` roots.

## Dead Ends
- No hidden merge strategy exists in `.gitattributes` today; only text, generated-path and binary rules are present (`fork/holyarrs/.gitattributes:1-3`).
- No fork commits exist above 1.4.22 yet, so no historical fork-side conflict can be measured from the branch; the layout conclusion rests on the script and upstream edit history.

## Edge Cases
- Ambiguous input: "overlay file" and "fork file next to it" were not defined in the prompt. I interpreted both as a new file not tracked by upstream, and also checked a file outside `fork/holyarrs/`. The discovery behavior of an out-of-tree file in the working agent harness is UNKNOWN and must be tested.
- Contradictory evidence: the reference's `check-readme-shape.py` promises to catch dead links, but the copied tree contains dead links because the script's default root and hard-coded `app/...` paths assume the original project layout. Resolved for planning by treating the reference as a layout example, not a working moved installation.
- Missing dependencies: the external `HolyArrs-Languages` and `HolyArrs-Plugins` repos were not fetched; not needed for this iteration.
- Partial success: none; all planned history, repin and reference checks completed.

## Sources Consulted
- `fork/holyarrs/AGENTS.md:1-55`
- `fork/holyarrs/.gitattributes:1-3`
- `fork/repin.sh:1-50`
- `fork/README.md:1-24`
- `git log`, `git show`, `git tag --contains`, tag dates and `git rev-list --count 1.4.22..sofa-time` in `fork/holyarrs` (read-only)
- `reference/transcriber/design-system/START.md:19-24`
- `reference/transcriber/design-system/README.md:30,46,51,70`
- `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:48`
- `reference/transcriber/design-system/scripts/component-links.py:219-257,455-461`
- `reference/transcriber/design-system/scripts/check-readme-shape.py:29-30,191-198`
- `reference/transcriber/design-system/tokens/theme.swift` symlink target

## Assessment
- New information ratio: 0.88 (6 fully new findings, 2 partially new: history timeline and repin mechanics)
- Questions addressed: 1
- Questions answered: 1

## Reflection
- What worked and why: reading the four upstream diffs together with tag containment showed exactly where the file changes and how often the churn repeats; reading `repin.sh` directly tied that churn to the script's fail-stop rebase. Checking actual link targets in the reference copy exposed the move failure that a text-only comparison would have missed.
- What did not work and why: the earlier branch check assumed there might already be fork commits to test; there are 0 commits above 1.4.22, so the comparison had to rely on git's rebase behavior and the script rather than a replayed branch. The reference scripts do not cover their own moved copy because their roots are hard-coded.
- What I would do differently: add a small link-existence check for any proposed fork file and verify agent discovery of an outside file before choosing between the two non-conflicting layouts.

## Recommended Next Focus
Round 4: identify the missing fork-only rules: privacy, commit form, repin steps, migration numbers that must not clash with upstream, spec folders, the code skill and design system pattern, and paths with spaces. Use `fork/README.md` and the reference design-system layout, and decide where the fork rule file lives and how workers find it.

## SCOPE VIOLATIONS
None.

# Research: A private-fork AGENTS.md for HolyArrs 1.4.22

Status: iteration 5 of 5 complete. Scope: research and phase plan only; nothing in `fork/holyarrs/` is modified.

Iteration 5 reread every cited file and fixed three earlier citation errors: "27 of 81 release tags" means the file is present in 27 tags and was edited in 4 commits, not changed in 27 tags; the reference "three limits" paragraph is `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:50`, not `:74`; the "write only in the prompt-named folder" rule is the lab root `AGENTS.md:9`, not the fork file at `fork/holyarrs/AGENTS.md:9`. Phase 2 tests now drop the no-op `-tags structure` flag.

## What we know so far

- Upstream `fork/holyarrs/AGENTS.md` is a 55-line outside-contributor guide (`fork/holyarrs/AGENTS.md:1-55`). Its technical middle rules (lines 13-26, 37-50) hold in 1.4.22; its contributor process rules (lines 7-9, 52-55) do not apply to a private fork.
- `fork/repin.sh` replays fork commits with `git rebase --onto "$new" "$old" "$BRANCH"` (`fork/repin.sh:41`) and aborts the whole move on any conflict (`fork/repin.sh:42-45`). Upstream edited AGENTS.md four times in December 2026 (commits 9376b7d02, c44f4b6db, de0ae821d, 154bc3402). Any fork-side edit of the same file conflicts at repin unless handled.
- `openapi.json` is at `app/backend/cmd/holyarrs/openapi.json` (`app/backend/cmd/holyarrs/openapi_test.go:195-196`), not repo root; the generator is `go:generate go test -run TestOpenAPIGenerated -update .` (`app/backend/cmd/holyarrs/openapi.go:15`).
- Contradiction open: `docs/dev/modules.md:118` says structure checks mostly need `-tags structure`, and `AGENTS.md:45` passes it, but no Go file in 1.4.22 declares `//go:build structure`.
- `TestNoBannedWords` scans `app/frontend/src`, `docs/` and `README.md` (`app/backend/cmd/holyarrs/words_test.go:69-80`), not `AGENTS.md`.
- Upstream AGENTS.md is now 3 weeks old and still moving: added 2026-12-07 (`9376b7d02`, 20 lines), expanded same day (`c44f4b6db`, 55 lines after later edits), one line 2026-12-13 (`de0ae821d`), two lines 2026-12-28 (`154bc3402`). The file is present in 27 of 81 release tags (1.3.29 through 1.4.22) and changed in 4 commits; latest edit shipped in 1.4.20-1.4.22.
- `repin.sh` replays our commits with `git rebase --onto` (`fork/repin.sh:41`) and aborts the whole move on any conflict (`fork/repin.sh:42-45`). The fork branch has 0 commits above base 1.4.22 today, and `.gitattributes` has no merge driver.
- Layout verdict: editing tracked `AGENTS.md` conflicts with recurring upstream edits and drops new upstream rules if we keep our copy. An out-of-tree fork file (e.g. `fork/AGENTS.md`) cannot conflict with repin at all; an in-repo sibling file (e.g. `fork/holyarrs/AGENTS.fork.md`) avoids conflict unless upstream adds that path. Both need a pointer in `fork/README.md` (currently line 21 points only to `holyarrs/AGENTS.md`). Discovery from outside the repo is UNKNOWN.
- Reference links to sibling folders break when moved: in `reference/transcriber`, `design-system/START.md:20-24`, `README.md:46,51` and `sk-code--skilled-transcriber/SKILL.md:48` point to paths that do not exist; token symlinks target `../../native/...` which is absent. The link-repair scripts hard-code `app/design-system` and `app/native/...` roots (`check-readme-shape.py:29-30`), so they do not repair a moved copy.

## Rule classification (iteration 1)

| Upstream rule | Lines | Verdict | Reason |
|---|---|---|---|
| Read README + CONTRIBUTING | 3 | Change | Keep README; point contributor link at fork notes |
| Search/open issues, PR scope, forum, security | 7-9 | Drop | No issues or PRs upstream; nothing pushed |
| Module boundaries, SQL home, core/outbound | 13 | Keep | Backed by `architecture.md:65-71`, `modules.md:65` |
| Wording and user docs | 14 | Keep | Applies to any behavior change |
| English i18n message files | 15 | Keep | Dir exists with per-module JSON |
| Settings card CSS | 16 | Keep | File exists; added upstream 2026-12-28 |
| Other languages in HolyArrs-Languages | 17 | Change | Fork publishes no release or language packs |
| Stored and sent names stable | 18 | Keep | Snapshot tests in `modules.md:131` |
| Numbered migrations, never edit released | 19 | Keep + add | Add fork migration-number rule after repin |
| Comment rules | 20 | Keep | `modules.md:98`, `TestCommentHygiene` |
| Held-back switches | 21 | Keep | `architecture.md:70` |
| Route/OpenAPI/apidoc rules | 25 | Keep + clarify | Name full `app/backend/cmd/holyarrs/openapi.json` path |
| Docs and banned words | 26 | Keep | `words_test.go:69`; note AGENTS.md not scanned |
| Plugin repo/signing/issue rules | 30-33 | Change | Keep boundary rule only; drop "open an issue first" |
| Setup/Testing discipline | 37 | Keep | Matches `testing.md:18-67` |
| Nine check commands | 38-50 | Keep | Match `testing.md:25-59`, `Makefile:13-15`, `package.json:9-14`; `-tags structure` anomaly open |
| PR template, link issue | 52 | Drop | No PRs |
| PR screenshots | 53 | Change | Keep local before/after pictures only |
| Commit/PR title form | 54 | Change | Keep `Area: what changes` for replayed fork commits |
| Contributor review + CLA + maintainers | 55 | Drop | Private fork has no CLA or upstream review |

## Fork-only rules (iteration 4)

Each family is absent from `fork/holyarrs/AGENTS.md` except the partial migration and commit lines; `fork/README.md:19-24` overlaps privacy, small commits and migration checks only.

- **Privacy.** Never push, never open upstream issues/PRs/forum posts, never publish releases, language packs or plugins; ask the owner before anything becomes public; state the AGPL-3.0 network-use note. Keep secrets and private library data out of tracked files; use synthetic fixtures (`fork/README.md:3,24`; `fork/repin.sh:7`; `fork/holyarrs/.gitignore:7-14`; `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:92`).
- **Commit form.** `Area: what changes` title, plain body, no tool footers or trailers; one feature per small commits; put commands and manual checks actually run in the body; drop the fork README's "later pull request" wording; commit everything before repin (`fork/holyarrs/AGENTS.md:52,54`; `fork/README.md:17,22`; `fork/repin.sh:17`).
- **Repin steps.** `./repin.sh status`, commit on branch `sofa-time`, `./repin.sh [tag]`; conflict aborts and restores while naming files, resolve by hand with the printed `git rebase --onto` command; `./repin.sh undo` only before new commits; rerun checks from AGENTS.md; re-check migration numbers; never push (`fork/README.md:10-17`; `fork/repin.sh:7,15-18,20,27-32,41-45,50`).
- **Migrations addendum.** Use highest existing number + 1 in the right folder (today 0292 main, 0005 events), never a gap; loader rejects duplicate numbers; `TestMigrationsUnchanged` needs a targeted `-update`; after every repin recheck the max; if upstream claimed a fork number, renumber before a real DB applies it and never renumber an applied migration in place (`fork/holyarrs/AGENTS.md:19`; `fork/README.md:23`; `app/backend/internal/core/database/migrate.go:167-168,195-200,243-248`; `app/backend/tools/structurecheck/snapshot_test.go:69-104`).
- **Spec folders.** Work lives in `specs/NNN-<slug>/` with child `001-research-<slug>/` (`research/`, `scratch/`); numbers 001-013 used, next 014; write only in the prompt-named folder (lab root `AGENTS.md:9`); specs sit outside `fork/holyarrs/` so repin never touches them (`fork/repin.sh:9-11`). Parent spec files 001/002 are still scaffolds (`specs/001-holyarrs-code-skill/spec.md:63`).
- **Code skill.** Point at the future private skill in `.skilled/skills/local-sk-code--holyarrs/`: git-ignored `local-*` folder, `graph-metadata.json` with `family: sk-code` and `surface_detection` role `specific`, label and markers; hub files never name it. No `local-*` skill exists today; the rule must include a fallback and be activated when packet 001 builds the skill (`.skilled/skills/sk-code/README.md:172-177`; `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:56,117`; sibling `001` build-test-repin research line 22).
- **Design system.** Open the future design-system `START.md` before a visible UI change, use tokens only, update the folder in the same commit, run its check; the reference has three limits on what a designer may change alone (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:50,74,91`; `reference/transcriber/design-system/README.md:44`; `START.md:17-32`). Packet 002 plans the folder; it is not built yet.
- **Paths and shell quoting.** Quote every path in shell commands and wrap repo paths in backticks; route folders `(frame)` and `(home)` contain parentheses (`fork/holyarrs/AGENTS.md:16`); reference privacy path `~/Library/Application Support/Skilled Transcriber` has spaces (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:92`); keep `path:line` citations whole; `repin.sh` already quotes `$REPO` and `$0` (`fork/repin.sh:9`). Current workspace path has no spaces; the in-tree hazards are parentheses and Application Support.

## Open questions

None. All five key questions are answered; iteration 5 closed the last one.

## Full outline of the fork `AGENTS.md` (iteration 5)

Location: out-of-tree `fork/AGENTS.md`. Pointer in `fork/README.md:21`.

1. **Purpose and scope.** Private fork of HolyArrs 1.4.22; read `fork/README.md` and `fork/holyarrs/AGENTS.md`; nothing is pushed or published; ask the owner before anything becomes public (`fork/README.md:3,24`; `fork/repin.sh:7`).
2. **Privacy.** Never push, open upstream issues or PRs, post on the forum, publish releases, language packs or plugins; AGPL-3.0 network-use note; keep secrets and private library data out of tracked files and use synthetic fixtures (`reference/transcriber/sk-code--skilled-transcriber/SKILL.md:92`).
3. **Repin.** Branch `sofa-time`; commit everything first; `./repin.sh status`, `./repin.sh [tag]`, `./repin.sh undo` only before new commits; a conflict stops the move and prints the hand rebase command; rerun the checks after every repin (`fork/repin.sh:10,16-17,27-32,41-45,50`; `fork/README.md:10-17`).
4. **Where work lives.** Specs under `specs/NNN-<slug>/` with child `001-research-<slug>/{research,scratch}/`; write only in the prompt-named folder (lab root `AGENTS.md:9`); specs sit outside `fork/holyarrs/` so repin never touches them (`fork/repin.sh:9-11`).
5. **Modules and app rules.** Module boundaries and `core/outbound` (`docs/dev/architecture.md:65-71`), wording/docs, English i18n under `app/frontend/src/lib/core/i18n/messages/en/` (fork keeps English only), settings card look from `app/frontend/src/routes/(frame)/settings-content.css`, stored and sent names stable, comment rules, held-back switches (`docs/dev/setup.md:79-81`).
6. **Migrations addendum.** New numbered SQL in `app/backend/internal/core/database/migrations/main/` or `events/`; take highest existing number + 1 (today 0292 and 0005), never a gap; never edit a released file; `TestMigrationsUnchanged` needs a targeted `-update`; recheck the max after every repin and renumber before a real database applies a fork migration if upstream claimed the number (`fork/holyarrs/AGENTS.md:19`; `app/backend/internal/core/database/migrate.go:165-170`; `snapshot_test.go:69-75`; `fork/README.md:23`).
7. **API and docs.** Routes in each module's `routes.go` (movies: `routes_collections.go:26`) with permissions; `openapi.json` at `app/backend/cmd/holyarrs/openapi.json`; `go generate ./cmd/holyarrs` / `go test -run TestOpenAPIGenerated -update .`; route snapshot in the same change; rewrite `docs/dev/api-routes.md` with `go run ./app/backend/tools/apidoc`; docs under `docs/<section>/` with `TestNoBannedWords` (scope named; it does not scan `AGENTS.md`).
8. **Plugins.** Change plugin code only when the plugin system itself must change; no "open an issue first" (`fork/holyarrs/AGENTS.md:30-33`).
9. **Code skill and design system pointers (conditional until packets 001 and 002 build them).** Open `.skilled/skills/local-sk-code--holyarrs/SKILL.md` and the design-system `START.md` before UI work, use tokens only, update the design-system folder in the same commit, run its check, keep the three limits on designer edits (`.skilled/skills/sk-code/README.md:170-177`; `reference/transcriber/sk-code--skilled-transcriber/SKILL.md:50,74,91`; `reference/transcriber/design-system/README.md:44-47`).
10. **Paths and quoting.** Backtick repo paths, quote shell paths, watch route folders `(frame)` and `(home)`, keep `path:line` citations whole, avoid cross-folder relative links because they broke in the moved reference (`reference/transcriber/design-system/START.md:20-24`).
11. **Commit form.** `Area: what changes` title, plain sentences, no tool footers or trailers, one feature per small commit, list commands and manual checks actually run; no PR template, screenshots-in-PR or CLA rules (`fork/holyarrs/AGENTS.md:52-55`; `fork/README.md:22`).
12. **Checks block.** Setup/build/vet/test/check/lint/test/e2e commands from `fork/holyarrs/AGENTS.md:40-50`, with the structure check written without the no-op tag (`go test ./app/backend/tools/structurecheck`), a note that `go test ./...` is long (`Makefile:15`), and a note that `TestNoBannedWords` misses `AGENTS.md`.

## Layout check against how the fork moves (iteration 3-4)

- `fork/repin.sh` sets `REPO` to `holyarrs/` (`fork/repin.sh:9-11`), requires branch `sofa-time` clean (`fork/repin.sh:15-18`), and runs `git rebase --onto "$new" "$old" "$BRANCH"` (`fork/repin.sh:41`). Any conflict prints files, aborts, and stops the move (`fork/repin.sh:42-45`). The branch currently has 0 commits above 1.4.22.
- Upstream edits `AGENTS.md` four times in 22 days, twice inserting at line 16. A fork commit that edits tracked `AGENTS.md` will conflict again on such hunks; resolving in our favour loses new upstream rules such as the Settings CSS line (`AGENTS.md:16`) and screenshot line (`AGENTS.md:53`).
- Recommended location: out-of-tree `fork/AGENTS.md` beside `fork/README.md` and `fork/repin.sh`. It never enters the rebase, and an untracked file inside `fork/holyarrs/` would fail the clean-worktree check (`fork/repin.sh:17`). In-repo fallback is committed `fork/holyarrs/AGENTS.fork.md` (conflict risk only if upstream adds the same path).
- Discovery: `fork/README.md:21` currently points only to `holyarrs/AGENTS.md` and must point to the fork file too. Automatic parent walk-up from `fork/holyarrs/` to `fork/AGENTS.md` is UNKNOWN; task prompts should name the file.
- Reference lesson: cross-folder relative links break on a depth-changing move (many missing links in `reference/transcriber`), and their link scripts assume the original `app/...` roots. The fork rule file should avoid cross-folder relative links or use fixed repo-root paths.

## Fact check against 1.4.22 (iteration 2)

Each technical statement and command in `fork/holyarrs/AGENTS.md:13-50` was checked against the tree:

- **Modules** (line 13): true. 25 modules in `docs/dev/modules.md:17-45` match `layers` in `app/backend/tools/structurecheck/allow.go:13-39` and `Modules` in `structure_test.go:19-21`; layer numbers match including the gap at layer 12. Boundary rules match `architecture.md:65-71,84-88`.
- **Routes in `routes.go`** (line 25): mostly true. 21 of 25 modules have `routes.go`; `importer`, `library` and `suggest` have none; `movies` defines `Routes` in `routes_collections.go:26`. Fix the wording to "each module's `routes.go` (movies: `routes_collections.go`)".
- **Migrations** (line 19): true. Main migrations end at `0291_iptorrents_cookie_site.sql` with gaps (e.g. 0244 then 0275). `loadMigrations` (`app/backend/internal/core/database/migrate.go:151-181`) rejects non-numeric names and duplicate numbers, not gaps. `TestMigrationsUnchanged` (`snapshot_test.go:69-104`) hashes both folders against `testdata/baseline-migrations.txt`. A fork must use max+1 (0292), not a gap, or a future upstream migration can clash.
- **i18n** (lines 15, 17): true. `app/frontend/src/lib/core/i18n/messages/en/` holds English JSON; only `en/` exists in 1.4.22. `pack-lang.mjs:16,40` packs every non-`en` folder and runs in `npm run build` (`package.json:9`). External `HolyArrs-Languages` repo state is UNKNOWN (not fetched).
- **OpenAPI** (line 25): the spec is at `app/backend/cmd/holyarrs/openapi.json` (`openapi_test.go:196`, `openapi.go:16`), not repo root. `TestOpenAPIGenerated` fails on drift (`openapi_test.go:120-136`); generator is `go generate ./cmd/holyarrs` (`openapi.go:15`). `TestRouteTableUnchanged` (`snapshot_test.go:150-183`) and `go run ./app/backend/tools/apidoc` (`apidoc/main_test.go:11-26`) confirm the rest.
- **Structure check** (line 45): the `-tags structure` flag is a no-op. No Go file in 1.4.22 has a `structure` build tag (130 tagged files use linux/unix/lab/labms/labkeys/noupdater/windows). `go test ./app/backend/tools/structurecheck` passed without the tag in 28.173s. `docs/dev/modules.md:118` and `docs/dev/testing.md:45` are stale on this point.
- **Banned words** (line 26): true and slightly wider. `TestNoBannedWords` (`words_test.go:69-80,125-158`) scans `app/frontend/src`, `docs/`, `README.md`, and `openapi.json` names/descriptions; optionally sibling `plans/` with `HOLYARRS_REQUIRE_PLANS`. It does not scan `AGENTS.md`. Targeted run passed in 0.66s.
- **Commands** (lines 40-50): all nine exist and match `testing.md:25-59`, `setup.md:23-29`, `Makefile:8-24`; `npm ci` is in setup, `go test ./...` is long (`Makefile:15` sets 25 min timeout).
- **Other pointers**: `settings-content.css` exists (381 lines); `setup.md:79` anchor exists; `docs/dev/plugins.md:12` matches the plugin claims.
- **Reference skill layout**: `reference/transcriber/design-system/START.md:20-24` and `README.md:46-51` link by relative path into the sibling `sk-code--skilled-transcriber` folder for recipes and references; `scripts/check-readme-shape.py:9` names its template. Rules are linked, not copied.

## Proposed build phases

Final order (iteration 5); each phase touches no app data or API and can be built, tested and committed alone. The skill and design system must exist before `fork/AGENTS.md` can point at them as live paths.

### Phase 1: Create the fork rule file skeleton and pointer
- Goal: put fork rules where repin cannot conflict and workers can find them, with the stable sections in place from day one.
- Exact files: new out-of-tree `fork/AGENTS.md`; edit `fork/README.md:21` to point at both `holyarrs/AGENTS.md` and `AGENTS.md`. Fallback only: committed `fork/holyarrs/AGENTS.fork.md`.
- Content: purpose, privacy, repin, spec folders, commit form, checks outline.
- Data and API changes: none.
- Tests: `bash fork/repin.sh status`; `git -C fork/holyarrs status --porcelain` stays empty; launch a worker in `fork/holyarrs/` with a prompt naming `fork/AGENTS.md` and confirm it reads it.
- Depends on: iteration 3-4 layout verdict.
- Breaks on newer release: out-of-tree file never enters repin; `fork/README.md` pointer is outside the HolyArrs repo; in-repo fallback conflicts only if upstream adds the same path.

### Phase 2: Carry over and correct the upstream technical rules
- Goal: carry over upstream lines 13-26 and 37-50 with corrected paths, commands and scope notes.
- Exact files: `fork/AGENTS.md`.
- Content: outline items 5-8 (module rules, English i18n, settings CSS, stored names, comments, held-back switches, migration addendum, routes/OpenAPI/apidoc with full `app/backend/cmd/holyarrs/openapi.json` path and `routes_collections.go` exception, docs/banned-words scope, plugins without the issue step).
- Data and API changes: none.
- Tests: `go vet ./...`; `go test ./app/backend/tools/structurecheck` (plain, no op `-tags structure`); `go test ./app/backend/cmd/holyarrs -run TestNoBannedWords`; `npm --prefix app/frontend run check`, `lint`, `test`; verify every cited path resolves with `test -e`. Log results and keep output to tail lines.
- Depends on: Phase 1; iteration 2 fact check.
- Breaks on newer release: rules tied to paths and commands (settings CSS 2026-12-28, migration max 0291) go stale at each repin; recheck on repin.

### Phase 3: Add fork-only rules and addenda
- Goal: complete privacy, commit form, repin steps, migration renumbering after repin, spec folders, paths-with-spaces quoting, and conditional pointers to the code skill and design system.
- Exact files: `fork/AGENTS.md` (and optional link to `fork/repin.sh`).
- Content: outline items 1-4, 9-12 with the skill/design-system bullet marked conditional until phase 4.
- Data and API changes: none.
- Tests: manual check every path/line against `fork/repin.sh`, `fork/README.md`, `fork/holyarrs/AGENTS.md` and `docs/dev/*`; `bash fork/repin.sh status`; confirm `git -C fork/holyarrs status --porcelain` empty.
- Depends on: Phase 2; iteration 4 rule findings.
- Breaks on newer release: migration collision after repin (`fork/README.md:23`), and upstream path/doc renames; rule says recheck after each repin.

### Phase 4: Build the private code skill and design system, then activate their pointers
- Goal: replace conditional pointers with live skill and design-system locations and same-commit rules.
- Exact files: per sibling packets `specs/001-holyarrs-code-skill` (`.skilled/skills/local-sk-code--holyarrs/{SKILL.md,ROUTER.md,graph-metadata.json,references/,recipes/...}`) and `specs/002-holyarrs-design-system` (`design-system/{START.md,DESIGN.md,components.json,tokens/,guides/,scripts/}`); edit the code-skill and design-system bullets in `fork/AGENTS.md` to drop the fallback wording.
- Data and API changes: none.
- Tests: run the skill/design-system check commands from packets 001 and 002 (routing check `node .skilled/bin/compiled-route.cjs --hub sk-code --prompt "holyarrs build and repin"`, design-system check script once written); verify every path in `fork/AGENTS.md` exists.
- Depends on: Phases 1-3; sibling packets 001 and 002 build phases (both are still scaffolds at `specs/001-holyarrs-code-skill/spec.md:63` and `specs/002-holyarrs-design-system/spec.md:1-30`).
- Breaks on newer release: path markers in `graph-metadata.json` (e.g. `app/backend`, `app/frontend`, `fork/repin.sh`), design-system file layout and check scripts must be rechecked after each repin; `.skilled/skills/local-*` stays git-ignored.

### Phase 5: Add a small consistency check and finish
- Goal: verify every path, command and rule link named by `fork/AGENTS.md` still resolves after each repin.
- Exact files: `fork/AGENTS.md`; new small script under `fork/` outside `fork/holyarrs/` (for example `fork/check-agents-paths.sh`); optional pointer in `fork/README.md`.
- Data and API changes: none.
- Tests: run the check script, then the standard command block from `fork/AGENTS.md`; `git -C fork/holyarrs status --porcelain` empty before repin.
- Depends on: Phases 1-4.
- Breaks on newer release: renamed docs, commands or routes; rerun the script after every `repin.sh` and fix before committing the move.

## Corrections after review

- Discovery: OpenCode 2.7.0 outside the home folder stops at the git root, so it does not reach `fork/AGENTS.md` by walking up, and each tool needs its own loaded file (shared decision 66).
- Phase 2 and 4 tests: the compiled routing check is not used, and checks use the scripts of the skill itself (shared decisions 13 and 65).
- Structure check: keep `-tags structure`, as the HolyArrs docs have it (review notes, General).
- Migrations: our files do not take the next number in `main` or `events`, they stand in `migrations/fork/` (shared decisions 1 and 2).
- Design system: the three limits come from the reference app and are not defined for HolyArrs.
- Phase 4 rules: "same-commit" cannot hold for the code skill, which stands in the repository of `fork/`; it means the same piece of work (shared decision 73).
- The fork is public, not private (shared decision 120), and the specs stand on HolyArrs 1.4.26 (shared decision 130).

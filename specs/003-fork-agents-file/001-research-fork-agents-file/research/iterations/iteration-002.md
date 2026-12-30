# Iteration 2: Verify every fact and check command in upstream `AGENTS.md` against HolyArrs 1.4.22

## Focus
Round 2 of 5: Which facts and commands in it are true in the 1.4.22 code (modules, migrations, i18n, OpenAPI, structure check, banned words), checked one by one?

Selected interpretation: check each technical statement and each of the nine check commands in `fork/holyarrs/AGENTS.md` (lines 13-50) against the 1.4.22 tree, with execution evidence for the cheap Go checks. Fork-only rules remain for round 4; repin layout remains for round 3. Only the quick start of the reference-skill comparison is captured here.

## Actions Taken
1. Read state: config, strategy, registry, last state-log rows; read `fork/holyarrs/AGENTS.md` lines 1-55.
2. Checked modules, layer order, module files, migrations, i18n, OpenAPI, banned-word checks, plugin docs and held-back-switch docs with `rg`, targeted `sed` ranges and directory listings.
3. Ran `go test ./app/backend/tools/structurecheck` (no build tag): exit 0, `ok ... 28.173s`.
4. Ran `go test ./app/backend/cmd/holyarrs -run 'TestNoBannedWords|TestOpenAPIGenerated' -v`: exit 0; `TestOpenAPIGenerated` PASS 0.37s, `TestNoBannedWords` PASS 0.66s.
5. Inspected build tags across all Go files (`rg '^//go:build'`): 130 tagged files, none with a `structure` tag.
6. Checked how `reference/transcriber/design-system` links into `sk-code--skilled-transcriber`.

## Findings

1. **Module list and layer order in `docs/dev/modules.md` match the enforcement code.** The docs table names 25 modules (`docs/dev/modules.md:17-45`); `allow.go` defines the same 25 names in `var layers` (`app/backend/tools/structurecheck/allow.go:13-39`) and `structure_test.go` lists the same set in `Modules` (`app/backend/tools/structurecheck/structure_test.go:19-21`). Layer numbers match the docs table lines 49-63, including the gaps at layer 12 and the missing "nothing imports discover" note (`docs/dev/modules.md:47`, `app/backend/tools/structurecheck/allow.go:29`). `docs/dev/modules.md:47` names `allow.go` as the source of truth, which is true for order; `structure_test.go:19` duplicates the module name list. [SOURCE: fork/holyarrs/docs/dev/modules.md:47] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:13]

2. **Module-boundary rules in `AGENTS.md:13` hold.** `architecture.md:65-71` states layer order, SQL only in `store*.go`, shared tables via core, and every outside call through `core/outbound`; `architecture.md:84` and `:88` state that `service.go` holds logic other modules call and `lib/<module>/index.ts` is what other modules may use. [SOURCE: fork/holyarrs/docs/dev/architecture.md:65] [SOURCE: fork/holyarrs/docs/dev/architecture.md:88]

3. **"Routes live in each module's `routes.go`" is mostly true but false for movies.** 21 of 25 module folders have `routes.go`; `importer`, `library` and `suggest` have no route file (backend-only modules). `movies` has no `routes.go`: its `Routes` method is in `app/backend/internal/movies/routes_collections.go:26`. [SOURCE: fork/holyarrs/app/backend/internal/movies/routes_collections.go:26]

4. **Migrations rule is true but the "next free number" wording is ambiguous because numbering has gaps.** Main migrations in 1.4.22 end at `0291_iptorrents_cookie_site.sql` with gaps before it (e.g. `0244` then `0275`, `0286` then `0290`); events migrations end at `0004_events_via_plugin.sql`. `loadMigrations` rejects non-numeric names and duplicate numbers (`app/backend/internal/core/database/migrate.go:151-181`) but does not require contiguous or ascending-above-max numbers; it sorts by version (same file). `TestMigrationsUnchanged` hashes every migration in both folders against `testdata/baseline-migrations.txt` (`app/backend/tools/structurecheck/snapshot_test.go:69-104`), so editing or adding a file fails until the baseline is updated. A fork should take max existing number + 1 (0292) rather than a gap, or a later upstream migration can claim the same number. [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrate.go:165] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:71]

5. **i18n path and English-only rule hold.** `app/frontend/src/lib/core/i18n/messages/en/` contains the English JSON message files (accounts, alerts, arrapi, core, discover, downloads, frame, health, home, library, mediafiles, mediaservers, metadata, migrate, movies, music and more); `messages/` contains only `en/` in 1.4.22. `pack-lang.mjs` loads `src/lib/core/i18n/messages`, packs every directory except `en` (`app/frontend/scripts/pack-lang.mjs:1-63`, `:16`, `:40`), and `npm run build` runs it (`app/frontend/package.json:9`). The external `HolyArrs/HolyArrs-Languages` repo itself was not fetched, so the claim that other languages live there is UNKNOWN outside this repo; the repo evidence is consistent with it. [SOURCE: fork/holyarrs/app/frontend/scripts/pack-lang.mjs:16] [SOURCE: fork/holyarrs/app/frontend/package.json:9]

6. **OpenAPI path in upstream `AGENTS.md` is wrong as written.** The spec lives at `app/backend/cmd/holyarrs/openapi.json` (constant `specFile = "openapi.json"` in `app/backend/cmd/holyarrs/openapi_test.go:196`, embedded by `openapi.go:16`), not repo root. `TestOpenAPIGenerated` fails when code and file drift (`openapi_test.go:120-136`); the generator is `//go:generate go test -run TestOpenAPIGenerated -update .` (`app/backend/cmd/holyarrs/openapi.go:15`). [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:196] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15]

7. **Route snapshot and apidoc command hold.** `TestRouteTableUnchanged` compares the route snapshot to `testdata/route-table.txt` (`app/backend/tools/structurecheck/snapshot_test.go:150-183`); `TestAPIDocUpToDate` in `app/backend/tools/apidoc/main_test.go:11-26` checks `docs/dev/api-routes.md` against the route table and names `go run ./app/backend/tools/apidoc` as the fix. `docs/dev/api.md:86-88` documents the same workflow. [SOURCE: fork/holyarrs/app/backend/tools/apidoc/main_test.go:12] [SOURCE: fork/holyarrs/docs/dev/api.md:86]

8. **`-tags structure` is a no-op in 1.4.22 and the docs are stale.** No Go file has a `structure` build constraint: 130 files carry build tags (`linux`, `unix`, `lab`, `labms`, `labkeys`, `noupdater`, `!noupdater`, `!linux`, `!unix`, `windows`), none uses `structure`. `go test ./app/backend/tools/structurecheck` without the tag exited 0 in 28.173s, so every guard in that package runs in a plain test run. `docs/dev/modules.md:118` ("Most need `-tags structure`"), `docs/dev/testing.md:45` and `AGENTS.md:45` still pass the tag. It works, but the tag is not required and hides nothing. [SOURCE: fork/holyarrs/docs/dev/modules.md:118] [SOURCE: fork/holyarrs/docs/dev/testing.md:45]

9. **`TestNoBannedWords` scope is slightly wider than `AGENTS.md:26` says.** The test walks `app/frontend/src` (source files), `docs/` and `README.md` (`app/backend/cmd/holyarrs/words_test.go:69-80`), then walks `openapi.json` names, summaries, descriptions, operationIds and titles (`words_test.go:125-158`). It also checks the sibling `plans/` folder only when `HOLYARRS_REQUIRE_PLANS` is set (`words_test.go:82-88`). It does not scan `AGENTS.md`. The targeted run passed in 0.66s with the "plans outside the repo not checked" log line. [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:69] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:128]

10. **All nine check commands exist and match docs, with two nuances.** Commands match `docs/dev/testing.md:25-59` and `docs/dev/setup.md:23-29` and `Makefile:8-24`; `npm --prefix app/frontend ci` is in setup, not testing. `go test ./...` is noted as long (`testing.md:51`) and `Makefile:15` sets a 25 min timeout. The `-tags structure` line is the no-op in finding 8. [SOURCE: fork/holyarrs/docs/dev/testing.md:25] [SOURCE: fork/holyarrs/Makefile:15]

11. **Settings card CSS and held-back switch pointers resolve.** `app/frontend/src/routes/(frame)/settings-content.css` exists (381 lines). The anchor `docs/dev/setup.md#turn-on-a-held-back-feature` matches `### Turn on a held-back feature` at `docs/dev/setup.md:79`, and `architecture.md:70` confirms held-back features register a switch with `core/startup` and hide their route. [SOURCE: fork/holyarrs/docs/dev/setup.md:79] [SOURCE: fork/holyarrs/docs/dev/architecture.md:70]

12. **Plugin claims match the docs.** `docs/dev/plugins.md:12` says plugins live in the external `HolyArrs/HolyArrs-Plugins` repo, not this one, and that each plugin folder holds Go source plus `holyarrs-plugin.json`. The repo has `app/backend/internal/plugins` for the engine, so "change this repo only when the plugin system itself must change" matches the documented boundary. [SOURCE: fork/holyarrs/docs/dev/plugins.md:12]

13. **Reference skill usage: project files link into the skill folder instead of copying rules.** `reference/transcriber/design-system/START.md:20-24` and `design-system/README.md:46-51` point to `../../sk-code--skilled-transcriber/recipes/...` and `references/swiftui/design-system-folder.md`; `design-system/scripts/check-readme-shape.py:9` names `sk-code--skilled-transcriber/assets/templates/design-system-readme-template.md`. This is a sibling folder linked by relative paths, not a file merged into the skill. [SOURCE: reference/transcriber/design-system/START.md:20] [SOURCE: reference/transcriber/design-system/README.md:46]

## Questions Answered
- Which facts and commands in it are true in the 1.4.22 code (modules, migrations, i18n, OpenAPI, structure check, banned words), checked one by one?

## Questions Remaining
- How did upstream change AGENTS.md over its history, and which file layout survives a repin best: replace, overlay file, or a fork file next to it, tested against how fork/repin.sh works?
- Which fork-only rules are missing: privacy, commit form, repin steps, migration numbers that must not clash with upstream, spec folders, code skill and design system, paths with spaces?
- Which earlier claims fail when each cited file is opened again, and what is the full outline of our AGENTS.md plus the ordered build phases?

## Ruled Out
- Trusting `-tags structure` as needed: the whole structurecheck package passes without it and no `structure` build tag exists.
- Taking any gap number in the migration range as "next free": gaps exist (e.g. 0245-0274) and a fork using one can collide with future upstream numbering.

## Dead Ends
- No path in `AGENTS.md` failed to resolve. Two statements need correction: `openapi.json` lacks the `app/backend/cmd/holyarrs/` prefix; `routes.go` is not universal (movies uses `routes_collections.go`; three backend-only modules have none).

## Edge Cases
- Ambiguous input: none. Scope read as one-by-one verification of lines 13-50.
- Contradictory evidence: `docs/dev/modules.md:118` and `docs/dev/testing.md:45` say structure checks need `-tags structure`, but no Go build tag `structure` exists and the package passes without it. Resolved in favour of the code and execution evidence; the docs are stale.
- Missing dependencies: external `HolyArrs/HolyArrs-Languages` and `HolyArrs/HolyArrs-Plugins` repos were not fetched; local evidence is consistent with the claims, external repo state is UNKNOWN.
- Partial success: none; both targeted test runs passed and all planned checks completed.

## Sources Consulted
- `fork/holyarrs/AGENTS.md:1-55`
- `fork/holyarrs/docs/dev/modules.md:1-140`
- `fork/holyarrs/docs/dev/testing.md:1-135`
- `fork/holyarrs/docs/dev/architecture.md:55-130`
- `fork/holyarrs/docs/dev/setup.md:23-95`
- `fork/holyarrs/docs/dev/api.md:60-90`
- `fork/holyarrs/docs/dev/plugins.md:12-16`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go:1-56`
- `fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:18-25`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:40-186`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/baseline-migrations.txt` (tail)
- `fork/holyarrs/app/backend/internal/core/database/migrate.go:140-185`
- `fork/holyarrs/app/backend/internal/movies/routes_collections.go:26`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:1-30`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:120-200`
- `fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:1-170`
- `fork/holyarrs/app/backend/tools/apidoc/main_test.go:1-30`
- `fork/holyarrs/app/frontend/scripts/pack-lang.mjs:1-63`
- `fork/holyarrs/app/frontend/package.json:1-25`
- `fork/holyarrs/Makefile:1-25`
- `reference/transcriber/design-system/START.md:20-24`, `README.md:46-51`, `scripts/check-readme-shape.py:9`

## Assessment
- New information ratio: 0.88 (10 fully new findings, 3 partially new: OpenAPI path, structure tag, command list)
- Questions addressed: 1
- Questions answered: 1

## Reflection
- What worked and why: running the two cheap Go test packages and scanning all build tags turned two documented claims into execution evidence; `rg -n` over targeted files gave exact line anchors without reading whole large files.
- What did not work and why: relying on the earlier iteration's note that all paths existed hid the `openapi.json` root-path error until the test file was opened; the docs' `-tags structure` sentence is simply stale.
- What I would do differently: run the structurecheck package without the tag earlier and compare every `AGENTS.md` path against its literal location, not just existence somewhere.

## Recommended Next Focus
Round 3: compare the three file layouts (replace upstream `AGENTS.md`, overlay a separate file that upstream does not touch, or a sibling fork file) against `fork/repin.sh` and the 4 upstream AGENTS.md commits from iteration 1. Also finish the reference comparison: how `design-system` links to the sibling skill folder across moves.

## SCOPE VIOLATIONS
None.

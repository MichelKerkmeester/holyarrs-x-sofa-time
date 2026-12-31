# Iteration 5: Re-verify cited claims and finalize the ordered build phases

## Focus

Round 5 of 5: re-open the files cited by the proposed phases against HolyArrs 1.4.22, record every claim that fails, and finalize `research.md` with the ordered build phases (files, tests, acceptance checks, dependencies, newer-release breakage). Scope stayed on re-verification: no new feature discovery, no code changed.

## Actions Taken

1. Re-read the state files (config, strategy, last rows of the state log) and the current `research.md` (188 lines before this iteration's edits).
2. Counted the capped files (`TitlePage.svelte` 794, `SeasonFolds.svelte` 138, `accounts/scopes.go` 800, `core/parts/table.go` 800, `title-owned.svelte.ts` 350) and read `TestFileSizeCap` in `structure_test.go`.
3. Checked the route permissions named by the phases in `accounts/scopes.go` (`POST /titles`, `PUT /titles/{id}/seasons/{number}`, `POST /titles/{id}/search`, `GET /titles/{id}/files/{fid}/save`, `GET/PUT /settings/title-defaults`, `GET /settings/release-gate`, `GET /pick-rules`, `GET /library-folders`, `GET /my/watched`, `PUT /titles/{id}/watched`).
4. Checked the files and folder names the phases promise: `lib/library/` (missing), `lib/mediafiles/save-to-device.ts` (`saveHref`), `messages/en/` contents (no `lists.json`), `shows/SeasonCard.svelte` (not yet present, as planned), `discover/index.ts`, `shows/index.ts`, `docs/dev/api-routes.md`, `cmd/holyarrs/openapi.json`, latest main migration (`0291_iptorrents_cookie_site.sql`).
5. Checked the e2e projects in `playwright.config.ts` (`phone` 47, `a11y` 56, `lists` 62, `shows` 98, `kid` 158), `testDir: '../tests'`, and the package scripts (`build`, `check`, `lint`, `test`, `e2e`, `test:e2e:phone-audit`).
6. Read `KidGate` (`kid.go:382-384`), `showOwnedWords` (`title-library-words.ts:117-125`), the hero `actions` snippet (`TitlePage.svelte:560-592`), `EpisodeList` props (`EpisodeList.svelte:29-36`), `SeasonFolds` props (`SeasonFolds.svelte:17`), `watched.svelte.ts` (whole file) and `testing.md` commands.
7. Edited `research.md` (progressive synthesis) to fix the failed claims and re-check the phase list.

## Findings

1. **Phase 5 contradicted its own route rule.** The phase text proposed a new `/api/v1/my/watched/...` write route owned by feature 2, while the route table and screen map say per-person writes are feature 1's `POST /api/v1/my/plays`, `PUT`/`DELETE /api/v1/my/plays/{id}` and `GET /api/v1/my/plays`. Fixed: Phase 5 calls feature 1's routes only, owns no write route, and hides Mark watched until they ship. `[SOURCE: specs/context/holyarrs/concept/feature-01.md:44]` `[INFERENCE: based on feature-01.md:44 and the Phase 4/5 route section in research.md]`
2. **Phases 4 and 5 listed 800-line files in their exact-file lists.** `accounts/scopes.go` and `core/parts/table.go` are exactly 800 lines and `TestFileSizeCap` fails any `.go`, `.svelte` or `.ts` file over 800 lines (test files excluded). Listing them contradicted the same phases' rule to use new `scopes_*`/`table_*` init files. Fixed: Phase 4 names new `accounts/scopes_watched.go` and `core/parts/table_watched.go`; Phase 5 adds no backend route. `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:317-329]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:800]` `[SOURCE: fork/holyarrs/app/backend/internal/core/parts/table.go:800]`
3. **Phase 2 named a folder that does not exist.** `app/frontend/src/lib/library/` is absent in 1.4.22 and no `library/` module sits under `lib/`. The existing save link is `saveHref` in `lib/mediafiles/save-to-device.ts`, which already returns `''` when the file is missing, the caller lacks `save_files`, or the caller is a Kid. Fixed: Phase 2 reuses `save-to-device.ts`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/mediafiles/save-to-device.ts:4-9]`
4. **Kid status code was wrong in the screen map.** Row 9 said a Kid above their limit gets 403; `KidGate` answers 404 for any `/titles/{id}` route of a title above their limit. Fixed to 404, matching the failure-mode section. `[SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:382-384]`
5. **The title page has no line budget for five phases of inline edits.** `TitlePage.svelte` is 794 lines against the 800 cap. Adding an import plus snippet use in Phase 1, then more controls in Phases 2, 3, 5, 6 and 7, will fail `TestFileSizeCap` unless lines are moved out once. Fixed: Phase 1 extracts the hero `actions` snippet (`TitlePage.svelte:560-592`) into a new `TitleHeroActions.svelte` and later phases edit that new file. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:560-592]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:317-329]`
6. **Phase commands lacked their working directory and `go build`/`go vet`.** `go.mod` sits at `fork/holyarrs/go.mod` and the phase commands (`npm --prefix app/frontend`, `go test ./app/backend/...`) only resolve from `fork/holyarrs/`. `docs/dev/testing.md` also opens with `go build ./...` and `go vet ./...`. Fixed: the phase section now says to run every command from `fork/holyarrs/` and to add build and vet to Go phases. `[SOURCE: fork/holyarrs/go.mod:1]` `[SOURCE: fork/holyarrs/docs/dev/testing.md:18-24]` `[SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:10]`
7. **Message file paths were shorthand and one file does not exist.** Message files live in `app/frontend/src/lib/core/i18n/messages/en/`; that folder has `discover.json`, `shows.json`, `mediafiles.json`, `library.json`, `ui.json`, `requests.json` and others, but no `lists.json`. Fixed: Phases 2, 3, 4 and 6 use the full path and Phase 6 no longer names `lists.json`. `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json:1]` `[SOURCE: fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/library.json:1]`
8. **`showOwnedWords` has three states, not only `N of M`.** It returns `discover.titleOwned.inLibrary` when all listed episodes are owned, `notDownloaded` when nothing is listed and nothing owned, and `episodesOf` (`N of M`) otherwise. The show Download label helper must handle all three. `[SOURCE: fork/holyarrs/app/frontend/src/lib/discover/title-library-words.ts:117-125]`
9. **Spot checks that held.** `GET /titles/{id}/files/{fid}/save` is `PermSaveFiles` (`scopes.go:96`); `PUT /titles/{id}/seasons/{number}` is `PermManageLibrary` (`:386`); `POST /titles/{id}/search` is `PermManageLibrary` (`:442`); `POST /titles` is `PermManageLibrary` (`:381`); `GET /my/watched` is `NeedSignedIn` (`:112`); `PUT /titles/{id}/watched` is `NeedOwner` (`:128`). E2E projects `phone` (47), `a11y` (56), `lists` (62), `shows` (98) and `kid` (158) exist; `TestRouteTableUnchanged` is at `snapshot_test.go:152`; `openapi.json` exists at `app/backend/cmd/holyarrs/openapi.json`; `SeasonCard.svelte`, `TitleDownloadButton.svelte` and the other named new parts do not exist yet; the 13 concept screens map to all 26 shots. `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:96]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:386]` `[SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:442]` `[SOURCE: fork/holyarrs/app/frontend/playwright.config.ts:158]` `[SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:152]`

## Ruled Out

- No approaches were ruled out this round; re-verification was a finite file-by-file check.
- Did not re-open claim areas already confirmed in iterations 1-4 unless a phase statement depended on them.

## Dead Ends

- No dead ends. The seven defects above were all fixable inside `research.md` and are now fixed there.

## Edge Cases

- Ambiguous input: none. The dispatch named the rounds and the files to check.
- Contradictory evidence: Phase 5's route text and Phase 4/5 exact-file lists contradicted this run's own route and 800-line sections; both resolved in favour of the verified source (`feature-01.md:44`, `structure_test.go:317-329`) and recorded in `research.md` "Re-verification (iteration 5)".
- Missing dependencies: none. `pgrep`/network not needed; all evidence is local.
- Partial success: none; every planned spot check ran.

## Sources Consulted

- `specs/context/holyarrs/concept/feature-01.md:44`
- `fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:310-329`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:152`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go:96,112,128,381,386,442,477-495`
- `fork/holyarrs/app/backend/internal/core/parts/table.go`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go:382-384`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/save-to-device.ts:1-9`
- `fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte:295-315,560-592`
- `fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts:145-172`
- `fork/holyarrs/app/frontend/src/lib/discover/title-library-words.ts:115-125`
- `fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte:1-22`
- `fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte:29-40`
- `fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts:1-20`
- `fork/holyarrs/app/frontend/playwright.config.ts:10,40-100,158`
- `fork/holyarrs/app/frontend/package.json:9-16`
- `fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/` (directory listing)
- `fork/holyarrs/docs/dev/testing.md:1-80`
- `fork/holyarrs/go.mod`

## Questions Answered

- Which earlier claims fail when each cited file is opened again: seven defects listed in Findings 1-8 (route duplication in Phase 5, 800-line files in exact-file lists, missing `lib/library/`, 403 vs 404 for Kids, TitlePage line budget, commands' working directory and missing build/vet, message file paths and missing `lists.json`, `showOwnedWords` three states).

## Questions Remaining

- None. All five key questions are answered.

## Recommended Next Focus

Research is converged at iteration 5 of 5. The ordered phases in `research.md` "Proposed build phases" are the handoff: start with Phase 1 (hero extraction + Download labels + visible Check releases), then Phases 2-7. Open choices carried for the build: true Delete/Undo route vs client grace window; owned-title "Check releases" wording; Kids read-only for Mark watched until feature 1 decides; whether writes are refused while watch history is off.

## Assessment

- New information ratio: 0.44 (8 of 9 findings partially new, 1 verification finding redundant; no new external evidence)
- Questions addressed: 1
- Questions answered: 1

## Reflection

- What worked and why: opening the exact files the phases name caught contradictions that reading the prose alone missed (the 800-line files inside exact-file lists, the non-existent `lib/library/` folder, the missing `lists.json`, the 403/404 slip) because each claim could be compared against one file.
- What did not work and why: earlier iterations summarized commands and paths by shorthand; that shorthand hardened into exact-file claims that did not resolve. The fix is to write repo-root-relative paths in phase lists, now done.
- What I would do differently: check every path in a proposed phase list against the filesystem in the same iteration that writes the phase, not a round later.

## SCOPE VIOLATIONS

None. Only the allowed iteration file, delta file and (with `progressiveSynthesis: true`) `research.md` were written; the summary and delta were recorded through the append gateway.

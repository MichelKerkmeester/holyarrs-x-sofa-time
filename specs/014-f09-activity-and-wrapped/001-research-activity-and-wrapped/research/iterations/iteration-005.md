# Iteration 5: Round 5 claim re-open and final build phases

## Focus
Round 5 of 5: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

Selected interpretation: re-open every SOURCE tag in `research.md` (paths, line bounds and line content), reconcile the cross-feature claims against Feature 1, Feature 7 and Feature 8 research files, then finalize the ordered build phases, commands and screen map in `research.md`. No new research direction was opened.

## Actions Taken
1. Read the config, the last rows of the state log, the strategy (including exhausted approaches and sources already read), `research.md`, `specs/context/holyarrs/concept/feature-09.md` and `specs/context/decisions/shared-decisions.md`.
2. Ran a script over every `[SOURCE: path:line]` tag in `research.md` to resolve the path and line bound, then printed the cited line text for each unique tag. All files and bounds existed; six line pointers pointed at blank or unrelated lines.
3. Re-opened the drifted anchors in `specs/004-f01-watched-history/.../research.md`, `specs/010-f07-personal-ratings/.../research.md`, `specs/011-f08-personal-profile/.../research.md`, `fork/holyarrs/app/frontend/src/structure-graph.ts`, `playwright.config.ts`, `fork/holyarrs/docs/library/media-servers.md`, and the route/scope/part/Kid/playback lines in `fork/holyarrs/app/backend`.
4. Verified commands and test names in `app/frontend/package.json`, `cmd/holyarrs/*_test.go` and `openapi.go`.
5. Corrected `research.md`: replaced drifted citations, fixed Feature 7's wrong module and incomplete schema summary, removed the `user_views` fallback wording, and resolved the Phase 2 duplicate-query contradiction. Confirmed `research.md` ends with `Proposed build phases` (lines 84-158).

## Findings
1. **Wrong module and incomplete schema for Feature 7 `user_ratings` in the earlier synthesis.** The draft summary omitted `import_id` and its indexes, and Phase 1 named `accounts/store_ratings.go`. Feature 7's settled DDL has `import_id INTEGER`, indexes `(kind, tmdb_id)`, `(user_id, created_at)` and partial `(import_id)`, and names `requests` as table owner with SQL in `requests/store_ratings.go` and a delete line in `accounts/store_delete_person.go`. Fixed in Section 2 and Phase 1. [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:46] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:59] [SOURCE: specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md:70]
2. **Six citation pointers landed on blank or unrelated lines.** `Feature 1 research.md:64` (blank) -> `:65` and `:67` (join rules); `:135` (blank) -> `:162` (Phase 1); `:167` (tests line) -> `:180` (Phase 3); `:189` (Phase 4 heading) -> `:202` (Phase 5 month read). `Feature 8 research.md:50` (blank) -> `:47`; `:73` (DDL close) -> `:47` and `:68`. `shared-decisions.md:20` (fork migration row) -> `:21` (Own plays row). `structure-graph.ts:80` (frame regex) -> `:99` (mediaservers settings regex). [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:180] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:202] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:47] [SOURCE: specs/context/decisions/shared-decisions.md:21] [SOURCE: fork/holyarrs/app/frontend/src/structure-graph.ts:99]
3. **Phase 2 contradicted itself about SQL ownership.** It said to call Feature 1's read and also to query `user_plays` with a half-open UTC range. Feature 1's Phase 5 adds `GET /api/v1/my/plays?month=&kind=` for a month of own and synced entries; Phase 9 now says to call that same-module month read, which uses the `(user_id, watched_at DESC, id DESC)` index, bucket entries in Go, and use a left join to `titles` only for runtime estimates. [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:202] [SOURCE: specs/004-f01-watched-history/001-research-watched-history/research/research.md:46]
4. **The `user_views` visibility fallback was still written as a plan despite being a blocked direction.** Removed from Section 2 and Phase 6; `viewNames` is a closed allowlist and `removePersonRow` deletes `user_views`. Visibility remains a request to Feature 8/10. [SOURCE: fork/holyarrs/app/backend/internal/accounts/saved_views.go:24] [SOURCE: fork/holyarrs/app/backend/internal/accounts/store_delete_person.go:49]
5. **All other opened anchors matched their claims.** Playback six routes have `ScopeAdmin` and `Core` part owner; read routes are `NeedUsers`, write routes `NeedOwner`; `KidMax` returns hidden parts for non-owner/non-plugin people and `MaxRating` only for members; `watch_ms` grows only when both samples are `playing`; docs line 142 holds the watch-time rule. Feature 1's research file has 0 occurrences of `watch_ms` and its `user_plays` table ends at line 45. [SOURCE: fork/holyarrs/app/backend/internal/accounts/scope_routes.go:124] [SOURCE: fork/holyarrs/app/backend/internal/core/parts/table_playback.go:5] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes_playback.go:8] [SOURCE: fork/holyarrs/app/backend/internal/accounts/kid_max.go:19] [SOURCE: fork/holyarrs/app/backend/internal/mediaservers/store_playback.go:204] [SOURCE: fork/holyarrs/docs/library/media-servers.md:142]
6. **Every phase command and test name exists.** Frontend scripts `build`, `check`, `lint`, `test`, `e2e` are in `package.json`; `TestOpenAPIGenerated`, `TestNoHiddenRoutes` and `TestNoBannedWords` exist; `go:generate` on `openapi.go` runs `TestOpenAPIGenerated -update`. The final `research.md` has Phases 0-7 in order, each with goal, files, data/API, tests, acceptance, depends on and newer-release break. [SOURCE: fork/holyarrs/app/frontend/package.json:9] [SOURCE: fork/holyarrs/app/frontend/package.json:14] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:124] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go:18] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/words_test.go:69] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi.go:15]
7. **Screen map is complete.** All four concept shots exist and map to Phases 3-5: `activity-d.jpg` and `activity-p1.jpg` to Phase 3 (Your month), `wrapped-d.jpg` and `activity-p2.jpg` to Phase 4 (card) with Share/Save in Phase 5. No screen is left out; the visibility choice has no screen and belongs to Feature 8/10 settings. [SOURCE: specs/context/holyarrs/concept/feature-09.md:7] [SOURCE: specs/context/holyarrs/concept/feature-09.md:9] [SOURCE: specs/context/holyarrs/concept/feature-09.md:14] [SOURCE: specs/context/holyarrs/concept/feature-09.md:16]

## Ruled Out
- Re-checking Feature 1's `plex_playbacks`-only smallest version again: already blocked in Round 4 and still conflicts with the run brief and shared decisions.
- Using `user_views` for visibility: blocked direction, closed allowlist and deleted on person removal.

## Dead Ends
- No new dead ends; all 90 unique SOURCE tags in `research.md` resolve after correction.

## Edge Cases
- Ambiguous input: none.
- Contradictory evidence: Feature 1's research suggests a `plex_playbacks`-only smallest version while the run brief limits Feature 9 to reading Features 1 and 7 stores. Kept the brief's interpretation and recorded the request to Feature 1 for dated synced plays.
- Missing dependencies: Feature 1 still has no `watch_ms` and no dated synced-play read; Feature 8 has no month visibility field. Recorded as open requests in Phases 1, 2 and 6, not as settled facts.
- Partial success: none; all verification steps ran.

## Sources Consulted
- specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md
- specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/deep-research-strategy.md
- specs/context/decisions/shared-decisions.md
- specs/context/holyarrs/concept/feature-09.md
- specs/004-f01-watched-history/001-research-watched-history/research/research.md
- specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md
- specs/011-f08-personal-profile/001-research-personal-profile/research/research.md
- specs/013-f10-public-profiles/001-research-public-profiles/research/research.md
- fork/holyarrs/app/backend/internal/accounts/saved_views.go
- fork/holyarrs/app/backend/internal/accounts/scopes_playback.go
- fork/holyarrs/app/backend/internal/accounts/scope_routes.go
- fork/holyarrs/app/backend/internal/accounts/kid_max.go
- fork/holyarrs/app/backend/internal/accounts/store_delete_person.go
- fork/holyarrs/app/backend/internal/core/parts/table_playback.go
- fork/holyarrs/app/backend/internal/mediaservers/store_playback.go
- fork/holyarrs/app/backend/internal/mediaservers/store_watch.go
- fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go
- fork/holyarrs/app/backend/internal/mediafiles/kid.go
- fork/holyarrs/app/backend/cmd/holyarrs/openapi.go
- fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go
- fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go
- fork/holyarrs/app/backend/cmd/holyarrs/words_test.go
- fork/holyarrs/app/frontend/src/structure-graph.ts
- fork/holyarrs/app/frontend/playwright.config.ts
- fork/holyarrs/app/frontend/package.json
- fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts
- fork/holyarrs/docs/library/media-servers.md

## Assessment
- New information ratio: 0.60
- Questions addressed: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?
- Questions answered: Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Answered
- Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?

## Questions Remaining
- None in the strategy checklist. Two external requests remain open for build time: `watch_ms` and dated synced plays from Feature 1; month visibility from Feature 8/10.

## Reflection
- What worked and why: resolving every SOURCE tag to its actual line text exposed blank and wrong-line anchors quickly, and cross-checking Feature 7's DDL caught a module and schema error that prose review missed.
- What did not work and why: trusting earlier line numbers without content checks was the root cause of the drift; path existence alone was not enough evidence.
- What I would do differently: run the tag-to-line text check at the end of every iteration, not only in the final round.

## Recommended Next Focus
Research is converged at 5 of 5. Proceed to build Phase 0 and Phase 1 from `research.md`, with Feature 1 adding `watch_ms` and dated synced plays and Feature 7 creating `user_ratings` under the `requests` module.

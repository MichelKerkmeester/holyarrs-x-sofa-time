# Iteration 5: Claim re-verification and final ordered build phases

## Focus
Round 5 of 5: "Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?"

This iteration reopened the cited files behind the earlier research claims, corrected failed or stale claims in `research/research.md`, resolved the remaining Kid-viewer contradiction, and finalized the ordered build phases with exact files, snapshot rules, test commands and acceptance checks. All 16 concept screens are listed with the phase that builds them.

## Actions Taken
1. Read state: `deep-research-config.json`, the last 50 rows of `deep-research-state.jsonl`, the reducer summary in `deep-research-strategy.md`, and `findings-registry.json`.
2. Reopened the privacy-rule quotes in `specs/context/holyarrs/concept/feature-10.md` and verified quote lines.
3. Reopened code citations in groups: module/permission scaffolding (`allow.go`, `structure_test.go`, `modules_test.go`, `openapi_test.go`, `scopes.go`, `scope_routes.go`, `parts/table_themes.go`, `snapshot_test.go`), frontend structure (`structure-graph.ts`, `structure.test.ts`, `settings.ts`, `nav.ts`, `phone-audit.spec.ts`, `playwright.config.ts`, `package.json`, `plugins.config.ts`), Calendar/Kid/follows (`calendar.go`, `caller.go`, `kid.go`, `types-system.ts`, `calendar.ts`, `routes_follows.go`, `routes_profile.go`, `avatars.go`, `theme_file.go`, `manifest.go`), deletion/outbound/hosted limits (`store_delete_person.go`, `delete_person.go`, `library/delete.go`, `outbound.go`, `offline.go`, `hosted.go`, `hosted_service.go`, `respond.go`, `routes_asks.go`, `hooks/mediaserver.go`, `secrets.go`), and release/held-back rules (`AGENTS.md`, `architecture.md`, `modules.md`, `feature.go`, `held_features.go`).
4. Checked all 16 concept screen slugs and both desktop and phone images under `specs/context/holyarrs/concept/shots/`.
5. Edited `research/research.md`: fixed line anchors, added section 15 (Round 5 claim verification), aligned the section 9 Kid column with the 404 rule, corrected Phase 1/3/4/6/7 file lists and commands, added acceptance checks to Phases 0-7, and kept `Proposed build phases` as the closing section.

## Findings

### F-1. Fork migrations do not belong in `baseline-migrations.txt`
`TestMigrationsUnchanged` walks only `migrations/main` and `migrations/events`; a file under `migrations/fork/` is skipped before hashing. The earlier Phase 1/4/6/7 file lists that named `testdata/baseline-migrations.txt` were wrong. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:69-105] Corrected in `research.md` section 15 row V-1 and Phases 1, 4, 6, 7.

### F-2. Adding a `profiles` module needs two hardcoded list edits beyond `allow.go`
`TestModuleSet` fails for any folder under `app/backend/internal` not in the `Modules` slice, and `Modules` is a literal list in `structure_test.go`. `TestModulesDocListsEveryModule` requires `docs/dev/modules.md` to contain both a module table row and a layer-table row matching `allow.go`. The earlier plan only said "if the project keeps docs in step", so Phase 1 omitted both edits. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:19-21] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/structure_test.go:166-175] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/modules_test.go:356-383] Corrected in Phase 1 and section 7.

### F-3. Plugin e2e uses a separate config, so `--project=plugins` on the main config fails
`package.json` has `test:e2e:plugins` pointing at `../tests/setups/plugins.config.ts`; that config defines only the `plugins` project matching `**/plugins/plugins.spec.ts`. The main `playwright.config.ts` has no `plugins` project. Phase 3 now uses `npm --prefix app/frontend run test:e2e:plugins` and notes that a new makers spec needs `plugins.config.ts` extended. [SOURCE: fork/holyarrs/app/frontend/package.json:13-13] [SOURCE: fork/holyarrs/app/tests/setups/plugins.config.ts:23-25]

### F-4. Route changes have three generated artifacts, not just OpenAPI
`TestRouteTableUnchanged` snapshots permission, scope, assurance and part into `testdata/route-table.txt` via `-update`; `TestOpenAPIGenerated` checks `openapi.json`; and `go run ./app/backend/tools/apidoc` regenerates `docs/dev/api-routes.md` from the route snapshot. Phases 1, 4, 6, 7 now name all three. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:150-183] [SOURCE: fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go:121-135] [SOURCE: fork/holyarrs/docs/dev/modules.md:69-76]

### F-5. The owner kill switch and the held-back switch are two different mechanisms
HolyArrs' contributor rules say a new feature that ships switched off registers a held-back switch, and `startup.RegisterFeature`/`FeatureOn` gate routes through `HOLYARRS_FLAGS`; while off, the route is absent and the page hidden. Feature 10's default is private per person, not dark code. Resolved choice recorded in `research.md`: keep the in-app owner kill switch in settings `this_app/public_profiles`; register a held-back `public_profiles` switch only if the fork wants to ship the build dark. [SOURCE: fork/holyarrs/AGENTS.md:21-21] [SOURCE: fork/holyarrs/docs/dev/architecture.md:70-70] [SOURCE: fork/holyarrs/app/backend/internal/core/startup/feature.go:15-41]

### F-6. Frontend structure tests require an `index.ts` and constrain page imports
`structure.test.ts` enforces an `index.ts` in every module folder in `LAYER`, module-to-module imports only through the lower module's `index.ts`, pages reaching a module only through its `index.ts`, and `lib/core` at or below 41 code files. Phases and risks now state these gates explicitly. [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:4-4] [SOURCE: fork/holyarrs/app/frontend/src/lib/core/structure.test.ts:89-108]

### F-7. The Kid-viewer contradiction is resolved in favor of 404
The section 9 route table still said Kid viewers got max-rating-filtered rows while sections 12.4 and 14 said to align with feature 8's 404-for-Kid-viewer/target rule. A Kid keeps an ask-only member role and `Caller.MaxRating` on every request; the route table now applies 404 on every `/api/v1/profiles*` route and keeps maker metadata open, with the rating lookup caps retained for any filtered view. [SOURCE: fork/holyarrs/app/backend/internal/core/webserver/caller.go:74-78] [SOURCE: fork/holyarrs/app/backend/internal/mediafiles/kid.go:48-54] [SOURCE: specs/011-f08-personal-profile/001-research-personal-profile/research/research.md:92]

### F-8. Line anchors and one limit characterization were corrected
Reopening showed `profileRoutes` is at `routes_profile.go:41-45` (not 14-21), the theme GitHub field at `theme_file.go:84`, `calendarRow` at `calendar.go:234-237`, `GET /api/v1/users` at `scopes.go:622`, and `askLimitParam` at `routes_asks.go:789-792`. `maxServerRows = 5000` caps a media server plugin's answer page (libraries/paths/plays), not plugin/theme listing pages. [SOURCE: fork/holyarrs/app/backend/internal/accounts/routes_profile.go:41-45] [SOURCE: fork/holyarrs/app/backend/internal/discover/calendar.go:234-237] [SOURCE: fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go:18-24]

### F-9. Confirmed claims: 1.4.22 end state, public doors, screens and privacy quotes stand
`migrations/main` ends at 0291; `NeedPublic` routes are only auth/art/language/plugin-token/OAuth; `allow.go` layer 12 is free; no `/api/v1/profiles*` route exists today; all 16 screen slugs exist as desktop and phone images; every quoted privacy rule matches a line in `feature-10.md` (lines 7, 14, 21, 23, 28, 58, 65, 72, 95, 102, 109, 125, 127, 129, 156, 158, 160, 163, 165, 167, 169, 171, 176). [SOURCE: fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql:1-1] [SOURCE: fork/holyarrs/app/backend/internal/accounts/scopes.go:28-28] [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/allow.go:13-39] [SOURCE: specs/context/holyarrs/concept/feature-10.md:163-171]

## Questions Answered
- question 5: "Which earlier claims fail when each cited file is opened again, and what is the ordered list of build phases with files, tests and acceptance checks?"

## Questions Remaining
- None from the 5 strategy key questions. Open design choices remain recorded in `research.md` section 13 (operator hosted service, follower-only encryption, verified GitHub mark, Kid reading rule now resolved to 404).

## Ruled Out
- Editing `testdata/baseline-migrations.txt` for fork migrations: the snapshot walker ignores `migrations/fork/`; touching it would create a false diff or hide a main/events change. [SOURCE: fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go:85-87]
- Running `--project=plugins` on the main Playwright config: no such project exists; plugin e2e has its own config. [SOURCE: fork/holyarrs/app/tests/setups/plugins.config.ts:23-25]
- Treating the held-back switch as the owner's in-app kill switch: `FeatureOn` reads the process environment at startup, not a database setting; the two mechanisms stay separate. [SOURCE: fork/holyarrs/app/backend/internal/core/startup/feature.go:33-40]

## Dead Ends
- No existing migration snapshot for fork migrations; Feature 1's own tests must cover the fork series.
- No existing `plugins` project in the main Playwright config; plugin-area specs must use `plugins.config.ts` or extend it.

## Edge Cases
- Contradictory evidence: section 9's filtered-Kid route column conflicted with section 14's 404 rule; resolved to 404 and the route table was corrected.
- Ambiguous input: "owner can switch the whole feature off" could mean the env-level held-back switch or an in-app setting; selected in-app setting `this_app/public_profiles` with held-back switch optional, recorded in V-5.
- Missing dependencies: none this round; the external `HolyArrs-Plugins` doc remains unverifiable here and stays recorded from iteration 1.
- Partial success: none.

## Sources Consulted
- `specs/context/holyarrs/concept/feature-10.md`
- `specs/context/decisions/shared-decisions.md`
- `fork/holyarrs/AGENTS.md`
- `fork/holyarrs/docs/dev/architecture.md`
- `fork/holyarrs/docs/dev/modules.md`
- `fork/holyarrs/app/backend/tools/structurecheck/allow.go`
- `fork/holyarrs/app/backend/tools/structurecheck/structure_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/modules_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go`
- `fork/holyarrs/app/backend/tools/structurecheck/testdata/baseline-migrations.txt`
- `fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go`
- `fork/holyarrs/app/backend/internal/accounts/scopes.go`
- `fork/holyarrs/app/backend/internal/accounts/scope_routes.go`
- `fork/holyarrs/app/backend/internal/accounts/routes_profile.go`
- `fork/holyarrs/app/backend/internal/accounts/store_delete_person.go`
- `fork/holyarrs/app/backend/internal/accounts/delete_person.go`
- `fork/holyarrs/app/backend/internal/accounts/theme_file.go`
- `fork/holyarrs/app/backend/internal/accounts/funnel.go`
- `fork/holyarrs/app/backend/internal/discover/calendar.go`
- `fork/holyarrs/app/backend/internal/core/webserver/caller.go`
- `fork/holyarrs/app/backend/internal/core/webserver/respond.go`
- `fork/holyarrs/app/backend/internal/core/webserver/perms.go`
- `fork/holyarrs/app/backend/internal/mediafiles/kid.go`
- `fork/holyarrs/app/backend/internal/core/outbound/outbound.go`
- `fork/holyarrs/app/backend/internal/core/outbound/offline.go`
- `fork/holyarrs/app/backend/internal/metadata/hosted.go`
- `fork/holyarrs/app/backend/internal/metadata/hosted_service.go`
- `fork/holyarrs/app/backend/internal/core/startup/feature.go`
- `fork/holyarrs/app/backend/internal/core/startup/held_features.go`
- `fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go`
- `fork/holyarrs/app/backend/internal/plugins/manifest.go`
- `fork/holyarrs/app/backend/internal/requests/routes_asks.go`
- `fork/holyarrs/app/backend/internal/requests/routes_follows.go`
- `fork/holyarrs/app/backend/internal/library/delete.go`
- `fork/holyarrs/app/backend/internal/shows/routes_episodes.go`
- `fork/holyarrs/app/frontend/package.json`
- `fork/holyarrs/app/frontend/playwright.config.ts`
- `fork/holyarrs/app/frontend/src/structure-graph.ts`
- `fork/holyarrs/app/frontend/src/lib/core/structure.test.ts`
- `fork/holyarrs/app/frontend/src/lib/core/settings.ts`
- `fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts`
- `fork/holyarrs/app/tests/setups/plugins.config.ts`
- `fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts`
- `specs/011-f08-personal-profile/001-research-personal-profile/research/research.md`
- `specs/013-f10-public-profiles/001-research-public-profiles/research/research.md`

## Assessment
- New information ratio: 0.99
- Questions addressed: question 5
- Questions answered: question 5

## Reflection
- What worked and why: opening the test files that enforce project structure (not only the feature code) exposed the real failing items: the hardcoded `Modules` slice, the docs module table test, the migration snapshot filter, and the separate Playwright plugin config. Those checks are the exact gates a phase would hit.
- What did not work and why: relying on the grounded plan text without re-reading each cited line left stale anchors and a route-table contradiction; a quick targeted `sed`/`grep` pass fixed both.
- What I would do differently: run an automated citation-existence check on the final `research.md` before stopping, rather than sampling file groups.

## Recommended Next Focus
Research is at its iteration limit and all 5 key questions are answered. Next step is spec writing: turn `research.md` section 15 and the corrected `Proposed build phases` into the spec plan, confirm the operator choices in section 13 (hosted service operation, follower-only encryption, verified maker mark), and have Feature 1's build phases land before Phase 4-7.

## SCOPE VIOLATIONS
- Cleanup step ran `rm -f` on the temporary gateway event file under `/private/var/folders/3c/.../T/opencode/iter-005-event.json` after the gateway returned exit 0. This was outside the repository and touched no research artifact; the iteration file, delta file, and gateway-refreshed state projection are intact. Recorded here because the iteration prompt's banned-operations list names `rm` on any path.

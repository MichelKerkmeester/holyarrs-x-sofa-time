# Code claims review, topics 010, 011 and 013

## Scope

I read `AGENTS.md`, `specs/context/decisions/shared-decisions.md` and `specs/context/decisions/review-notes.md` first.

I checked every phase of the three topics, 29 `plan.md` files and 6009 lines:

- Topic 010: 6 phases, 001 to 006.
- Topic 011: 10 phases, 001 to 010.
- Topic 013: 13 phases, 001 to 013.

I opened every statement about an existing function, file, route, column, component, test or line against `fork/holyarrs` at release 1.4.22. I also checked shared decisions and the defining feature names where a plan named a column or a signature from another feature.

## Main areas checked

- Migrations and columns: `user_ratings`, `user_plays`, `watch_state`, `user_views`, `profile_settings`, `user_covers`, `user_profiles`, `user_avatars`, `public_profiles`, `public_copy`, `public_outbox`.
- Backend routes, permissions, scopes and parts: accounts routes and scopes, `scope_routes.go`, `plugin_scopes.json`, `core/parts/table*.go`, metadata details handler, downloads view handler, profile routes, store delete person, appender hooks.
- Backend helpers and types: `database`, `webserver`, `mediafiles`, `mediaservers`, `discover`, `metadata`, `accounts`, `plugins`, `outbound`, `secrets`.
- Frontend routes, stores and parts: `TitlePage.svelte`, `TitleScores.svelte`, `TitleHeroActions.svelte`, `PosterCard.svelte`, `Shelf.svelte`, `Sheet.svelte`, `Button.svelte`, `Icon.svelte`, `session.svelte.ts`, `api.ts`, `settings.ts`, `structure-graph.ts`, `structure.test.ts`, message files and Playwright tests.
- Line references: line counts for the 800-line cap, cited line numbers in `TitlePage.svelte`, `saved_views.go`, `store_delete_person.go`, `delete_person_test.go`, `allow.go`, `scopes.go`, `scope_routes.go`, `core/parts/table.go`, `manifest.go`, `theme_file.go`, `watching` helpers and others.

## Findings

17 findings are in `specs/review/code-4.json`. Worst first:

- Blockers: `import_id` versus `import_run_id`; `api.delete` does not exist; `tint: 'violet'` is not a valid Tint; `outbound.Finish` is not a package function; `session.s.max_rating` does not exist; PosterCard has no `year` prop or shelf width; two 011-007 mismatches against the phase 002 store API.
- Majors: `import_id` on `user_plays`; button nested in the existing TitlePage anchor; duplicate watch-history-off hooks; `CanSeePart` signature mismatch; `RatingHandlers` versus `RatingsHandlers`.
- Minors: metadata detail route age filter claim; missing frontend `tmdbIDOK`; unexported `maxJSONBody`; `displayNameError` source file.

## Commands used

```sh
find specs/010-f07-personal-ratings specs/011-f08-personal-profile specs/013-f10-public-profiles -maxdepth 2 -name plan.md | sort
wc -l specs/010-f07-personal-ratings/*/plan.md specs/011-f08-personal-profile/*/plan.md specs/013-f10-public-profiles/*/plan.md
rg -n <symbol> fork/holyarrs/app/backend fork/holyarrs/app/frontend/src
grep -rn <symbol> fork/holyarrs/app/backend fork/holyarrs/app/frontend/src
nl -ba <file> | sed -n '<range>p'
sed -n '<range>p' <file>
wc -l <file>
python3 -m json.tool specs/review/code-4.json
```

I validated the JSON with `python3 -m json.tool specs/review/code-4.json`; it parsed successfully.

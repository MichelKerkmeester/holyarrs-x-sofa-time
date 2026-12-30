---
title: "Resource Map — HolyArrs fork, feature 2: Mark watched, lists and Download on every title page. The wish is in specs/context/holyarrs/concept/feature-02.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. The lists button and the heart depend on tables that features 4 and 8 define: name that dependency, do not define those tables here. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 93
- **By category**: READMEs=0, Documents=60, Commands=0, Agents=0, Skills=0, Specs=13, Scripts=15, Tests=0, Config=5, Meta=0
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-title-page-buttons
- **Generated**: 2026-12-29T18:05:25.198Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/scopes_change_match.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes_disk_check.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/users.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/store.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/jobs/pools.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/parts/table_disk_check.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/webserver/perms.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/library/delete.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/library/library.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/routes_file_save.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/library/routes_organise.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediafiles/pick_rules.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediaservers/routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/store_simkl_watch.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_trakt_watch.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/requests/store_favourites.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/episode_order.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/routes_episodes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/routes_search.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/shows/routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/shows/show_info.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/sources/routes_search_title.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/apidoc/main.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/structurecheck/structure_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/discover/CheckReleasesSheet.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/TitleTrailers.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/LibraryList.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/requests/AddMovieDialog.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/shows/ShowSeasons.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/ActionButton.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/FollowButton.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/PersonCircle.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/TitleHero.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/go.mod | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/005-f02-title-page-buttons/001-research-title-page-buttons/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-01.md | Cited | OK | Citations=4; Iterations=4 |
| specs/context/holyarrs/concept/feature-02.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-03.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-04.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-05.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-06.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-07.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=4; Iterations=4 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/core/types.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/title-library-words.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/discover/title-owned.svelte.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/my-stuff.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/save-to-device.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/title-defaults.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/metadata/title-details.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/requests/offer-undo.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/shows/labels.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/title-info.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/title-status.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/repin.sh | Cited | OK | Citations=1; Iterations=1 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/library.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/shows.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/ui.json | Cited | OK | Citations=1; Iterations=1 |

---

---
title: "Resource Map — HolyArrs fork, feature 1: Watched history. The wish is in specs/context/holyarrs/concept/feature-01.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. It is the base record that other features read, so define the shared tables once and in full: own plays, hidden plays and how synced history joins them. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 79
- **By category**: READMEs=1, Documents=56, Commands=0, Agents=0, Skills=0, Specs=11, Scripts=7, Tests=2, Config=2, Meta=0
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-watched-history
- **Generated**: 2026-12-29T18:02:33.762Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 1. READMEs

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/README.md | Cited | OK | Citations=1; Iterations=1 |

---

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/kid_max.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/users.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrate_rules_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0056_tmdb_follows_movies.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/rows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/store.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/parts/table_screens.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/webserver/perms.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/discover/details.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/delete.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/library/folders.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/show_shared.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediaservers/routes.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watched_cleanup.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watched_when.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/watch_history.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_cleanup.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_push.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/shows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/view.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/store_follows_tmdb.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/routes_episodes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/shows/service.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/HideSheet.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/shows/EpisodeList.svelte | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/shows/SeasonFolds.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/shows/ShowPage.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/routes/library/[id]/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/settings/account/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/004-f01-watched-history/001-research-watched-history/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-01.md | Cited | OK | Citations=3; Iterations=3 |
| specs/context/holyarrs/concept/feature-02.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-03.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-04.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-05.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-07.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-09.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=1; Iterations=1 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/settings.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/shows/index.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/repin.sh | Cited | OK | Citations=1; Iterations=1 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/ui/ui-usage.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=2; Iterations=2 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/downloads.json | Cited | OK | Citations=1; Iterations=1 |

---

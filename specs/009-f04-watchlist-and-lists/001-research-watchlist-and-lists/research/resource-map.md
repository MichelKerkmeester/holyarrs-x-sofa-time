---
title: "Resource Map — HolyArrs fork, feature 4: Watchlist and personal lists. The wish is in specs/context/holyarrs/concept/feature-04.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. Define the list tables once and in full, because features 2, 5 and 8 use them. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 68
- **By category**: READMEs=0, Documents=48, Commands=0, Agents=0, Skills=0, Specs=13, Scripts=4, Tests=2, Config=1, Meta=0
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-watchlist-and-lists
- **Generated**: 2026-12-29T18:03:16.039Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/change_match.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/main.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/router.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/delete_person.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/saved_views.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/store_saved_views.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/screens_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_my.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_screens.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/library/delete.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/library/library.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/mediaservers/routes_watched_local.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watched_local.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/metadata/age_ratings.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/view.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/follows_tmdb.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/outside_lists.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/relink.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/routes_follows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_outside_lists.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/store_change_match.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/shows/episode_order.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/show_info.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/apidoc/main.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/modules_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/baseline-migrations.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/PosterCard.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=2; Iterations=2 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/004-f01-watched-history/001-research-watched-history/research/research.md | Cited | OK | Citations=4; Iterations=4 |
| specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-01.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-02.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-04.md | Cited | OK | Citations=3; Iterations=3 |
| specs/context/holyarrs/concept/feature-05.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/shots | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/shots/lists-d.jpg | Cited | OK | Citations=1; Iterations=1 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=3; Iterations=3 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=2; Iterations=2 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/tests/requests/lists.spec.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=2; Iterations=2 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=2; Iterations=2 |

---

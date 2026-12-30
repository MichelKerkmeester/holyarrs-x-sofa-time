---
title: "Resource Map — HolyArrs fork, feature 9: Viewing activity and Wrapped. The wish is in specs/context/holyarrs/concept/feature-09.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. It only reads what features 1 and 7 store. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 65
- **By category**: READMEs=0, Documents=46, Commands=0, Agents=0, Skills=0, Specs=11, Scripts=4, Tests=2, Config=2, Meta=0
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-activity-and-wrapped
- **Generated**: 2026-12-29T18:03:21.658Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/kid_max.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/saved_views.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/scopes_playback.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0020_shows.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0043_title_details.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0098_user_language.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0107_episode_group.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0222_plex_playback.sql | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/store.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_playback.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/parts/table_screens.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/show_shared.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/playback_library_perf_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/playback.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/routes_playback.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_playback.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/metadata/age_ratings.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/view.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/add_options.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/tokens.css | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/routes/activity/playback/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/api.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/library/media-servers.md | Cited | OK | Citations=2; Iterations=2 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/004-f01-watched-history/001-research-watched-history/research/research.md | Cited | OK | Citations=4; Iterations=4 |
| specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/011-f08-personal-profile/001-research-personal-profile/research/research.md | Cited | OK | Citations=4; Iterations=4 |
| specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/013-f10-public-profiles/001-research-public-profiles/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-01.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-09.md | Cited | OK | Citations=4; Iterations=4 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=5; Iterations=5 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/mediaservers/index.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=3; Iterations=3 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/core/structure.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=3; Iterations=3 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/internal/accounts/plugin_scopes.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=1; Iterations=1 |

---

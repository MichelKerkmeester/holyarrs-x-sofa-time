---
title: "Resource Map — HolyArrs fork, feature 8: Personal profile. The wish is in specs/context/holyarrs/concept/feature-08.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. Define the favourites table and the profile settings once and in full, because features 2 and 10 use them. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 90
- **By category**: READMEs=0, Documents=64, Commands=0, Agents=0, Skills=0, Specs=11, Scripts=12, Tests=2, Config=0, Meta=1
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-personal-profile
- **Generated**: 2026-12-29T18:08:30.125Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/httpguard.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/nonet_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/titles_brief.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/titles_grid.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/wire_titles.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/avatars.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/accounts/kid_max.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/main_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/routes_profile.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/saved_views.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/scopes_change_match.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/accounts/store_avatars.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/store_profiles.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/store_saved_views.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/store_users.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/users.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0154_missing_indexes.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0166_user_opens_on.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0206_themes.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_disk_check.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_my.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/startup/parts.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/webserver/perms.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/discover/people.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/title_routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/downloads/download_view.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/downloads/routes_downloads.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/delete.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediafiles/titles_brief.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/favourites.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_favourites.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/requests/follows_tmdb.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/store_follows_tmdb.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/episode_order.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/show_info.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/apidoc/main.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/modules_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/accounts/AvatarCrop.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/TabBar.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/+layout.svelte | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/backend/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/004-f01-watched-history/001-research-watched-history/research/research.md | Cited | OK | Citations=5; Iterations=5 |
| specs/005-f02-title-page-buttons/001-research-title-page-buttons/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/011-f08-personal-profile/001-research-personal-profile/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/013-f10-public-profiles/001-research-public-profiles/research/research.md | Cited | OK | Citations=3; Iterations=3 |
| specs/context/holyarrs/concept/feature-02.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=4; Iterations=4 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=4; Iterations=4 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/accounts/index.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/settings.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/downloads/active.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(home)/home-downloads.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/account/+page.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=2; Iterations=2 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/core/structure.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=2; Iterations=2 |

---

## 10. Meta

> Repository-wide governance artifacts such as `AGENTS.md`, `CLAUDE.md`, `LICENSE`, and root `README.md`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/AGENTS.md | Cited | OK | Citations=2; Iterations=2 |

---

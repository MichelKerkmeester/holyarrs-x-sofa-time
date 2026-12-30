---
title: "Resource Map — HolyArrs fork, feature 7: Personal ratings. The wish is in specs/context/holyarrs/concept/feature-07.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. Define the ratings table once and in full, because features 5, 8, 9 and 10 read it. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 73
- **By category**: READMEs=1, Documents=51, Commands=0, Agents=0, Skills=0, Specs=13, Scripts=6, Tests=1, Config=1, Meta=0
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-personal-ratings
- **Generated**: 2026-12-29T18:13:08.207Z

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
| fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/mediafiles_wiring.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/cmd/holyarrs/perms_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/router.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/cmd/holyarrs/title_pages.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/delete_person_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/kid_max.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/plugin_scopes_test.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/plugin_scopes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/saved_views.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/accounts/scope_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0104_title_score.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0150_title_outside_scores.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/screens_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_my.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_screens.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/discover/title_pages.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediafiles/store_title_by_tmdb.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediafiles/store_title_ids.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/metadata/age_ratings.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/details.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/metadata/local_ratings.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/shows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/view.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/routes_asked_by.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_follows.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/structurecheck/modules_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/structure_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/route-table.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/discover/TitleScores.svelte | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/ui/RatingsStrip.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/modules.md | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/004-f01-watched-history/001-research-watched-history/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/008-f05-import-history/001-research-import-history/research/research.md | Cited | OK | Citations=4; Iterations=4 |
| specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/011-f08-personal-profile/001-research-personal-profile/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/012-f09-activity-and-wrapped/001-research-activity-and-wrapped/research/research.md | Cited | OK | Citations=3; Iterations=3 |
| specs/013-f10-public-profiles/001-research-public-profiles/research/research.md | Cited | OK | Citations=3; Iterations=3 |
| specs/context/holyarrs/concept/feature-05.md | Cited | OK | Citations=4; Iterations=4 |
| specs/context/holyarrs/concept/feature-07.md | Cited | OK | Citations=4; Iterations=4 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=3; Iterations=3 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/core/rating.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/outside-ratings.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/account/+page.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/repin.sh | Cited | OK | Citations=1; Iterations=1 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=1; Iterations=1 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/internal/accounts/plugin_scopes.json | Cited | OK | Citations=2; Iterations=2 |

---

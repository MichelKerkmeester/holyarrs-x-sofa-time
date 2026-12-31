---
title: "Resource Map — HolyArrs fork, feature 10: Public profiles and following. The wish is in specs/context/holyarrs/concept/feature-10.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. The privacy rules in the concept file are fixed requirements: list each one word for word with an id, and give each a test. Private is the default. Also settle how a server that is only reachable at home can have public pages at all, from what the code offers today. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 90
- **By category**: READMEs=1, Documents=66, Commands=0, Agents=0, Skills=0, Specs=9, Scripts=9, Tests=3, Config=1, Meta=1
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-public-profiles
- **Generated**: 2026-12-29T18:08:28.315Z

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
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/delete_person.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/funnel.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/routes_profile.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/routes_users.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/theme_file.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/users.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0008_accounts.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0041_sso_links.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0053_follows.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0056_tmdb_follows_movies.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0059_album_follows.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0060_user_avatars.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0066_user_profiles.sql | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0112_watch_state.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0115_user_views.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0151_trakt.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0195_simkl.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0220_watched_local.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0291_iptorrents_cookie_site.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/model/events.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/outbound/dial.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/outbound/offline.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/outbound/outbound.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/parts/table_change_match.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_themes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/secrets/secrets.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/startup/feature.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/webserver/caller.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/webserver/perms.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/webserver/respond.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/calendar.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/library/delete.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/routes_watch.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/hosted_service.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/hosted.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/metadata/shows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/plugins/hooks/mediaserver.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/plugins/manifest.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/routes_asks.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_follows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/shows/routes_episodes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/modules_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/structure_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/baseline-migrations.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/tokens.css | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/plugins/ThemeHub.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/people/[id]/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/architecture.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/docs/dev/modules.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/docs/dev/plugins.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/help/faq.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/library/metadata.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/run/outside-hosts.md | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/004-f01-watched-history/001-research-watched-history/research/research.md | Cited | OK | Citations=3; Iterations=3 |
| specs/007-f04-watchlist-and-lists/001-research-watchlist-and-lists/research/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/010-f07-personal-ratings/001-research-personal-ratings/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/011-f08-personal-profile/001-research-personal-profile/research/research.md | Cited | OK | Citations=3; Iterations=3 |
| specs/013-f10-public-profiles/001-research-public-profiles/research/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=4; Iterations=4 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=3; Iterations=3 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/scripts/check-words.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/settings.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/types-system.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/calendar.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/plugins/view.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/repin.sh | Cited | OK | Citations=1; Iterations=1 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/core/structure.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/setups/plugins.config.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=1; Iterations=1 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=2; Iterations=2 |

---

## 10. Meta

> Repository-wide governance artifacts such as `AGENTS.md`, `CLAUDE.md`, `LICENSE`, and root `README.md`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/AGENTS.md | Cited | OK | Citations=1; Iterations=1 |

---

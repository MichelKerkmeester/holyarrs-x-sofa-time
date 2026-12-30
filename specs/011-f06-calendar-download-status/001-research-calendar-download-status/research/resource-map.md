---
title: "Resource Map — HolyArrs fork, feature 6: Calendar with download status. The wish is in specs/context/holyarrs/concept/feature-06.md, with screens under specs/context/holyarrs/concept/. Those notes were written against 1.4.12, so check every file and claim they name again. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release. READ specs/context/decisions/shared-decisions.md FIRST: it says which feature defines which table, and how our migrations are numbered. Groundwork findings with exact rules for modules, routes, permissions, tests, parts and tokens: the research.md files in specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/*/ and specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/. Search them instead of finding those rules again. Also list every screen of the concept file and the phase that builds it, or why it is left out."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 84
- **By category**: READMEs=1, Documents=57, Commands=0, Agents=0, Skills=0, Specs=9, Scripts=9, Tests=3, Config=4, Meta=1
- **Missing on disk**: 0
- **Scope**: research convergence output for 001-research-calendar-download-status
- **Generated**: 2026-12-29T18:15:48.419Z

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
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/delete_person.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/kid_max.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/reset_owner.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/saved_views_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/saved_views.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_organise_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes_calendar.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/store_links.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/users.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0002_domain.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0007_m1_titles.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0054_tmdb_follows.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table_screens.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/parts/table.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/webserver/perms.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/calendar_feed.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/discover/calendar_waiting_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/calendar_waiting.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/discover/calendar.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/discover/personal_view_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/title_routes.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/discover/title_view.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/library/calendar.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/internal/library/edit.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/gate.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediafiles/types.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/store_watch.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/requests/routes_asks.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/shows/routes_add.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/sources/feed.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/sources/routes_search_title.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/sources/routes_settings.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/sources/search_settings.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/sources/search_shows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/literals_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/discover/CalWindow.svelte | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/discover/ComingSoon.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/MiniMonth.svelte | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/requests/AddShowDialog.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/requests/QuickAsk.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/Icon.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/StatusIcon.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/StatusPill.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/docs/discover/calendar.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/docs/users/kids.md | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/frontend/research.md | Cited | OK | Citations=2; Iterations=2 |
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/concept.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-02.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-03.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-04.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-05.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-06.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/decisions/shared-decisions.md | Cited | OK | Citations=3; Iterations=3 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/core/session.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/types-system.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/discover/calendar-scroll.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/calendar.ts | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/frontend/src/lib/discover/index.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/title-defaults.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/repin.sh | Cited | OK | Citations=1; Iterations=1 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/pack-lang.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=2; Iterations=2 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.json | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/discover.json | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/mediafiles.json | Cited | OK | Citations=1; Iterations=1 |

---

## 10. Meta

> Repository-wide governance artifacts such as `AGENTS.md`, `CLAUDE.md`, `LICENSE`, and root `README.md`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/AGENTS.md | Cited | OK | Citations=1; Iterations=1 |

---

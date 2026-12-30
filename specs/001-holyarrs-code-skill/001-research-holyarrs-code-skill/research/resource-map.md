---
title: "Resource Map — Our private fork of HolyArrs needs its own code skill named sk-code--holyarrs, built like the example reference/transcriber/sk-code--skilled-transcriber (SKILL, ROUTER, references, recipes, checklists, templates, playbook, changelog, surface detection) and by the rules in .skilled/skills/sk-doc/sk-create-skill. YOUR AREA depends on the last part of your lineage directory. lineages/backend: the Go side: modules and their borders, store files and SQL, migrations, routes and permissions, jobs, accounts and Kid accounts, outbound calls, events, tests. lineages/frontend: the Svelte 5 side: module borders and index.ts, state in .svelte.ts files, routes, i18n message files, shared parts, tokens, accessibility and right-to-left, tests. lineages/build-test-repin: how to build, run, test and debug the app locally, the browser tests, all generated files and checks, how fork/repin.sh works and what a skill must say about moving to a newer release, plus how the sk-code hub finds a private skill (.skilled/skills/sk-code: a git-ignored local-* link and surface_detection; read local-webflow as an example if it is there). Stay in your area and go deep. Use the five rounds as: 1 what exists, 2 the exact rules and patterns with examples, 3 the recipes a developer needs for the ten planned features in specs/context/holyarrs/concept/feature-01.md to feature-10.md, 4 what fails or surprises, including moving to a newer release, 5 open every cited file again, correct what is wrong, and propose the skill files and build phases. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 169
- **By category**: READMEs=2, Documents=102, Commands=0, Agents=0, Skills=3, Specs=12, Scripts=26, Tests=20, Config=3, Meta=1
- **Missing on disk**: 8
- **Scope**: research convergence output for 001-research-holyarrs-code-skill
- **Generated**: 2026-12-29T17:32:11.331Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 1. READMEs

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/README.md | Cited | OK | Citations=3; Iterations=3 |
| reference/transcriber/sk-code--skilled-transcriber/README.md | Cited | OK | Citations=1; Iterations=1 |

---

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| .gitignore | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/.gitignore | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/api_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/controls_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/hiddenroutes_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/main.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/mediafiles_wiring.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/cmd/holyarrs/parts_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/router.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/wiring.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/*.go | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/kid_max.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/routes_profile.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/routes.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/saved_views.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/accounts/scope_closed_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/scope_routes.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/accounts/scope_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scope_update_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/scopes.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/accounts/store_delete_person.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/store_users.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/store.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/accounts/users.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/events.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/migrate_rules_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/core/database/migrations/main/0191_media_favourites.sql | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/query.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/rows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/database/store.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/database/writer.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/jobs/jobs.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/core/jobs/kinds.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/outbound/dial.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/outbound/outbound.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/startup/*.go | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/startup/feature.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/internal/core/startup/held_features_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/core/startup/held_features.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/webserver/perms.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/discover/calendar.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/discover/people.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/importer/manual.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/calendar.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/library/service.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediafiles/kid.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/mediaservers/routes.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/service_stream.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/store_change_match.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/mediaservers/watched_mine.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/approve.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/outside_lists_sync.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_follows.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_my_simkl.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/requests/routes_my_trakt.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/sources/routes_search_title.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/internal/updates/check.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/apidoc/main.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/structurecheck/* | Cited | MISSING | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/app/backend/tools/structurecheck/comments_test.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/tools/structurecheck/literals_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/modules_test.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/backend/tools/structurecheck/structure_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/baseline-migrations.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/header-literals.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/json-keys.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/sql-outside-store.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/.gitignore | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/embed.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/scripts/* | Cited | MISSING | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/app.css | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/core/tokens.css | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/discover/CalListRows.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/discover/CalTile.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/FollowWho.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/discover/TitlePage.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Button.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/ProgressBar.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/RatingsStrip.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/Words.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/settings-content.css | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/+layout.svelte | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/routes/activity/playback/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/calendar/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/requests/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/settings/account/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/settings/move/+page.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/architecture.md | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/docs/dev/modules.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/docs/dev/setup.md | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=5; Iterations=5 |
| fork/holyarrs/Makefile | Cited | OK | Citations=2; Iterations=2 |
| reference/transcriber/sk-code--skilled-transcriber/ROUTER.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/sk-code--skilled-transcriber/SKILL.md | Cited | OK | Citations=1; Iterations=1 |

---

## 5. Skills

> `.skilled/skills/**` including `SKILL.md`, `references/`, `assets/`, `feature-catalog/`, `manual-testing-playbook/`, `scripts/`, `shared/`, `runtime/`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| .skilled/skills/sk-code/README.md | Cited | OK | Citations=2; Iterations=2 |
| .skilled/skills/sk-code/shared/references/stack-detection.md | Cited | OK | Citations=1; Iterations=1 |
| .skilled/skills/sk-doc/sk-create-skill/SKILL.md | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/context/holyarrs/concept/feature-*.md | Cited | MISSING | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-01..10.md | Cited | MISSING | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-01.md | Cited | OK | Citations=3; Iterations=3 |
| specs/context/holyarrs/concept/feature-02.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-03.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-04.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-05.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-06.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-07.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-08.md | Cited | OK | Citations=2; Iterations=2 |
| specs/context/holyarrs/concept/feature-09.md | Cited | OK | Citations=1; Iterations=1 |
| specs/context/holyarrs/concept/feature-10.md | Cited | OK | Citations=3; Iterations=3 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/eslint.config.js | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/scripts/check-lang.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/scripts/check-words.mjs | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/scripts/pack-lang.mjs | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/scripts/page-words.mjs | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/scripts/precompress.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/scripts/server-words.mjs | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/accounts/profile.svelte.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/accounts/watchlist.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.svelte.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/core/rating.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/session.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/settings.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/toasts.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/downloads/active.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/mediafiles/watched.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/migrate/index.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/requests/lists.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/nav.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/+layout.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/account/+page.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/structure-graph.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/vite.config.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/repin.sh | Cited | OK | Citations=3; Iterations=3 |
| reference/transcriber/sk-code--skilled-transcriber/scripts/detect-workspace-surface.cjs | Cited | OK | Citations=1; Iterations=1 |

---

## 8. Tests

> Test files, fixtures, and snapshots. Tests take precedence over `Scripts`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/src/lib/core/i18n/i18n.test.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/page-words.test.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/core/stores.test.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/structure.test.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/ui/ui-usage.test.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/tests/downloads/downloads.spec.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/tests/downloads/pick-rules-tags.spec.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/fakes/index.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/fakes/ports.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/helpers/* | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/helpers/api.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/helpers/axe.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/tests/helpers/helpers.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/tests/setups/* | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/setups/phone-audit-server.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/setups/phone-audit.config.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/setups/server.mjs | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/tests/setups/urlbase-server.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/tests/whole-app/phone-audit.spec.ts | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/tests/whole-app/settings-layout.spec.ts | Cited | OK | Citations=1; Iterations=1 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/home.json | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/i18n/messages/en/settings-requests.json | Cited | OK | Citations=1; Iterations=1 |

---

## 10. Meta

> Repository-wide governance artifacts such as `AGENTS.md`, `CLAUDE.md`, `LICENSE`, and root `README.md`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/AGENTS.md | Cited | OK | Citations=4; Iterations=4 |

---

---

## Lineage Delta Sources

| Lineage | Delta |
|---------|-------|
| backend | lineages/backend/deltas/iter-001.jsonl |
| backend | lineages/backend/deltas/iter-002.jsonl |
| backend | lineages/backend/deltas/iter-003.jsonl |
| backend | lineages/backend/deltas/iter-004.jsonl |
| backend | lineages/backend/deltas/iter-005.jsonl |
| build-test-repin | lineages/build-test-repin/deltas/iter-001.jsonl |
| build-test-repin | lineages/build-test-repin/deltas/iter-002.jsonl |
| build-test-repin | lineages/build-test-repin/deltas/iter-003.jsonl |
| build-test-repin | lineages/build-test-repin/deltas/iter-004.jsonl |
| build-test-repin | lineages/build-test-repin/deltas/iter-005.jsonl |
| frontend | lineages/frontend/deltas/iter-001.jsonl |
| frontend | lineages/frontend/deltas/iter-002.jsonl |
| frontend | lineages/frontend/deltas/iter-003.jsonl |
| frontend | lineages/frontend/deltas/iter-004.jsonl |
| frontend | lineages/frontend/deltas/iter-005.jsonl |

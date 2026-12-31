---
title: "Resource Map — Our private fork of HolyArrs needs a design system folder that describes HolyArrs exactly as it looks in 1.4.22, built like reference/transcriber/design-system (START, DESIGN.md, components.json, tokens, one folder per part and page with README, picture and code link, guides, check scripts). Planned parts from our concept stand on a separate planned list and are not described as existing. YOUR AREA depends on the last part of your lineage directory. lineages/transcriber-model: study the example folder and its scripts: which file does what, which rules hold, what carries over to Svelte and what a Svelte version of each script must do. It was built for Swift. lineages/holyarrs-inventory: list the real design of HolyArrs: every token in fork/holyarrs/app/frontend/src/lib/core/tokens.css for light and dark, every shared part in fork/holyarrs/app/frontend/src/lib/ui with props and states, parts in other modules that act as shared parts, every page route, themes, icons, spacing, type, motion, the parts catalogue at /dev/ui and what it misses, and how to take pictures of the running app with sample data. Stay in your area and go deep. Use the five rounds as: 1 what exists, 2 the complete inventory with counts from commands, 3 the folder layout and file formats we should use, 4 how to keep it true after a code change and after moving to a newer release, 5 open every cited file again, correct what is wrong, and propose the build phases. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 63
- **By category**: READMEs=7, Documents=36, Commands=0, Agents=0, Skills=0, Specs=3, Scripts=9, Tests=1, Config=5, Meta=2
- **Missing on disk**: 5
- **Scope**: research convergence output for 001-research-holyarrs-design-system
- **Generated**: 2026-12-29T17:32:11.768Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 1. READMEs

| Path | Action | Status | Note |
|------|--------|--------|------|
| reference/transcriber/design-system/components/atoms/badge/README.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/components/atoms/button/README.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/components/README.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/pages/README.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/pages/settings/README.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/README.md | Cited | OK | Citations=4; Iterations=4 |
| reference/transcriber/design-system/scripts/README.md | Cited | OK | Citations=3; Iterations=3 |

---

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/structure_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/accounts/Table.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/alerts/DotList.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/core/tokens.css | Cited | OK | Citations=4; Iterations=4 |
| fork/holyarrs/app/frontend/src/lib/plugins/RefreshButton.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/*.css | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/*.svelte | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/anton.css | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Button.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/Chip.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/ui/Field.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Icon.svelte | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/frontend/src/lib/ui/Menu.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/PosterCard.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/SaveBar.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/sections.css | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Sheet.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/Shelf.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/sk/SkCard.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/ui/SkCard.svelte | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/routes/(frame)/AppShell.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/SidebarItem.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/Toast.svelte | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/dev/ui/+page.svelte | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/docs/dev/architecture.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/contributing.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/modules.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/releasing.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/setup.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/VERSION | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/DESIGN.md | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/START.md | Cited | OK | Citations=2; Iterations=2 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/deltas/iter-001.jsonl through iter-004.jsonl | Cited | MISSING | Citations=1; Iterations=1 |
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/iterations/iteration-001.md through iteration-004.md | Cited | MISSING | Citations=1; Iterations=1 |
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/holyarrs-inventory/research.md | Cited | OK | Citations=1; Iterations=1 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/playwright.config.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/scripts/check-words.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/scripts/theme-card-shots.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/accounts/theme-apply.ts | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/accounts/theme-file.ts | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/lib/accounts/theme.svelte.ts | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/scripts/check-readme-shape.py | Cited | OK | Citations=4; Iterations=4 |
| reference/transcriber/design-system/scripts/component-links.py | Cited | OK | Citations=4; Iterations=4 |
| reference/transcriber/design-system/scripts/component-pages.py | Cited | OK | Citations=5; Iterations=5 |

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
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/frontend/src/lib/accounts/themes/schema.json | Cited | OK | Citations=2; Iterations=2 |
| reference/transcriber/design-system/components.json | Cited | OK | Citations=4; Iterations=4 |
| reference/transcriber/design-system/pages/pages.json | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/tokens/tokens.json | Cited | OK | Citations=4; Iterations=4 |

---

## 10. Meta

> Repository-wide governance artifacts such as `AGENTS.md`, `CLAUDE.md`, `LICENSE`, and root `README.md`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/AGENTS.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/CHANGELOG.md | Cited | OK | Citations=2; Iterations=2 |

---

---

## Lineage Delta Sources

| Lineage | Delta |
|---------|-------|
| holyarrs-inventory | lineages/holyarrs-inventory/deltas/iter-001.jsonl |
| holyarrs-inventory | lineages/holyarrs-inventory/deltas/iter-002.jsonl |
| holyarrs-inventory | lineages/holyarrs-inventory/deltas/iter-003.jsonl |
| holyarrs-inventory | lineages/holyarrs-inventory/deltas/iter-004.jsonl |
| holyarrs-inventory | lineages/holyarrs-inventory/deltas/iter-005.jsonl |
| transcriber-model | lineages/transcriber-model/deltas/iter-001.jsonl |
| transcriber-model | lineages/transcriber-model/deltas/iter-002.jsonl |
| transcriber-model | lineages/transcriber-model/deltas/iter-003.jsonl |
| transcriber-model | lineages/transcriber-model/deltas/iter-004.jsonl |
| transcriber-model | lineages/transcriber-model/deltas/iter-005.jsonl |

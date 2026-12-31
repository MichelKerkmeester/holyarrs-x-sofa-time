---
title: "Resource Map — Our private fork of HolyArrs needs its own AGENTS.md. fork/holyarrs/AGENTS.md is written for outside contributors: issues, pull requests, a CLA. The fork is private: nothing is pushed or published, and no issue or pull request is opened upstream. fork/repin.sh moves the fork to a newer release by replaying our commits, so research how our file survives that when upstream changes its own (use git log -p -- AGENTS.md inside fork/holyarrs). Compare with how reference/transcriber/sk-code--skilled-transcriber/SKILL.md is used by a project file. Work from the HolyArrs 1.4.22 source in fork/holyarrs. Read fork/holyarrs/AGENTS.md, fork/holyarrs/docs/dev/architecture.md and fork/holyarrs/docs/dev/modules.md first. Every statement about the code names a file and line you opened. research.md must end with a section 'Proposed build phases': small phases that can each be built, tested and committed alone, in order, each with its goal, exact files, data and API changes, tests with commands, what it depends on and what breaks on a move to a newer HolyArrs release."
description: "Auto-generated research resource map from convergence evidence."
---
# Resource Map

<!-- SPECKIT_TEMPLATE_SOURCE: resource-map | v1.1 -->

---

## Summary

- **Total references**: 40
- **By category**: READMEs=2, Documents=22, Commands=0, Agents=0, Skills=4, Specs=4, Scripts=4, Tests=0, Config=1, Meta=3
- **Missing on disk**: 1
- **Scope**: research convergence output for 001-research-fork-agents-file
- **Generated**: 2026-12-29T17:33:47.951Z

> **Action vocabulary**: `Created` · `Updated` · `Analyzed` · `Removed` · `Cited` · `Validated` · `Moved` · `Renamed`.
> **Status vocabulary**: `OK` · `MISSING` · `PLANNED`.

## 1. READMEs

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/README.md | Cited | OK | Citations=3; Iterations=3 |
| reference/transcriber/design-system/README.md | Cited | OK | Citations=3; Iterations=3 |

---

## 2. Documents

> Long-form markdown artifacts that are not READMEs: guides, specs, references, install docs, catalogs, playbooks.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/.gitattributes | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/.gitignore | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/cmd/holyarrs/openapi.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/cmd/holyarrs/words_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/internal/core/database/migrate.go | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/app/backend/internal/movies/routes_collections.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/apidoc/main_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/allow.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/snapshot_test.go | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/app/backend/tools/structurecheck/structure_test.go | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/backend/tools/structurecheck/testdata/baseline-migrations.txt | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/app/frontend/src/routes/(frame)/settings-content.css | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/api.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/architecture.md | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/docs/dev/modules.md | Cited | OK | Citations=3; Iterations=3 |
| fork/holyarrs/docs/dev/plugins.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/setup.md | Cited | OK | Citations=1; Iterations=1 |
| fork/holyarrs/docs/dev/testing.md | Cited | OK | Citations=2; Iterations=2 |
| fork/holyarrs/Makefile | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/START.md | Cited | OK | Citations=4; Iterations=4 |
| reference/transcriber/sk-code--skilled-transcriber/SKILL.md | Cited | OK | Citations=3; Iterations=3 |

---

## 5. Skills

> `.skilled/skills/**` including `SKILL.md`, `references/`, `assets/`, `feature-catalog/`, `manual-testing-playbook/`, `scripts/`, `shared/`, `runtime/`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| .skilled/skills/sk-code/README.md | Cited | OK | Citations=2; Iterations=2 |
| .skilled/skills/sk-doc/changelog/v2.9.10.0.md | Cited | OK | Citations=1; Iterations=1 |
| .skilled/skills/sk-doc/sk-create-readme/scripts/check_readme_references.py | Cited | OK | Citations=1; Iterations=1 |
| .skilled/skills/sk-doc/sk-create-readme/scripts/tests/test_readme_references.py | Cited | OK | Citations=1; Iterations=1 |

---

## 6. Specs

> `.opencode/specs/**` and `specs/**`. Takes precedence over `Config` for spec-folder JSON metadata.

| Path | Action | Status | Note |
|------|--------|--------|------|
| specs/001-holyarrs-code-skill/001-research-holyarrs-code-skill/research/lineages/build-test-repin/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/001-holyarrs-code-skill/spec.md | Cited | OK | Citations=2; Iterations=2 |
| specs/002-holyarrs-design-system/001-research-holyarrs-design-system/research/lineages/transcriber-model/research.md | Cited | OK | Citations=1; Iterations=1 |
| specs/002-holyarrs-design-system/spec.md | Cited | OK | Citations=2; Iterations=2 |

---

## 7. Scripts

> Executable or build/test scripts: `.sh`, `.js`, `.ts`, `.mjs`, `.cjs`, `.py`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/scripts/pack-lang.mjs | Cited | OK | Citations=1; Iterations=1 |
| fork/repin.sh | Cited | OK | Citations=4; Iterations=4 |
| reference/transcriber/design-system/scripts/check-readme-shape.py | Cited | OK | Citations=1; Iterations=1 |
| reference/transcriber/design-system/scripts/component-links.py | Cited | OK | Citations=1; Iterations=1 |

---

## 9. Config

> Machine-readable configuration: `.json`, `.jsonc`, `.yaml`, `.yml`, `.toml`, `.env.example`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| fork/holyarrs/app/frontend/package.json | Cited | OK | Citations=1; Iterations=1 |

---

## 10. Meta

> Repository-wide governance artifacts such as `AGENTS.md`, `CLAUDE.md`, `LICENSE`, and root `README.md`.

| Path | Action | Status | Note |
|------|--------|--------|------|
| AGENTS.md | Cited | OK | Citations=2; Iterations=2 |
| fork/AGENTS.md | Cited | MISSING | Citations=1; Iterations=1 |
| fork/holyarrs/AGENTS.md | Cited | OK | Citations=4; Iterations=4 |

---

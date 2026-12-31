---
title: "Checklist: build and test"
description: "Short tick list for build and test on the HolyArrs fork at release 1.4.26: the make targets, the everyday checks, the structure tag, the word checks, generated files and the build path."
trigger_phrases:
  - "holyarrs build test checklist"
  - "holyarrs make test checklist"
importance_tier: normal
contextType: general
version: 1.0.0.0
---

# Checklist: build and test

Tick every box before you call a change built and tested.

---

## 1. OVERVIEW

### Purpose

One list proves a change builds and passes its checks. It collects the make targets, the everyday checks and the word checks in the order a run needs them.

### Usage

Run each command from the root of the repository and tick its box when it passes. All paths are from the root of the repository. Line numbers are for HolyArrs release 1.4.26.

---

## 2. MAKE TARGETS

- [ ] `make ui` builds the web app into `app/frontend/dist` [SOURCE: Makefile:6-9].
- [ ] `make build` builds the Go binary after `ui` [SOURCE: Makefile:11-12].
- [ ] `make test` runs the Go tests with a 25 minute timeout [SOURCE: Makefile:14-15].
- [ ] `make vet` runs `go vet ./...` [SOURCE: Makefile:17-18].
- [ ] `make e2e` runs the browser tests [SOURCE: Makefile:23-24].

---

## 3. EVERYDAY CHECKS

- [ ] The embedded web app is rebuilt before the Go checks that serve it [SOURCE: AGENTS.md:37].
- [ ] The usual checks run from the repository root [SOURCE: AGENTS.md:38-50].
- [ ] The structure checks run with the tag: `go test -tags structure ./app/backend/tools/structurecheck` [SOURCE: AGENTS.md:45] [SOURCE: docs/dev/testing.md:116-120].
- [ ] `make test` keeps its 25 minute limit. Go stops at 10 minutes by itself [SOURCE: specs/context/decisions/review-notes.md:8].

---

## 4. WORDS AND GENERATED FILES

- [ ] `node scripts/server-words.mjs --check` runs from `app/frontend` [SOURCE: app/frontend/scripts/server-words.mjs:6].
- [ ] Every generated file is made again with its command after a change that touches it. Never hand-merge. The list stands in `references/generated-files.md`.
- [ ] The snapshot tests guard `baseline-migrations.txt` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:69-105] and `route-table.txt` [SOURCE: app/backend/tools/structurecheck/snapshot_test.go:150-184].

---

## 5. BUILD PATH

- [ ] Build and test from a clone on a path without spaces [SOURCE: specs/context/decisions/review-notes.md:9].

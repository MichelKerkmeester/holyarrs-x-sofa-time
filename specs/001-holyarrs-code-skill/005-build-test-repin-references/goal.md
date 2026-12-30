---
title: "Goal: Build test and repin references"
description: "The durable directive this packet executes against and the criteria that decide when it is done."
trigger_phrases:
  - "packet goal"
  - "durable directive"
  - "completion criteria"
  - "goal binding"
importance_tier: "important"
contextType: "planning"
_memory:
  continuity:
    packet_pointer: "001-holyarrs-code-skill/005-build-test-repin-references"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "goals-2026-12-30"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
# Goal: Build test and repin references

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder can read cited rules for builds, tests, browser tests, generated files, release moves and private skill setup.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Full Go tests are written as `make test` with its 25 minute limit, never as a plain `go test ./...`. |
| D2 | The structure check is written with `-tags structure`. |
| D3 | The build reference says to use a clone path without spaces. |
| D4 | After a release move generated files are made again, never merged by hand. A real move is run by the owner. |
| D5 | These files hold rules and commands. Copy-ready recipes stay in phases 006 to 008. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; for f in fork/sk-code--holyarrs/references/{build-and-run,testing,structure-checks,browser-tests,generated-files,backend-repin-and-release-move,repin-and-release-moves,private-surface-setup}.md; do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' fork/sk-code--holyarrs/references/{build-and-run,testing,structure-checks,browser-tests,generated-files,backend-repin-and-release-move,repin-and-release-moves,private-surface-setup}.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: all eight references exist and cite lines that exist.
- [ ] `rg -qF -- 'make test' fork/sk-code--holyarrs/references/testing.md && rg -qF -- '-tags structure' fork/sk-code--holyarrs/references/testing.md && rg -qF -- 'make build' fork/sk-code--holyarrs/references/build-and-run.md && rg -qF -- 'precompress.mjs' fork/sk-code--holyarrs/references/build-and-run.md && rg -qF -- 'server-words.mjs' fork/sk-code--holyarrs/references/build-and-run.md && rg -qF -- 'testMatch' fork/sk-code--holyarrs/references/browser-tests.md && rg -qF -- 'phone-audit' fork/sk-code--holyarrs/references/browser-tests.md && rg -qF -- 'noSidewaysScroll' fork/sk-code--holyarrs/references/browser-tests.md` exits 0: build and test commands are right.
- [ ] `rg -qF -- 'baseline-migrations.txt' fork/sk-code--holyarrs/references/structure-checks.md && rg -qF -- 'route-table.txt' fork/sk-code--holyarrs/references/structure-checks.md && rg -qF -- '-update' fork/sk-code--holyarrs/references/structure-checks.md && rg -qF -- 'openapi.json' fork/sk-code--holyarrs/references/generated-files.md && rg -qF -- 'server-lines.json' fork/sk-code--holyarrs/references/generated-files.md && rg -qF -- 'route-groups.txt' fork/sk-code--holyarrs/references/generated-files.md && rg -qF -- 'fit.json' fork/sk-code--holyarrs/references/generated-files.md` exits 0: snapshots and generated files are named.
- [ ] `rg -qF -- 'repin.sh undo' fork/sk-code--holyarrs/references/repin-and-release-moves.md && rg -qF -- 'rebase --onto' fork/sk-code--holyarrs/references/repin-and-release-moves.md && rg -qF -- 'baseline-migrations' fork/sk-code--holyarrs/references/backend-repin-and-release-move.md && rg -qF -- 'go generate ./app/backend/cmd/holyarrs' fork/sk-code--holyarrs/references/backend-repin-and-release-move.md` exits 0: a release move can be undone and repaired.
- [ ] `rg -qF -- 'SPECKIT_PRIVATE_SKILL_ROOTS' fork/sk-code--holyarrs/references/private-surface-setup.md && rg -qF -- 'surface_detection' fork/sk-code--holyarrs/references/private-surface-setup.md && rg -qF -- 'check-file-labels' fork/sk-code--holyarrs/references/private-surface-setup.md && rg -qF -- 'leaf manifest' fork/sk-code--holyarrs/references/private-surface-setup.md` exits 0: private skill setup is described.
- [ ] `for n in {build-and-run,testing,structure-checks,browser-tests,generated-files,backend-repin-and-release-move,repin-and-release-moves,private-surface-setup}.md; do rg -qF "$n" fork/sk-code--holyarrs/ROUTER.md || exit 1; done` exits 0: the router leads to all eight.
- [ ] `set -o pipefail; rg -qx 'name: sk-code-holyarrs' fork/sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: contract, detection and clean HolyArrs still hold.
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Build, test and repin references | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

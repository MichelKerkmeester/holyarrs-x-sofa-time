---
title: "Goal: Carry over upstream technical rules"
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
    packet_pointer: "003-fork-agents-file/003-carry-over-upstream-rules"
    last_updated_at: "2026-12-30T07:00:00Z"
    last_updated_by: "claude"
    recent_action: "Authored the durable directive"
    next_safe_action: "Execute against the completion criteria"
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
# Goal: Carry over upstream technical rules

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A builder finds the HolyArrs technical rules in `fork/AGENTS.md`, with paths, commands and scope notes that are true for release 1.4.26.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The only hand-edited file is `fork/AGENTS.md`. The rules name files and tests, and give a line number only where nothing else finds the place. |
| D2 | Our migrations stand only in `migrations/fork/`. This replaces the upstream "next free number" line for `migrations/main` (shared decisions 1 and 2). |
| D3 | Part owners of all fork routes go into `core/parts/table_fork.go`, and each new route gets its key group and its `openapi.json` text (shared decisions 85 and 86). |
| D4 | The plugin boundary rule stays. The upstream step to open an issue first is dropped. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `for t in 'core/outbound' 'messages/en' 'settings-content.css' 'margin-inline-start' 'Comments say why' 'TestCommentHygiene' '800' 'server-words.mjs' 'HOLYARRS_FLAGS'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: the module and app rules are carried over
- [ ] `for t in 'permission' 'scope' 'part owner' 'Kid' 'plugin_scopes.json' 'table_fork.go' 'route-groups.txt' 'table_screens.go' 'ownLimit'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: a new route is told its rights, Kid rule and every place to write it
- [ ] `for t in 'migrations/main' 'migrations/fork' '<next>_<name>.sql' 'app/backend/cmd/holyarrs/openapi.json' 'routes_collections.go' 'go generate ./app/backend/cmd/holyarrs' 'structurecheck -update' 'tools/apidoc' 'does not scan'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done && ! rg -qF 'highest existing number plus one' fork/AGENTS.md` exits 0: the migration, API and docs rules use the corrected paths
- [ ] `rg -qF 'plugin system itself must change' fork/AGENTS.md && ! rg -qF 'open an issue first' fork/AGENTS.md && for t in 'e2e -- --project' 'before and after' 'four PNG' 'make test' '-tags structure' 'stand-ins'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: the plugin and testing rules are there without the issue step
- [ ] `(set -o pipefail; npm --prefix app/frontend ci && npm --prefix app/frontend run build && go vet ./... && go test -tags structure ./app/backend/tools/structurecheck && go test ./app/backend/cmd/holyarrs -run 'TestNoBannedWords' -count=1 -v | rg '^--- PASS: TestNoBannedWords' >/dev/null && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0: the checks named by the rules pass on this release
- [ ] `node fork/write-tool-rules.cjs --check && test "$(wc -c < AGENTS.override.md)" -le 32768 && rg -qF 'TestCommentHygiene' AGENTS.override.md` exits 0: the tool files carry the new rules within the Codex limit
- [ ] `rg -qF 'TestCommentHygiene' fork/AGENTS.md && git ls-files --error-unmatch fork/AGENTS.md CLAUDE.md AGENTS.override.md >/dev/null && git diff --quiet 1.4.26 -- app docs deploy AGENTS.md ':!app/tests/setups/design-system*.mjs' ':!app/tests/setups/design-system-titles.json' && test -z "$(git status --porcelain -- fork CLAUDE.md AGENTS.override.md app docs deploy)"` exits 0: the rules are committed and no file of HolyArrs changed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:log -->
## 4. LOG
<!-- FILL: Record each step with its command output. Keep this table current. GOOD: T001 Done. `ls logs/archive | wc -l` printed 3. WEAK: Progress is good. -->

Everything below is VOLATILE. It is not part of the directive, it is not copied
into the objective, and it is expected to grow. Progress, evidence, deviations
and findings belong here.

### Progress

| Item | State | Evidence |
|------|-------|----------|
| Carry over upstream technical rules | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The comparison leaves out `app/tests/setups/design-system-titles.json` too. It holds the real titles that the same demo server shows, and it is a new file of the fork. No file of HolyArrs changed |
| Amendment, 2026-12-30 | The comparison with 1.4.26 leaves out `app/tests/setups/design-system*.mjs`. These are new files of the fork: the demo server behind the pictures of the design system, which has to stand beside the test setups it uses. No file of HolyArrs changed. Every other path under `app` is still compared |
<!-- /ANCHOR:log -->

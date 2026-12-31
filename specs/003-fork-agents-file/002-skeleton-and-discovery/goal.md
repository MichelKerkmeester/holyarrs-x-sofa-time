---
title: "Goal: Fork rule file and discovery"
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
    packet_pointer: "003-fork-agents-file/002-skeleton-and-discovery"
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
# Goal: Fork rule file and discovery

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A builder who starts Claude Code, Codex, OpenCode, Pi or Vibe in the repository root gets the rules of HolyArrs and the fork rules, and no file of HolyArrs changes.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `CLAUDE.md` and `AGENTS.override.md` hold the same bytes: the generated line, the full fork rules, the full upstream `AGENTS.md`. No import and no symbolic link. |
| D2 | `opencode.json` names `fork/AGENTS.md` by its relative path. `.vibe/hooks.toml` adds it at session start. All four root files are committed. |
| D3 | `write-tool-rules.cjs` prints `STOP:` and writes nothing for a missing source, a hand-written root file, a Codex file over 32768 bytes or a collision with the release. |
| D4 | Loading is proven by asking each tool, never by a text search of the files (shared decision 66). |
| D5 | From a subfolder Vibe is started with `--add-dir` and the path of `fork/`. No tracked file of ours can do it there. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `test "$(head -n 1 fork/AGENTS.md)" = "# HolyArrs fork rules" && test "$(rg '^## ' fork/AGENTS.md | tr '\n' '|')" = "## Purpose|## Where things are|## Privacy|## Repin|## Modules and app rules|## Database|## API and docs|## Plugins|## Code skill and design system|## Skills|## Paths and quoting|## Commits|## Checks|"` exits 0: the rule file has its title and the twelve headings in order
- [ ] `node fork/write-tool-rules.cjs --check && cmp CLAUDE.md AGENTS.override.md && node fork/write-tool-rules.cjs --hook | rg 'HolyArrs fork rules' >/dev/null` exits 0: the four root files are current and the hook answers with the fork rules
- [ ] `(set -o pipefail; cd app/backend && codex debug prompt-input x | rg 'HolyArrs fork rules' >/dev/null && codex debug prompt-input x | rg 'Contributing to HolyArrs' >/dev/null && claude -p '/context' | rg 'CLAUDE\.md' >/dev/null && opencode debug config | rg 'fork/AGENTS\.md' >/dev/null)` exits 0: the headless checks pass from a subfolder
- [ ] `for t in 'Claude Code' 'Codex' 'OpenCode' 'Pi' 'Vibe'; do rg -q "^\| $t \|.*HolyArrs fork rules" specs/003-fork-agents-file/002-skeleton-and-discovery/implementation-summary.md || exit 1; done` exits 0: the answer of each tool is recorded
- [ ] `git diff --quiet 1.4.26 -- app docs deploy AGENTS.md ':!app/tests/setups/design-system*.mjs' ':!app/tests/setups/design-system-titles.json' && git ls-files --error-unmatch fork/AGENTS.md fork/write-tool-rules.cjs CLAUDE.md AGENTS.override.md opencode.json .vibe/hooks.toml >/dev/null && test -z "$(git status --porcelain)"` exits 0: the files are committed, no file of HolyArrs changed and the tree is clean
- [ ] `d=$(mktemp -d) && mkdir -p "$d/fork" && cp fork/write-tool-rules.cjs fork/AGENTS.md "$d/fork/" && cp AGENTS.md "$d/" && git -C "$d" init -q && git -C "$d" add AGENTS.md && git -C "$d" -c user.name=t -c user.email=t@t.invalid commit -qm base && git -C "$d" tag 1.0.0 && echo mine > "$d/opencode.json" && { out=$(node "$d/fork/write-tool-rules.cjs" 2>&1); test $? -eq 1; } && printf '%s\n' "$out" | rg '^STOP:' >/dev/null && test "$(cat "$d/opencode.json")" = mine && test ! -e "$d/CLAUDE.md"` exits 0: a hand-written root file stops the script and nothing is overwritten
- [ ] `rg 'fork/AGENTS\.md' fork/README.md | rg '(^|[^/])AGENTS\.md' >/dev/null` exits 0: the README names both rule files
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
| Fork rule file and discovery | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | Phase 007 added the section Skills to the rule file, so criterion 1 lists that heading too. |
| Amendment, 2026-12-31 | The comparison leaves out `app/tests/setups/design-system-titles.json` too. It holds the real titles that the same demo server shows, and it is a new file of the fork. No file of HolyArrs changed |
| Amendment, 2026-12-30 | The comparison with 1.4.26 leaves out `app/tests/setups/design-system*.mjs`. These are new files of the fork: the demo server behind the pictures of the design system, which has to stand beside the test setups it uses. No file of HolyArrs changed. Every other path under `app` is still compared |
<!-- /ANCHOR:log -->

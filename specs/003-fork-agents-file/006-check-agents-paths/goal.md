---
title: "Goal: Consistency check and finish"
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
    packet_pointer: "003-fork-agents-file/006-check-agents-paths"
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
# Goal: Consistency check and finish

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** After every repin one command tells a builder whether every path, command and link in the fork rules still resolves and whether the code of HolyArrs has an open change.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `check-agents-paths.sh` only reads. It runs no repin, no fetch and no network call, and repairs nothing. |
| D2 | It goes on after a failure and prints one `FAIL:` line per problem with exit 1. An unreadable rules file argument gives the usage line and exit 2. |
| D3 | Backticked paths are checked only when they start with a known top folder. Paths that later topics or features create stand on a short planned list in the script. |
| D4 | It is plain Bash and `git`, with no new package. It names no AI tool, so it stays a `.sh` file that passes `TestCommentHygiene`. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `set -o pipefail; test -x fork/check-agents-paths.sh && bash fork/check-agents-paths.sh | rg -x 'OK: check-agents-paths' >/dev/null` exits 0: the real rule file passes
- [ ] `t=$(mktemp) && printf '\140docs/dev/removed.md\140\n' > "$t" && { out=$(bash fork/check-agents-paths.sh "$t"); test $? -eq 1; } && printf '%s\n' "$out" | rg '^FAIL:.*docs/dev/removed\.md' >/dev/null` exits 0: a path that is gone fails and is named
- [ ] `t=$(mktemp); f() { printf '\140\140\140sh\n%s\n\140\140\140\n' "$1" > "$t"; out=$(bash fork/check-agents-paths.sh "$t"); test $? -eq 1 && printf '%s\n' "$out" | rg '^FAIL:' | rg -F -- "$2" >/dev/null; }; f 'definitely-not-a-command-xyz --flag' definitely-not-a-command-xyz && f 'npm --prefix app/frontend run no-such-script' no-such-script && f 'make no-such-target' no-such-target && f 'go test ./app/backend/tools/gone' app/backend/tools/gone` exits 0: a missing command, npm script, make target or Go folder fails and is named
- [ ] `for t in 'check-agents-paths.sh'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done && for t in 'check-agents-paths.sh'; do rg -qF -- "$t" fork/README.md || exit 1; done && node fork/write-tool-rules.cjs --check` exits 0: both documents name the script and the tool files are current
- [ ] `git ls-files --error-unmatch fork/check-agents-paths.sh fork/AGENTS.md fork/README.md CLAUDE.md AGENTS.override.md >/dev/null && test -z "$(git status --porcelain -- fork CLAUDE.md AGENTS.override.md app docs deploy)" && go test -tags structure ./app/backend/tools/structurecheck` exits 0: the script is committed, no file of HolyArrs has an open change and the structure check passes with it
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
| Consistency check and finish | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| None | Nothing recorded yet |
<!-- /ANCHOR:log -->

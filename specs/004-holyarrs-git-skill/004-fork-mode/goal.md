---
title: "Goal: Fork mode"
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
    packet_pointer: "004-holyarrs-git-skill/004-fork-mode"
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
# Goal: Fork mode

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** In fork mode a person can start work, make small signed commits, get one checked push command and repin to a new release, while HolyArrs workflows stay off.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `push-check.sh` prints the command only after preflight, ignore check, private check, signature check and workflow check passed, over every commit of ours. A rewritten branch gets `--force-with-lease` with the old id. |
| D2 | One repository and one branch `sofa-time`, with no `main`, fast-forward only and no merge on GitHub. A commit is titled `Area: what changes` and has no trailer. |
| D3 | All eleven HolyArrs workflow files stay, unedited. The owner turns each off. A file without a row in `workflows.tsv` stops the push. |
| D4 | GitHub is only read, with GET calls. The owner creates the repository and applies the ruleset and settings. |
| D5 | A repin replays all our commits, the specs included. `fork/repin.sh` changes only in the folder it works on. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-push-check.sh | rg -q PASS` exits 0: no script pushes or writes, and private finds, unsigned commits and failed checks block the command.
- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-repin.sh | rg -q PASS` exits 0: a repin ends with a forced push line with a lease, signed commits and no changed remote.
- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-workflows.sh | rg -q PASS && bash sk-git--holyarrs/scripts/check-workflows.sh . | rg -q '^OK: check-workflows'` exits 0: an unknown workflow stops, and the real clone has a row for each file.
- [ ] `set -o pipefail; bash sk-git--holyarrs/tests/test-repo-settings.sh | rg -q PASS` exits 0: the settings are read with GET calls only and each difference is named.
- [ ] `for w in sofa-time force-with-lease --tags Dependabot; do rg -qF -e "$w" sk-git--holyarrs/references/mode-fork.md || exit 1; done` exits 0: the rules of fork mode are written down.
- [ ] `bash sk-git--holyarrs/tests/run-all.sh` exits 0: all tests of the skill pass.
- [ ] `s="$(git status --porcelain -- app docs deploy)" && test -z "$s" && git diff --quiet 1.4.26 -- app docs deploy AGENTS.md ':!app/tests/setups/design-system*.mjs' ':!app/tests/setups/design-system-titles.json'` exits 0: no file of HolyArrs has changed.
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
| Fork mode | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The comparison leaves out `app/tests/setups/design-system-titles.json` too. It holds the real titles that the same demo server shows, and it is a new file of the fork. No file of HolyArrs changed |
| Amendment, 2026-12-30 | The comparison with 1.4.26 leaves out `app/tests/setups/design-system*.mjs`. These are new files of the fork: the demo server behind the pictures of the design system, which has to stand beside the test setups it uses. No file of HolyArrs changed. Every other path under `app` is still compared |
| None | None |
<!-- /ANCHOR:log -->

---
title: "Goal: Fork-only rules and addenda"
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
    packet_pointer: "003-fork-agents-file/004-add-fork-rules"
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
# Goal: Fork-only rules and addenda

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE
<!-- FILL: Write one sentence: what the packet is for, not how. GOOD: Keep only the newest n archives on request. WEAK: Improve the script. -->

**Objective:** A builder learns from `fork/AGENTS.md` how the fork differs from HolyArrs: privacy, repin, migrations, spec folders, path quoting, commits and the final checks.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Never push to `upstream` and post nothing there without a yes of the owner. Code, tools and specs stand in one repository, the public fork `skilled_app_holyarrs-x-sofatime`, branch `sofa-time` (shared decisions 120 and 139). |
| D2 | The commit rule allows no footers or trailers, also not the `Co-Authored-By` or `Generated with` lines that a tool adds by itself. |
| D3 | The final checks are one fenced `sh` block, one command per line, run from the repository root with no `cd` in front. |
| D4 | The code skill and design system pointers are written as conditional, with a fallback. Phase 005 makes them live. |
| D5 | A feature phase that changes a route also updates the CLI and its skill (shared decisions 117 and 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA
<!-- FILL: Write one command-checkable criterion per line. GOOD: `--keep 3` leaves 3 archives in `logs/archive` and exits 0. WEAK: The work is done. -->

- [ ] `for t in 'skilled_app_holyarrs-x-sofatime' 'Never push' 'word of the owner' 'private details' 'specs/z_personal' 'context/library/mobbin-phone' 'context/inspiration' 'AGPL-3.0' 'synthetic'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: the privacy and license rules are there
- [ ] `for t in 'sofa-time' 'repin.sh status' 'repin.sh undo' 'git rebase --onto' 'write-tool-rules.cjs' 'never renumber' 'migrations/fork' '006-f01-watched-history'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: the repin steps and the own migration series are there
- [ ] `for t in 'specs/NNN-<slug>' 'shared-decisions.md' '(frame)' 'root of the clone' 'precompress.mjs' 'Area: what changes' 'Co-Authored-By' 'route-places.txt' 'sk-git--holyarrs' 'check-release.sh' 'local-sk-code--holyarrs' 'design-system/START.md'; do rg -qF -- "$t" fork/AGENTS.md || exit 1; done` exits 0: the folder, quoting, commit, CLI and pointer rules are there
- [ ] `for c in 'npm --prefix app/frontend ci' 'npm --prefix app/frontend run build' 'go vet ./...' 'make test' 'go test -tags structure ./app/backend/tools/structurecheck' 'npm --prefix app/frontend run check' 'npm --prefix app/frontend run lint' 'npm --prefix app/frontend run test'; do rg -qxF -- "$c" fork/AGENTS.md || exit 1; done && rg -qF 'e2e -- --project' fork/AGENTS.md` exits 0: each final check stands on its own line
- [ ] `! rg -q 'later pull request|next free migration number' fork/README.md && for t in 'skilled_app_holyarrs-x-sofatime' 'migrations/fork'; do rg -qF -- "$t" fork/README.md || exit 1; done` exits 0: the README matches the fork rules
- [ ] `node fork/write-tool-rules.cjs --check && test "$(wc -c < AGENTS.override.md)" -le 32768 && rg -qF 'Area: what changes' AGENTS.override.md` exits 0: the tool files carry the new rules within the Codex limit
- [ ] `rg -qF 'Area: what changes' fork/AGENTS.md && git ls-files --error-unmatch fork/AGENTS.md fork/README.md CLAUDE.md AGENTS.override.md >/dev/null && git diff --quiet 1.4.26 -- app docs deploy AGENTS.md ':!app/tests/setups/design-system*.mjs' ':!app/tests/setups/design-system-titles.json' && test -z "$(git status --porcelain -- fork CLAUDE.md AGENTS.override.md app docs deploy)"` exits 0: the rules are committed and no file of HolyArrs changed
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
| Fork-only rules and addenda | Pending | None yet |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-31 | The comparison leaves out `app/tests/setups/design-system-titles.json` too. It holds the real titles that the same demo server shows, and it is a new file of the fork. No file of HolyArrs changed |
| Amendment, 2026-12-30 | The comparison with 1.4.26 leaves out `app/tests/setups/design-system*.mjs`. These are new files of the fork: the demo server behind the pictures of the design system, which has to stand beside the test setups it uses. No file of HolyArrs changed. Every other path under `app` is still compared |
<!-- /ANCHOR:log -->

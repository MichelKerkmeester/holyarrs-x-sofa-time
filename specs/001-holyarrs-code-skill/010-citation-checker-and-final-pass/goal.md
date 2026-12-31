---
title: "Goal: Citation checker and final pass"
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
    packet_pointer: "001-holyarrs-code-skill/010-citation-checker-and-final-pass"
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
# Goal: Citation checker and final pass

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A skill checker catches stale or missing citations, and the finished skill passes its own checks.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `scripts/check-citations.cjs` needs no dependency and exits 0, 1 or 2. |
| D2 | A reference or recipe without a source tag fails. |
| D3 | The checker carries the banned list of `words_test.go` itself and compares whole words with case. It skips the changelog files. |
| D4 | Repairs touch only skill files that fail. No new guidance is added in this phase. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs . | rg -q '^citations: ok'` exits 0: the whole skill passes the checker.
- [ ] `set -o pipefail; node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs --self-test | rg -qx 'self-test: ok \(9 cases\)'` exits 0: the checker fails what it must fail.
- [ ] `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs "$(mktemp -u)" >/dev/null 2>&1; test $? -eq 2` exits 0: a bad argument is refused.
- [ ] `set -o pipefail; for f in $(rg --files -g '*.md' sk-code--holyarrs/references sk-code--holyarrs/references/recipes); do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' $(rg --files -g '*.md' sk-code--holyarrs/references sk-code--holyarrs/references/recipes) | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: a second check finds no stale citation.
- [ ] `rg -qx 'version: 0.1.8.0' sk-code--holyarrs/SKILL.md && rg -qx 'version: 1.0.8.0' sk-code--holyarrs/ROUTER.md && for f in README.md SKILL.md ROUTER.md graph-metadata.json changelog/v0.1.8.0.md; do rg -qF check-citations.cjs sk-code--holyarrs/$f || exit 1; done && rg -qF design-system sk-code--holyarrs/README.md` exits 0: the package names the checker at its final version.
- [ ] `x=$(find sk-code--holyarrs -name 'leaf-*.json' -o -name 'feature-*') && test -z "$x" && test -s .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs && { rg -q '\x{2014}' sk-code--holyarrs; test $? -eq 1; }` exits 0: no leaf manifest, feature file or em dash.
- [ ] `set -o pipefail; rg -qx 'name: sk-code-holyarrs' sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: contract, detection and clean HolyArrs still hold.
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
| Citation checker and final pass | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->

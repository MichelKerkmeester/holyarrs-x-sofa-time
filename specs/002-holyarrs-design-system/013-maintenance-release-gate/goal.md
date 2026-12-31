---
title: "Goal: Maintenance loop and release gate"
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
    packet_pointer: "002-holyarrs-design-system/013-maintenance-release-gate"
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
# Goal: Maintenance loop and release gate

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A maintainer can keep the design system true after a code change or a new HolyArrs release, with a version check, a release report and one written loop.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | `release-diff.mjs` only reports. It exits 0 on changes and 2 on bad use, and names a rename only for one clear pair. |
| D2 | The planned-id check exists once and compares whole string values, not parts of them. |
| D3 | The driver runs the version check first and the icon check last. |
| D4 | The `Refresh step` of shared decision 96 is defined once, in `guides/keeping-it-true.md`. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(node --test design-system/scripts/test_check_version.mjs design-system/scripts/test_release_diff.mjs)` exits 0: version mismatch, leaked planned ids and renames are tested
- [ ] `(test "$(node design-system/scripts/check-version.mjs)" = "version ok 1.4.26" && test "$(node -p "require('./design-system/version.json').sourceCommit")" = "$(git rev-parse '1.4.26^{commit}')")` exits 0: the pin names the release and its commit
- [ ] `(out="$(node design-system/scripts/release-diff.mjs 1.4.23..1.4.26)" && for k in tokens: parts: icons: routes:; do printf '%s' "$out" | rg -qF "$k" || exit 1; done)` exits 0: the report covers both releases
- [ ] `test "$(rg -l 'planned id leaked' design-system/scripts --glob '*.mjs' --glob '!test_*' | wc -l | tr -d ' ')" = "1"` exits 0: one check guards the planned list
- [ ] `(node -e "const s=require('node:fs').readFileSync('design-system/scripts/check.mjs','utf8');let i=-1;for(const k of ['check-version','tokens-export','build-manifest','component-pages','capture-screenshots','component-links','check-pages','check-readme-shape','check-icons']){i=s.indexOf(k,i+1);if(i<0)process.exit(1)}" && node design-system/scripts/check.mjs)` exits 0: nine steps run in order and pass
- [ ] `for c in 'build-manifest.mjs --apply' 'component-pages.mjs --apply' 'component-links.mjs --apply' 'capture-screenshots.mjs --apply' check-icons.mjs check.mjs; do rg -qF -- "$c" design-system/guides/keeping-it-true.md || exit 1; done; rg -q 'Refresh step' design-system/START.md && rg -q 'Release baseline step' design-system/guides/releases.md` exits 0: the refresh step and the release baseline step are written
- [ ] `test -d design-system && git diff --quiet 1.4.26 -- app/backend app/frontend docs deploy` exits 0: the folder exists and no file of HolyArrs 1.4.26 under app/backend, app/frontend, docs, deploy changed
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
| Maintenance and release gate | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

---
title: "Goal: Build test and repin recipes"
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
    packet_pointer: "001-holyarrs-code-skill/008-build-test-repin-recipes"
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
# Goal: Build test and repin recipes

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has recipes for strings, pages with browser tests, held-back features and release moves.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A held-back feature is off by default, on the server and in the web app. |
| D2 | The release move recipe is for the owner: no builder runs `fork/repin.sh` to move the fork. |
| D3 | The recipes point to the word checks and never copy the banned list. |
| D4 | `ROUTER.md` is at version `1.0.6.0` after this phase. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for f in sk-code--holyarrs/references/recipes/{add-strings,add-a-page-and-test,add-a-held-back-feature,move-to-a-newer-release}.md; do rg -qx 'version: 1.0.0.0' "$f" || exit 1; done` exits 0: all four recipes exist.
- [ ] `set -o pipefail; for f in sk-code--holyarrs/references/recipes/{add-strings,add-a-page-and-test,add-a-held-back-feature,move-to-a-newer-release}.md; do rg -q '\[SOURCE: .+?:[0-9]+(-[0-9]+)?\]' "$f" || exit 1; done; rg -oNI 'SOURCE: .+?:[0-9]+(-[0-9]+)?\]' sk-code--holyarrs/references/recipes/{add-strings,add-a-page-and-test,add-a-held-back-feature,move-to-a-newer-release}.md | sed 's/^SOURCE: //; s/\]$//' | while IFS=: read -r f l; do test -f "$f" && test "$(awk 'END{print NR}' "$f")" -ge "${l##*-}" || exit 1; done` exits 0: every recipe cites lines that exist.
- [ ] `rg -qF -- 'messages/en' sk-code--holyarrs/references/recipes/add-strings.md && rg -qF -- 'page-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -qF -- 'check-words.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -qF -- 'check-lang.mjs' sk-code--holyarrs/references/recipes/add-strings.md && rg -qF -- 'server-lines.json' sk-code--holyarrs/references/recipes/add-strings.md && rg -qF -- 'testMatch' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -qF -- 'phone-audit.spec.ts' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -qF -- 'noSidewaysScroll' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -qF -- 'precompress' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -qF -- 'core/parts' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -qF -- 'design-system/' sk-code--holyarrs/references/recipes/add-a-page-and-test.md && rg -qF -- 'design-system/scripts/check.mjs' sk-code--holyarrs/references/recipes/add-a-page-and-test.md` exits 0: the string and page recipes are complete.
- [ ] `rg -qF -- 'RegisterHeldFeatures' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -qF -- 'FeatureOn' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -qF -- 'HOLYARRS_FLAGS' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -qF -- 'session.held' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md && rg -qF -- 'held_features_test.go' sk-code--holyarrs/references/recipes/add-a-held-back-feature.md` exits 0: a held-back feature stays off.
- [ ] `rg -qF -- 'repin.sh' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -qF -- 'sofa-time' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -qF -- 'rebase --abort' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -qF -- 'upstream' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -qF -- 'migration' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -qF -- 'openapi.json' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md && rg -qF -- 'owner' sk-code--holyarrs/references/recipes/move-to-a-newer-release.md` exits 0: a release move can abort safely.
- [ ] `for n in {add-strings,add-a-page-and-test,add-a-held-back-feature,move-to-a-newer-release}.md; do rg -qF "$n" sk-code--holyarrs/ROUTER.md || exit 1; done && rg -qx 'version: 1.0.6.0' sk-code--holyarrs/ROUTER.md` exits 0: the router leads to all four.
- [ ] `for f in sk-code--holyarrs/references/recipes/{add-strings,add-a-page-and-test,add-a-held-back-feature,move-to-a-newer-release}.md sk-code--holyarrs/ROUTER.md sk-code--holyarrs/changelog/v0.1.6.0.md; do test -s "$f" && ! rg -q '\x{2014}' "$f" || exit 1; done; set -o pipefail; rg -qx 'name: sk-code-holyarrs' sk-code--holyarrs/SKILL.md && rg -qF '(./ROUTER.md)' sk-code--holyarrs/SKILL.md && test "$(SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/detect-workspace-surface.cjs .)" = HOLYARRS && SKILLED_ROOT="$PWD" node .skilled/skills/local-sk-code--holyarrs/scripts/check-file-labels.cjs . | rg -q '"HOLYARRS"' && s=$(git status --porcelain -- app docs deploy) && test -z "$s"` exits 0: no em dash, and contract, detection and clean HolyArrs hold.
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
| Build, test and repin recipes | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The recipes of the code skill stand in `references/recipes/`. The standard for a skill routes only files under its named folders. No criterion got weaker, only the path changed. |
<!-- /ANCHOR:log -->

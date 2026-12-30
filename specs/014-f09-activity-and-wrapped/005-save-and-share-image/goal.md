---
title: "Goal: Save and share image"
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
    packet_pointer: "014-f09-activity-and-wrapped/005-save-and-share-image"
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
# Goal: Save and share image

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person can save the Wrapped card as a PNG, and share it as an image where the browser allows, with no server name, host or origin on it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The image model copies a whitelist of fields. It never takes the whole answer or page props. |
| D2 | The image is drawn in the browser at 1080 by 1350 with the canvas API. Nothing is uploaded and no npm package is added. |
| D3 | Save image is always shown. Share image appears only when `canShare` accepts a PNG file, and the PNG is ready before the press. |
| D4 | Kids may share the image too (shared decision 113). |
| D5 | Only the app's own picture addresses are drawn. A picture that fails leaves a plain ground and the text. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped-image.test.ts)` exits 0: the whitelist with a poisoned source, file names, share check and drawing pass.
- [ ] `(rg -q 'wrapped-save' app/tests/mediaservers/month.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts)` exits 0: save gives a PNG and share shows only where files are allowed.
- [ ] `test -f app/frontend/src/lib/mediaservers/wrapped-image.ts && ! rg -q 'location\.(host|hostname|origin|href)' app/frontend/src/lib/mediaservers/wrapped-image.ts app/frontend/src/lib/mediaservers/WrappedActions.svelte` exits 0: the export code reads no server address.
- [ ] `test -f app/frontend/src/lib/mediaservers/wrapped-image.ts && ! rg -q '#[[:xdigit:]]{6}' app/frontend/src/lib/mediaservers/wrapped-image.ts` exits 0: colours come from the page tokens.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint hold.
- [ ] `rg -q 'Save image' design-system/pages/viewing-activity/README.md && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: the design system and the code skill describe the controls.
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
| Save and share image | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

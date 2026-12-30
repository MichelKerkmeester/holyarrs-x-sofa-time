---
title: "Goal: Split days setting"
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
    packet_pointer: "008-f03-up-next/005-split-days-setting"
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
# Goal: Split days setting

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The owner can read and change the number of days that splits Up next, and every Up next answer reports it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The value is `up_next_split_days` in settings group `links`. A missing or invalid stored value reads as 30. No table or migration. |
| D2 | A save takes a whole number from 1 to 3650. Anything else answers 400 and keeps the old value. |
| D3 | Both routes are owner only with admin scope, the save needs a strong sign-in, and plugins are closed out. |
| D4 | This phase adds no screen and no short CLI command (shared decision 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `out=$(go test ./app/backend/internal/mediaservers/... -run 'TestUpNextSplitDays|TestUpNextAnswerDays|TestUpNextSetting' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextSplitDays" <<<"$out" && rg -q -e "^--- PASS: TestUpNextAnswerDays" <<<"$out" && rg -q -e "^--- PASS: TestUpNextSetting" <<<"$out"` exits 0: default, range, refusals and the reported days hold.
- [ ] `rg -q '^GET /api/v1/settings/up-next auth=owner scope=admin .*part=media$' app/backend/tools/structurecheck/testdata/route-table.txt && rg -q '^PUT /api/v1/settings/up-next auth=owner scope=admin assurance=true part=media$' app/backend/tools/structurecheck/testdata/route-table.txt` exits 0: both routes are owner only and the save is guarded.
- [ ] `rg -q 'settings/up-next' app/backend/internal/accounts/plugin_scopes.json && (go test ./app/backend/internal/accounts/...)` exits 0: permissions and the plugin closed list hold.
- [ ] `rg -q '/api/v1/settings/up-next' app/backend/cmd/holyarrs/openapi.json && (go test -tags structure ./app/backend/tools/structurecheck) && (go test ./app/backend/cmd/holyarrs -run TestOpenAPIGenerated)` exits 0: code layout and the API file are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && out=$(cd fork/holyarrs-cli && go test ./... -run 'TestUpNextSetting' -count=1 -v) && rg -q -e "^--- PASS: TestUpNextSetting" <<<"$out"` exits 0: the CLI knows both routes.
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
| Build of this phase | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->

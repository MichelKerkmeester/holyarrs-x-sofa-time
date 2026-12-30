---
title: "Goal: Minimal personal plays API"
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
    packet_pointer: "006-f01-watched-history/004-personal-plays-api"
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
# Goal: Minimal personal plays API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can add and delete own plays, read the state of one title and hide a synced play, also from the CLI.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The person comes from the session only. Another person's play answers 404. |
| D2 | A Kid gets 404 for a title over the age limit or outside the Library (shared decision 87). |
| D3 | `POST` answers 201 and `DELETE` 204 (shared decision 6.6). The same tick within two minutes makes one play, but a post with a date always adds (shared decision 89). |
| D4 | An `import_run_id` is taken only when the run is the person's own. Until feature 5 sets the check, every id gets 400 (shared decision 77). |
| D5 | The four routes exist without a vault and are closed to plugins. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestMyPlaysAddAndDelete|TestMyPlaysOtherPersonCannotDelete|TestMyWatchedKeyOwnRowsOnly' -count=1 -v) && rg -q '^--- PASS: TestMyPlaysAddAndDelete ' <<<"$out" && rg -q '^--- PASS: TestMyPlaysOtherPersonCannotDelete ' <<<"$out" && rg -q '^--- PASS: TestMyWatchedKeyOwnRowsOnly ' <<<"$out"` exits 0: a person works on own rows only.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestMyPlaysKidFilter' -count=1 -v) && rg -q '^--- PASS: TestMyPlaysKidFilter ' <<<"$out"` exits 0: Kids and hidden parts are refused.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestMyPlaysSameTickTwice|TestMyPlaysImportRun|TestMyPlaysDateUnknown|TestMyPlaysKeyForm|TestMyPlaysValidation|TestMyUnwatchedUpsert' -count=1 -v) && rg -q '^--- PASS: TestMyPlaysSameTickTwice ' <<<"$out" && rg -q '^--- PASS: TestMyPlaysImportRun ' <<<"$out" && rg -q '^--- PASS: TestMyPlaysDateUnknown ' <<<"$out" && rg -q '^--- PASS: TestMyPlaysKeyForm ' <<<"$out" && rg -q '^--- PASS: TestMyPlaysValidation ' <<<"$out" && rg -q '^--- PASS: TestMyUnwatchedUpsert ' <<<"$out"` exits 0: ticks, origin, dates, keys and hiding are checked.
- [ ] `test "$(rg -c '^(POST /api/v1/my/plays|DELETE /api/v1/my/plays/\{id\}|GET /api/v1/my/watched/\{kind\}/\{key\}|PUT /api/v1/my/unwatched) auth=signed_in scope=(write|read) assurance=false part=media$' app/backend/tools/structurecheck/testdata/route-table.txt)" = 4 && (go test ./app/backend/internal/accounts ./app/backend/internal/ai/mcpkeys ./app/backend/cmd/holyarrs -run 'TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteHasAGroup|TestOpenAPIGenerated|TestNoHiddenRoutes' -count=1)` exits 0: all four routes have rights, a group, a description and are closed to plugins.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestPersonalPlayRoutesWithoutVault' -count=1 -v) && rg -q '^--- PASS: TestPersonalPlayRoutesWithoutVault ' <<<"$out"` exits 0: all play routes exist without a vault.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1) && (cd app/frontend && node scripts/server-words.mjs --check)` exits 0: structure and server messages hold.
- [ ] `bash fork/holyarrs-cli/check-release.sh && out=$(cd fork/holyarrs-cli && go test ./... -run 'TestMarks|TestFeatureMissing' -count=1 -v) && rg -q '^--- PASS: TestMarks' <<<"$out" && rg -q '^--- PASS: TestFeatureMissing' <<<"$out" && rg -q 'my/plays' fork/sk-cli--holyarrs` exits 0: `holyarrs-cli` commands and `sk-cli--holyarrs` cover play routes.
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
| Minimal personal plays API | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

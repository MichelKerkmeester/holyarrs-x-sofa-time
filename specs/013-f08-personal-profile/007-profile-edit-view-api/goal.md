---
title: "Goal: Profile settings and other-person API"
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
    packet_pointer: "013-f08-personal-profile/007-profile-edit-view-api"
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
# Goal: Profile settings and other-person API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has routes that save the five profile switches and the cover, and that give another person only the opened parts.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A closed part has no key in the answer. Scores carry no note. An empty display name stays empty and is never the sign-in name. |
| D2 | A Kid viewer, a Kid target, a removed or disabled person and an unknown id get the same 404 (shared decision 18). |
| D3 | A play, score or favourite younger than 24 hours changes nothing for others. Imported plays count in totals and add no day (shared decision 56). |
| D4 | Saving needs all five switches and a cover that is an own favourite. A bad cover answers 400 and saves nothing. With favourites off others get no cover. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediafiles -run '^(TestProfileViewParts|TestProfileViewNotFound|TestProfileViewDelay|TestProfileCover)$' -count=1 -v)" && for t in TestProfileViewParts TestProfileViewNotFound TestProfileViewDelay TestProfileCover; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: others see only opened parts, late, and never a hidden person.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediafiles -run '^(TestProfileSettingsRoutes|TestProfileSettingsValidation)$' -count=1 -v)" && for t in TestProfileSettingsRoutes TestProfileSettingsValidation; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: settings save and refuse as they should.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/accounts ./app/backend/cmd/holyarrs -run '^(TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteHasAPart)$' -count=1 -v)" && for t in TestEveryRouteMappedOrClosedForPlugins TestEveryRouteHasAPart; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the routes have a part and are closed to plugins.
- [ ] `test "$(rg -c 'my/profile-settings|users/\{id\}/profile' app/backend/tools/structurecheck/testdata/route-table.txt)" = 3` exits 0: all three routes are served.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules hold.
- [ ] `rg -qF 'my/profile-settings' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new routes.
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
| Profile settings and other-person API | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

---
title: "Goal: Same-server profiles and calendar privacy"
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
    packet_pointer: "015-f10-public-profiles/004-same-server-profiles"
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
# Goal: Same-server profiles and calendar privacy

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in non-Kid person opens the profile of another person on this server and sees only opened parts, while the Calendar hides private follower names.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The overlap with the viewer is worked out on this server, holds at most 500 titles and shows five posters. |
| D2 | A Calendar name of another person shows only when their `title_follows` is This server or Everyone, in both readers (`calendar.go` and `calendar_waiting.go`). With the owner switch off the Calendar behaves as release 1.4.26 (shared decision 100). |
| D3 | Totals, recent rows, Watching now and overlap use only what is at least a day old. Imported and undated plays count but never show as recent (shared decision 123). |
| D4 | The cover shows only when the `profile` and `favourites` parts are visible and the title is still a favourite (shared decision 83). |
| D5 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestPrivateProfileIsUnsearchableAndUnpublished$|^TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap$|^TestKidViewerIsRefused$|^TestImportedPlaysCountButAreNotRecent$|^TestProfileDaysFollowViewerZone$|^TestProfileBlocksShape$|^TestPublicUndated' -count=1 -v)" && for t in 'TestPrivateProfileIsUnsearchableAndUnpublished ' 'TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap ' 'TestKidViewerIsRefused ' 'TestImportedPlaysCountButAreNotRecent ' 'TestProfileDaysFollowViewerZone ' 'TestProfileBlocksShape ' 'TestPublicUndated'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: only opened parts show, private people are not found and Kids are refused.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/discover -run '^TestCalendarFollowerHiddenWhenPrivate$|^TestCalendarNamesUnchangedWhenSwitchOff$' -count=1 -v)" && for t in 'TestCalendarFollowerHiddenWhenPrivate ' 'TestCalendarNamesUnchangedWhenSwitchOff '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: the Calendar hides private names and is unchanged with the switch off.
- [ ] `for s in 'full profile' 'nothing open'; do rg -qF -- "$s" app/tests/profiles/profile-local.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/profile-local.spec.ts)` exits 0: the profile page shows a full and an empty profile.
- [ ] `test -d app/backend/internal/profiles && ! rg -q 'core/outbound|http\.Client' app/backend/internal/profiles` exits 0: no viewer history leaves the server.
- [ ] `for s in api/v1/profiles; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && for s in '/profiles/[handle]'; do rg -qF -- "$s" app/backend/internal/core/parts/table_screens.go || exit 1; done && (go test ./app/backend/internal/core/parts -count=1)` exits 0: routes and the new page have their owner and are closed to plugins.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: module edges and snapshots pass the structure check.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in api/v1/profiles; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Same-server profiles and calendar privacy | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

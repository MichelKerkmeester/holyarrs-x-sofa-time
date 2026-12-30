---
title: "Goal: Hide a title"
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
    packet_pointer: "015-f10-public-profiles/006-hide-title"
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
# Goal: Hide a title

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person hides or shows a single title from its title page or watched history, and a hidden title stays out of everything other people can see.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A hidden title is absent from every read by another person, the old profile route, scores, cover, totals and days included. |
| D2 | The Calendar does not name a follower who hid that title or followed it less than 24 hours ago. That person counts in `followers_hidden`. |
| D3 | Hiding never changes the own plays or watched marks of the person. |
| D4 | The button is passed through `titleActions` to both title addresses, and `TitlePage.svelte` is not edited (shared decision 58). |
| D5 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestHiddenTitleStaysOutOfAllOtherViews$|^TestImportedAndRemovedStayOnProfile$|^TestPublicTimestampIsDayAndOneDayDelayed$|^TestImportedHistoryIsNeverNewPublicItem$|^TestNeverSentFields$|^TestKidViewerIsRefused$|^TestHiddenTitle' -count=1 -v)" && for t in 'TestHiddenTitleStaysOutOfAllOtherViews ' 'TestImportedAndRemovedStayOnProfile ' 'TestPublicTimestampIsDayAndOneDayDelayed ' 'TestImportedHistoryIsNeverNewPublicItem ' 'TestNeverSentFields ' 'TestKidViewerIsRefused ' 'TestHiddenTitle'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: hidden titles stay hidden and the shared privacy helpers hold.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/mediafiles -run '^TestProfileViewShowsNothingYoungerThanADay$|^TestProfileViewHides' -count=1 -v)" && for t in 'TestProfileViewShowsNothingYoungerThanADay ' 'TestProfileViewHides'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/mediaservers -run '^TestTotalsOfDropsHiddenTitles$' -count=1 -v)" && for t in 'TestTotalsOfDropsHiddenTitles '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: the old profile view and its totals leave hidden titles out.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/discover -run '^TestCalendarHiddenTitleFollowerNotNamed$' -count=1 -v)" && for t in 'TestCalendarHiddenTitleFollowerNotNamed '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: the Calendar gives no name away.
- [ ] `for s in 'hide from watched history' 'hide undo' 'hide a show from an episode row'; do rg -qF -- "$s" app/tests/profiles/public-profile.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/public-profile.spec.ts)` exits 0: hide, undo and show work on screen.
- [ ] `test -f app/frontend/src/lib/profiles/HideTitleButton.svelte && ! rg -q 'HideTitleButton|lib/profiles' app/frontend/src/lib/discover/TitlePage.svelte && rg -q 'titleActions' app/frontend/src/routes/library/\[id\]/LibraryTitlePage.svelte` exits 0: the button reaches the Library address without editing the shared title page.
- [ ] `for s in profile-visibility/hidden-titles; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && (go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: routes are owned, closed to plugins and structure passes.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in profile-visibility/hidden-titles; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Hide a title | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

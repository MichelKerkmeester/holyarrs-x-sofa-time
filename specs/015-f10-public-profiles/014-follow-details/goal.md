---
title: "Goal: Details for Following"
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
    packet_pointer: "015-f10-public-profiles/014-follow-details"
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
# Goal: Details for Following

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** The Following page and the title page show state, scores, season position, list events, filters and public lists as the pictures show.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A card about someone ahead names no episode past the reach of the viewer, only the season. |
| D2 | "Finished" needs a play for every aired episode. |
| D3 | Imports make no card, but imported and undated plays count for a position. |
| D4 | Cards, positions, scores, the average and list reads show only opened parts and nothing younger than 24 hours. |
| D5 | With "Show other people in HolyArrs" off, none of these parts show. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestFollowDetailsShowOnlyOpenedParts$|^TestAheadCardNamesNoLaterEpisode$|^TestImportsMakeNoCard$|^TestFinishedUsesAiredEpisodes$|^TestFollowDetailsDelayedADay$|^TestCardsUndated|^TestTitleLists|^TestPopularLists' -count=1 -v)" && for t in 'TestFollowDetailsShowOnlyOpenedParts ' 'TestAheadCardNamesNoLaterEpisode ' 'TestImportsMakeNoCard ' 'TestFinishedUsesAiredEpisodes ' 'TestFollowDetailsDelayedADay ' 'TestCardsUndated' 'TestTitleLists' 'TestPopularLists'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: no card shows more than was opened or spoils a later episode.
- [ ] `for s in 'following page matches the picture' 'title page matches the picture at both addresses' 'lists tabs match the picture' 'filter stays after back' 'member without download rights' 'people switched off'; do rg -qF -- "$s" app/tests/profiles/follow-details.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/follow-details.spec.ts)` exits 0: the pages match the pictures.
- [ ] `for s in title-lists popular-lists; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && for s in /profiles/following/popular; do rg -qF -- "$s" app/backend/internal/core/parts/table_screens.go || exit 1; done && (go test ./app/backend/internal/core/parts -count=1)` exits 0: the routes and page have their owner.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: module rules and snapshots pass.
- [ ] `for s in /profiles/following/popular; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: the pages fit a phone and the design system pages are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in title-lists popular-lists; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new routes.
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
| Details for Following | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Depends on blocked phases | phases.json makes this phase depend on 010 and 011, which are blocked (shared decision 105). It cannot start until they are verified or the dependency is changed. |
<!-- /ANCHOR:log -->

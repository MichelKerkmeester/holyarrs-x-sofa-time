---
title: "Goal: Public profile reads and find people"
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
    packet_pointer: "015-f10-public-profiles/013-public-profile-and-find"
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
# Goal: Public profile reads and find people

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in non-Kid person opens a published profile with only opened parts and local overlap labels, and finds people ranked by overlap worked out on their own server.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Blocked: no task of this phase starts until the owner has chosen the online service from `015-f10-public-profiles/context/online-service.md` (shared decision 105). |
| D2 | People of this server are read live through `PartVisible`. Find works with an empty service address, calls nothing out and never stores a remote profile. |
| D3 | Overlap and taste labels are computed here. The maker of a list gets no count and no viewer history goes out. |
| D4 | Search matches only opened display names and handles. Rows rank by overlap, then handle. |
| D5 | Find is a tab, left out for a Kid and when people are switched off. The menu files are not edited. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap$|^TestPublishedProfileWithoutProfilePartHidesNameAndAvatar$|^TestFindPeopleComputesOverlapLocally$|^TestCommonTasteLabelsAreLocal$|^TestListOverlapNotReportedToMaker$|^TestFindSearchSeesOnlyOpenNames$|^TestKidViewerIsRefused$|^TestPrivateProfileIsUnsearchableAndUnpublished$' -count=1 -v)" && for t in 'TestPublicProfileShowsOnlyOpenedPartsAndLocalOverlap ' 'TestPublishedProfileWithoutProfilePartHidesNameAndAvatar ' 'TestFindPeopleComputesOverlapLocally ' 'TestCommonTasteLabelsAreLocal ' 'TestListOverlapNotReportedToMaker ' 'TestFindSearchSeesOnlyOpenNames ' 'TestKidViewerIsRefused ' 'TestPrivateProfileIsUnsearchableAndUnpublished '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: only opened data is found and overlap stays local.
- [ ] `set -o pipefail; o="$(go test ./app/backend/internal/profiles -run '^TestFindPeopleWithoutService$|^TestRemoteProfileIsNotStored$|^TestPublicReadUsesOutboundOnly$|^TestNeverSentFields$' -count=1 -v)" && for t in 'TestFindPeopleWithoutService ' 'TestRemoteProfileIsNotStored ' 'TestPublicReadUsesOutboundOnly ' 'TestNeverSentFields '; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: it works without a service and sends nothing private.
- [ ] `for s in 'published profile shows opened parts and local overlap labels' 'published profile hides name and avatar without profile part' 'find people ranks by local overlap' 'find people hides for a Kid' 'public profile has no comments reactions or likes' 'find people matches the picture'; do rg -qF -- "$s" app/tests/profiles/public-profile.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/public-profile.spec.ts)` exits 0: both pages show what the pictures show.
- [ ] `for s in profiles/find; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && for s in /profiles/find; do rg -qF -- "$s" app/backend/internal/core/parts/table_screens.go || exit 1; done && (go test ./app/backend/internal/core/parts -count=1)` exits 0: the route and page have their owner.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: module rules and snapshots pass.
- [ ] `for s in /profiles/find; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: the pages fit a phone and the design system pages are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in profiles/find; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new route.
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
| Public profile reads and find people | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

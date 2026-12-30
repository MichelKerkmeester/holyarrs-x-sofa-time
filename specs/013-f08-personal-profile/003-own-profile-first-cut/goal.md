---
title: "Goal: Own profile first cut"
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
    packet_pointer: "013-f08-personal-profile/003-own-profile-first-cut"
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
# Goal: Own profile first cut

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person opens /profile and sees name, role, picture, watched totals with an estimated time, the current download, the Still to rate link and clear empty states.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Totals count own and imported plays with watch history off and titles outside the Library. Shows and episodes leave out season 0. |
| D2 | Total time counts every play, rewatches included, and is labelled as an estimate (shared decision 7). |
| D3 | Totals above zero win over the watch history off and password only empty states (shared decision 37). |
| D4 | Profile stands after Calendar and before Requests. This phase does not change the phone tab bar (shared decisions 27 and 68). |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediaservers -run '^(TestProfileTotals|TestProfileTotalsKid|TestProfileTotalsTime)$' -count=1 -v)" && for t in TestProfileTotals TestProfileTotalsKid TestProfileTotalsTime; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: totals and time are right and a Kid limit applies first.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile profile.spec.ts)` exits 0: the page, its navigation and its states work in the browser.
- [ ] `(cd app/frontend && test -f 'src/routes/(frame)/nav.test.ts' && test -f src/lib/profile/profile-totals.test.ts && test -f src/lib/profile/profile-download.test.ts && npx vitest run 'src/routes/(frame)/nav.test.ts' src/lib/profile/profile-totals.test.ts src/lib/profile/profile-download.test.ts)` exits 0: menu order, total words and download choice hold.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/accounts ./app/backend/cmd/holyarrs ./app/backend/internal/core/parts -run '^(TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteHasAPart|TestEveryScreenHasAPart)$' -count=1 -v)" && for t in TestEveryRouteMappedOrClosedForPlugins TestEveryRouteHasAPart TestEveryScreenHasAPart; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the new route and screen have their guards.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules and route table hold.
- [ ] `test -f design-system/pages/profile/README.md && (node design-system/scripts/check.mjs)` exits 0: the design system records the page.
- [ ] `rg -qF 'my/profile-totals' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new route.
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
| Own profile first cut | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

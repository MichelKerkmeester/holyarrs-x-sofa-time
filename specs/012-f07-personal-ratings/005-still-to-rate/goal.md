---
title: "Goal: Still to rate endpoint and page"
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
    packet_pointer: "012-f07-personal-ratings/005-still-to-rate"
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
# Goal: Still to rate endpoint and page

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person has a page at `/profile/ratings` with the watched movies and finished seasons that have no own score, scores each with one press and opens their rating history.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Plays come from `ProfilePlays`, also for titles outside the Library. This phase merges nothing itself. |
| D2 | A season is finished as shared decision 44 says, on the viewer's day from `tz`. An ended show with no season score is one row. Any score row, imported too, leaves its key out. |
| D3 | One request makes at most 40 show lookups that are not cached and names only the returned page. A waiting or failed lookup answers `complete:false` and never shows the nothing-to-rate state. |
| D4 | A Kid gets only titles `KidAllowed` accepts. One press never overwrites a score given in another tab. |
| D5 | Watch history off still lists own plays. The watch-off state shows only when the list is empty. |
| D6 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(set -o pipefail; f=app/backend/internal/requests/still_to_rate_test.go && test -f "$f" && rg -q Kid "$f" && n=$(rg -o -r '$1' '^func (Test\w+)\(' "$f" | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/requests -run "^($n)$" -count=1 -v | rg '^--- PASS: ' >/dev/null)` exits 0: the still rules pass, with a Kid case.
- [ ] `(test "$(rg -l 'my/ratings/still' app/backend/cmd/holyarrs/openapi.json app/backend/tools/structurecheck/testdata/route-table.txt docs/dev/api-routes.md | wc -l)" -eq 3 && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryRouteHasAPermission' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run '^TestEveryRouteHasAGroup$' -count=1 && go test ./app/backend/internal/core/parts -run '^TestEveryScreenHasAPart$' -count=1)` exits 0: the route and the page have their rights, owners and generated documents.
- [ ] `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=ratings requests/still-to-rate.spec.ts)` exits 0: order, one press with Undo, the second tab, history, empty states and Kid visibility work in a browser.
- [ ] `(npm --prefix app/frontend run test -- src/lib/requests/still-to-rate.test.ts)` exits 0: keys, date lines, count and empty states pass.
- [ ] `(rg -q "'/profile/ratings'" app/tests/whole-app/phone-audit.spec.ts && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page passes the phone audit.
- [ ] `bash fork/holyarrs-cli/check-release.sh && rg -q 'my/ratings/still' fork/sk-cli--holyarrs/references/commands.md` exits 0: the CLI knows the place of the new route.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && go test -tags structure ./app/backend/tools/structurecheck -count=1 && test -f design-system/pages/profile/ratings/README.md && node design-system/scripts/check.mjs && rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -Fq '(./ROUTER.md)' fork/sk-code--holyarrs/SKILL.md)` exits 0: types, lint, structure, page docs and the code skill pass.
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
| Build the route and the page | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
<!-- /ANCHOR:log -->

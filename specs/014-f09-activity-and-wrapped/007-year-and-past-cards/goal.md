---
title: "Goal: Wrapped row and the year"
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
    packet_pointer: "014-f09-activity-and-wrapped/007-year-and-past-cards"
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
# Goal: Wrapped row and the year

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees on Viewing activity the Wrapped cards of past months, a card for the year that opens on 1 January, the earlier totals and the six tiles.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A year opens only when it is over. A running or future year and a year without plays answer 404. |
| D2 | The top show and genre of a year come from all its plays, not from the winners of each month. |
| D3 | The phase adds two read routes and no table or page. A view with an age limit reads no stored month (shared decision 62). |
| D4 | The Rating history tile opens the sheet of `012/still-to-rate` through a callback. `lib/mediaservers` does not import `lib/requests`, and its count is `total`. |
| D5 | A failed count leaves its tile without a number. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestWrappedList|TestWrappedYear)$' -count=1 -v) && rg -q '^--- PASS: TestWrappedList ' <<<"$out" && rg -q '^--- PASS: TestWrappedYear ' <<<"$out")` exits 0: months and years are right for the person only, with the Kid filter.
- [ ] `(npm --prefix app/frontend run test -- src/lib/mediaservers/wrapped.test.ts)` exits 0: order, labels, the New mark and the lock are right.
- [ ] `(rg -q 'my/wrapped' app/tests/mediaservers/month.spec.ts && rg -q '142' app/tests/mediaservers/month.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=month mediaservers/month.spec.ts)` exits 0: row, year image, tiles and the score count pass in a browser.
- [ ] `(rg -qF 'GET /api/v1/my/wrapped auth=' app/backend/tools/structurecheck/testdata/route-table.txt && rg -qF 'GET /api/v1/my/wrapped/{year} auth=' app/backend/tools/structurecheck/testdata/route-table.txt && go test ./app/backend/internal/accounts -run '^TestEveryRouteMappedOrClosedForPlugins$' -count=1 && go test ./app/backend/internal/core/parts -count=1 && go test -tags structure ./app/backend/tools/structurecheck -count=1 && go test ./app/backend/cmd/holyarrs -run '^(TestOpenAPIGenerated|TestNoHiddenRoutes|TestNoBannedWords)$' -count=1)` exits 0: both routes are registered and the structure check passes.
- [ ] `rg -q 'my/wrapped' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI and its skill cover the routes.
- [ ] `(test -f app/frontend/src/lib/mediaservers/ProfileTiles.svelte && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the full page passes the phone audit.
- [ ] `test -f app/frontend/src/lib/mediaservers/WrappedRow.svelte && (node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0: the design system and the code skill match the code.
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
| Wrapped row and the year | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

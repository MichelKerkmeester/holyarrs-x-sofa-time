---
title: "Goal: Personal month read API"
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
    packet_pointer: "014-f09-activity-and-wrapped/002-month-read-api"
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
# Goal: Personal month read API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can fetch their own month of plays, with daily counts and a summary in their time zone, and the titles of any one day.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | The person comes from the session only. No query value picks another person. |
| D2 | `monthPlays` feeds both routes, so the day total equals the count on that day of the month (shared decision 108). |
| D3 | Plays come from `ProfilePlays`, with no SQL of our own over the play tables. Only exact days are added from `plex_playbacks`, at 80 percent played or more (shared decisions 33, 45 and 61). |
| D4 | An age limit drops titles above it and titles without a known rating. A hidden part drops only its kinds. `view.Limited()` never means Kid (shared decision 87). |
| D5 | Watch time is an estimate from the Library, else TMDB. A slow or failing lookup never fails the request. The phase adds no table. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestMonthRequest|TestMonthShape|TestMonthTimeZone|TestMonthEmpty|TestMonthSummary|TestMonthDayMatchesMonth)$' -count=1 -v) && rg -q '^--- PASS: TestMonthRequest ' <<<"$out" && rg -q '^--- PASS: TestMonthShape ' <<<"$out" && rg -q '^--- PASS: TestMonthTimeZone ' <<<"$out" && rg -q '^--- PASS: TestMonthEmpty ' <<<"$out" && rg -q '^--- PASS: TestMonthSummary ' <<<"$out" && rg -q '^--- PASS: TestMonthDayMatchesMonth ' <<<"$out")` exits 0: own month only, local days, and day totals that match the month.
- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestMonthKid|TestMonthDayKid)$' -count=1 -v) && rg -q '^--- PASS: TestMonthKid ' <<<"$out" && rg -q '^--- PASS: TestMonthDayKid ' <<<"$out")` exits 0: no title above an age limit reaches the month or a day.
- [ ] `(out=$(go test ./app/backend/internal/mediaservers -run '^(TestMonthViewings|TestMonthExactDays|TestMonthFallback|TestMonthDedupe|TestMonthSlowLookup)$' -count=1 -v) && rg -q '^--- PASS: TestMonthViewings ' <<<"$out" && rg -q '^--- PASS: TestMonthExactDays ' <<<"$out" && rg -q '^--- PASS: TestMonthFallback ' <<<"$out" && rg -q '^--- PASS: TestMonthDedupe ' <<<"$out" && rg -q '^--- PASS: TestMonthSlowLookup ' <<<"$out")` exits 0: viewings count once, the fallback works and a slow lookup does not hang.
- [ ] `(rg -qF 'GET /api/v1/my/month auth=signed_in scope=read assurance=false part=media' app/backend/tools/structurecheck/testdata/route-table.txt && rg -qF 'GET /api/v1/my/month/day auth=signed_in scope=read assurance=false part=media' app/backend/tools/structurecheck/testdata/route-table.txt && go test ./app/backend/internal/accounts -run '^TestEveryRouteMappedOrClosedForPlugins$' -count=1 && go test ./app/backend/internal/core/parts -count=1 && go test -tags structure ./app/backend/tools/structurecheck -count=1 && go test ./app/backend/cmd/holyarrs -run '^(TestOpenAPIGenerated|TestNoHiddenRoutes|TestNoBannedWords)$' -count=1)` exits 0: both routes are registered with right, scope, part, closed plugin entry and API file.
- [ ] `test -f app/backend/internal/mediaservers/store_month.go && ! rg -q 'user_plays|user_unwatched' app/backend/internal/mediaservers/store_month.go` exits 0: the store copies no play SQL.
- [ ] `rg -q 'my/month' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI and its skill cover the routes.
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
| Month read API | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

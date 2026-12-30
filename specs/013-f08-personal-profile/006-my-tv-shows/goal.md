---
title: "Goal: My TV shows read and profile section"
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
    packet_pointer: "013-f08-personal-profile/006-my-tv-shows"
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
# Goal: My TV shows read and profile section

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees on /profile each watched show with its progress, next episode and server state, and a builder has one read that groups all of them.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Progress counts aired episodes outside season 0, with the day taken in the given time zone (shared decisions 44 and 103). |
| D2 | A show with aired episodes left is in progress. Else it is finished only when ended with none to come, else waiting. A dropped show sorts last and is not drawn on /profile (shared decision 106). |
| D3 | A play without a date counts as watched and is never the last watched day (shared decision 123). |
| D4 | The profile draws at most 6 shows. Download on a Library show opens its title page. |
| D5 | The approved mockup of this phase is the picture that counts (shared decisions 41 and 132). The screen is compared with it after the build. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediaservers -run '^(TestMyShowsSources|TestMyShowsAired|TestMyShowsGroups|TestMyShowsNext|TestMyShowsKid|TestMyShowsDropped|TestMyShowsUndated)$' -count=1 -v)" && for t in TestMyShowsSources TestMyShowsAired TestMyShowsGroups TestMyShowsNext TestMyShowsKid TestMyShowsDropped TestMyShowsUndated; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: grouping, progress, next episode and Kid rules are right.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/library -run '^(TestEpisodesOnServer)$' -count=1 -v)" && for t in TestEpisodesOnServer; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the server state read works.
- [ ] `(cd app/frontend && test -f src/lib/profile/profile-shows.test.ts && npx vitest run src/lib/profile/profile-shows.test.ts)` exits 0: the words and the read hold.
- [ ] `rg -qF '/my/shows' app/tests/profile/profile.spec.ts && (npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile profile.spec.ts)` exits 0: rows and cards work at both widths.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/accounts ./app/backend/cmd/holyarrs -run '^(TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteHasAPart)$' -count=1 -v)" && for t in TestEveryRouteMappedOrClosedForPlugins TestEveryRouteHasAPart; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the route has its guards.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules and route table hold.
- [ ] `rg -qF 'my/shows' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new route.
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
| My TV shows read and profile section | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

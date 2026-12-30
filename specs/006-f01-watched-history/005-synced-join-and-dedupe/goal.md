---
title: "Goal: Synced join and dedupe"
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
    packet_pointer: "006-f01-watched-history/005-synced-join-and-dedupe"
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
# Goal: Synced join and dedupe

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person sees own and synced plays as one history by one set of rules, also when watch history is off, and builders have one reader for it.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | An own and a synced play of one item within 24 hours count once and the own play wins. An own play is never hidden. |
| D2 | `ProfilePlays` is the only reader of everything a person watched, with one row per play (shared decisions 45, 69, 88 and 98). |
| D3 | The watch history switch guards synced reads only. Own plays always show. |
| D4 | Watched answers stop reading `watched_local`. The owner route writes the personal tables too, and the Kodi push stays. |
| D5 | `mediaservers` never imports `shows` (shared decision 8). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestPlayMerge|TestPlayMergeUndated' -count=1 -v) && rg -q '^--- PASS: TestPlayMerge ' <<<"$out" && rg -q '^--- PASS: TestPlayMergeUndated ' <<<"$out"` exits 0: join, hidden, dedupe and no-date rules hold, also with a second person.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestPlayMergeKodiOwner|TestOwnerMarkFollowsPersonalRows' -count=1 -v) && rg -q '^--- PASS: TestPlayMergeKodiOwner ' <<<"$out" && rg -q '^--- PASS: TestOwnerMarkFollowsPersonalRows ' <<<"$out"` exits 0: owner marks and Kodi plays follow `user_plays`.
- [ ] `set -o pipefail; out=$(go test ./app/backend/internal/mediaservers -run 'TestWatchedBy|TestWatchedWhen|TestMyWatchedTitle' -count=1 -v) && rg -q '^--- PASS: TestWatchedBy' <<<"$out" && rg -q '^--- PASS: TestWatchedWhen' <<<"$out" && rg -q '^--- PASS: TestMyWatchedTitle' <<<"$out"` exits 0: watched answers keep own plays when watch history is off.
- [ ] `rg -q 'func ProfilePlays' app/backend/internal/mediaservers/plays_merge.go && rg -q 'func MergeListPlays' app/backend/internal/mediaservers/plays_merge.go && ! rg -q 'internal/shows' app/backend/internal/mediaservers/plays_merge.go` exits 0: `ProfilePlays` and `MergeListPlays` exist and `shows` is not imported.
- [ ] `test "$(cat app/backend/internal/core/database/migrations/fork/*_watch_indexes.sql | rg -c 'CREATE INDEX IF NOT EXISTS')" = 3` exits 0: three indexes on synced watch tables are added.
- [ ] `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/core/database/... -count=1)` exits 0: synced watch behaviour and migrations still pass.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: HolyArrs structure rules still hold.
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
| Synced join and dedupe | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

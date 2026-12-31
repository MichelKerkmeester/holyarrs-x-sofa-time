---
title: "Goal: Profile tables and cleanup"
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
    packet_pointer: "013-f08-personal-profile/002-profile-tables-cleanup"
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
# Goal: Profile tables and cleanup

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A builder has the favourites and profile_settings tables with their Go stores, and removing a person clears both.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | favourites is owned by mediafiles with the key (user_id, kind, tmdb_id, ref). profile_settings is owned by accounts with the columns of shared decision 70 and no visibility column. |
| D2 | Reading a person with no settings row returns the defaults of shared decision 54 and writes nothing. |
| D3 | The cover is a kind and TMDB id, both set or both empty (shared decision 53). There is no upload table. |
| D4 | Other owners read through ProfileSettingsOf, ProfileFactsOf and FavouritesOf, never by SQL. This phase adds no route or screen. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/accounts -run '^(TestProfileSettingsDefaultsAndUpsert|TestProfileSettingsCover|TestProfileFactsOf|TestDeletePersonClearsProfileTables)$' -count=1 -v)" && for t in TestProfileSettingsDefaultsAndUpsert TestProfileSettingsCover TestProfileFactsOf TestDeletePersonClearsProfileTables; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: defaults, cover, facts and person removal work.
- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediafiles -run '^(TestFavouriteSchemaAndChecks|TestFavouritesOfMatchesKeysAndKeepsRemovedTitle|TestFavouriteWritesArePerPersonAndIdempotent)$' -count=1 -v)" && for t in TestFavouriteSchemaAndChecks TestFavouritesOfMatchesKeysAndKeepsRemovedTitle TestFavouriteWritesArePerPersonAndIdempotent; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: favourites keep people apart and outlive a removed title.
- [ ] `(go test ./app/backend/internal/core/database/... -count=1)` exits 0: the fork migration applies.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and layering hold.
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
| Profile tables and cleanup | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

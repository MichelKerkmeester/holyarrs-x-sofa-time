---
title: "Goal: Watchlist and lists"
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
    packet_pointer: "009-f04-watchlist-and-lists"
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
# Goal: Watchlist and lists

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** Every person has a Watchlist and lists of their own, can share and tick them, and can see and fetch what is missing on the server.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Adding to a list and ticking never start a download. Only a Download or Request press by a person with that right does (shared decisions 3 and 8.111). |
| D2 | This topic owns `user_lists`, `user_list_items` and `user_list_people`, all in the `requests` module. It adds no other table. |
| D3 | Every route has a permission, a scope, a part owner and a Kid rule, and stands in the closed plugin list (shared decisions 3 and 6.11). |
| D4 | Ticks and counts are always the viewer's own. A list the viewer may not see answers 404, and a Kid never sees a title above the limit. |
| D5 | Removing a title or a list never removes plays or files. |
| D6 | A phase that adds or changes a route brings the CLI and its skill up to date (shared decisions 117 and 122). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:binding -->
## 2. BINDING

**Read the child goal before working a phase.** Each is authoritative for its
phase and binds as if written here.

| Phase | Goal document |
|-------|---------------|
| 001-research-watchlist-and-lists | `001-research-watchlist-and-lists/goal.md` |
| 002-list-tables-store | `002-list-tables-store/goal.md` |
| 003-list-crud-api | `003-list-crud-api/goal.md` |
| 004-list-items-api | `004-list-items-api/goal.md` |
| 005-list-progress-and-kid | `005-list-progress-and-kid/goal.md` |
| 006-lists-and-list-page | `006-lists-and-list-page/goal.md` |
| 007-add-titles-and-ticks | `007-add-titles-and-ticks/goal.md` |
| 008-sharing-order-covers | `008-sharing-order-covers/goal.md` |
| 009-watchlist-read-and-state | `009-watchlist-read-and-state/goal.md` |
| 010-watchlist-ui-and-download | `010-watchlist-ui-and-download/goal.md` |
| 011-lists-page-shelves | `011-lists-page-shelves/goal.md` |

**Precedence.** Decisions above outrank child detail. Child detail outranks any
summary of it. Name a conflict rather than resolving it silently.

**Stop.** Only the criteria below decide done. An evaluator sees the objective
string, not these files.
<!-- /ANCHOR:binding -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'View all' app/tests/requests/personal-lists.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts)` exits 0: `View all` is covered in a browser.
- [ ] `(out=$(go test ./app/backend/internal/requests -run '^(TestListKid|TestListSharing|TestListPeople)$' -count=1 -v) && rg -q '^--- PASS: TestListKid ' <<<"$out" && rg -q '^--- PASS: TestListSharing ' <<<"$out" && rg -q '^--- PASS: TestListPeople ' <<<"$out")` exits 0: Kid limits and sharing rights hold.
- [ ] `(n=$(rg -o 'func (Test\w+)' -r '$1' app/backend/internal/accounts/delete_person_lists_test.go | paste -sd'|' -) && test -n "$n" && go test ./app/backend/internal/accounts -run "^($n)$" -count=1)` exits 0: a deleted person leaves no list data.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: structurecheck reports 0 faults.
- [ ] `rg -q 'my/lists' sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: `my/lists` is in the CLI reference.
- [ ] `python3 specs/016-build-loop/001-graph/scripts/verify-phase.py 009/011` exits 0: the last phase is verified, after all phases it depends on.
- [ ] `bash fork/check-skills.sh` exits 0: every skill still meets the standards (shared decision 143).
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
| Watchlist and lists | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The owner wants every skill we make to meet the standards for a skill, a feature catalog and a manual testing playbook (shared decision 143). |
<!-- /ANCHOR:log -->

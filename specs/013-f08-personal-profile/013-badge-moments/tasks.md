---
title: "Tasks: Phase 13: badge-moments"
description: "Ordered tasks for badge dates, the message, the summary and the switch."
trigger_phrases:
  - "badge moments tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 13: badge-moments

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. When `spec.md` declares a Watch Set, a `[x]` task appends `[VERIFIED_AT:<sha>]` naming the commit its Verify ran at, plus `:<digest12>` copied from the `expected_digest` detail EVIDENCE_STATE_FINGERPRINT prints with `--digests`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T012 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm phase 010 and the save and import parts exist (`app/backend/internal/mediaservers/level_rules.go`). Verify: `(test -f app/backend/internal/mediaservers/level_rules.go && rg -q 'addPlay' app/frontend/src/lib/mediafiles/plays.ts && rg -q 'func ImportRunsForPerson' app/backend/internal/requests && echo ready)` prints `ready`. Rollback: none, read only.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

Rollback for each task: revert its commit. For T002 also see section 7 of `plan.md`.

- [ ] T002 Add the migration, owners, person delete and store (`app/backend/internal/core/database/migrations/fork/<next>_level_badges.sql`, `tools/structurecheck/allow.go`, `accounts/store_delete_person.go`, `mediaservers/store_badges.go`, `store_badges_test.go`). Verify: `(go test ./app/backend/internal/core/database/... ./app/backend/internal/accounts ./app/backend/internal/mediaservers -run 'Migrat|DeletePersonBadges|TestBadgeStore' && go test -tags structure ./app/backend/tools/structurecheck)` prints `ok`.
- [ ] T003 Add the date rules and tests (`app/backend/internal/mediaservers/level_dates.go`, `level_dates_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestBadgeDates)` prints `ok`.
- [ ] T004 Add the dates to the read, the check and settings routes, their rows, the level for others and the recount call (`app/backend/internal/mediaservers/routes_level.go`, `routes_level_test.go`, `accounts/scopes_level.go`, `core/parts/table_fork.go`, `requests/routes_my_import.go`, `cmd/holyarrs/routes.go`). Verify: `(go test ./app/backend/internal/mediaservers -run 'TestLevelCheck|TestLevelOff|TestBadgeKept|TestBadgeRecount' && go test ./app/backend/internal/accounts ./app/backend/cmd/holyarrs ./app/backend/internal/ai/mcpkeys ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T005 Add the save signal and call it from `addPlay` (`app/frontend/src/lib/core/level-news.ts`, `lib/mediafiles/plays.ts`). Verify: `rg -n 'noteWatchSaved' app/frontend/src/lib/mediafiles/plays.ts` prints two lines.
- [ ] T006 Add the message, the dates, the off state, the switch and the words (`app/frontend/src/lib/profile/BadgeNews.svelte`, `profile-level.ts`, `ProfileBadges.svelte`, `ProfileLevelCard.svelte`, `ProfileEdit.svelte`, `index.ts`, `routes/+layout.svelte`, `messages/en/profile.json`). Verify: `rg -q 'BadgeNews' app/frontend/src/routes/+layout.svelte && echo ok` prints `ok`.
- [ ] T007 Add the browser cases for one badge, a summary, Undo, an open sheet, keyboard, reduced motion, off and both widths (`app/tests/profile/level.spec.ts`). Verify: `(npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profile)` exits 0.
- [ ] T011 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/level/settings' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T013 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T008 Run the Go and frontend checks. Verify: `(go test ./app/backend/internal/mediaservers ./app/backend/internal/requests ./app/backend/internal/accounts && npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T009 Run the design system `Refresh step` of `002/maintenance-release-gate` once (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T010 Update the badges page doc, pictures and the general recipe, and run the code skill check (`design-system/pages/profile/badges/README.md`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`). Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Badges show a date or `Date unknown`, a new one is told once and the switch hides them
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---




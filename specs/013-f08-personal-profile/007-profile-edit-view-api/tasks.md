---
title: "Tasks: Phase 7: profile-edit-view-api"
description: "Ordered tasks for the profile settings and profile view routes."
trigger_phrases:
  - "profile edit view api tasks"
  - "profile settings and cover routes tasks"
  - "other person profile route tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 7: profile-edit-view-api

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `P` | Parallelizable marker |
| `B` | Blocked marker |

Run Verify commands from the root of the repository.

**Task Format**: `T### marker Description (file path). Verify: <command> prints <expected output>`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T001 Confirm the stores and readers exist (`app/backend/internal/`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. For the days this phase passes `from` as `time.Time{}`, the `before` time of the delay of a day as `to`, and the time zone of the viewer as `loc`, and `title` as nil. Verify: `(rg -n 'func (ProfileSettingsOf|FavouritesOf|ProfilePlays|RatingsForProfile)\b' app/backend/internal | wc -l | tr -d ' ')` prints `4`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Add the three handlers and `CoverOfSettings` (`app/backend/internal/mediafiles/routes_profile_view.go`, `routes.go`). Verify: `(go build ./app/backend/internal/mediafiles && echo ok)` prints `ok`.
- [ ] T003 Wire totals, days and scores (`app/backend/cmd/holyarrs/routes.go`). Verify: `(go build ./app/backend/cmd/holyarrs && echo ok)` prints `ok`.
- [ ] T004 Add permission, scope, part and plugin rows and regenerate the route files (`app/backend/internal/accounts/scopes_profile_view.go`, `core/parts/table_fork.go`, `accounts/plugin_scopes.json`). Verify: `rg -c 'my/profile-settings|users/\{id\}/profile' app/backend/tools/structurecheck/testdata/route-table.txt` prints `3`.
- [ ] T005 Add the handler tests (`app/backend/internal/mediafiles/routes_profile_view_test.go`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestProfileSettings|TestProfileView|TestProfileCover')` prints `ok`.
- [ ] T007 Cover in tests the null cover after a removed favourite, the empty display name, the day of delay and imported plays (`app/backend/internal/mediafiles/routes_profile_view_test.go`). Verify: `(go test ./app/backend/internal/mediafiles -run 'TestProfileSettingsRoutes|TestProfileViewParts|TestProfileViewDelay')` prints `ok`.
- [ ] T008 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T009 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T010 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/profile-settings' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T006 Run the packages and checks. Verify: `(go test ./app/backend/internal/mediafiles ./app/backend/internal/accounts ./app/backend/cmd/holyarrs ./app/backend/internal/core/parts && go test -tags structure ./app/backend/tools/structurecheck && go vet ./app/backend/...)` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] Closed parts never leave the server and every refusal is the same 404
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Next phase**: See `../008-edit-profile-screen/spec.md`
<!-- /ANCHOR:cross-refs -->

---

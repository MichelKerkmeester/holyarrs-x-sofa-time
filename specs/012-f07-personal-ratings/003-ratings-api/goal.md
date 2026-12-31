---
title: "Goal: Own ratings API"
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
    packet_pointer: "012-f07-personal-ratings/003-ratings-api"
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
# Goal: Own ratings API

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can read their own scores, save one and delete one through four routes and the CLI, a Kid only for titles the Kid may see, and an Undo can put a score back with its import run.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | This phase adds four routes. `GET /api/v1/my/ratings/still` belongs to `005-still-to-rate`. |
| D2 | `accounts/scopes.go` is not edited. Permissions and read scope go in `scopes_ratings.go`, part owner `Media` in `table_fork.go`, and all four routes are closed to plugins. |
| D3 | Each handler asks `KidMax` and `KidAllowed`. A refused title answers 404 on GET, PUT and DELETE, and that DELETE keeps the row. `KidGate` stays unchanged. |
| D4 | A PUT `import_run_id` is saved only when `OwnsImportRun` says the run is the person's own, else 400 and nothing is written (shared decision 77). Until feature 5 sets the check, every id is refused. |
| D5 | CLI (shared decision 122): `rate` reads and saves, `rate remove` shows a plan and waits for a yes, and a server without the routes gets nothing sent and exit 5. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(set -o pipefail; test "$(go test ./app/backend/internal/requests -run '^(TestRatingHistoryAndOwnRows|TestRatingSaveAndDelete|TestRatingValidationErrors|TestRatingKidFiltering|TestRatingNeedsSignedIn|TestRatingImportRun)$' -count=1 -v | rg -c '^--- PASS: ')" = 6)` exits 0: own rows only, save and delete, input checks, Kid filter, sign-in and the import run check pass.
- [ ] `(rg -q 'api/v1/my/ratings' app/backend/internal/accounts/scopes_ratings.go && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestEveryRouteChecksItsScope' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestOpenAPIGenerated|TestEveryRouteHasAPart|TestEveryRouteHasAPermission' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run '^TestEveryRouteHasAGroup$' -count=1)` exits 0: the routes have permission, scope, plugin, part, key group and OpenAPI entries.
- [ ] `(test "$(wc -l < app/backend/internal/accounts/scopes.go)" -eq 800 && test -f app/backend/internal/requests/routes_ratings.go && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the routes exist, `scopes.go` is untouched in size and the structure check passes.
- [ ] `(set -o pipefail; cd fork/holyarrs-cli && go test ./... -run 'TestRate|TestFeatureMissing' -count=1 -v | rg '^--- PASS: TestRate' >/dev/null)` exits 0: the score commands pass, also against a server without them.
- [ ] `bash fork/holyarrs-cli/check-release.sh && bash sk-cli--holyarrs/scripts/check-names.sh && test -f sk-cli--holyarrs/commands/holyarrs/rate.md` exits 0: the CLI release check, the skill names and the `rate` command file are in order.
- [ ] `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0: every new server message has its key.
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
| Build the four routes and the CLI commands | Pending | |

### Deviations and findings

| Item | Note |
|------|------|
| Amendment, 2026-12-30 | The name check is called `check-names.sh`. The standard for a skill allows no underscore in a file name, and the agreed name existed only as a link on one machine. |
<!-- /ANCHOR:log -->

---
title: "Goal: Public list page and preview shell"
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
    packet_pointer: "015-f10-public-profiles/011-public-lists-screen"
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
# Goal: Public list page and preview shell

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person opens a public list, downloads a title or saves a copy to their own lists, and sees in the preview page which lists would leave the server.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Blocked: no task of this phase starts until the owner has chosen the online service from `015-f10-public-profiles/context/online-service.md` (shared decision 105). |
| D2 | Download opens the existing add or ask dialog through `ListDownload.one` and never starts by itself. |
| D3 | A copy takes only what the list read returns, with the name and item keys, no owner, sharing or import tag, within the Kid limit of the caller. |
| D4 | The maker sees a count of saves, never names, and receives no overlap count. |
| D5 | The public list page makes no request to any address but the local app. |
| D6 | The approved mockup is the picture that counts (shared decision 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `for s in public_list_saves; do rg -qw $s app/backend/internal/accounts/store_delete_person.go || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/requests -run '^TestCopyPublicList|^TestListSaveCount' -count=1 -v)" && for t in 'TestCopyPublicList' 'TestListSaveCount'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done && set -o pipefail; o="$(go test ./app/backend/internal/accounts -run '^TestDeletePerson' -count=1 -v)" && for t in 'TestDeletePerson'; do rg -q "^--- PASS: $t" <<<"$o" || exit 1; done` exits 0: a copy holds only visible items and saves are cleaned up.
- [ ] `for s in 'public list page shows opened items' 'download a title from a public list' 'save a copy to my lists sends no local overlap counts' 'public list page makes no outbound request' 'private profile shows not found' 'public list never renders never-sent fields' 'public list has no comments reactions or likes' 'save once' 'own list has no save'; do rg -qF -- "$s" app/tests/profiles/public-list.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/public-list.spec.ts)` exits 0: the list page shows only opened data and sends nothing out.
- [ ] `for s in 'preview shell lists opened and closed lists' 'preview shell shows only opened lists in leaves server' 'publish sends the preview hash and shows queued' 'delete hosted copy queues deletion and keeps local data'; do rg -qF -- "$s" app/tests/profiles/public-list.spec.ts || exit 1; done && (npm --prefix app/frontend run e2e -- --project=profiles profiles/public-list.spec.ts)` exits 0: the preview shell is honest and delete keeps local data.
- [ ] `for s in my/lists/copy; do rg -qF -- "$s" app/backend/internal/accounts/plugin_scopes.json || exit 1; done && (go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup -count=1) && for s in '/profiles/[handle]/lists/[list_id]' /settings/profile-visibility/preview; do rg -qF -- "$s" app/backend/internal/core/parts/table_screens.go || exit 1; done && (go test ./app/backend/internal/core/parts -count=1)` exits 0: the copy route and both pages have their owner.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: table ownership and migrations pass.
- [ ] `for s in /settings/profile-visibility/preview; do rg -qF -- "$s" app/tests/whole-app/phone-audit.spec.ts || exit 1; done && (npm --prefix app/frontend run test:e2e:phone-audit) && (node design-system/scripts/check.mjs)` exits 0: the pages fit a phone and the design system pages are current.
- [ ] `bash fork/holyarrs-cli/check-release.sh && for s in my/lists/copy; do rg -qF -- "$s" fork/sk-cli--holyarrs/references/commands.md || exit 1; done` exits 0: the CLI and its skill know the new route.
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
| Public list page and preview shell | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

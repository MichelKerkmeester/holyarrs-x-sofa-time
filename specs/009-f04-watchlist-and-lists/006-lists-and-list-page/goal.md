---
title: "Goal: Lists page and list view"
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
    packet_pointer: "009-f04-watchlist-and-lists/006-lists-and-list-page"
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
# Goal: Lists page and list view

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A person finds Lists in the menu, sees lists with their counts, opens one, and can make, rename and delete lists.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | A Watchlist shows its name from a message key and an item count, never a watched count (shared decision 7.49). |
| D2 | Lists stands after Watch and before Calendar. The phone tab bar does not change here (shared decisions 7.68 and 102). |
| D3 | Delete list asks first, and says that watched marks stay and nothing is removed from the server. |
| D4 | No list route, request file or title page changes. The one backend edit is the screen owner file. |
| D5 | The approved mockup is the picture that counts. No screen is built before it (shared decisions 41 and 132). |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `(rg -q 'trimListName' app/frontend/src/lib/requests/personal-lists.test.ts && npm --prefix app/frontend run test -- src/lib/requests/personal-lists.test.ts 'src/routes/(frame)/nav.test.ts') && rg -q 'Lists' 'app/frontend/src/routes/(frame)/nav.test.ts'` exits 0: the client, the counts, the sort and the menu entry pass.
- [ ] `(rg -q '4 of 9 watched' app/tests/requests/personal-lists.spec.ts && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=personal-lists requests/personal-lists.spec.ts)` exits 0: the Lists page, the list page, New list and Delete work in a browser.
- [ ] `(rg -q '"/lists"' app/backend/internal/core/parts/table_screens.go && go test ./app/backend/internal/core/parts/... -count=1)` exits 0: both screens have a part owner.
- [ ] `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint)` exits 0: types and lint pass.
- [ ] `(rg -q "'/lists'" app/tests/whole-app/phone-audit.spec.ts && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0: the page passes the phone audit.
- [ ] `(test -f design-system/pages/lists/README.md && node design-system/scripts/check.mjs && node app/frontend/scripts/page-words.mjs)` exits 0: the design system matches and no word is fixed in a page.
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
| Lists page and list view | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

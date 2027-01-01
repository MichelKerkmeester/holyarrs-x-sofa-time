---
title: "Tasks: Phase 12: more-watch-views"
description: "Tasks for the views of the Watch list and the saved choice."
trigger_phrases:
  - "more watch views tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 12: more-watch-views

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

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. Commands run from the root of the repository. Rollback is in `plan.md` section 7: revert the commits, keep the migration file.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup
- [ ] T001 Add `watch.view`, `watch.view.phone` and `watch.sort` to `viewNames`, as far as earlier phases have not, with a test through signing out and in (`app/backend/internal/accounts/saved_views.go`). Verify: `(go test ./app/backend/internal/accounts -run TestSavedViewsWatch)` passes.
- [ ] T002 Read and save the view per screen, with fallbacks (`app/frontend/src/lib/mediafiles/watch-view.ts`). Verify: `(npm --prefix app/frontend run test -- watch-view.test.ts)` passes.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation
- [ ] T003 Build Compact, Small posters and Pictures (`app/frontend/src/lib/mediafiles/WatchItem.svelte`, `WatchViews.svelte`). Verify: the e2e case `every view` passes.
- [ ] T004 Build Shelves for a phone (`app/frontend/src/lib/mediafiles/WatchViews.svelte`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T005 Build the View button and the bar (`app/frontend/src/lib/mediafiles/ViewMenu.svelte`, `app/frontend/src/routes/watch/+page.svelte`). Verify: the e2e case `view bar` passes.
- [ ] T006 Show the groups in every view (`app/frontend/src/routes/watch/+page.svelte`). Verify: the e2e case `groups in every view` passes.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification
- [ ] T007 Test the choice through logging out and in (`app/tests/upnext/watch-views.spec.ts`). Verify: the e2e case `view stays` passes.
- [ ] T008 Update the design system page (`design-system/pages/watch/README.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `[B]` blocked tasks remaining
- [ ] Manual verification passed: drop a show, bring it back, and watch a finished show again
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---

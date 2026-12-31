---
title: "Implementation Summary"
description: "Aired episodes everywhere: not built yet, the owner reviews the spec first."
trigger_phrases:
  - "aired count everywhere implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "007-f02-title-page-buttons/010-aired-count-everywhere"
    last_updated_at: "2026-12-30T05:23:08Z"
    last_updated_by: "claude"
    recent_action: "Wrote the spec, plan and tasks"
    next_safe_action: "Wait for the review of the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-010-aired-count-everywhere"
      parent_session_id: null
    completion_pct: 0
    open_questions: []
    answered_questions: []
---
<!-- SPECKIT_TEMPLATE_SOURCE: impl-summary-core | v2.4 -->
# Implementation Summary

<!-- SPECKIT_LEVEL: 1 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->

---

<!-- ANCHOR:metadata -->
## Metadata

| Field | Value |
|-------|-------|
| **Spec Folder** | 010-aired-count-everywhere |
| **Completed** | Not built yet |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built

Nothing yet. This phase is a spec that waits for the review of the owner. Once built: Library cards, list rows, watched marks, the Library title page and the season card count aired episodes outside the specials, a show with fewer files than aired episodes is never shown as finished, and a note explains the change once. The work is described in `spec.md`, `plan.md` and `tasks.md`.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| None | None | Not built yet |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered

Not delivered yet. `tasks.md` names the order and the checks.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions

| Decision | Why |
|----------|-----|
| Spec first, build later | The owner wants to review all specs before anything is built |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification

| Check | Result |
|-------|--------|
| `validate.sh --strict` on this folder | Passes for the spec, plan and tasks |
| Build and tests from `tasks.md` | Not run, nothing is built |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations

1. **Not built.** Check the cited files again when the fork has moved to a newer HolyArrs release.
<!-- /ANCHOR:limitations -->

---



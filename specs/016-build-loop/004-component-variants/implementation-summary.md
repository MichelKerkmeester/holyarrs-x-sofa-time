---
title: "Implementation Summary: Five design variants per component"
description: "All components have drafts, the Watch page is open with the owner, and the app has new icons."
trigger_phrases:
  - "component variants implementation summary"
importance_tier: "normal"
contextType: "general"
_memory:
  continuity:
    packet_pointer: "016-build-loop/004-component-variants"
    last_updated_at: "2026-12-31T15:34:21Z"
    last_updated_by: "claude"
    recent_action: "The poster card is approved and leads in the mockup"
    next_safe_action: "Draw the filter of the Watch page and show it to the owner"
    blockers: []
    key_files: []
    session_dedup:
      fingerprint: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
      session_id: "scaffold-004-component-variants"
      parent_session_id: null
    completion_pct: 20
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
| **Spec Folder** | 004-component-variants |
| **Completed** | Not yet |
| **Level** | 1 |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:what-built -->
## What Was Built
All 58 components have source, 57 of them with all five forms. A stronger designer improved 13 of them before the owner stopped the batch. Since then the owner goes through them one at a time.

The first one is the large card of the Watch page. Its shared parts are redrawn from Untitled UI and HeroUI, with a wider palette. The card has one leading button and see-through icons with a word. The owner chose a picture that runs to the edges of the page, and a bright circle for the picked view.

Every icon of the app comes from Phosphor now, all in the bold weight. This is the first own change under `app/`.

Every size is in rem, except line widths and corners. The build does it for the files of HolyArrs. Twenty pages were compared before and after at the normal text size, and no pixel changed.

### Files Changed

| File | Action | Purpose |
|------|--------|---------|
| `specs/016-build-loop/001-graph/design/preview/shoot.mjs` | Modified | A picture of one part or a whole page, and several states in one run |
| `specs/016-build-loop/001-graph/design/variant-*/` | Created | The source of each component |
| `app/frontend/src/lib/ui/Icon.svelte` | Modified | 104 names with the bold Phosphor shapes |
| `app/frontend/px-to-rem.ts` | Created | The build gives every size in rem |
| `design-system/scripts/px-to-rem.mjs` | Created | Rewrites and checks our own files |
| `design-system/assets/icons.md` | Modified | The Phosphor name of each icon |
| `approved-designs/parts-guide.md` | Created | Where each redrawn part comes from |
<!-- /ANCHOR:what-built -->

---

<!-- ANCHOR:how-delivered -->
## How It Was Delivered
Ten lanes drew side by side, each in its own copy. The source of all of them stands together in `../001-graph/design/` since 2026-12-31. Pictures come along for the open component only.
<!-- /ANCHOR:how-delivered -->

---

<!-- ANCHOR:decisions -->
## Key Decisions
| Decision | Why |
|---|---|
| One list of components instead of five drawings per proposal | The same row stands in up to six proposals and must look the same in all of them |
| `text-wrap-style` instead of `text-wrap` in the base rule | The short form also switches wrapping on, and that would break labels that must stay on one line |
<!-- /ANCHOR:decisions -->

---

<!-- ANCHOR:verification -->
## Verification
| Check | Result |
|---|---|
| Component list against the proposals | PASS, 58 of 60 proposals have one. The other two only change how episodes are counted |
| Text wrap rule on 32 page views | PASS, 6 of 131 texts break better, no page changes its size |
| Icon names, rows and uses | PASS, `icons 104 ok` |
| Types of the app | PASS, 0 errors and 0 warnings |
| Tests of the web app | PASS, 4263 of 4264 in the full run. The last one named the old plus shape and passes after its repair |
| Pictures of the Watch page | PASS, 20 pictures without a fault |
| Types of the Watch mockup | 7 errors in the older draft files, none in the new parts |
<!-- /ANCHOR:verification -->

---

<!-- ANCHOR:limitations -->
## Known Limitations
1. **Four components have a chosen form.** They are the large card, the show row, the poster card and the filter of the Watch page. The other 55 wait for their round.
2. **The redrawn parts are a design.** The owner approved them on 2026-12-31. They move into the app when the Watch page is built. The icons are in the app.
3. **The pictures of the design system still show the old icons.** They are taken again with the next picture run.
<!-- /ANCHOR:limitations -->

---

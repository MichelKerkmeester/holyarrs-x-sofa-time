---
title: "Implementation Plan: Phase 12: more-watch-views"
description: "The views of the Watch list share one frame of parts, and the choice uses the saved views HolyArrs already keeps on the account."
trigger_phrases:
  - "more watch views plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 12: more-watch-views

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go, SvelteKit with Svelte 5 |
| **Framework** | HolyArrs modules `accounts` and the frontend module `mediafiles` |
| **Storage** | The existing table `user_views`, no migration |
| **Testing** | `go test`, Vitest, Playwright project `watch`, phone audit and design system check |

### Overview
Every view draws the same shows from `GET /api/v1/my/up-next` with the shared tick, menu, state and bar. The choice goes through `PUT /api/v1/my/views`, so it stands on the account and comes back with the session.
<!-- /ANCHOR:summary -->

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `rg -q "watch.view" app/frontend/src/lib/mediafiles/watch-view.ts` exits 0
- [ ] `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-03` exits 0
- [ ] The two open questions in `spec.md` have an answer of the owner

### Definition of Done
- [ ] All acceptance criteria met
- [ ] `(make test)` exits 0
- [ ] The frontend check, lint, test, build, `watch` e2e, phone audit and design system check exit 0
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
One component per row or card kind, and one that places them. The page owns the writes.

### Key Components
- **`WatchItem`**: one show as Compact, Small poster or Picture. Shelves uses the approved poster card.
- **`WatchViews`**: the shows of one group, as a card of rows, a grid or a line that scrolls sideways.
- **`ViewMenu`**: the View button on the shared menu, so it is a dropdown on a wide screen and a sheet on a phone.
- **`watch-view.ts`**: which views a screen has, and the name the choice is saved under.

### Data Flow
The session brings the saved views. The page picks `watch.view.phone` below 768 px and `watch.view` above it. A press changes the page at once and saves the name to the account. After logging out the browser keeps nothing, and the next session brings the choice again.

The first drawing of this stands in `../../016-build-loop/001-graph/design/variant-up-next-hero/src/app/lib/variants/more-views/`.
<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

### Phase 1: Setup
- [ ] Save the three names on the server, with a test through signing out and in

### Phase 2: Core Implementation
- [ ] The views, the button, the bar and the groups

### Phase 3: Verification
- [ ] Browser tests, phone audit, design system
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

| Test Type | Scope | Tools |
|-----------|-------|-------|
| Backend | The names stay on the account per person | `go test` |
| Unit | Values per screen, unknown values | Vitest |
| Browser | Every view, the bar, the groups, signing out and in | Playwright project `watch` |
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

| Dependency | Type | Status | Impact if Blocked |
|------------|------|--------|-------------------|
| `../011-dropped-and-rewatched-shows/` | Internal | Yellow | No dots menu, so no Download in two views |
| The yes of the owner to the drawings | Internal | Yellow | Nothing is built |
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

- **Trigger**: a view breaks the Watch page.
- **Procedure**: revert the commit of this phase. Rows with an unknown view in `user_views` do no harm, because the page checks each value.
<!-- /ANCHOR:rollback -->

---

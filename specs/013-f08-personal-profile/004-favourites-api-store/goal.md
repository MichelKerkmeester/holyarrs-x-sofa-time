---
title: "Goal: Favourites API and store"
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
    packet_pointer: "013-f08-personal-profile/004-favourites-api-store"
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
# Goal: Favourites API and store

<!-- SPECKIT_TEMPLATE_SOURCE: goal | v2.2 -->
<!-- HVR_REFERENCE: .skilled/skills/sk-doc/sk-create-with-human-voice/references/hvr-rules.md -->
<!-- GOAL_AUTHORING: .skilled/skills/sk-doc/sk-create-goal/SKILL.md -->

---

<!-- ANCHOR:directive -->
## 1. DURABLE DIRECTIVE

**Objective:** A signed-in person can list, add and remove favourites for movies and shows inside and outside the Library, and a builder has one shared frontend store for them.

### Decisions

Frozen choices. Changing one is an amendment.

| ID | Decision |
|----|----------|
| D1 | Under an age limit the list omits titles above it or with no known rating and adding one answers 404. A person can always delete an own row (shared decision 87). |
| D2 | A key is a kind of movie or show plus a TMDB id or a source:id ref. A bad key answers 400. Adding twice keeps the first created_at. |
| D3 | The routes belong to the Media part, need a signed-in person and use only that person, never an id from the request. |
| D4 | The media_favourites table and the media server sync stay unchanged. |

<!-- /ANCHOR:directive -->

---

<!-- ANCHOR:completion -->
## 3. COMPLETION CRITERIA

- [ ] `set -o pipefail; out="$(go test ./app/backend/internal/mediafiles -run '^(TestFavouritesListAddRemove|TestFavouriteKeyValidation|TestFavouritesKidFiltering|TestFavouritesKidRefOnlyLibraryShow|TestFavouritesHiddenPart|TestFavouritesDeleteOwnHiddenRow|TestFavouritesPerPersonAndIdempotent|TestFavouritesRequireSignedIn)$' -count=1 -v)" && for t in TestFavouritesListAddRemove TestFavouriteKeyValidation TestFavouritesKidFiltering TestFavouritesKidRefOnlyLibraryShow TestFavouritesHiddenPart TestFavouritesDeleteOwnHiddenRow TestFavouritesPerPersonAndIdempotent TestFavouritesRequireSignedIn; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the routes, Kid rules and isolation work.
- [ ] `set -o pipefail; out="$(go test ./app/backend/cmd/holyarrs -run '^(TestOpenAPIGenerated|TestNoHiddenRoutes|TestEveryRouteHasAPart|TestEveryServedRouteMappedOrClosedForPlugins)$' -count=1 -v)" && for t in TestOpenAPIGenerated TestNoHiddenRoutes TestEveryRouteHasAPart TestEveryServedRouteMappedOrClosedForPlugins; do rg -q "^--- PASS: $t " <<<"$out" || exit 1; done` exits 0: the API contract, part owner and plugin closing hold.
- [ ] `test "$(rg -c 'my/favourites.*part=media' app/backend/tools/structurecheck/testdata/route-table.txt)" = 3` exits 0: all three routes are Media routes.
- [ ] `(cd app/frontend && test -f src/lib/mediafiles/favourites.test.ts && npx vitest run src/lib/mediafiles/favourites.test.ts)` exits 0: the store adds, removes, keeps state on failure and resets.
- [ ] `(go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0: the structure rules hold.
- [ ] `rg -qF 'my/favourites' fork/sk-cli--holyarrs/references/commands.md && bash fork/holyarrs-cli/check-release.sh` exits 0: the CLI knows the new routes.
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
| Favourites API and store | Pending | Nothing built |

### Deviations and findings

| Item | Note |
|------|------|
| None | None |
<!-- /ANCHOR:log -->

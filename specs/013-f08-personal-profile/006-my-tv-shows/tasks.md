---
title: "Tasks: Phase 6: my-tv-shows"
description: "Ordered tasks to add the my shows read and the My TV shows section on the profile."
trigger_phrases:
  - "my tv shows tasks"
  - "profile shows grouping tasks"
  - "phase 6 my tv shows tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 6: my-tv-shows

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

- [ ] T019 Mockups approved: the owner approved the mockups listed in `plan.md` (`specs/016-build-loop/001-graph/design/decisions.json`). Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-08` exits 0.
- [ ] T001 Confirm the reader, the title lookup and the download part exist (`app/backend/internal/mediaservers/plays_merge.go`). The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and the zone of the query field `tz` as `loc`, and `title` as nil. Verify: `(rg -q 'func ProfilePlays' app/backend/internal/mediaservers/plays_merge.go && rg -q 'ProfileTitle' app/backend/internal/mediaservers && test -f app/frontend/src/lib/profile/ProfileDownload.svelte && echo ready)` prints `ready`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T002 Add the slot read with its test (`app/backend/internal/library/myshows.go`, `myshows_test.go`). Verify: `(go test ./app/backend/internal/library -run TestEpisodesOnServer)` prints `ok`.
- [ ] T003 Add the route, its permission, scope, part and plugin rows and regenerate the route files (`app/backend/internal/mediaservers/routes_my_shows.go`, `routes.go`, `accounts/scopes_my_shows.go`, `core/parts/table_fork.go`). Verify: `rg -n 'GET /api/v1/my/shows' app/backend/tools/structurecheck/testdata/route-table.txt` prints one line.
- [ ] T004 Add the route tests (`app/backend/internal/mediaservers/routes_my_shows_test.go`). Verify: `(go test ./app/backend/internal/mediaservers -run TestMyShows)` prints `ok`.
- [ ] T016 Put dropped shows in their group with `TestMyShowsDropped` and leave them out of the section (`app/backend/internal/mediaservers/routes_my_shows.go`, `routes_my_shows_test.go`, `app/frontend/src/lib/profile/ProfileShows.svelte`). Rollback: revert the commit. Verify: `(go test ./app/backend/internal/mediaservers -run TestMyShowsDropped)` prints `ok`.
- [ ] T005 Add the types, read, words and unit test (`app/frontend/src/lib/profile/profile-shows.ts`, `profile-shows.test.ts`). Verify: `(npm --prefix app/frontend run test)` exits 0 with `profile-shows.test.ts` listed.
- [ ] T006 Add `ProfileShowCard.svelte`, `ProfileShows.svelte`, the export, the page line and the `profile.shows.*` keys (`app/frontend/src/lib/profile/`, `routes/profile/+page.svelte`, `messages/en/profile.json`). Verify: `rg -q 'ProfileShows' app/frontend/src/routes/profile/+page.svelte && echo ok` prints `ok`.
- [ ] T007 Add the browser cases for rows and cards, `+n`, one season, waiting, finished, skeletons, the failed load and `Download` to the sheet outside the Library and to the title page inside it (`app/tests/profile/profile.spec.ts`). Verify: `rg -q '/my/shows' app/tests/profile/profile.spec.ts && echo ok` prints `ok`.
- [ ] T015 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T008 Update the profile page doc, its four pictures, `pictures.json` and the general recipe, with a source tag (`design-system/`, `fork/sk-code--holyarrs/recipes/add-a-route-and-permission.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T013 Give each new route its AI key group as `plan.md` says, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T014 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T017 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/shows' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T018 Keep plays without a date out of `last_watched_at` and test it. Verify: `(go test ./app/backend/internal/mediaservers -run TestMyShowsUndated)` prints `ok`.
- [ ] T020 After the build, compare each screen and state listed in `plan.md` with its approved mockup, side by side, phone and desktop, light and dark (`specs/016-build-loop/001-graph/design/`). Verify: each pair stands on the page of the stop and no difference is left unexplained.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T009 Run the Go tests and checks. Verify: `(go test ./app/backend/internal/mediaservers ./app/backend/internal/library ./app/backend/internal/accounts ./app/backend/cmd/holyarrs ./app/backend/internal/core/parts && go test -tags structure ./app/backend/tools/structurecheck)` exits 0.
- [ ] T010 Run the frontend checks. Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0.
- [ ] T011 Run the browser project and phone audit. Verify: `(npm --prefix app/frontend run e2e -- --project=profile && npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T012 Run the code skill checks. Verify: `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -q '^name: sk-code-holyarrs$' fork/sk-code--holyarrs/SKILL.md && rg -q '\(\./ROUTER\.md\)' fork/sk-code--holyarrs/SKILL.md && echo ok` prints `ok`.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No `B` blocked tasks remaining
- [ ] Manual verification passed
- [ ] `/profile` shows My TV shows with progress and next episode, also with watch history off
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Shared decisions**: See `../../context/decisions/shared-decisions.md`
- **Next phase**: See `../007-profile-edit-view-api/spec.md`
<!-- /ANCHOR:cross-refs -->

---

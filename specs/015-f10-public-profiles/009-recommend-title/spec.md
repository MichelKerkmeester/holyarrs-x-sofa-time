---
title: "Feature Specification: Phase 9: Recommendations and final checks"
description: "Let a signed-in person recommend a movie or show to chosen people on the same server without a message, block recommendations from or to Kids and blocked people, and finish the feature 10 check sweep."
trigger_phrases:
  - "recommend title"
  - "send a recommendation"
  - "my recommendations"
  - "phase 9 recommend title"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 9: Recommendations and final checks

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | Draft |
| **Created** | 2026-12-29 |
| **Branch** | `sofa-time` |
| **Parent Spec** | ../spec.md |
| **Phase** | 9 of 15 |
| **Predecessor** | 008-following-feed |
| **Successor** | 010-hosted-copy-and-outbox |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the recommendation tests pass, person delete clears both directions and the full Go and frontend sweep passes. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 9** of the Public profiles and following specification.

**Scope Boundary**: Add one migration with `profile_recommendations`, the three recommendation routes, their permission and part rows, person delete cleanup in both directions, the `RecommendSheet` component on the title page, the "Recommended to you" block on the Following page, the tests, the design system page updates and the backend and frontend references in the code skill. Do not add free text, comments, reactions or likes. The bell message about a received recommendation is added later by `015-profile-messages` (shared decision 112). Do not publish anything outside the server.

**Dependencies**:
- `specs/006-f01-watched-history/005-synced-join-and-dedupe/` for `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and `loc` as `time.UTC`, and `title` as nil.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for public handles, part audiences and the feature switch.
- `specs/015-f10-public-profiles/004-same-server-profiles/` for the profile page base at `/profiles/[handle]`.
- `specs/015-f10-public-profiles/007-follow-requests-and-privacy/` for `profile_blocks` and approved follow relations.
- `specs/015-f10-public-profiles/008-following-feed/` for the followed people list the sheet offers.
- `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the named `titleActions` place on `TitlePage.svelte`.
- `specs/007-f02-title-page-buttons/009-phone-bar-and-polish/` for the phone bar and phone sheet rules.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for page docs and skill pointers.

**Deliverables**:
- `migrations/fork/<next>_f10_recommendations.sql` with the `profile_recommendations` table.
- `POST /api/v1/profiles/recommend`, `GET /api/v1/my/recommend-people` and `GET /api/v1/my/recommendations`.
- Store and tests in `profiles/store_recommend.go`, `profiles/routes_recommend.go` and `profiles/recommend_test.go`.
- `RecommendSheet.svelte` on the title page and `Recommended.svelte` on the Following page.
- Design system page docs for the profile handle page and title page, and updated code skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no way to send a title to another person on the same server. A recommendation needs a narrow record with no free text and strict rules so a Kid account, a blocked person or a removed person cannot send or receive one.

### Purpose
Let a person recommend a movie or show to chosen people on the same server, without a message, while blocked people and Kid accounts cannot send or receive.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
rg -n "profile_recommendations|/profiles/recommend|my/recommendations|RecommendSheet" app/backend app/frontend/src || echo none
ls app/backend/internal/core/database/migrations
ls app/frontend/src/routes/profiles 2>&1 || true
rg -n "recommend" app/backend/internal/core/database/migrations/main | wc -l | tr -d " "
none
events
main
ls: app/frontend/src/routes/profiles: No such file or directory
3
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Add the `profile_recommendations` table in `migrations/fork/<next>_f10_recommendations.sql` with columns `id`, `from_user_id`, `to_user_id`, `kind`, `tmdb_id`, `ref`, `created_at` and `seen_at`. At least one of `tmdb_id` or `ref` must be non-empty. No message, comment, reaction or like column exists.
- Add `POST /api/v1/profiles/recommend` for one or more chosen handles `GET /api/v1/my/recommend-people` for the people and their status line, and `GET /api/v1/my/recommendations` for received rows with cursor paging.
- Refuse a Kid sender with 403. Refuse a Kid recipient, a blocked pair in either direction, a recipient who does not follow the sender back or is not followed by the sender, and a removed or disabled recipient with the same 404 status and body as an unknown handle. Refuse a message field with 400.
- Add both person columns to `removePersonRow` so person delete clears rows where the person is sender or recipient.
- Add a send button to the title page through the named `titleActions` place from `specs/007-f02-title-page-buttons/002-download-labels-check-releases`. It opens `RecommendSheet`, which draws `s-reco`: poster, "Recommend {title}", "To people who follow you back", one row per person with "On the watchlist", "Has not started" or "Already watching", "They see it under Recommended to you. There is no message to write.", "Cancel" (not on a phone) and "Recommend to {n} people".
- Allow sending only between two people who follow each other with approval (shared decisions section 7.59). Show what is received under "Recommended to you" on the Following page, with its count and "By {name}".
- Update page docs and pictures for `/profiles/following` and `/title/[kind]/[tmdb]`, and the code skill backend and frontend references.

### Out of Scope
- Any free text, message, comment, reaction or like count - PR-19 forbids them because someone would have to moderate them.
- Sending a recommendation across servers or to a hosted service - blocked on the owner decision in `010-hosted-copy-and-outbox`.
- Sending to a Kid or receiving from a Kid - forbidden by this phase.
- Marking a recommendation seen through a new route - no route is added in this phase.
- Data import of recommendations - feature 5 imports plays, lists and ratings only.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f10_recommendations.sql` | Create | Add the `profile_recommendations` table and index |
| `app/backend/internal/profiles/routes_recommend.go` | Create | Add the send, list and people handlers |
| `app/backend/internal/profiles/store_recommend.go` | Create | Add insert, duplicate skip, list query and block checks |
| `app/backend/internal/profiles/recommend_test.go` | Create | Add Kid, block, duplicate, no message and list tests |
| `app/backend/tools/structurecheck/allow.go` | Modify | Add `profile_recommendations` to `tableOwner` as `profiles` |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add `NeedSelf`, `NeedSignedIn` and `ReadRoutes` entries |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the three recommend routes to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Set the three route owners to `Core` |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete recommendation rows in both directions |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Seed rows both ways and check both are gone |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate the API contract |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerate the JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate the route docs |
| `app/frontend/src/lib/profiles/RecommendSheet.svelte` | Create | The send sheet |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Add the send and list calls |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Add `Recommendation` and `RecommendInput` types |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export `RecommendSheet` and types |
| `app/frontend/src/routes/profiles/following/+page.svelte` | Modify | "Recommended to you" block |
| `app/frontend/src/lib/profiles/Recommended.svelte` | Create | Received recommendations with count and "By {name}" |
| `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte` | Modify | Pass `RecommendSheet` into the named `titleActions` place |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Add recommendation message keys |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Confirm no new page is unlisted and keep the title page entry |
| `app/tests/profiles/recommend.spec.ts` | Create | Browser tests for the sheet and received list |
| `design-system/pages/profiles/following/README.md` | Modify | Add the recommendation section |
| `design-system/pages/profiles/following/screenshots/` | Modify | Refresh the Following page pictures |
| `design-system/pages/title/[kind]/[tmdb]/README.md` | Modify | Add the recommendation sheet section |
| `design-system/pages/title/[kind]/[tmdb]/screenshots/` | Modify | Refresh the title page pictures |
| `design-system/pages/pages.json` | Modify | Update the two page entries for the sheet state |
| `design-system/pictures.json` | Modify | Add or refresh the two page pictures |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Add the recommendation sheet recipe |
| `fork/sk-code--holyarrs/references/backend-accounts-and-kids.md` | Modify | Record the Kid send and receive rule |
| `fork/sk-code--holyarrs/recipes/add-a-kid-check.md` | Modify | Record the recommend recipient and sender check |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Record the recommendation browser test command |
| `app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte` | Modify | Pass the same title snippets as the title page route, because both routes draw the same page |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### Privacy Rules To Keep

The research names these fixed rules word for word. Each has one test that this phase keeps.

| Rule | Words from the research | Test |
|------|-------------------------|------|
| PR-10 | "Never sent: your library, downloads, requests, server address, email and sign-in name." | `TestRecommendStoresOnlyTitleFields` |
| PR-19 | "There are no comments, reactions or like counts, because someone would have to moderate them." | `TestNoCommentsReactionsOrLikes` |

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `profile_recommendations` has only `id`, `from_user_id`, `to_user_id`, `kind`, `tmdb_id`, `ref`, `created_at` and `seen_at`, with `CHECK (tmdb_id <> '' OR ref <> '')` and unique `(from_user_id, to_user_id, kind, tmdb_id, ref)`. It has no message, body, comment, reaction or like column. | `go test -tags structure ./app/backend/tools/structurecheck -run 'TestTableOwnership|TestMigrationsUnchanged'` exits 0 and `TestNoCommentsReactionsOrLikes` passes. |
| REQ-002 | `POST /api/v1/profiles/recommend` accepts one to twenty handles for one movie or show keyed by `kind` and `tmdb_id` or `ref`, and inserts no row when any recipient is invalid. A repeated send of the same key, including `ref`, is idempotent and adds no duplicate row. | `go test ./app/backend/internal/profiles -run 'TestRecommend|TestRecommendIsIdempotent'` exits 0. |
| REQ-003 | A Kid sender gets 403. A request with any Kid recipient gets 404 with the same status and body as an unknown handle and inserts no row. A block in either direction gets the same 404. A recipient without an approved follow in both directions and a removed or disabled recipient get the same 404. A self handle gets 400. A body with a message or extra field gets 400. | `TestKidViewerIsRefused`, `TestRecommendRefusesKidRecipient`, `TestRecommendRefusesBlockedBothWays`, `TestRecommendRefusesUnknownAndSelf` and `TestRecommendRefusesMessageField` pass and assert identical status and body for unknown, private, blocked, removed, disabled and Kid recipients. |
| REQ-004 | `GET /api/v1/my/recommendations` returns rows for the caller only, newest first, with cursor paging, and returns the stored `ref`. A sender removed after sending stays out. A block after sending hides the row. No `note`, email, sign-in name, library or server address appears. | `TestRecommendListOwnRowsOnly`, `TestRecommendListHidesBlockedSender` and `TestRecommendStoresOnlyTitleFields` pass. |
| REQ-005 | Deleting a person removes `profile_recommendations` rows where the person is sender or recipient in the same transaction as the user row update. | `go test ./app/backend/internal/accounts -run TestDeletePerson` exits 0. |
| REQ-006 | All three routes use `NeedSignedIn` or `NeedSelf` as the route table says, read scope for GET, write scope for POST, `Core` part owner, a closed plugin entry, and the Kid rule for each row. | `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` exits 0. |
| REQ-007 | `RecommendSheet` works on the title page and "Recommended to you" on the Following page, in light and dark, desktop and phone, and right to left. It sends no message field and shows only handles and title keys. | `npm --prefix app/frontend run e2e -- --project=profiles` exits 0 and `npm --prefix app/frontend run test:e2e:phone-audit` exits 0. |
| REQ-008 | Page docs, pictures and code skill references record the recommendation sheet and the Kid check. | `node design-system/scripts/check.mjs` exits 0. |
| REQ-015 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-009 | The next fork migration number is the next free number at build time. No file under `migrations/main` or `migrations/events` changes and `testdata/baseline-migrations.txt` stays unchanged. | `git diff --quiet -- app/backend/internal/core/database/migrations/main app/backend/internal/core/database/migrations/events app/backend/tools/structurecheck/testdata/baseline-migrations.txt && echo clean` prints `clean`. |
| REQ-010 | The full Go and frontend sweep passes, including `make test`. | `go vet ./... && make test` exits 0 and `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build` exits 0. |
| REQ-011 | Everything this phase adds to the title page shows at both addresses, `/title/{kind}/{tmdb}` and `/library/{id}` (shared decisions section 7.58). The title route page and `LibraryTitlePage.svelte` of `012/score-tile-and-sheet` pass the same snippets. | The browser test of this phase opens one Library title at both addresses and finds the added part on each. |
| REQ-012 | The sheet lists only people who follow the sender back, each with the status line from what that person opened, or none. A person with no such people sees "Nobody follows you back yet". | `(go test ./app/backend/internal/profiles -run 'TestRecommendPeopleAreMutual|TestRecommendNeedsMutualFollow')` prints `ok`. |
| REQ-013 | The status line shows nothing younger than 24 hours: it counts only plays and Watchlist items at least a day old (shared decisions section 7.81). | `(go test ./app/backend/internal/profiles -run TestRecommendStatusDelayedADay)` prints `ok`. |
| REQ-014 | The sheet and the received rows show the words and states of "Sheet, Words and Received Rows" in `plan.md`. A title recommended by two people is one row. | The browser cases `recommend sheet states` and `two senders one row` pass. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `go test ./app/backend/internal/profiles -run 'TestRecommend|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused'` exits 0.
- **SC-002**: `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestDeletePerson'` exits 0.
- **SC-003**: `go test -tags structure ./app/backend/tools/structurecheck && go vet ./... && make test` exits 0.
- **SC-004**: `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles` exits 0.
- **SC-005**: `node design-system/scripts/check.mjs` exits 0.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | `specs/015-f10-public-profiles/007-follow-requests-and-privacy/` for `profile_blocks` and follow state | A block cannot stop a send or a read | Use the block helper in `profiles/store_follows.go`. Refuse a block in either direction on send and hide it on read. |
| Dependency | `specs/015-f10-public-profiles/002-visibility-settings-api/` for handles and the feature switch | Handle lookup or feature-off 404 breaks | Reuse the public profile store and feature switch helper. Return 404 `feature_off` when off. |
| Risk | A Kid sends or receives a recommendation | PR-05 and the phase goal breach | Check `Caller.MaxRating` at the top of both handlers. Reject any recipient with a max rating. Test both directions and assert no row is stored. |
| Risk | A free-text field slips into the schema or JSON | PR-19 breach | No text column except the title key. Strict JSON decode rejects unknown fields, including `message`. Test schema columns and request bodies. |
| Risk | Person delete leaves rows pointing at a removed person | Data leak after account deletion | Add both `from_user_id = ?` and `to_user_id = ?` deletes in `removePersonRow`. Seed both directions in `delete_person_test.go`. |
| Risk | Fork migration number collides with a newer release | Wrong table version | Take the next free fork number at build time. Never edit a main migration. Never edit `baseline-migrations.txt`. |
| Risk | A direct edit to `TitlePage.svelte` conflicts with feature 2 and its line cap | Structure check fails | Do not edit `TitlePage.svelte`. Pass `RecommendSheet` from the title route into the named `titleActions` place from `007-f02-title-page-buttons/002-download-labels-check-releases`. |
| Risk | Upstream edit conflicts on a newer release | Merge stops on delete list, TitlePage, snapshots | Keep edits additive. Regenerate snapshots. Follow the release conflict steps in `plan.md`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- Which people can the sheet offer as recipients? Decision: people from the viewer's approved follows in `008-following-feed` whose `profile` part is open to the viewer, excluding the viewer and Kids. The server enforces the same rule on the route.
- Does `GET /api/v1/my/recommendations` mark rows as seen? Decision: no. `seen_at` stays null until a later phase adds an explicit write route. The answer returns it as stored.
- Can a person recommend to a recipient whose profile part is `only_me`? Decision: no. The server answers the same 404 status and body as an unknown handle, so a private, blocked, removed, disabled or Kid profile is not discoverable through recommendations.
- What happens when a recipient is deleted after the send? Decision: the row leaves with the recipient through `removePersonRow`. A sender deleted later leaves the recipient's rows cleared too.
- Is there a sent list screen? Decision: no. This phase only shows received recommendations and the send sheet.
<!-- /ANCHOR:questions -->

---

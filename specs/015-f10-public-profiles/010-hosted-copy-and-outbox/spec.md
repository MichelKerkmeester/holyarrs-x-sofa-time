---
title: "Feature Specification: Phase 10: Hosted copy and outbox"
description: "BLOCKED until the owner decides who runs an online service, or these phases are dropped. Specify only the home server side: preview and send an opened list over outbound calls to a stand-in, queue deletes, and serve published list reads locally with strict privacy filters."
trigger_phrases:
  - "hosted copy and outbox"
  - "public list backend"
  - "outbound publish queue"
  - "phase 10 hosted copy and outbox"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 10: Hosted copy and outbox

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
| **Phase** | 10 of 15 |
| **Predecessor** | 009-recommend-title |
| **Successor** | 011-public-lists-screen |
| **Handoff Criteria** | BLOCKED. Every Verify line passes against the stand-in service, and the phase stays blocked until the owner decides who runs the online service or drops it. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 10** of the Public profiles and following specification.

**Scope Boundary**: The local list reads need no online service. `GET /api/v1/profiles/{handle}/lists` and `GET /api/v1/profiles/{handle}/lists/{list_id}` serve people on this server from the owner's lists as they are now, through `requests.ListsOfPerson`. They need no `public_copy` row, so phase 011 can build on them. They are still built with this phase, which is blocked as a whole (shared decision 105). BLOCKED until the owner decides who runs an online service for public pages, or these phases are dropped. This phase specifies only the home server side: the `public_copy` and `public_outbox` tables, an outbound client, a preview, a publish call, a delete call, an outbox worker with retry and person delete cleanup, and local reads of published lists. The stand-in service is for tests only. No real host is named. Do not build the hosted service.

**Dependencies**:
- `specs/006-f01-watched-history/002-fork-migration-series/` for the `migrations/fork/` runner and `fork_schema_migrations`.
- `specs/015-f10-public-profiles/002-visibility-settings-api/` for `public_profiles`, `public_profile_parts`, `public_list_audiences`, `preview_hash`, `preview_at`, the feature switch and person cleanup.
- `specs/015-f10-public-profiles/006-hide-title/` for hidden titles kept out of every snapshot and for the shared `PreviewPayload`, `PreviewHash` and `CanPublish` helpers.
- `specs/009-f04-watchlist-and-lists/002-list-tables-store/`, `003-list-crud-api/` and `004-list-items-api/` for the list tables, list ownership, list routes and the validation that a `list_id` belongs to the person. The snapshot reads lists and items through `requests.ListsOfPerson` added by `specs/015-f10-public-profiles/002-visibility-settings-api/`.
- `specs/002-holyarrs-design-system/` and `specs/001-holyarrs-code-skill/` for docs and skill pointers. This phase has no screen.

**Deliverables**:
- `migrations/fork/<next>_f10_copy.sql` with `public_copy` and `public_outbox`.
- Home server routes for preview, publish, hosted copy delete and two local reads of published lists, with list and profile scope contracts owned here. The profile parts payload is built by `../012-profile-preview/`.
- Outbound client and outbox worker tested against a stand-in service.
- Person delete cleanup that clears local rows and queues a handle-carrying delete tombstone.
- Updated code skill references for outbound calls, route permissions and scopes.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
HolyArrs 1.4.26 has no saved copy of a public list and no outbox for outbound publish or delete calls. The owner has not decided who runs an online service for public pages. Nobody agreed to run one and the owner wants nothing public yet. Without a saved copy and a durable outbox, a home server cannot preview exactly what would leave, retry while offline or busy, or delete the hosted copy when a person goes private.

### Purpose
Build only the home server side of the hosted copy and outbox, tested against a stand-in service, so the phase is ready if the owner later decides who runs the service or the phase is dropped.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior

```text
ls app/backend/internal/core/database/migrations
ls app/backend/internal/profiles 2>&1 || true
rg -n "public_copy|public_outbox|hosted_client|profile-visibility/preview|profile-visibility/publish" app/backend app/frontend/src || echo none
events
main
ls: app/backend/internal/profiles: No such file or directory
none
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- BLOCKED until the owner decides who runs an online service for public pages, or these phases are dropped. This phase stays on the home server side and uses a stand-in service in tests only.
- Add the `public_copy` table as the saved local snapshot of one published profile or list and the `public_outbox` table as the durable queue for publish and delete calls.
- Preview returns the canonical preview answer for lists and profile parts opened to the same server. A list leaves the server only when both the `lists` part and that list are `everyone`. Lists at `this_server`, `followers` or `only_me`, and lists whose `lists` part is narrower, stay home and are never sent. A preview never calls the service.
- Publish requires a preview whose `preview_hash` still matches the current snapshot. Changing a list, audience, hidden title or setting never publishes anything new by itself. Taking something away goes by itself (decision 84): such a send only leaves out what was published and adds nothing.
- When a list item, favourite, score or play disappears after publishing, nothing is sent by itself. The next publish leaves it out. The preview answer carries `copies`, one entry per saved copy of the caller: `{"scope":"list"|"profile","list_id":<int>,"published_at":"<UTC>","outdated":<bool>}`. `outdated` is true when the content of the saved snapshot differs from a fresh build of the same scope, leaving out `generated_on` and `preview_hash`. The preview page of `012-profile-preview` shows it with a button to publish again. A hidden title, a narrowed audience and a deleted list still remove the copy as below.
- Send publish batches by outbound calls through `core/outbound` with one stable idempotency key and no inbound port. Retry while offline or busy with backoff and `Retry-After`.
- Queue a delete when a title in a published copy is hidden, when a list goes private, when a profile part or list audience narrows from `everyone`, when the profile goes private, when the owner switches the feature off, when a list is deleted and when a person is deleted. Keep local lists, plays and settings.
- Build first inside this phase, without a service: serve `GET /api/v1/profiles/{handle}/lists` and `GET /api/v1/profiles/{handle}/lists/{list_id}` to signed-in non-Kid people of this server from the owner's live lists. A list shows when `profiles.PartVisible` allows the `lists` part and the list audience allows the viewer, with no block either way.
- Add tests with a local stand-in service and exact request and answer messages. Name no real host.

### Out of Scope
- Running the hosted service itself - blocked until the owner decides who runs it, or these phases are dropped.
- Choosing a real host name or a default service address - no real host is named in this phase.
- Building the profile history, watched, ratings, favourites, lists and title follows part payload - owned by `012-profile-preview` and also blocked on the online service decision. Phase 010 owns the profile scope route, envelope, outbox and messages.
- The public list page, preview page, public profile page and find people screens - owned by `011-public-lists-screen`, `012-profile-preview` and `013-public-profile-and-find`, all blocked on the same decision.
- Sending `this_server`, `followers` or `only_me` lists to the hosted service - fail closed until the owner decides on follower-only encryption.
- Comments, reactions and likes - none exist in feature 10.
- "Open list" for a person on another server. The cards of the Following and Lists pages show only people of this server, so they need no hosted read.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/core/database/migrations/fork/<next>_f10_copy.sql` | Create | Add `public_copy` and `public_outbox` |
| `app/backend/internal/profiles/hosted_client.go` | Create | Add the outbound client, registration and exact messages for list and profile scope |
| `app/backend/internal/profiles/publish.go` | Create | Add preview using phase 006 `PreviewPayload`, `PreviewHash` and `CanPublish`, publish enqueue, delete enqueue and outbox worker. Calls `RemoveListState` from `store_copy.go` |
| `app/backend/internal/profiles/store_copy.go` | Create | Add all SQL for `public_copy` and `public_outbox` and extend `RemoveListState` of phase 002 |
| `app/backend/internal/profiles/store_visibility.go` | Modify | Block check and audience filter for the two local list reads |
| `app/backend/internal/profiles/routes_visibility.go` | Modify | Add preview, publish, public-copy delete and two public list read handlers, hook the private switch and clear or queue hosted deletes when a part or list audience narrows from `everyone` |
| `app/backend/internal/profiles/publish_test.go` | Create | Add stand-in tests for every privacy rule, offline, busy and batches |
| `app/backend/tools/structurecheck/allow.go` | Modify | Add `public_copy` and `public_outbox` to `tableOwner` as `profiles` |
| `app/backend/cmd/holyarrs/wiring.go` | Modify | Build the profiles hosted client and vault credential, start the worker and set the delete hook |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the five routes to the closed list |
| `app/backend/internal/accounts/scopes_profiles.go` | Modify | Add route permissions and read scope entries for the five routes |
| `app/backend/internal/core/parts/table_fork.go` | Modify | Set all five route owners to `Core` |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Clear copies and outbox rows and queue a handle tombstone |
| `app/backend/internal/accounts/delete_person.go` | Modify | Trigger the outbox drain after the delete transaction commits |
| `app/backend/internal/accounts/delete_person_test.go` | Modify | Check local rows are gone and the tombstone is queued |
| `app/backend/cmd/holyarrs/openapi.json` | Modify | Regenerate the API contract |
| `app/backend/tools/structurecheck/testdata/route-table.txt` | Modify | Regenerate the route snapshot |
| `app/backend/tools/structurecheck/testdata/json-keys.txt` | Modify | Regenerate the JSON key snapshot |
| `docs/dev/api-routes.md` | Modify | Regenerate the route docs |
| `fork/sk-code--holyarrs/references/backend-outbound.md` | Modify | Record the profiles outbound target, offline rule and idempotency key |
| `fork/sk-code--holyarrs/references/backend-routes-permissions-scopes.md` | Modify | Record the five routes and their permission, scope, part and Kid rows |
| `fork/sk-code--holyarrs/recipes/add-an-outbound-call.md` | Modify | Add the stand-in test pattern for publish batches and retries |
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
| PR-01 | "An update never makes anything public." | `TestUpdateDoesNotPublish` |
| PR-04 | "Switching off deletes the public copy." | `TestGoingPrivateDeletesHostedCopy` |
| PR-10 | "Never sent: your library, downloads, requests, server address, email and sign-in name." | `TestNeverSentFields` |
| PR-11 | "Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside." | `TestPublishUsesOutboundOnly` |
| PR-14 | "You see only what this person opened. What you have in common is worked out on your own server." | `TestPublicListReadShowsOpenedOnly` |
| PR-17 | "You see exactly what is sent, what stays home and how your page looks to others. Only then does it go public." | `TestPreviewRequiredBeforePublish` |
| PR-18 | "Nothing is public yet after this step." | `TestPreviewPublishesNothing` |

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `public_copy` and `public_outbox` exist with the exact columns and checks in `plan.md`. `profiles` owns both tables and no other feature table is named in its SQL. | `go test -tags structure ./app/backend/tools/structurecheck -run 'TestTableOwnership|TestMigrationsUnchanged'` exits 0. |
| REQ-002 | Preview returns the canonical preview answer with `preview_hash`, `preview_at`, `generated_on`, `view`, `leaves_server`, `stays_home`, `hidden_titles`, `hidden_title_count`, `never_sent`, `part_audiences` and `page_preview`, for opened `everyone` lists and, when phase 012 supplies them, profile parts. A preview writes no outbound call and no hosted copy. | `TestPreviewPublishesNothing` and `TestPreviewMatchesPublishPayload` pass. |
| REQ-003 | Publish accepts `{"scope":"list"|"profile","list_id":<int>,"preview_hash":"<hex>"}` with `list_id` 0 for profile scope. It requires a matching preview hash. Without a preview, with a changed list, part or audience, or with a stale hash, publish returns 409 `preview_required` or `preview_stale` and creates no outbox row. It answers 202 `{"state":"queued","outbox_id":<int>,"preview_hash":"<hex>"}`. A settings, list or audience update never queues publish. | `TestPreviewRequiredBeforePublish` and `TestUpdateDoesNotPublish` pass. |
| REQ-004 | Publish and delete use only `core/outbound` calls with `outbound.Begin` and `op.Finish` on the returned operation. The server opens no inbound port. Offline mode and a busy stand-in leave the row queued with the same idempotency key. | `TestPublishUsesOutboundOnly`, `TestPublishStaysQueuedWhileOffline` and `TestDeleteRetriesAfterBusy` pass. |
| REQ-005 | Going private, switching the owner feature off, narrowing any part or list audience from `everyone`, and deleting a person queue a hosted delete and remove the local public copy. Local lists, plays and settings stay. Deleting a list already removes its audience row (phase 002). This phase extends that function to remove the saved copy and queue a hosted delete in the same transaction. Person delete queues one tombstone carrying the handle and no `user_id` whenever a public copy exists or any `publish` outbox row is `queued`, `sending` or `failed`. | `TestGoingPrivateDeletesHostedCopy`, `TestNarrowingAudienceRemovesHostedCopy`, `TestDeletedListCopyIsGone`, `TestReusedListIDStartsOnlyMe`, `TestPersonDeleteAfterPartialPublishQueuesTombstone` and `TestDeletePersonClearsProfilesAndQueuesHostedDelete` pass. |
| REQ-006 | The sent payload and the local public read contain no email, sign-in name, server address, library state, download state or request field. Only lists with both the `lists` part and the list audience at `everyone` are sent. Hidden titles stay out. The delete route answers 202 `{"state":"queued","outbox_id":<int>}` when a copy is queued and 200 `{"state":"none","outbox_id":0}` when none exists. | `TestNeverSentFields`, `TestPublicListReadShowsOpenedOnly` and `TestListLeavesOnlyWhenListsPartIsEveryone` pass. |
| REQ-007 | Large list snapshots publish in batches with batch index, total count and one stable idempotency key per batch. A retry of a completed batch changes nothing on the stand-in. | `TestLargeLibraryPublishesInBatches` passes. |
| REQ-008 | All five routes have the permission, scope, part owner, Kid rule and closed plugin entry in `plan.md`. A Kid gets 404 on public reads and 403 on `/my` routes. Feature off returns 404 `feature_off`. | `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins' && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` exits 0. |
| REQ-009 | This phase is marked BLOCKED in scope, risks and open questions. No real host name and no default service address appear anywhere in the code or docs. The service address comes only from `HOLYARRS_PROFILES_URL`. | `rg -n 'HOLYARRS_PROFILES_URL' app/backend/internal/profiles/hosted_client.go | wc -l | tr -d ' '` prints a number above zero and `rg -n 'https?://' app/backend/internal/profiles/hosted_client.go app/backend/internal/profiles/publish.go | wc -l | tr -d ' '` prints `0`. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-010 | The service credential is encrypted in the vault under `links/profiles_service_installation_token` and is never logged, returned or exported. | `TestPublishRegistrationStoresTokenEncrypted` passes. |
| REQ-011 | The outbox worker leases one row at a time, records `attempts`, `last_error` and `updated_at`, backs off from 30 seconds to 15 minutes and honors `Retry-After`. A 4xx fault other than 408, 409 and 429 marks the row `failed`. | `TestOutboxBackoffAndTerminalFailure` passes. |
| REQ-012 | The code skill records the outbound target, idempotency key, stand-in test pattern and the five route rows. | `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0 and `rg -n 'HOLYARRS_PROFILES_URL' fork/sk-code--holyarrs/references/backend-outbound.md` prints a line. |
| REQ-013 | The two local list reads work with no online service: they show the live lists the viewer may see on this server, with empty cover fields when the cover title is not among the items the viewer gets (shared decision 99), answer the same 404 for unknown, private, blocked, removed and Kid owners, and write nothing. | `(go test ./app/backend/internal/profiles -run 'TestLocalListReadsNeedNoService|TestListCoverOnlyFromVisibleItems')` prints `ok`, with a hidden cover title and one added today. |
| REQ-014 | Hiding a title that is in a saved copy or an unfinished publish removes that copy and queues its hosted delete in the same transaction (shared decisions sections 6 item 16 and 17). | `(go test ./app/backend/internal/profiles -run TestHidingTitleRemovesHostedCopy)` prints `ok`. |
| REQ-015 | List answers and snapshots carry `kind`. An item outside the Library has an empty `name` and `poster_path` in list reads and snapshots, and a page fills them with `resolveListDisplay` of `009/lists-and-list-page`, as `011-public-lists-screen` does. The server builds no second lookup, and an item enters a list read or a snapshot only a day after it was added. | `(go test ./app/backend/internal/profiles -run 'TestSnapshotListHasKindAndKeys|TestLocalListReadsNeedNoService')` prints `ok`. |
| REQ-016 | When a list item, favourite, score or play disappears after publishing, nothing is sent by itself. The next publish leaves it out. The preview answer carries `copies`, one entry per saved copy of the caller: `{"scope":"list"|"profile","list_id":<int>,"published_at":"<UTC>","outdated":<bool>}`. `outdated` is true when the content of the saved snapshot differs from a fresh build of the same scope, leaving out `generated_on` and `preview_hash`. | `(go test ./app/backend/internal/profiles -run TestCopyOutdatedAfterRemoval)` prints `ok`. It removes a list item, a favourite, a score and a play, sees `outdated` true and no new outbox row, publishes again and sees the item gone from the copy and `outdated` false. |
| REQ-017 | The preview answer carries `sends`, so a queued or failed publish or delete can be shown. It holds no error text. | `(go test ./app/backend/internal/profiles -run TestPreviewShowsUnfinishedSends)` prints `ok`. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: `go test ./app/backend/internal/profiles -run 'TestPublishUsesOutboundOnly|TestPreviewRequiredBeforePublish|TestGoingPrivateDeletesHostedCopy|TestNarrowingAudienceRemovesHostedCopy|TestListLeavesOnlyWhenListsPartIsEveryone|TestDeletedListCopyIsGone|TestReusedListIDStartsOnlyMe|TestNeverSentFields|TestUpdateDoesNotPublish|TestPublishStaysQueuedWhileOffline|TestDeleteRetriesAfterBusy|TestLargeLibraryPublishesInBatches|TestDeletePersonClearsProfilesAndQueuesHostedDelete'` exits 0.
- **SC-002**: `go test ./app/backend/internal/core/database/... ./app/backend/internal/accounts/...` exits 0.
- **SC-003**: `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' && go test -tags structure ./app/backend/tools/structurecheck && go vet ./...` exits 0.
- **SC-004**: The spec states in scope, risks and open questions that this phase is blocked until the owner decides who runs the online service, or drops it, and no real host is named.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | BLOCKED until the owner decides who runs an online service for public pages, or these phases are dropped | The phase cannot ship public pages and cannot pick an address | Build and test only the home server side against a local stand-in. Keep `HOLYARRS_PROFILES_URL` empty by default and return 503 `profiles_service_unset` from publish. Name no real host. |
| Dependency | `specs/015-f10-public-profiles/002-visibility-settings-api/` exported `requests.ListsOfPerson` reader | The snapshot builder cannot read list items without cross-owner SQL | Call `requests.ListsOfPerson` added by phase 002 in a new file in `requests` only. Do not name `user_lists` or `user_list_items` in `profiles` SQL. |
| Dependency | `specs/006-f01-watched-history/002-fork-migration-series/` fork runner | The new migration does not run | Wait for feature 1 phase 0 and check `go test ./app/backend/internal/core/database/...`. Never place the files in `migrations/main`. |
| Risk | A local update publishes without an explicit action | PR-01 breach | Only `POST /api/v1/my/profile-visibility/publish` creates a publish outbox row. Visibility and list writes queue no publish. Test updates. |
| Risk | A `this_server` or `followers` list leaves the server | Privacy breach and follower encryption is still open | Snapshot builder includes only `everyone` lists. Test that other audiences stay home and appear in `stays_home`. |
| Risk | Offline mode or a busy service loses a delete | Public copy stays online after a person leaves | Durable outbox row stays queued with the same idempotency key. Person delete writes a handle tombstone with `user_id` NULL and keeps it until the delete completes. Test offline and busy retries. |
| Risk | Large lists exceed payload or memory limits | Publish fails or times out | Chunk rows into batches of at most 200 and read each answer up to 8 KiB. Test a large list and an idempotent replay. |
| Risk | The hosted service address is blocked in offline mode | Offline mode still calls the service | Call `outbound.AddHolyArrsURL` for the configured address and check `outbound.Offline()` before every call. Test with offline on. |
| Risk | Token leak | Install credential exposed | Store the token with `secrets.Vault.SetSetting(ctx, "links", "profiles_service_installation_token", tok, database.System)` and never return or log it. |
| Risk | Upstream edits conflict on a newer release | Merge stops on scopes, wiring, delete hooks, snapshots | Keep edits additive. Regenerate snapshots. Follow the release conflict steps in `plan.md`. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
- BLOCKED: Who runs the online service for public lists and public profiles? No owner decision exists. Until the owner decides to run or appoint an operator, this phase and `011-public-lists-screen`, `012-profile-preview` and `013-public-profile-and-find` stay blocked, or the owner drops them.
- BLOCKED: What is the service address and who holds its deployment credentials? Decision: the code reads `HOLYARRS_PROFILES_URL` only, with no default and no real host named. Tests use a local stand-in.
- BLOCKED: What retention, deletion and abuse-report policy does the service keep? Decision: the home server sends delete on go private, feature off and person delete, and retries until the service answers 204 or 404. The policy waits on the operator.
- What happens to follower-only lists? Decision: they stay home and are never sent. The hosted service receives `everyone` lists only until the owner decides on follower-only encryption.
- Does a person delete send one delete per list or one delete for the handle? Decision: one delete-all call for the handle from a tombstone row with `user_id` NULL, so no local person id stays behind and one retry covers every copy.
- Does `GET /api/v1/profiles/{handle}/lists` fetch from the hosted service? Decision: no. It reads the owner's live lists through `requests.ListsOfPerson` and never `public_copy`, so a narrowed list never shows an old copy and the home server makes no read call.
- Which reader gives the name and poster of an item outside the Library? Decision: the resolver of `009/lists-and-list-page`, `resolveListDisplay`, on the page that shows the list, as `011-public-lists-screen` does. The snapshot holds the keys and leaves `name` and `poster_path` empty.
<!-- /ANCHOR:questions -->

---

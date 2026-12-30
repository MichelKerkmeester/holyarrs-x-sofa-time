---
title: "Feature Specification: Public list page and preview shell"
description: "A signed-in person can open a public list, download a title or save a copy to their own lists. The preview page shows opened lists before publishing or deleting the hosted copy. The phase is blocked until the owner decides who runs an online profiles service or drops this phase."
trigger_phrases:
  - "public lists screen"
  - "public list page"
  - "preview shell public lists"
  - "phase 11 public lists screen"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Public list page and preview shell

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
| **Phase** | 11 of 15 |
| **Predecessor** | 010-hosted-copy-and-outbox |
| **Successor** | 012-profile-preview |
| **Handoff Criteria** | Every Verify line in `tasks.md` passes, the `profiles` browser project and phone audit pass, the design system check and skill citation checker pass, the `POST /api/v1/my/lists/copy` route tests pass, and no table or migration changes in this phase. |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 11** of the Public profiles and following specification.

**Scope Boundary**: Adds the public list page, the preview page shell for opened lists, the settings entry points that call the preview, publish and delete routes from phase 010, and the English words, browser tests and docs for those screens. It also builds `POST /api/v1/my/lists/copy` in the `requests` package that owns the list tables, as shared decisions section 6 item 20 requires. It adds one table, `public_list_saves`. This phase is blocked as a whole (shared decision 105). The public list page, the copy route, the saved count and the preview shell's read of phase 006 data need no online service, but they are built with the phase. The hosted part is blocked until the owner decides who runs an online profiles service or drops this phase. While blocked, the spec covers only the home server side and a stand-in service for tests, with no real host named.

**Dependencies**:
- `specs/015-f10-public-profiles/010-hosted-copy-and-outbox` owns the `public_copy` and `public_outbox` tables, the hosted client, the preview, publish and delete routes, and the public list read routes.
- `specs/015-f10-public-profiles/003-visibility-settings-screen` creates `lib/profiles/index.ts`, `visibility.svelte.ts`, `api.ts`, `types.ts`, `messages/en/profiles.json`, the settings screen and the `profiles` Playwright project.
- `specs/015-f10-public-profiles/004-same-server-profiles` adds the `/profiles/[handle]` page and `ProfileHeader.svelte` that this page links back to.
- `specs/009-f04-watchlist-and-lists/003-list-crud-api` and `004-list-items-api` own the list tables and list item store in the `requests` package. This phase builds `POST /api/v1/my/lists/copy` in that package, with the request and answer fields in `plan.md` and shared decisions section 6 item 20. It reads the source list through `requests.ListsOfPerson` added by `specs/015-f10-public-profiles/002-visibility-settings-api`.
- `specs/002-holyarrs-design-system` owns the design system folder path and its check script.
- `specs/001-holyarrs-code-skill` and `fork/sk-code--holyarrs` own the frontend references updated here.
- `specs/context/decisions/shared-decisions.md` section 3 and section 5 set the Kid, scope, part, migration and privacy rules.

**Deliverables**:
- New `PublicList.svelte`, `PreviewLeaves.svelte` and route pages for a public list and the preview shell.
- New `requests` handler and store file for `POST /api/v1/my/lists/copy`, `accounts/scopes_list_copy.go`, a row in `core/parts/table_fork.go` and a profiles public-list guard helper.
- Updated `api.ts`, `types.ts`, `visibility.svelte.ts`, `index.ts`, `structure-graph.ts` and `messages/en/profiles.json` in `lib/profiles`.
- Updated settings page with links to the preview page and the delete public copy action.
- New `app/tests/profiles/public-list.spec.ts`, updated `phone-audit.spec.ts`, design system page docs and screenshots, and skill references.
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
Phase 010 sends an opened list to a stand-in hosted service and stores its snapshot and outbox rows. A signed-in person has no page to open that list, download a title or save a copy to their own lists. The visibility settings page also has no way to see opened lists before publishing or deleting the hosted copy. This phase is blocked until the owner decides who runs an online profiles service or drops this phase. The build covers only the home server side and a stand-in service for tests.

### Purpose
Show one opened public list with local download and copy actions, and show opened and closed lists on the preview shell before a person publishes or deletes the hosted copy.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
ls app/frontend/src/lib/profiles app/frontend/src/routes/profiles app/frontend/src/routes/settings/profile-visibility app/frontend/src/lib/core/i18n/messages/en/profiles.json 2>&1
ls: app/frontend/src/lib/core/i18n/messages/en/profiles.json: No such file or directory
ls: app/frontend/src/lib/profiles: No such file or directory
ls: app/frontend/src/routes/profiles: No such file or directory
ls: app/frontend/src/routes/settings/profile-visibility: No such file or directory
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- Blocked note: This phase is blocked as a whole (shared decision 105). The public list page, the copy route, the saved count and the preview shell's read of phase 006 data need no online service, but they are built with the phase. The hosted part waits until the owner decides who runs an online profiles service or drops it. The work below covers only the home server side, a stand-in service in tests and no real host.
- Add the public list page at `/profiles/[handle]/lists/[list_id]` that reads the local read route from phase 010 with its exact `{list:{...}}` answer fields, shows the list and its titles, marks titles already on this server with a local check, and links back to the maker profile.
- Add Download and Save to my lists actions on the public list page. Download uses the existing add or ask dialogs for the signed-in person. Save a copy calls `POST /api/v1/my/lists/copy`, built in this phase in the `requests` package.
- Add the preview page shell at `/settings/profile-visibility/preview` that uses the canonical preview answer from phase 010, lists opened and closed lists, shows which ones leave the server, queues publish with `scope`, `list_id` and `preview_hash`, and queues deletion of the hosted copy from the settings page.
- Add the settings page links to the preview page and the delete public copy action, the English keys in `messages/en/profiles.json`, the browser tests, phone audit entries, design system page docs and skill references.
- The list page draws `s-plist`: the backdrop of the list cover, the name, the owner's picture and name, a chip "Public" (or "This server"), "{n} titles · saved by {m} people", "Save to my lists", "Following {name}" with a tick or "Follow" (a three-dot button on a phone), the line "{n} on your server, {m} are not", and rows with poster, name, "Movie · {year}" or "Show · {n} seasons" and "On your server" or "Download". The page is opened from the profile, the Following page and the Lists pages.
- Count who saved a list: a new table `public_list_saves` written by the copy route, and "saved by {n} people" on this page and on the profile's list rows.

### Out of Scope
- Running or choosing an online profiles service - blocked until the owner decides who runs it or drops phases 010 to 013. While blocked, tests use a stand-in service only and no real host is named.
- Preview of profile parts other than lists - owned by `specs/015-f10-public-profiles/012-profile-preview`.
- Public list publish and delete transport, outbox retry, hosted client and credential - owned by `specs/015-f10-public-profiles/010-hosted-copy-and-outbox`.
- List tables, list items and list item download logic - owned by feature 4. This phase builds the copy route in the same `requests` package and calls feature 4 routes for the rest.
- Public profile read, Find people and local overlap ranking - owned by `specs/015-f10-public-profiles/013-public-profile-and-find`.
- Comments, reactions and like counts - the concept forbids them.

### Files to Change

| File Path | Change Type | Description |
|-----------|-------------|-------------|
| `app/backend/internal/requests/routes_list_copy.go` | Create | `POST /api/v1/my/lists/copy` handler, strict body and 201 answer |
| `app/backend/internal/requests/store_list_copy.go` | Create | One-transaction copy of list name and item keys without owner, sharing or import tags |
| `app/backend/internal/requests/routes_list_copy_test.go` | Create | Tests for copy, non-public source 404, Kid filtered items and no maker overlap data |
| `app/backend/internal/profiles/public_copy_guard.go` | Create | Exported public-list visibility check used by the copy route |
| `app/backend/internal/accounts/scopes_list_copy.go` | Create | Permission and write scope for the copy route |
| `app/backend/internal/accounts/plugin_scopes.json` | Modify | Add the copy route to the closed list |
| `app/backend/internal/core/parts/table_fork.go` | Modify | `Media` part owner for the copy route |
| `app/backend/cmd/holyarrs/router.go` | Modify | Register the list copy handler with the public-list visibility callback |
| `app/frontend/src/lib/profiles/PublicList.svelte` | Create | Public list page part |
| `app/frontend/src/lib/profiles/PreviewLeaves.svelte` | Create | Preview leaves and stays list part |
| `app/frontend/src/lib/profiles/api.ts` | Modify | Add preview, publish, delete copy, public list and copy list calls |
| `app/frontend/src/lib/profiles/types.ts` | Modify | Add preview and public list types |
| `app/frontend/src/lib/profiles/visibility.svelte.ts` | Modify | Add preview and public list state and actions |
| `app/frontend/src/lib/profiles/index.ts` | Modify | Export the new parts and actions |
| `app/frontend/src/routes/profiles/[handle]/lists/[list_id]/+page.svelte` | Create | Public list route page |
| `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` | Create | Preview shell route page |
| `app/frontend/src/routes/settings/profile-visibility/+page.svelte` | Modify | Add preview link and delete public copy action |
| `app/frontend/src/structure-graph.ts` | Modify | Map public list and preview routes to the profiles module |
| `app/frontend/src/lib/core/i18n/messages/en/profiles.json` | Modify | Add public list and preview shell words |
| `app/tests/whole-app/phone-audit.spec.ts` | Modify | Add preview page and list route entry |
| `app/tests/profiles/public-list.spec.ts` | Create | Browser tests for list page, preview shell and privacy rules |
| `design-system/pages/profiles/[handle]/lists/[list_id]/README.md` | Create | New folder and page doc for the public list page |
| `design-system/pages/profiles/[handle]/lists/[list_id]/screenshots/` | Create | Capture the four desktop and phone screenshots |
| `design-system/pages/settings/profile-visibility/preview/README.md` | Create | New folder and page doc for the preview shell |
| `design-system/pages/settings/profile-visibility/preview/screenshots/` | Create | Capture the four desktop and phone screenshots |
| `design-system/pages/settings/profile-visibility/README.md` | Modify | Record the preview link and delete copy action |
| `design-system/pages/settings/profile-visibility/screenshots/` | Modify | Capture desktop and phone screenshots |
| `design-system/pages/pages.json` | Modify | Register the new page entries |
| `design-system/pictures.json` | Modify | Register the new screenshots |
| `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md` | Modify | Add the public list and preview shell recipe |
| `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md` | Modify | Add the two guarded routes |
| `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md` | Modify | Add the profiles browser test notes |
| `app/backend/internal/core/parts/table_screens.go` | Modify | Screen owner row for `/profiles/[handle]/lists/[list_id]` and `/settings/profile-visibility/preview` as `Core` |
| `app/backend/internal/core/database/migrations/fork/<next>_f10_list_saves.sql` | Create | Table `public_list_saves` |
| `app/backend/internal/accounts/store_delete_person.go` | Modify | Delete a person's save rows |
| `app/backend/tools/structurecheck/allow.go` | Modify | Table owner `requests` |
| `app/backend/internal/requests/routes_my_lists.go` | Modify | Delete the save rows with a deleted list |
| `app/backend/internal/requests/store_lists_import.go` | Modify | `DeleteListsByImport` deletes the save rows too |
| `app/backend/internal/ai/mcpkeys/testdata/route-groups.txt` | Modify | One line with the group of each new route |
| `app/backend/internal/ai/mcpkeys/groups.go` | Modify | `overrides` lines for the routes the path rules would group wrongly |
| `fork/holyarrs-cli/route-places.txt` | Modify | Place of each new route (shared decision 122) |
| `fork/sk-cli--holyarrs/references/commands.md` | Modify | Reference for the new routes |
| `fork/holyarrs-cli/features_test.go` | Modify | A case for each new route |
| `fork/holyarrs-cli/group.go` | Modify | Group override, when `groups.go` gets one |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS
REQ ids run in one sequence across the P0 and P1 tables. A new requirement takes the highest REQ id plus one. validate.sh does not link ids between files.

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-001 | `PublicList.svelte` loads one opened list from `GET /api/v1/profiles/{handle}/lists/{list_id}` and reads phase 010's `{list:{handle,list_id,name,cover_kind,cover_tmdb_id,cover_ref,published_at,items:[{kind,tmdb_id,ref,name,poster_path,position,title_id,on_server}]}}` answer with no paging query. It shows the list name, maker handle, published day and titles. Each title shows its `poster_path`, name and kind, plus "On your server" from `on_server` or a Download button, whose input is the `DownloadTitle` of `009/watchlist-ui-and-download` built from the item's `kind`, `tmdb_id`, `ref`, `title_id` and `name`. The page follows the rule of the `010` list read (shared decisions section 6 item 19): a list shows when the maker's `lists` part and that list's audience allow the viewer, so a This server list shows to a signed-in adult here. A Kid viewer, a private or blocked maker and a list the viewer may not see get 404 and a plain not found state. A `watchlist` list shows the message key, and an item outside the Library shows its name and poster through `resolveListDisplay`. | `(rg -n 'public list page shows opened items and local on-server tags' app/tests/profiles/public-list.spec.ts)` prints one line and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-002 | Each Download button goes through `ListDownload.one(item)` from `#lib/requests/index.ts`, which opens the existing add or ask dialog, and never starts a download by itself. Save to my lists calls the `POST /api/v1/my/lists/copy` route built in this phase, in the `requests` package, with strict body `{"source_handle":"<handle>","source_list_id":<int>}`, plus an optional `name` for a Watchlist source, and reads 201 `{"list_id":<int>,"name":"<text>"}`. The route needs `NeedSignedIn`, write scope, `Media` part owner and a plugin closed entry. It applies exactly the rule of the `010` list read and copies only the items that read returns, so a hidden title is never copied, and returns the same 404 for unknown, private, blocked, removed, disabled and Kid targets. It copies only the list name and those item keys in one transaction without owner, sharing or `import_run_id` tags, filters copied items by the caller's Kid limit, and never copies overlap counts. The button shows Saved after success and a plain error after failure. | `(rg -n 'download a title from a public list|save a copy to my lists sends no local overlap counts' app/tests/profiles/public-list.spec.ts)` prints two lines and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-003 | The preview page at `/settings/profile-visibility/preview` reads phase 010's canonical preview answer (`preview_hash`, `preview_at`, `generated_on`, `view`, `leaves_server`, `stays_home`, `hidden_titles`, `hidden_title_count`, `never_sent`, `part_audiences`, `page_preview`) and shows each list with its audience and whether it leaves the server or stays home. Publish sends `POST /api/v1/my/profile-visibility/publish` with `{"scope":"list","list_id":<int>,"preview_hash":"<hex>"}` and reads 202 `{"state":"queued","outbox_id":<int>,"preview_hash":"<hex>"}`. Delete public copy sends `DELETE /api/v1/my/profile-visibility/public-copy` and reads 202 `{"state":"queued","outbox_id":<int>}` or 200 `{"state":"none","outbox_id":0}`. The page shows queued or failed state from the answer and a plain 409 message when the preview is stale. | `(rg -n 'preview shell lists opened and closed lists|publish sends the preview hash and shows queued' app/tests/profiles/public-list.spec.ts)` prints two lines and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-004 | The visibility settings page adds a Check what leaves your server link to the preview page and a Delete public copy action. Delete asks first and calls `DELETE /api/v1/my/profile-visibility/public-copy`. The local data stays and the screen returns to the private state after success. | `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and covers the settings preview link and delete copy action. |
| REQ-005 | Privacy rule PR-04 "Switching off deletes the public copy." Test: `delete hosted copy queues deletion and keeps local data` in `app/tests/profiles/public-list.spec.ts` asserts the delete call and that local list data stays. | `(rg -n 'delete hosted copy queues deletion and keeps local data' app/tests/profiles/public-list.spec.ts)` prints one line and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-006 | Privacy rule PR-07 "Nobody can find you, and none of your data leaves your server." Test: `public list page makes no outbound request` in `app/tests/profiles/public-list.spec.ts` asserts every browser request stays on the local app address and a private profile shows the not found state. | `(rg -n 'public list page makes no outbound request|private profile shows not found' app/tests/profiles/public-list.spec.ts)` prints two lines and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-007 | Privacy rule PR-10 "Never sent: your library, downloads, requests, server address, email and sign-in name." Test: `public list never renders never-sent fields` in `app/tests/profiles/public-list.spec.ts` uses a fixture without those fields and asserts the page never shows or sends them. | `(rg -n 'public list never renders never-sent fields' app/tests/profiles/public-list.spec.ts)` prints one line and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-008 | Privacy rule PR-11 "Your server sends only the parts you opened. It makes the connection itself, so it never has to be reachable from outside." Test: `preview shell shows only opened lists in leaves server` in `app/tests/profiles/public-list.spec.ts` asserts only lists with audience Everyone appear under Leaves your server and closed lists stay under Stays home. | `(rg -n 'preview shell shows only opened lists in leaves server' app/tests/profiles/public-list.spec.ts)` prints one line and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-009 | Privacy rule PR-16 "The maker of the list doesn’t see that." Test: `save a copy to my lists sends no local overlap counts` in `app/tests/profiles/public-list.spec.ts` asserts the copy request body has only `source_handle` and `source_list_id`, plus `name` for a Watchlist source, and no on-server counts. | `(rg -n 'save a copy to my lists sends no local overlap counts' app/tests/profiles/public-list.spec.ts)` prints one line and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-010 | Privacy rule PR-19 "There are no comments, reactions or like counts, because someone would have to moderate them." Test: `public list has no comments reactions or likes` in `app/tests/profiles/public-list.spec.ts` asserts no comment, reaction or like field or control exists. | `(rg -n 'public list has no comments reactions or likes' app/tests/profiles/public-list.spec.ts)` prints one line and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0. |
| REQ-021 | Mockups approved. No screen of this phase is built before the owner approved the newest version of its mockups, and the approved mockup is the picture that counts (shared decision 132). | `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| REQ-011 | Every new visible word sits in `messages/en/profiles.json`, and no new key or value uses a word on the app banned list. | `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`. |
| REQ-012 | Both screens work in light and dark, on desktop and phone, and in right to left layout. The phone audit lists the preview page and leaves the dynamic public list route out with a reason. | `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0 and `(rg -n '/settings/profile-visibility/preview|/profiles/\\[handle\\]/lists/\\[list_id\\]' app/tests/whole-app/phone-audit.spec.ts)` prints two lines. |
| REQ-013 | The design system page docs, screenshots and registries describe the public list page and preview shell. The code skill recipe and references record the routes, copy call and test rule. | `(node design-system/scripts/check.mjs)` exits 0 and `node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0. |
| REQ-014 | This phase adds exactly one backend route, `POST /api/v1/my/lists/copy`, in the `requests` package, and one table, `public_list_saves`. Every other route it calls is owned by phase 010 or feature 4. The copy route is in the plugin closed list and runs `TestEveryRouteMappedOrClosedForPlugins`. | `(go test ./app/backend/internal/requests -run TestCopyPublicList && go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok` twice. |
| REQ-015 | The frontend check, lint, unit tests and build pass after all changes. | `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build)` exits 0. |
| REQ-016 | Every new page has a screen owner row: `/profiles/[handle]/lists/[list_id]` and `/settings/profile-visibility/preview` as `Core` in `core/parts/table_screens.go`. | `(go test ./app/backend/internal/core/parts)` prints `ok`. |
| REQ-017 | `public_list_saves(owner_user_id, list_id, user_id, saved_at)` with primary key `(owner_user_id, list_id, user_id)`, owned by `requests`, gets one row per person who saved. Deleting the list, also by an import Undo through `DeleteListsByImport`, or a person removes the rows in the same transaction. The count is shown, never the names. | `(go test ./app/backend/internal/requests -run TestListSaveCount && go test ./app/backend/internal/accounts -run TestDeletePerson)` prints `ok`. |
| REQ-018 | The page shows every text and control of `s-plist`, desktop and phone. | `(npm --prefix app/frontend run e2e -- --project=profiles)` passes with the case `public list page matches the picture`. |
| REQ-019 | A copy holds only what the list read returns. A hidden title stays out, and a This server list can be copied by a signed-in adult on this server. A copied Watchlist gets the sent name or `Watchlist`. | `(go test ./app/backend/internal/requests -run 'TestCopyPublicList')` prints `ok` with the hidden title, This server and Watchlist cases. |
| REQ-020 | The list page has the states of "List Page States and Words" in `plan.md`, and one press of "Save to my lists" makes one copy. | `public-list.spec.ts` cases `save once` and `own list has no save` pass. |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: A signed-in person opens `/profiles/[handle]/lists/[list_id]` and sees the opened list, its titles, local On your server tags, Download actions and Save to my lists.
- **SC-002**: A signed-in person opens `/settings/profile-visibility/preview` and sees each list as Leaves your server or Stays home before publish or delete.
- **SC-003**: Publish sends the preview hash, Delete public copy queues deletion and the separate local list data stays.
- **SC-004**: Every privacy test named in REQ-005 to REQ-010 exists in `public-list.spec.ts` and the `profiles` browser project passes.
- **SC-005**: The frontend check, lint, unit tests, build, phone audit, design system check, skill citation checker and copy route tests pass.
- **SC-006**: The owner has decided who runs an online profiles service or dropped this phase. Until then no real host is named and no live service is called.
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|------|------|--------|------------|
| Dependency | Blocked: the owner must decide who runs an online profiles service or drop this phase | High | Build only the home server side against a stand-in service in tests, name no real host, and record the decision in `questions.md`. |
| Dependency | `specs/015-f10-public-profiles/010-hosted-copy-and-outbox` routes and answer fields | High | Consume its exact request and answer fields in `plan.md`, add no route here, and fail with a plain message when the preview or copy answer is missing. |
| Dependency | `specs/009-f04-watchlist-and-lists/003-list-crud-api` and `004-list-items-api` list tables and Kid filter | High | Build `POST /api/v1/my/lists/copy` in the `requests` package in this phase. Send only `source_handle` and `source_list_id`, answer the same 404 for non-public sources and keep the button disabled while busy. |
| Risk | The preview page shows a stale preview hash if a list changes after preview | High | Send `preview_hash` on publish, show a plain 409 message when it is stale, and ask the person to preview again. |
| Risk | The maker sees local overlap counts or history | High | Compute On your server tags and counts only in the browser response and never include them in copy or publish requests. Test PR-16. |
| Risk | A Kid viewer opens a public list | Med | The backend returns 404 from the route table. The page shows the same not found state as an unknown handle and hides the route from a Kid account. |
| Risk | Upstream edits to `structure-graph.ts`, `messages/en/profiles.json`, `phone-audit.spec.ts` and `settings/profile-visibility/+page.svelte` conflict on a newer release | Med | Keep edits small and additive, resolve the rebase by hand, keep new parts in `lib/profiles`, and rerun the frontend checks and profiles browser project. |
| Risk | The web build fails when the folder path contains a space | Med | Build and test from a clone on a path without spaces per `specs/context/decisions/review-notes.md` lines 9 and 10. |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- The research and the plan stand in `specs/015-f10-public-profiles/context/online-service.md`. It lists five ways and recommends signed files instead of a service. This phase stays blocked until the owner chooses (shared decision 105).
- Who runs the online profiles service, what it keeps and how data is deleted there? Decision: not answered. This phase is blocked until the owner decides or drops phases 010 to 013. While blocked the build covers only the home server side and tests use a stand-in service with no real host.
- What is the exact copy route contract? Decision: this phase builds `POST /api/v1/my/lists/copy` in the `requests` package with strict body `{"source_handle":"<handle>","source_list_id":<int>}` and 201 answer `{"list_id":<int>,"name":"<text>"}` as written in `plan.md`. No other field names apply.
- Does a follower-only list appear under Leaves your server? Decision: no while follower-only encryption is deferred. It stays under Stays home and is not sent to the stand-in service, following the fail-closed rule in the research.
- Which Playwright config hosts the `profiles` project? Decision: phase 003 adds `{ name: 'profiles', testMatch: '**/profiles/*.spec.ts' }` in `app/frontend/playwright.config.ts`. This phase only adds the spec file.
<!-- /ANCHOR:questions -->

---

---
title: "Tasks: Phase 11: public-lists-screen"
description: "Ordered tasks for the public list page and preview shell, with a file path and a Verify command with expected output on every task. The phase is blocked until the owner decides on an online service and tests use a stand-in service only."
trigger_phrases:
  - "public lists screen tasks"
  - "public list page tasks"
  - "preview shell public lists tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 11: public-lists-screen

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| P | Parallelizable, written in brackets in task lines |
| B | Blocked, written in brackets in task lines |

**Task Format**: `T### Description (file path). Verify: <command> prints <expected output>`. `spec.md` declares no Watch Set, so tasks carry no verification fingerprint.

`P` is `app/frontend/src/lib/profiles`. `S` is `fork/sk-code--holyarrs`. `D` is `design-system`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T034 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the phase 010 backend hosted copy files and routes exist (`app/backend/internal/profiles/hosted_client.go`). Verify: `ls app/backend/internal/profiles/hosted_client.go app/backend/internal/profiles/store_copy.go app/backend/internal/profiles/routes_visibility.go` prints all three paths.
- [ ] T002 Confirm the phase 003 frontend module base and `profiles` Playwright project exist (`app/frontend/playwright.config.ts`). Verify: `rg -n "name: 'profiles'|testMatch: '\*\*/profiles/\*\.spec\.ts'" app/frontend/playwright.config.ts` prints one matching line.
- [ ] T003 Confirm the owner has chosen the online service from the plan or dropped this phase (`specs/015-f10-public-profiles/context/online-service.md`, shared decision 105). Verify: `rg -n '^1(0[6-9]|[1-9][0-9])\..*[Oo]nline service' specs/context/decisions/shared-decisions.md` prints the decision that records the choice. Without the choice only the parts that are not blocked are built.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Add preview and public list types to the profiles module (`app/frontend/src/lib/profiles/types.ts`). Verify: `rg -n "interface PreviewList|interface PreviewAnswer|interface PublicListPage|interface PublicListItem|interface CopyListAnswer" app/frontend/src/lib/profiles/types.ts` prints five lines.
- [ ] T005 Add preview, publish, delete, public list and copy list API calls (`app/frontend/src/lib/profiles/api.ts`). Verify: `rg -n "profile-visibility/preview|profile-visibility/publish|profile-visibility/public-copy|/profiles/|/my/lists/copy" app/frontend/src/lib/profiles/api.ts` prints at least five lines.
- [ ] T006 Add preview and public list state and actions (`app/frontend/src/lib/profiles/visibility.svelte.ts`). Verify: `rg -n "loadPreview|publishPreview|deletePublicCopy|loadPublicList|copyPublicList" app/frontend/src/lib/profiles/visibility.svelte.ts` prints at least five lines.
- [ ] T007 Create the public list part with header, local On your server tags, Download and Save to my lists actions and not found state using phase 010's `{list:{...}}` answer fields and no paging query, the Watchlist message key and `resolveListDisplay` for items outside the Library (`app/frontend/src/lib/profiles/PublicList.svelte`). Verify: `rg -n "poster_path|resolveListDisplay|ListDownload|actionFor|copyPublicList|EmptyState" app/frontend/src/lib/profiles/PublicList.svelte` prints at least five lines.
- [ ] T008 Create the preview leaves and stays part from phase 010's canonical `preview` answer with audience label, item count and open list link (`app/frontend/src/lib/profiles/PreviewLeaves.svelte`). Verify: `rg -n "preview|leaves_server|stays_home|profiles.preview.leaves|profiles.preview.stays|list_id" app/frontend/src/lib/profiles/PreviewLeaves.svelte` prints at least four lines.
- [ ] T009 Create the public list route page that reads handle and list id from the address (`app/frontend/src/routes/profiles/[handle]/lists/[list_id]/+page.svelte`). Verify: `rg -n "PublicList|page.params.handle|page.params.list_id" 'app/frontend/src/routes/profiles/[handle]/lists/[list_id]/+page.svelte'` prints at least three lines.
- [ ] T010 Create the preview route page with Publish and Delete public copy buttons and stale preview message (`app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte`). Verify: `rg -n "PreviewLeaves|publishPreview|deletePublicCopy|preview_hash|LoadError|EmptyState" app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` prints at least five lines.
- [ ] T011 Add the preview link and Delete public copy action to the visibility settings page (`app/frontend/src/routes/settings/profile-visibility/+page.svelte`). Verify: `rg -n "profile-visibility/preview|deletePublicCopy|profiles.settings.deletePublicCopy" app/frontend/src/routes/settings/profile-visibility/+page.svelte` prints at least three lines.
- [ ] T012 Export the new parts, types and actions from the profiles module (`app/frontend/src/lib/profiles/index.ts`). Verify: `rg -n "PublicList|PreviewLeaves|loadPreview|copyPublicList|PreviewAnswer|PublicListPage" app/frontend/src/lib/profiles/index.ts` prints at least five lines.
- [ ] T013 Map the public list and preview routes to the profiles module (`app/frontend/src/structure-graph.ts`). Verify: `rg -n "profiles: 10|routes\\\\/profiles|profile-visibility" app/frontend/src/structure-graph.ts` prints at least two lines.
- [ ] T014 Add the English public list and preview shell keys to the profiles message file (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -n "profiles\\.publicList\\.|profiles\\.preview\\.|profiles\\.settings\\.previewLink|profiles\\.settings\\.deletePublicCopy" app/frontend/src/lib/core/i18n/messages/en/profiles.json` prints at least ten lines.
- [ ] T015 Add the preview page to the audited pages and the dynamic public list route to the not audited list (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "/settings/profile-visibility/preview|/profiles/\\[handle\\]/lists/\\[list_id\\]" app/tests/whole-app/phone-audit.spec.ts` prints two lines.
- [ ] T016 Create browser tests for the list page, preview shell, settings actions and privacy rules (`app/tests/profiles/public-list.spec.ts`). Verify: `rg -n "public list page shows opened items|download a title from a public list|save a copy to my lists sends no local overlap counts|preview shell lists opened and closed lists|delete hosted copy queues deletion and keeps local data|public list page makes no outbound request|public list never renders never-sent fields|preview shell shows only opened lists in leaves server|public list has no comments reactions or likes" app/tests/profiles/public-list.spec.ts` prints at least nine lines.
- [ ] T017 Create the design system folders, pictures and `pages.json` entries of the two new pages as topic 002 describes, update the settings page, and update the code skill recipe and references for the public list page and preview shell (`design-system/pages`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/frontend/routes-and-guards.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T025 Add `POST /api/v1/my/lists/copy` in the `requests` package with strict body and optional Watchlist `name`, the `010` list read rule for source and items, tests for a hidden title and a This server list, one-transaction copy, Kid item filtering, plugin closed entry and tests (`app/backend/internal/requests/routes_list_copy.go`, `app/backend/internal/requests/store_list_copy.go`, `app/backend/internal/requests/routes_list_copy_test.go`, `app/backend/internal/profiles/public_copy_guard.go`, `app/backend/internal/accounts/scopes_list_copy.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/internal/core/parts/table_fork.go`, `app/backend/cmd/holyarrs/router.go`). Verify: `(go test ./app/backend/internal/requests -run 'TestCopyPublicList')` prints `ok` and `(go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins')` prints `ok`.
- [ ] T026 Add the screen owner row for `/profiles/[handle]/lists/[list_id]` and `/settings/profile-visibility/preview` (`app/backend/internal/core/parts/table_screens.go`). Verify: `(go test ./app/backend/internal/core/parts)` prints `ok`.
- [ ] T027 Add the save count table, its write in the copy route, its cleanup on person delete and on both list delete paths, and the "saved by" texts (`app/backend/internal/requests/routes_my_lists.go`, `app/backend/internal/requests/store_lists_import.go`, `app/backend/internal/core/database/migrations/fork/<next>_f10_list_saves.sql`, `app/backend/internal/requests/store_list_copy.go`, `app/backend/internal/accounts/store_delete_person.go`, `app/backend/tools/structurecheck/allow.go`). Verify: `(go test ./app/backend/internal/requests -run TestListSaveCount)` prints `ok`.
- [ ] T028 Add every text and control of `s-plist` with its browser case (`app/frontend/src/lib/profiles/PublicList.svelte`, `app/tests/profiles/public-list.spec.ts`). Verify: `(rg -c 'public list page matches the picture' app/tests/profiles/public-list.spec.ts)` prints `1`.
- [ ] T029 Add the states of the list page from `plan.md` with the browser cases `save once` and `own list has no save` (`app/frontend/src/lib/profiles/PublicList.svelte`, `app/tests/profiles/public-list.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T030 Give each new route its AI key group as `plan.md` says, with the `overrides` lines, and write its summary and answers in `openapi.json` (`app/backend/internal/ai/mcpkeys/testdata/route-groups.txt`, `app/backend/internal/ai/mcpkeys/groups.go`). Verify: `(go test ./app/backend/internal/ai/mcpkeys -run TestEveryRouteHasAGroup)` prints `ok`, after one run with `-update` whose new lines match the plan.
- [ ] T031 Give every new server message of this phase its key: run the script when the check fails and review the diff (`app/frontend/src/lib/core/i18n/messages/en/server-lines.json`). Verify: `(cd app/frontend && node scripts/server-words.mjs --check)` exits 0.
- [ ] T033 Bring `holyarrs-cli` and its skill up to date for the routes of this phase, as topic 005 defines (shared decisions 117 and 122): give each route its place in `route-places.txt` (a new line when its module is not listed yet), name it in the reference and add a test that reaches it through `api`. It is not used often, so it gets no short command. Copy each override this phase adds to `groups.go` into `fork/holyarrs-cli/group.go`. (`fork/holyarrs-cli/route-places.txt`, `fork/sk-cli--holyarrs/references/commands.md`, `fork/holyarrs-cli/features_test.go`). Verify: `bash fork/holyarrs-cli/check-release.sh` exits 0 and `rg -c 'my/lists/copy' fork/sk-cli--holyarrs/references/commands.md` prints a number above 0.
- [ ] T036 CLI for the changed answer (shared decision 136): the list rows of GET /api/v1/profiles/{handle} gains the saved count. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/features_test.go`). Verify: `rg -n 'saved' fork/holyarrs-cli/features_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T018 Run frontend check, lint and unit tests (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test)` exits 0.
- [ ] T019 Run the web build and word check (`app/frontend`). Verify: `(npm --prefix app/frontend run build)` exits 0 and prints `word check: clean`.
- [ ] T020 Run the profiles browser project (`app/tests/profiles/public-list.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and prints `public list page shows opened items and local on-server tags`.
- [ ] T021 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T032 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T022 Run the design system check and citation checker (`fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T023 Confirm this phase adds only the save count migration and no main migration (`app/backend`). Verify: `(git status --porcelain -- app/backend/internal/core/database/migrations | rg -v "_f10_list_saves.sql" | wc -l | tr -d " ")` prints `0`.
- [ ] T024 Run the spec validator and template text check (`specs/015-f10-public-profiles/011-public-lists-screen/spec.md`). Verify: `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/015-f10-public-profiles/011-public-lists-screen --strict` prints `RESULT: PASSED`.
- [ ] T035 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and `(node design-system/scripts/check.mjs)` exits 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../010-hosted-copy-and-outbox/`
- **Successor**: `../012-profile-preview/`
- **Shared decisions**: `../../context/decisions/shared-decisions.md`
- **Review notes**: `../../context/decisions/review-notes.md`
- **Design system**: `specs/002-holyarrs-design-system/`
- **Code skill**: `specs/001-holyarrs-code-skill/`
<!-- /ANCHOR:cross-refs -->

---

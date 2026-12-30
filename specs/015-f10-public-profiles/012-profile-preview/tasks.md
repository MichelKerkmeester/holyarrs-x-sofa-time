---
title: "Tasks: Phase 12: profile-preview"
description: "Ordered tasks for the profile preview backend, privacy filters, hooks, preview page, hide title control and docs, with a file path and a Verify command with expected output on every task. The phase is blocked until the owner decides on an online service."
trigger_phrases:
  - "profile preview tasks"
  - "preview before publishing tasks"
  - "check before it goes public tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 12: profile-preview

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

`P` is `app/backend/internal/profiles`. `F` is `app/frontend/src/lib/profiles`. `S` is `fork/sk-code--holyarrs`. `D` is `design-system`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [ ] T038 Mockups approved (`specs/016-build-loop/001-graph/design/decisions.json`). No screen code before this. Verify: `python3 specs/016-build-loop/001-graph/scripts/design-check.py yes feature-10` exits 0. Rollback: none, it only reads.
- [ ] T001 Confirm the fork tables from phases 002, 006 and 010 exist (`app/backend/internal/core/database/migrations/fork`). Verify: `rg -n "CREATE TABLE public_profiles|CREATE TABLE public_profile_parts|CREATE TABLE public_profile_hidden_titles|CREATE TABLE public_copy|CREATE TABLE public_outbox" app/backend/internal/core/database/migrations/fork` prints five lines.
- [ ] T002 Confirm the phase 010 preview, publish and delete routes and the hosted client exist (`app/backend/internal/profiles/hosted_client.go`). Verify: `rg -n "profile-visibility/preview|profile-visibility/publish|profile-visibility/public-copy" app/backend/internal/profiles` prints at least three lines.
- [ ] T003 Confirm the phase 006 hidden title routes and first hide button exist (`app/frontend/src/lib/profiles/HideTitleButton.svelte`). Verify: `rg -n "hidden-titles" app/backend/internal/profiles app/frontend/src/lib/profiles` prints at least two lines.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [ ] T004 Extend phase 006 `PreviewPayload` for the profile parts of phase 010's canonical preview snapshot and call phase 006 `PreviewHash`. Add field allowlists, hidden and imported filters, day and delay rule in the publish file without a second builder or hash function (`app/backend/internal/profiles/publish.go`). Verify: `rg -n "PreviewPayload|PreviewHash|watched_on|import_run_id|Imported|hidden_titles|never_sent" app/backend/internal/profiles/publish.go` prints at least six lines.
- [ ] T005 Save and read preview hash and preview time, part audiences, list audiences and hidden titles in the visibility store (`app/backend/internal/profiles/store_visibility.go`). Verify: `rg -n "preview_hash|preview_at|public_profile_parts|public_list_audiences|public_profile_hidden_titles" app/backend/internal/profiles/store_visibility.go` prints at least five lines.
- [ ] T006 Update the preview, publish and delete copy handlers with exact request and answer fields and gate publish through phase 006 `CanPublish` (`app/backend/internal/profiles/routes_visibility.go`). Verify: `rg -n "getPreview|postPublish|deletePublicCopy|CanPublish|preview_required|preview_hash|feature_off" app/backend/internal/profiles/routes_visibility.go` prints at least six lines.
- [ ] T007 Register one callback in phase 006's `SetWatchHistoryOffHook` registry and add the removed title event listener to the profiles service (`app/backend/internal/profiles/service.go`). Verify: `rg -n "SetWatchHistoryOffHook|EventTitleRemoved|OnEvent|public_outbox" app/backend/internal/profiles/service.go` prints at least four lines.
- [ ] T008 Confirm phase 006's hook registry is the only watch-history-off hook and use it without editing mediaservers (`app/backend/internal/mediaservers/store_watch.go`, `app/backend/internal/profiles/service.go`). Verify: `rg -n "SetWatchHistoryOffHook|runWatchHistoryOffHooks" app/backend/internal/mediaservers/store_watch.go | wc -l | tr -d ' '` prints a number of `2` or more and `rg -n "SetWatchHistoryOffHook" app/backend/internal/profiles/service.go | wc -l | tr -d ' '` prints at least `1`.
- [ ] T009 Queue hosted refresh or delete in the same callback when watch history is turned off and add a test (`app/backend/internal/profiles/service.go`, `app/backend/internal/profiles/public_test.go`). Verify: `(go test ./app/backend/internal/profiles -run TestWatchHistoryOffKeepsAudienceAndClearsPreview)` prints `ok`.
- [ ] T010 Keep the preview GET in `ReadRoutes` and the publish and delete routes in write scope for the new handlers (`app/backend/internal/accounts/scopes_profiles.go`). Verify: `rg -n "profile-visibility/preview|profile-visibility/publish|profile-visibility/public-copy|ReadRoutes|RoutePerms" app/backend/internal/accounts/scopes_profiles.go` prints at least five lines.
- [ ] T011 Add route owners for preview, publish, delete and the profile screens in the parts table (`app/backend/internal/core/parts/table_fork.go`). Verify: `rg -n "profile-visibility/preview|profile-visibility/publish|profile-visibility/public-copy|screenOwners" app/backend/internal/core/parts/table_fork.go` prints at least four lines.
- [ ] T012 Add only the new preview part, hidden title and view types `PreviewView`, `PreviewPart` and `PreviewHiddenTitle`. Keep `PreviewAnswer` and `PreviewList` from phase 011 (`app/frontend/src/lib/profiles/types.ts`). Verify: `rg -n "PreviewAnswer|PreviewView|PreviewPart|PreviewList|PreviewHiddenTitle" app/frontend/src/lib/profiles/types.ts` prints at least five lines.
- [ ] T013 Update the preview, publish and delete calls in the profiles API file (`app/frontend/src/lib/profiles/api.ts`). Verify: `rg -n "profile-visibility/preview|profile-visibility/publish|profile-visibility/public-copy|view" app/frontend/src/lib/profiles/api.ts` prints at least four lines.
- [ ] T014 Add preview stale state and reload actions to the profiles visibility store (`app/frontend/src/lib/profiles/visibility.svelte.ts`). Verify: `rg -n "previewStale|markPreviewStale|loadPreview|publishPreview|deletePublicCopy" app/frontend/src/lib/profiles/visibility.svelte.ts` prints at least five lines.
- [ ] T015 Complete the preview leaves and stays part with hidden titles, never sent list and view switch, keeping phase 011 props `preview`, `pending` and `ondelete` and adding only optional `view` and `onview` (`app/frontend/src/lib/profiles/PreviewLeaves.svelte`). Verify: `rg -n "leavesYourServer|staysYourServer|hiddenTitles|neverSent|SegmentedControl|pending|ondelete" app/frontend/src/lib/profiles/PreviewLeaves.svelte` prints at least five lines.
- [ ] T016 Complete the preview route page with view switch, stale message, Check again, Publish and Delete public copy (`app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte`). Verify: `rg -n "PreviewLeaves|previewStale|checkAgain|publishVisibility|deletePublicCopy" app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte` prints at least five lines.
- [ ] T017 Extend the hide title button to call `markPreviewStale()` internally after hide or show, keeping phase 006 props `{ kind: string, tmdbId?: string, ref?: string, name?: string }` and hidden state in `visibility.svelte.ts`, with only optional `onchanged` (`app/frontend/src/lib/profiles/HideTitleButton.svelte`). Verify: `rg -n "hidden-titles|markPreviewStale|onchanged|hiddenTitles|isHidden" app/frontend/src/lib/profiles/HideTitleButton.svelte` prints at least three lines.
- [ ] T018 Pass `HideTitleButton` in the existing named `titleActions` place from the title route page (`app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`). Verify: `rg -n "HideTitleButton|titleActions" 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte' | wc -l | tr -d ' '` prints at least two lines.
- [ ] T019 Confirm `TitlePage.svelte` is not edited and no new prop is added to it (`app/frontend/src/lib/discover/TitlePage.svelte`). Verify: `git diff --name-only -- app/frontend/src/lib/discover/TitlePage.svelte | wc -l | tr -d ' '` prints `0`.
- [ ] T020 Add only new preview section, hidden titles, stale preview and hide title control words not already added by phase 011 or phase 006 to the profiles message file, reusing `profiles.hideTitle.*` from phase 006 (`app/frontend/src/lib/core/i18n/messages/en/profiles.json`). Verify: `rg -n "profiles\\.preview\\.leavesYourServer|profiles\\.preview\\.staysYourServer|profiles\\.preview\\.hiddenTitles|profiles\\.preview\\.neverSent|profiles\\.preview\\.stale" app/frontend/src/lib/core/i18n/messages/en/profiles.json` prints at least five lines.
- [ ] T021 Update the phone audit entry for the preview page and keep the dynamic title route left out with a reason (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `rg -n "/settings/profile-visibility/preview|/title/\\[kind\\]/\\[tmdb\\]" app/tests/whole-app/phone-audit.spec.ts` prints two lines.
- [ ] T022 Add the browser tests for preview sections, stale hash, publish, delete, hide title and the privacy rules (`app/tests/profiles/public-profile.spec.ts`). Verify: `rg -n "preview page shows leaves stays hidden and never sent|stale preview shows a plain message|publish sends the preview hash|hide title makes the preview stale|preview has no comments reactions or likes" app/tests/profiles/public-profile.spec.ts` prints at least five lines.
- [ ] T023 Run or extend the existing privacy tests in their owning files (`visibility_test.go`, `follow_test.go`, `publish_test.go`, `public_test.go`) and add only genuinely new test names for preview hash, watch history and removed title to `public_test.go` against an `httptest` stand-in (`app/backend/internal/profiles/`). Verify: `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused' -count=1)` exits 0.
- [ ] T024 Regenerate OpenAPI, the route table snapshot, the JSON key snapshot and the API route docs (`app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`). Verify: `(go generate ./app/backend/cmd/holyarrs && go test -tags structure ./app/backend/tools/structurecheck -update && go run ./app/backend/tools/apidoc)` exits 0 and `rg -n "profile-visibility/preview|profile-visibility/publish|profile-visibility/public-copy" docs/dev/api-routes.md` prints at least three lines.
- [ ] T025 Update the design system preview and title page docs, screenshots and registries and the code skill recipe and references for the preview rule, stale hash and hide title control (`design-system/pages`, `fork/sk-code--holyarrs/recipes/add-a-page-and-test.md`, `fork/sk-code--holyarrs/references/frontend/state-and-runes.md`, `fork/sk-code--holyarrs/references/frontend/testing-and-checks.md`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T033 Pass the added title page snippets from the Library route component `LibraryTitlePage.svelte` too and test both addresses (`app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte`). Verify: `(rg -c 'titleActions|titleExtras' 'app/frontend/src/routes/library/[id]/LibraryTitlePage.svelte')` prints a number of 1 or more.
- [ ] T034 Add the texts, grouped rows and view tabs of `s-prev`, turn on the publish button of the visibility page, with the browser case (`app/frontend/src/lib/profiles/PreviewLeaves.svelte`, `PublicProfilePanel.svelte`, `app/tests/profiles/public-list.spec.ts`). Verify: `(rg -c 'preview matches the picture' app/tests/profiles/public-list.spec.ts)` prints `1`.
- [ ] T035 Show the older copy line with `Publish again` for each outdated entry of `copies`, fill missing names and posters with `resolveListDisplay`, and add the browser case `older copy offers publish again` (`app/frontend/src/lib/profiles/PreviewLeaves.svelte`, `types.ts`, `app/frontend/src/routes/settings/profile-visibility/preview/+page.svelte`, `app/tests/profiles/public-profile.spec.ts`). Verify: `rg -q 'older copy offers publish again' app/tests/profiles/public-profile.spec.ts && rg -q 'resolveListDisplay' app/frontend/src/lib/profiles/PreviewLeaves.svelte && echo ok` prints `ok`.
- [ ] T036 Add the publish states of `plan.md` with the browser cases `publish stays sending` and `publish failed shows retry` (`app/frontend/src/lib/profiles/PreviewLeaves.svelte`, `app/tests/profiles/public-profile.spec.ts`). Verify: `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0.
- [ ] T040 CLI for the changed answer (shared decision 136): GET /api/v1/my/profile-visibility/preview gains the profile parts and hidden titles. Show it in the CLI where it helps and let its test know it (`fork/holyarrs-cli/features_test.go`). Verify: `rg -n 'hidden_title_count' fork/holyarrs-cli/features_test.go` prints a line and `bash fork/holyarrs-cli/check-release.sh` exits 0.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [ ] T026 Run the Go profiles tests, including every privacy rule test (`app/backend/internal/profiles`). Verify: `(go test ./app/backend/internal/profiles -run 'TestPublicTimestampIsDayAndOneDayDelayed|TestImportedHistoryIsNeverNewPublicItem|TestNeverSentFields|TestPreviewRequiredBeforePublish|TestWatchHistoryOffKeepsAudienceAndClearsPreview|TestRemovedTitleMarkedOffServerAndRefreshQueued|TestKidViewerIsRefused|TestUpdateDoesNotPublish|TestGoingPrivateDeletesHostedCopy|TestKidCannotEnablePublicProfile|TestOwnerFeatureSwitchOff|TestProfileDefaultsToPrivate|TestPrivateProfileIsUnsearchableAndUnpublished|TestEveryPartStartsOnlyMe|TestAudienceMatrix|TestPublishUsesOutboundOnly|TestHandleStepPublishesNothing|TestNoCommentsReactionsOrLikes|TestSuggestedHandleDoesNotContainRealName' -count=1)` exits 0.
- [ ] T027 Run accounts scope tests, media server tests, OpenAPI and part tests, and structure checks (`app/backend`). Verify: `(go test ./app/backend/internal/mediaservers/... ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestDeletePerson' -count=1 && go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated' -count=1 && go test -tags structure ./app/backend/tools/structurecheck -count=1)` exits 0.
- [ ] T028 Run frontend check, lint, unit tests, build and the profiles browser project (`app/frontend`). Verify: `(npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles)` exits 0 and the build prints `word check: clean`.
- [ ] T029 Run the phone audit (`app/tests/whole-app/phone-audit.spec.ts`). Verify: `(npm --prefix app/frontend run test:e2e:phone-audit)` exits 0.
- [ ] T037 Run the design system `Refresh step` of `002/maintenance-release-gate` once, when the code and page docs of this phase are written. The `check.mjs` lines of this phase pass only after it (`design-system`). Verify: `(node design-system/scripts/check.mjs)` exits 0.
- [ ] T030 Run the design system check and citation checker (`fork/sk-code--holyarrs`). Verify: `(node design-system/scripts/check.mjs) && node .skilled/skills/local-sk-code--holyarrs/scripts/check-citations.cjs .` exits 0.
- [ ] T031 Confirm this phase added no migration or table (`app/backend/internal/core/database/migrations`). Verify: `git diff --name-only -- app/backend/internal/core/database/migrations` prints nothing.
- [ ] T032 Run the spec validator and template text check (`specs/015-f10-public-profiles/012-profile-preview/spec.md`). Verify: `bash .skilled/skills/system-spec-kit/runtime/cli/spec/validate.sh specs/015-f10-public-profiles/012-profile-preview --strict` prints `RESULT: PASSED`.
- [ ] T039 Compare the built screen with the approved mockup, side by side, on phone and desktop, light and dark, for every state in the Mockups list of `plan.md` (`goal.md`). Verify: the Log of `goal.md` holds one line per state that says `matches` or names the difference, and no difference stays without a fix or a yes of the owner.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [ ] All tasks marked `[x]`
- [ ] No blocked tasks remaining
- [ ] Manual verification passed
- [ ] `(go test ./app/backend/internal/profiles -count=1)` exits 0 and `(npm --prefix app/frontend run e2e -- --project=profiles)` exits 0
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
- **Predecessor**: `../011-public-lists-screen/`
- **Successor**: `../013-public-profile-and-find/`
- **Shared decisions**: `../../context/decisions/shared-decisions.md`
- **Review notes**: `../../context/decisions/review-notes.md`
- **Design system**: `specs/002-holyarrs-design-system/`
- **Code skill**: `specs/001-holyarrs-code-skill/`
<!-- /ANCHOR:cross-refs -->

---

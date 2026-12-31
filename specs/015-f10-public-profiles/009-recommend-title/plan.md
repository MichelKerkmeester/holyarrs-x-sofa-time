---
title: "Implementation Plan: Phase 9: Recommendations and final checks"
description: "Add the profile_recommendations table and three routes for choosing, sending and listing recommendations on the same server, guard Kids and blocks, add RecommendSheet on the title page, and run the full check sweep."
trigger_phrases:
  - "recommend title plan"
  - "recommendations table plan"
  - "recommend sheet implementation"
  - "phase 9 recommend title plan"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: plan-core | v2.4 -->
# Implementation Plan: Phase 9: Recommendations and final checks

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:summary -->
## 1. SUMMARY

### Technical Context

| Aspect | Value |
|--------|-------|
| **Language/Stack** | Go backend in `app/backend/internal/profiles`, SvelteKit 3 and Svelte 5 TypeScript frontend in `app/frontend`, SQLite migration in `migrations/fork`. |
| **Framework** | HolyArrs module layers, `webserver` router, `core/parts` route owner, Svelte runes, `lib/ui` Sheet and existing profile and title pages. |
| **Storage** | New table `profile_recommendations` in `migrations/fork/<next>_f10_recommendations.sql`, owned by `profiles`. |
| **Testing** | Go tests in `profiles` and `accounts`, structure check, full `make test`, Vitest, Playwright `profiles` project and phone audit. |

### Overview
Create one table for recommendations with no free-text column, then add a send route, a people route and a received list route in `profiles`. The store checks sender and recipient Kid status, blocks, handles and duplicates in one transaction. `RecommendSheet.svelte` opens from the title page, lists chosen people from approved follows and submits only title keys and handles. Finish with the full Go and frontend sweep and the design system and skill updates.
<!-- /ANCHOR:summary -->

### Both Title Addresses

`routes/title/[kind]/[tmdb]/+page.svelte` and `routes/library/[id]/LibraryTitlePage.svelte` draw the same `TitlePage`. Both pass the `titleActions` and `titleExtras` snippets of this phase. The browser test opens a Library title at each address.

---

<!-- ANCHOR:quality-gates -->
## 2. QUALITY GATES

### Definition of Ready
- [ ] `test -f app/backend/internal/core/database/migrations/fork/0001_fork_schema.sql && echo ok` prints `ok`.
- [ ] `test -f app/backend/internal/profiles/store_follows.go && echo ok` prints `ok`.
- [ ] `test -f app/backend/internal/accounts/store_delete_person.go && test -f app/backend/internal/accounts/delete_person_test.go && echo ok` prints `ok`.
- [ ] `test -f app/frontend/src/lib/profiles/index.ts && test -f app/frontend/src/routes/profiles/following/+page.svelte && echo ok` prints `ok`.

### Definition of Done
- [ ] All acceptance criteria met.
- [ ] `go test ./app/backend/internal/profiles -run 'TestRecommend|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused'` exits 0.
- [ ] `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestDeletePerson'` exits 0.
- [ ] `go test -tags structure ./app/backend/tools/structurecheck && go vet ./... && make test` exits 0.
- [ ] `npm --prefix app/frontend run check && npm --prefix app/frontend run lint && npm --prefix app/frontend run test && npm --prefix app/frontend run build && npm --prefix app/frontend run e2e -- --project=profiles && npm --prefix app/frontend run test:e2e:phone-audit` exits 0.
- [ ] `node design-system/scripts/check.mjs` exits 0.
- [ ] Docs updated (spec/plan/tasks).
<!-- /ANCHOR:quality-gates -->

---

<!-- ANCHOR:architecture -->
## 3. ARCHITECTURE

### Pattern
Small owner table with guarded route

### Key Components
- **`profiles/recommend_test.go`**: Covers send to several people, duplicate idempotence, Kid sender and recipient, blocks both ways, removed and self recipients, unknown fields, list paging, blocked sender hidden on list, schema columns and person delete cleanup.
- **`profiles/store_recommend.go`**: Owns all SQL for `profile_recommendations`. Provides `SendRecommendations`, `ListRecommendations` and `DeleteRecommendationsOfPerson`. Reads handles and audiences through feature 10 tables and blocks through `profile_blocks`. Reads profile facts only through `accounts.ProfileFactsOf` if fields are needed and never reads the old profile settings.
- **`profiles/routes_recommend.go`**: Adds `POST /api/v1/profiles/recommend` and `GET /api/v1/my/recommendations` handlers. Each checks `Caller.MaxRating != ""` for the Kid rule, checks the feature switch, decodes strict JSON (unknown fields refused) and writes the JSON answers.
- **`profiles/routes.go` registration hook**: Adds the three routes through the profiles route registration hook from `002-visibility-settings-api`. No route is added to `router.go` in package main.
- **`RecommendSheet.svelte`**: Owns the send sheet. Uses `Sheet`, `Button`, `Chip`, `Avatar`, `EmptyState` and `Field` from `lib/ui`. It sends `kind`, `tmdb_id`, `ref` and `to` handles only. It has no message text field.
- **Title page place**: The title route page passes a `RecommendSheet` element into the named `titleActions` place added by `specs/007-f02-title-page-buttons/002-download-labels-check-releases`. The action is a send button that opens the sheet with the people from `GET /api/v1/my/recommend-people`. This phase does not edit `TitlePage.svelte`.
- **Message files**: `app/frontend/src/lib/core/i18n/messages/en/profiles.json` holds all `profiles.recommend.*` keys. No text is written into a Svelte file.

### Data Contract

Exact new table in `migrations/fork/<next>_f10_recommendations.sql`:

| Column | Type | Rule |
|--------|------|------|
| `id` | INTEGER | PRIMARY KEY |
| `from_user_id` | INTEGER | NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `to_user_id` | INTEGER | NOT NULL REFERENCES `users(id)` ON DELETE CASCADE |
| `kind` | TEXT | NOT NULL CHECK `kind IN ('movie', 'show')` |
| `tmdb_id` | TEXT | NOT NULL DEFAULT `''` |
| `ref` | TEXT | NOT NULL DEFAULT `''`, key for a show without a TMDB id |
| `created_at` | TEXT | NOT NULL, UTC time |
| `seen_at` | TEXT | NULL, set only by a later explicit route |

Table checks and index: `CHECK (from_user_id <> to_user_id)`, `CHECK (tmdb_id <> '' OR ref <> '')`, `UNIQUE (from_user_id, to_user_id, kind, tmdb_id, ref)`, and `CREATE INDEX profile_recommendations_to ON profile_recommendations(to_user_id, created_at DESC)`.

Ownership and delete:
- Add `"profile_recommendations": "profiles"` in `app/backend/tools/structurecheck/allow.go` `tableOwner`.
- In `app/backend/internal/accounts/store_delete_person.go`, add `DELETE FROM profile_recommendations WHERE from_user_id = ?` and `DELETE FROM profile_recommendations WHERE to_user_id = ?`.
- Seed one row in each direction in `delete_person_test.go` and assert zero rows remain after `DELETE /api/v1/users/{id}`.
- No other table changes. Feature 10 owns all its tables. Do not define or alter tables of features 1, 4, 5, 7 or 8.

### Routes

All three routes register in `profiles/routes_recommend.go` through the existing profiles registration hook. Route permissions live in `accounts/scopes_profiles.go`, route owners in `core/parts/table_fork.go`, and every GET is in `ReadRoutes`.

| Method and path | Permission | Scope | Part owner | Kid rule |
|---|---|---|---|---|
| `GET /api/v1/my/recommend-people` | `webserver.NeedSelf` | `read` via `ReadRoutes` | `Core` | Kid caller returns 403 code `kid_account`. |
| `POST /api/v1/profiles/recommend` | `webserver.NeedSignedIn` | `write` | `Core` | Kid sender returns 403 code `kid_account`. Any Kid recipient returns 404 with the same body as an unknown handle and inserts nothing. |
| `GET /api/v1/my/recommendations` | `webserver.NeedSelf` | `read` via `ReadRoutes` | `Core` | Kid caller returns 403 code `kid_account`. |

All three routes return 404 code `feature_off` when the owner feature switch `this_app/public_profiles` is off.

### Request and Answer Fields

`POST /api/v1/profiles/recommend` request JSON, 64 KiB cap enforced in the profiles handler with `http.MaxBytesReader` and strict decode with its own `json.Decoder` set to `DisallowUnknownFields`. Do not use the unexported webserver body limit or `webserver.Decode` for this strict decode:

| Field | Type | Rule |
|-------|------|------|
| `kind` | string | `movie` or `show`. Any other value returns 400 `bad_kind`. |
| `tmdb_id` | string | Digits string, or empty when `ref` is set. Non-numeric returns 400 `bad_tmdb_id`. |
| `ref` | string | Optional key for a show without a TMDB id. Stored unchanged in `profile_recommendations.ref` and returned in the list answer. Empty allowed when `tmdb_id` is set. |
| `to` | string array | One to twenty made-up handles. Empty or more than twenty returns 400 `bad_recipients`. A duplicate handle is counted once. |

At least one of `tmdb_id` or `ref` must be non-empty. When both are empty the request returns 400 `bad_title_key` and inserts nothing. Any field not in this list, such as `message`, `note`, `body`, `comment` or `reaction`, returns 400 `unknown_field` and inserts nothing.

Recipient rules, checked before any insert:
- Unknown, removed, disabled, Kid, not followed both ways, or blocked in either direction recipient returns the same 404 `{"error":"Profile not found","code":"profile_not_found"}` with identical status and body as an unknown handle, with no row inserted.
- Own handle returns 400 `self`.
- Sender and recipient must each follow the other with state `approved` (section 7.59). Otherwise use the same 404 `profile_not_found` as an unknown handle and insert nothing.
- The whole request is one transaction. If any recipient fails, zero rows insert.

`GET /api/v1/my/recommend-people` takes `kind`, `tmdb_id` and `ref` and answers `{"people":[{"handle":"quiet-otter","display_name":"June","avatar_url":"","status":"watchlist"}]}`. It lists the people with an approved follow in both directions and no block. `status` is `watching` (a play of this title, only when the person opened `watched` to the caller), else `watchlist` (on their watchlist, only when they opened `lists` to the caller and their watchlist to the same audience), else `not_started` (only when `watched` is open), else empty. A title the person hid gives an empty status. Only plays and Watchlist items at least 24 hours old count, through `PublicDay` of phase 006 (shared decisions section 7.81). Plays come from `mediaservers.ProfilePlays`, lists from `requests.ListsOfPerson`. The reader is `ProfilePlays(ctx context.Context, q database.Lister, userID int64, from, to time.Time, loc *time.Location, title *PlayKey) ([]ProfilePlay, error)` of `006/synced-join-and-dedupe`. This phase passes `from` and `to` as `time.Time{}` (no bounds) and `loc` as `time.UTC`, and `title` as nil.

`POST /api/v1/profiles/recommend` answer:

```json
{"sent": 2, "skipped": 0}
```

A repeated send of the same sender, recipient, kind, `tmdb_id` and `ref` uses `ON CONFLICT DO NOTHING` and counts in `skipped`. Status is 200.

`GET /api/v1/my/recommendations` query: `limit` 1 to 100, default 50. `cursor` is an opaque base64url keyset cursor over `(created_at DESC, id DESC)`. Invalid values return 400.

`GET /api/v1/my/recommendations` answer:

```json
{
  "recommendations": [
    {
      "id": 4,
      "from": {"handle": "quiet-otter", "display_name": "", "avatar_url": ""},
      "kind": "movie",
      "tmdb_id": "603",
      "ref": "",
      "name": "A film",
      "poster_path": "/poster.jpg",
      "created_at": "2026-12-29T10:00:00Z",
      "seen_at": null
    }
  ],
  "next_cursor": ""
}
```

Read rules: only rows where `to_user_id` is the caller. Skip rows from a removed or disabled sender. Skip rows after a block in either direction. `display_name` and `avatar_url` stay empty unless the sender's `profile` part is open to the caller. `ref` is returned from the stored row. `name` and `poster_path` are public metadata only. No `note`, email, sign-in name, library state, request or server address appears anywhere. `seen_at` is returned as stored and GET does not write it.

### Components and Messages

| Component | Location | Uses | Message keys |
|---|---|---|---|
| `RecommendSheet.svelte` | `lib/profiles` | `Sheet`, `Button`, `Chip`, `Avatar`, `EmptyState`, `Field` | `profiles.recommend.*` |
| `Recommended.svelte` on `routes/profiles/following/+page.svelte` | "Recommended to you" with its count, rows with poster, title and "By {name}", a card with posters and "By {a} and {b}" on a phone | `Shelf`, `PosterCard` | `profiles.recommend.toYou`, `profiles.recommend.by` |
| Title route place | `routes/title/[kind]/[tmdb]/+page.svelte` into `TitlePage.svelte` `titleActions` | `RecommendSheet` element | none direct |

The sheet works in light and dark, desktop and phone, and right to left. Use existing tokens in `src/lib/core/tokens.css` and add no token names. Message keys avoid the banned words in `app/backend/cmd/holyarrs/words_test.go`.

### Sheet, Words and Received Rows

The send button is a round icon button named "Recommend" beside the other title actions. It is drawn only for a non-Kid person while the owner switch is on and `showPeople()` is true. The sheet follows `s-reco`: poster, "Recommend {title}", "To people who follow you back", one row per person with picture, name, status and a checkbox, then "They see it under Recommended to you. There is no message to write." and the button "Recommend to {n} people" (`tn`), disabled at 0. A phone shows it as a bottom sheet. Each row is one checkbox whose name is the person and the status.

The sheet follows Plex (sharing with a friend) in picking people and sending once from the same sheet. It has no message field, as decided.

| Status | Movie | Show |
|---|---|---|
| `watching` | "Already watched" | "Already watching" |
| `watchlist` | "On the watchlist" | "On the watchlist" |
| `not_started` | "Has not watched it" | "Has not started" |

| State | What shows |
|---|---|
| Loading | Skeleton rows, button disabled |
| Nobody | "Nobody follows you back yet", no button |
| Load error or no connection | `LoadError` with Try again |
| 21st tick | The unticked boxes are disabled with "You can pick up to 20 people." |
| Sending | The button is busy, so a double press sends once |
| Sent | The sheet closes, focus returns to the send button, toast "Recommended to {n} people". With `skipped` over 0 it adds "{n} already had it" |
| Failed | The sheet stays with the ticks. A 404 means somebody stopped following: reload the list and show "The list of people changed. Check your choice." Nothing was sent, because the send is one transaction |

There is no unsend, so the button names the number of people before the press.

Received rows are grouped by title on the page: one row per title with "By {a}", "By {a} and {b}" or "By {a} and {n} others". The column shows the first three titles. The count opens a `Sheet` with all loaded rows and "Load more" while `next_cursor` is set. The count is the number of titles loaded, with "+" while there are more. A row opens the title page. The block is left out when there is nothing, and a failed load leaves it out without an error box, so the feed still reads.

### Upstream Files and Release Conflict

Upstream files edited: `app/backend/tools/structurecheck/allow.go`, `app/backend/internal/accounts/store_delete_person.go`, `app/backend/internal/accounts/delete_person_test.go`, `app/backend/internal/accounts/plugin_scopes.json`, `app/backend/cmd/holyarrs/openapi.json`, `app/backend/tools/structurecheck/testdata/route-table.txt`, `app/backend/tools/structurecheck/testdata/json-keys.txt`, `docs/dev/api-routes.md`, `app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte`, `app/frontend/src/lib/core/i18n/messages/en/profiles.json` (new in our fork, not upstream) and `app/tests/whole-app/phone-audit.spec.ts`.

Conflict rule on a move to a newer release: `fork/repin.sh` rebases onto the new release, aborts and names both-side files, and never pushes. Resolve by keeping upstream code and appending this phase's one table owner line, two delete statements, two test seeds, one `RecommendSheet` use in the title route `titleActions` place and one message block. Do not edit `migrations/main`, do not edit `baseline-migrations.txt`, and do not hand-merge the generated OpenAPI, route table, JSON key snapshot or route docs. Regenerate them with the commands in the testing section. If upstream adds a route with the same path or a table with the same name, stop and rename before merge. Run `TestTableOwnership`, `TestEveryGETHasAnExplicitScope`, `TestOpenAPIGenerated`, `TestRouteTableUnchanged` and `TestNoBannedWords` after each repin.

### Data Flow
A signed-in non-Kid person opens the sheet on a title page. The browser sends handles and title keys. The handler checks Kid, feature switch, strict fields, recipient visibility, blocks and duplicates in one transaction and inserts rows. The recipient sees the rows under "Recommended to you" on the Following page. The list handler reads rows for the caller, hides blocked or removed senders, joins public metadata and returns page rows with a cursor. No outbound call occurs. Person delete clears both directions in the same transaction as the user row update.

### AI Key Groups

Each new route gets its line in `internal/ai/mcpkeys/testdata/route-groups.txt` (shared decision 86). Write its summary and answers in `openapi.json` too.

- `add`: `POST /api/v1/profiles/recommend`. Why: it sends a follow, a recommendation or a report to another person.
- `see`: `GET /api/v1/my/recommendations`, `GET /api/v1/my/recommend-people`. Why: it only reads.
### Mockups

Round `feature-10` of `016-build-loop/001-graph/loop.md`. Each proposal carries the phase `015/009`. Make each on phone and desktop, light and dark, with the design system, real parts of HolyArrs and made-up data. Start from the concept pictures and `context/holyarrs/`.

- Send button on the title page and the recommend sheet: loading, nobody to send to, people picked, sending, sent, failed.
- "Recommended to you" on the Following page: empty, filled, unseen. Kid: no button and no section.

Example screens (see the topic `spec.md`). What to take from each:

- `context/inspiration/phone/Plex - Sharing with a friend - 01.webp`: sheet on the title with people as round pictures.
- `context/inspiration/phone/Plex - Sharing with a friend - 02.webp`: picked person gets a tick.
- `context/inspiration/phone/Plex - Connect with friends - 01.webp`: what the sheet says with nobody to pick.
- `context/inspiration/phone/Audible - Removing a recommendation - 05.webp`: dismissed at once with Undo.
- `context/inspiration/phone/Goodreads - Notifications - 04.webp`: a received item is highlighted.
- `context/inspiration/desktop/Deezer - Sharing a song - 02.webp`: small desktop dialog with the cover.
- `context/inspiration/desktop/SoundCloud - Sharing a playlist - 04.webp`: recipient field with the item attached.
- `context/inspiration/desktop/Twitch - Share options - 02.webp`: compact popover next to the button.

<!-- /ANCHOR:architecture -->

---

<!-- ANCHOR:phases -->
## 4. IMPLEMENTATION PHASES

Follow the ordered tasks in `tasks.md`. It owns the Setup, Implementation and Verification phase checkboxes and task state.

Setup confirms the fork migrations exist, the profiles module and following reads exist, and the delete test file and route bases are ready. Implementation adds the migration, table owner, store, handlers, permissions, part rows, delete cleanup and tests, regenerates the API docs and snapshots, adds the frontend types, sheet, page mounts, messages, browser test and design system and skill updates. Verification runs the full Go sweep including `make test`, the full frontend suite and the design system check.
<!-- /ANCHOR:phases -->

---

<!-- ANCHOR:testing -->
## 5. TESTING STRATEGY

Run these commands from the repository root on a path without spaces.

| Command | Expected result |
|---------|-----------------|
| `go test ./app/backend/internal/profiles -run 'TestRecommend|TestNoCommentsReactionsOrLikes|TestKidViewerIsRefused'` | Exits 0. |
| `go test ./app/backend/internal/accounts -run 'TestEveryGETHasAnExplicitScope|TestEveryRouteMappedOrClosedForPlugins|TestDeletePerson'` | Exits 0. |
| `go test ./app/backend/cmd/holyarrs -run 'TestEveryRouteHasAPart|TestOpenAPIGenerated'` | Exits 0. |
| `go test -tags structure ./app/backend/tools/structurecheck` | Exits 0. |
| `go vet ./...` | Exits 0. |
| `make test` | Exits 0 within the 25 minute limit. Go needs this limit for the api package. |
| `npm --prefix app/frontend run check` | Exits 0. |
| `npm --prefix app/frontend run lint` | Exits 0. |
| `npm --prefix app/frontend run test` | Exits 0. |
| `npm --prefix app/frontend run build` | Exits 0 on a path without spaces. |
| `npm --prefix app/frontend run e2e -- --project=profiles` | Exits 0. |
| `npm --prefix app/frontend run test:e2e:phone-audit` | Exits 0. |
| `node design-system/scripts/check.mjs` | Exits 0. |

After route changes regenerate with `go test -tags structure ./app/backend/tools/structurecheck -update`, `go generate ./app/backend/cmd/holyarrs` and `go run ./app/backend/tools/apidoc`. Read the diff before committing. The recommendation tests assert the exact schema column list, so any extra text column fails `TestNoCommentsReactionsOrLikes`.
<!-- /ANCHOR:testing -->

---

<!-- ANCHOR:dependencies -->
## 6. DEPENDENCIES

- Go toolchain from `go.mod`. No new Go module.
- Node.js 24 and existing npm packages in `app/frontend/package.json`. No new package.
- Earlier fork phases: `specs/015-f10-public-profiles/002-visibility-settings-api/`, `004-same-server-profiles/`, `007-follow-requests-and-privacy/` and `008-following-feed/`.
- Topic 007 phase `specs/007-f02-title-page-buttons/002-download-labels-check-releases/` for the named `titleActions` place, and `specs/007-f02-title-page-buttons/009-phone-bar-and-polish/` for the phone sheet bar.
- `specs/001-holyarrs-code-skill/` for shared backend and frontend references and `specs/002-holyarrs-design-system/` for page docs.
<!-- /ANCHOR:dependencies -->

---

<!-- ANCHOR:rollback -->
## 7. ROLLBACK PLAN

Trigger: a Kid can send or receive, a blocked person reaches the list or a send succeeds, a message field is stored, person delete leaves a row, or `make test` fails. Revert the single phase commit with `git revert <commit>`. This removes the migration file and the profiles store and route files with their tests, reverts the table owner line, both delete lines and the delete test seeds, restores the profile and title pages and the message keys, and restores the generated OpenAPI, route table, JSON key snapshot and route docs from the previous commit. Data rows from the reverted table disappear with the unused table on the next fork migration run. No table owned by another feature changes. Design system docs and pictures return to the previous state.
<!-- /ANCHOR:rollback -->

---
